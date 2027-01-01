import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { ApiError, errorMessage, extendSession, getExpiresAt, getMe, hasToken, logout, type Member } from './api'
import Layout from './components/Layout'
import { isReady, menus } from './menu'
import HomePage from './pages/HomePage'
import HrListPage from './pages/HrListPage'
import HrNewPage from './pages/HrNewPage'
import LoginPage from './pages/LoginPage'
import MyInfoPage from './pages/MyInfoPage'
import WorkInProgressPage from './pages/WorkInProgressPage'

// 아직 화면이 없는 메뉴. 상위 메뉴와 하위 항목을 한 줄로 펼친다   
const pages = menus
  .flatMap((menu) => [menu, ...menu.children])
  .filter((page) => !isReady(page.path))

const WARNING_MS = 5 * 60 * 1000
const SESSION_TOAST = 'session'

export default function App() {
  const [member, setMember] = useState<Member | null>(null)
  const [restoring, setRestoring] = useState(hasToken)
  const [notice, setNotice] = useState('')
  const [expiresAt, setExpiresAt] = useState(getExpiresAt)

  // 새로고침해도 토큰이 남아 있으면 로그인 상태를 되살린다
  useEffect(() => {
    if (!hasToken()) return
    getMe()
      .then(setMember)
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          handleExpired()
        } else {
          setNotice(errorMessage(error))
        }
      })
      .finally(() => setRestoring(false))
  }, [])

  // 시간이 다 되면 로그아웃하고, 그 전에 한 번 알린다. PC 가 잠들었다 깨어나도 맞도록 시각으로 비교한다
  const loggedIn = member !== null
  useEffect(() => {
    if (!loggedIn) return
    let warned = false
    const timer = setInterval(() => {
      const left = expiresAt - Date.now()
      if (left <= 0) {
        handleExpired()
      } else if (left <= WARNING_MS && !warned) {
        warned = true
        toast.warning('5분 안에 자동으로 로그아웃됩니다.', {
          id: SESSION_TOAST,
          duration: Infinity,
          action: { label: '시간 초기화', onClick: handleExtend },
        })
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [loggedIn, expiresAt])

  async function handleExtend() {
    try {
      await extendSession()
      setExpiresAt(getExpiresAt())
      toast.success('사용 시간을 초기화했습니다.', { id: SESSION_TOAST, duration: 3000, action: undefined })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) handleExpired()
      else toast.error(errorMessage(error))
    }
  }

  function handleLogout(message = '') {
    logout()
    toast.dismiss(SESSION_TOAST)
    setMember(null)
    setNotice(message)
  }

  function handleExpired() {
    handleLogout('로그인이 만료되었습니다. 다시 로그인해 주세요.')
  }

  function handleLogin(loggedIn: Member) {
    setNotice('')
    setExpiresAt(getExpiresAt())
    setMember(loggedIn)
  }

  // 내 인사정보를 고쳤으면 내 정보 화면에도 반영한다
  function handleSaved(saved: Member) {
    setMember((current) => (current?.memberId === saved.memberId ? saved : current))
  }

  if (restoring) return null

  if (member === null) {
    return <LoginPage notice={notice} onLogin={handleLogin} />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout member={member} expiresAt={expiresAt} onExtend={handleExtend} onLogout={() => handleLogout()} />}>
          <Route path="/" element={<HomePage />} />
          {pages.map((page) => (
            <Route key={page.path} path={page.path} element={<WorkInProgressPage title={page.title} />} />
          ))}
          <Route path="/hr" element={<Navigate to="/hr/list" replace />} />
          <Route path="/hr/list" element={<HrListPage myId={member.memberId} onExpired={handleExpired} onSaved={handleSaved} />} />
          <Route path="/hr/new" element={<HrNewPage onExpired={handleExpired} />} />
          <Route path="/my-info" element={<MyInfoPage member={member} onExpired={handleExpired} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

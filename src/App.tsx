import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { ApiError, errorMessage, getMe, hasToken, logout, type Member } from './api'
import Layout from './components/Layout'
import { menus } from './menu'
import HrListPage from './pages/HrListPage'
import HrNewPage from './pages/HrNewPage'
import LoginPage from './pages/LoginPage'
import MyInfoPage from './pages/MyInfoPage'
import WorkInProgressPage from './pages/WorkInProgressPage'

// 아직 화면이 없는 메뉴. 상위 메뉴와 하위 항목을 한 줄로 펼친다   
const pages = menus
  .flatMap((menu) => [menu, ...menu.children])
  .filter((page) => !page.path.startsWith('/hr'))

export default function App() {
  const [member, setMember] = useState<Member | null>(null)
  const [restoring, setRestoring] = useState(hasToken)
  const [notice, setNotice] = useState('')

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

  function handleLogout(message = '') {
    logout()
    setMember(null)
    setNotice(message)
  }

  function handleExpired() {
    handleLogout('로그인이 만료되었습니다. 다시 로그인해 주세요.')
  }

  function handleLogin(loggedIn: Member) {
    setNotice('')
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
        <Route element={<Layout userId={member.loginId} onLogout={() => handleLogout()} />}>
          <Route path="/" element={<WorkInProgressPage title="메인" />} />
          {pages.map((page) => (
            <Route key={page.path} path={page.path} element={<WorkInProgressPage title={page.title} />} />
          ))}
          <Route path="/hr" element={<Navigate to="/hr/list" replace />} />
          <Route path="/hr/list" element={<HrListPage onExpired={handleExpired} onSaved={handleSaved} />} />
          <Route path="/hr/new" element={<HrNewPage onExpired={handleExpired} />} />
          <Route path="/my-info" element={<MyInfoPage member={member} onExpired={handleExpired} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

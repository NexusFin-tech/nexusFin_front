import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ApiError, errorMessage, extendSession, followOpener, getExpiresAt, getMe, getMenus, hasToken, logout, type Member, type Menu } from './api'
import Layout from './components/Layout'
import { isReady, MenuContext, screenPaths, toTree, type ScreenPath } from './menu'
import CustomerListPage from './pages/CustomerListPage'
import HomePage from './pages/HomePage'
import HrListPage from './pages/HrListPage'
import LoanDetailPage from './pages/LoanDetailPage'
import LoanListPage from './pages/LoanListPage'
import LoginPage from './pages/LoginPage'
import MenuListPage from './pages/MenuListPage'
import MyInfoPage from './pages/MyInfoPage'
import OrgListPage from './pages/OrgListPage'
import PermissionPage from './pages/PermissionPage'
import WorkInProgressPage from './pages/WorkInProgressPage'

const WARNING_MS = 5 * 60 * 1000
const SESSION_TOAST = 'session'

export default function App() {
  const [member, setMember] = useState<Member | null>(null)
  const [restoring, setRestoring] = useState(hasToken)
  const [notice, setNotice] = useState('')
  const [expiresAt, setExpiresAt] = useState(getExpiresAt)
  const [menus, setMenus] = useState<Menu[] | null>(null)
  const [menuError, setMenuError] = useState('')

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

  // 로그인하면 메뉴를 불러온다
  const loggedIn = member !== null
  useEffect(() => {
    if (loggedIn) void loadMenus()
  }, [loggedIn])

  // 시간이 다 되면 로그아웃하고, 그 전에 한 번 알린다. PC 가 잠들었다 깨어나도 맞도록 시각으로 비교한다
  useEffect(() => {
    if (!loggedIn) return
    let warned = false
    const timer = setInterval(() => {
      if (!followOpener()) {
        handleLogout()
        window.close()
        return
      }
      if (getExpiresAt() !== expiresAt) {
        toast.dismiss(SESSION_TOAST)
        setExpiresAt(getExpiresAt())
        return
      }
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

  async function loadMenus() {
    try {
      setMenus(await getMenus())
      setMenuError('')
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) handleExpired()
      else setMenuError(errorMessage(error))
    }
  }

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

  // 처음 불러오지 못했을 때만 막는다. 이미 메뉴가 있으면 그대로 쓴다
  if (menus === null) {
    return menuError && (
      <div role="alert" className="grid min-h-dvh place-content-center justify-items-center gap-4 text-sm">
        <p>메뉴를 불러오지 못했습니다. {menuError}</p>
        <Button type="button" variant="outline" onClick={loadMenus}>다시 시도</Button>
      </div>
    )
  }

  // 주소별 화면. 제목은 메뉴관리에서 정한 메뉴명을 쓴다
  const screens: Record<ScreenPath, (title: string) => ReactNode> = {
    '/receivables/list': (title) => <LoanListPage title={title} onExpired={handleExpired} />,
    '/receivables/customers': (title) => <CustomerListPage title={title} onExpired={handleExpired} />,
    '/hr/list': (title) => <HrListPage title={title} myId={member.memberId} onExpired={handleExpired} onSaved={handleSaved} />,
    '/hr/organizations': (title) => <OrgListPage title={title} onExpired={handleExpired} />,
    '/system/menus': (title) => <MenuListPage title={title} onChanged={loadMenus} onExpired={handleExpired} />,
    '/system/permissions': (title) => <PermissionPage title={title} onChanged={loadMenus} onExpired={handleExpired} />,
  }
  const tree = toTree(menus)

  return (
    <BrowserRouter>
      <MenuContext value={tree}>
        <Routes>
          {/* 새 창으로 여는 화면은 메뉴바 없이 띄운다 */}
          {menus.some((menu) => menu.path === '/receivables/list') && (
            <Route path="/receivables/list/:loanId" element={<LoanDetailPage onExpired={handleExpired} />} />
          )}
          <Route element={<Layout member={member} expiresAt={expiresAt} onExtend={handleExtend} onLogout={() => handleLogout()} />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/my-info" element={<MyInfoPage member={member} onExpired={handleExpired} />} />
            {/* 쓸 수 있는 메뉴만 연다. 권한이 없는 주소로 들어오면 첫 화면으로 간다 */}
            {screenPaths.map((path) => {
              const menu = menus.find((menu) => menu.path === path)
              return menu && <Route key={path} path={path} element={screens[path](menu.title)} />
            })}
            {/* 화면이 없는 메뉴. 대메뉴는 첫 소메뉴로 보내고, 나머지는 준비 중으로 표시한다 */}
            {menus.filter((menu) => !isReady(menu.path)).map((menu) => {
              const first = tree.find((top) => top.menuId === menu.menuId)?.children[0]
              return (
                <Route key={menu.path} path={menu.path}
                  element={first ? <Navigate to={first.path} replace /> : <WorkInProgressPage title={menu.title} />} />
              )
            })}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </MenuContext>
    </BrowserRouter>
  )
}

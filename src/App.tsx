import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { ApiError, errorMessage, getMe, hasToken, logout, type Member } from './api'
import Layout from './components/Layout'
import { menus } from './menu'
import LoginPage from './pages/LoginPage'
import MyInfoPage from './pages/MyInfoPage'
import SignupPage from './pages/SignupPage'
import WorkInProgressPage from './pages/WorkInProgressPage'

// 상위 메뉴와 하위 항목을 한 줄로 펼친 목록
const pages = menus.flatMap((menu) => [menu, ...menu.children])

export default function App() {
  const [member, setMember] = useState<Member | null>(null)
  const [restoring, setRestoring] = useState(hasToken)
  const [signingUp, setSigningUp] = useState(false)
  const [notice, setNotice] = useState('')

  // 새로고침해도 토큰이 남아 있으면 로그인 상태를 되살린다
  useEffect(() => {
    if (!hasToken()) return
    getMe()
      .then(setMember)
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          handleLogout('로그인이 만료되었습니다. 다시 로그인해 주세요.')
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

  function handleLogin(loggedIn: Member) {
    setNotice('')
    setMember(loggedIn)
  }

  function closeSignup(message = '') {
    setNotice(message)
    setSigningUp(false)
  }

  if (restoring) return null

  if (member === null) {
    return signingUp ? (
      <SignupPage
        onSignup={() => closeSignup('회원가입이 완료되었습니다. 로그인해 주세요.')}
        onCancel={() => closeSignup()}
      />
    ) : (
      <LoginPage notice={notice} onLogin={handleLogin} onSignup={() => setSigningUp(true)} />
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout userId={member.loginId} onLogout={() => handleLogout()} />}>
          <Route path="/" element={<WorkInProgressPage title="메인" />} />
          {pages.map((page) => (
            <Route key={page.path} path={page.path} element={<WorkInProgressPage title={page.title} />} />
          ))}
          <Route path="/my-info" element={<MyInfoPage member={member} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

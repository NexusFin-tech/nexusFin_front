import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import { menus } from './menu'
import LoginPage from './pages/LoginPage'
import MyInfoPage from './pages/MyInfoPage'
import WorkInProgressPage from './pages/WorkInProgressPage'

// 상위 메뉴와 하위 항목을 한 줄로 펼친 목록
const pages = menus.flatMap((menu) => [menu, ...menu.children])

export default function App() {
  const [userId, setUserId] = useState<string | null>(null)

  if (userId === null) {
    return <LoginPage onLogin={setUserId} />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout userId={userId} onLogout={() => setUserId(null)} />}>
          <Route path="/" element={<WorkInProgressPage title="메인" />} />
          {pages.map((page) => (
            <Route key={page.path} path={page.path} element={<WorkInProgressPage title={page.title} />} />
          ))}
          <Route path="/my-info" element={<MyInfoPage userId={userId} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
import { Link, NavLink, Outlet } from 'react-router'
import { menus } from '../menu'
import Logo from './Logo'

type Props = { userId: string; onLogout: () => void }

export default function Layout({ userId, onLogout }: Props) {
  return (
    <>
      <header className="topbar">
        <Link to="/" className="logo">
          NexusFin
          <Logo size={28} />
        </Link>
        <nav>
          {menus.map((menu) => (
            <div key={menu.path} className="menu">
              <NavLink to={menu.path}>{menu.title}</NavLink>
              <div className="submenu">
                {menu.children.map((child) => (
                  <NavLink key={child.path} to={child.path}>{child.title}</NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <NavLink to="/my-info" className="my-info">
            <strong>{userId}</strong>님 내 정보
        </NavLink>
        <button type="button" onClick={onLogout}>로그아웃</button>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
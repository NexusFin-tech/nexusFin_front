import { Link } from 'react-router'
import PageHeader from '../components/PageHeader'
import { isReady, useMenus } from '../menu'

/** 로그인하면 처음 보이는 화면. 전체 업무 메뉴를 펼쳐 보여 준다. */
export default function HomePage() {
  const menus = useMenus()
  return (
    <>
      <PageHeader title="업무 메뉴" />
      {menus.length === 0 && <p className="text-sm text-muted-foreground">쓸 수 있는 메뉴가 없습니다. 관리자에게 권한을 요청해 주세요.</p>}
      <div className="grid gap-x-8 gap-y-10 grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]">
        {menus.map((menu) => (
          <section key={menu.menuId}>
            <h2 className="border-b-2 border-foreground pb-2.5 text-[17px] font-bold">
              <Link to={menu.path} className="hover:text-primary">{menu.title}</Link>
            </h2>
            <ul>
              {menu.children.map((child) => (
                <li key={child.menuId} className="border-b">
                  <Link to={child.path} className="flex items-baseline justify-between py-3 text-sm hover:text-primary">
                    {child.title}
                    {!isReady(child.path) && <span className="text-xs text-muted-foreground">준비 중</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

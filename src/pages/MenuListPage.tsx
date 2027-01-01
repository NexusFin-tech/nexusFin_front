import { useState } from 'react'
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { ApiError, changeMenuOrder, deleteMenu, errorMessage, getAllMenus, type Menu } from '../api'
import ConfirmDelete from '../components/ConfirmDelete'
import ListTable from '../components/ListTable'
import LoadState from '../components/LoadState'
import MenuModal from '../components/MenuModal'
import PageHeader from '../components/PageHeader'
import { isReady, toTree } from '../menu'
import { useLoad } from '../useLoad'

type Props = {
  title: string
  /** 메뉴바를 새로 그린다. */
  onChanged: () => Promise<void>
  onExpired: () => void
}

const COLUMNS = [
  { title: '메뉴명' },
  { title: '주소' },
  { title: '화면' },
  { title: '사용' },
  { title: '순서', className: 'w-24' },
  { title: '관리', className: 'w-56' },
]

type Editing = { menu?: Menu; parent: Menu | null }

export default function MenuListPage({ title, onChanged, onExpired }: Props) {
  const { data: menus, error, reload } = useLoad(getAllMenus, onExpired)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [deleting, setDeleting] = useState<Menu | null>(null)
  const [busy, setBusy] = useState(false)
  const tree = toTree(menus ?? [])

  const refresh = () => Promise.all([reload(), onChanged()])

  async function run(action: () => Promise<void>, message?: string) {
    setBusy(true)
    try {
      await action()
      if (message) toast.success(message)
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        onExpired()
        return
      }
      toast.error(errorMessage(e))
    }
    // 실패했어도 다른 사람이 바꾼 내용일 수 있어 다시 불러온다
    await refresh()
    setBusy(false)
  }

  function move(siblings: Menu[], index: number, step: 1 | -1) {
    const ids = siblings.map((menu) => menu.menuId)
    ;[ids[index], ids[index + step]] = [ids[index + step], ids[index]]
    void run(() => changeMenuOrder(siblings[index].parentId, ids))
  }

  function handleSaved(saved: string) {
    setEditing(null)
    toast.success(`${saved} 메뉴를 저장했습니다.`)
    void refresh()
  }

  function row(menu: Menu, siblings: Menu[], index: number, parent: Menu | null, childCount: number) {
    const hidden = !menu.used || parent?.used === false
    return (
      <TableRow key={menu.menuId} className={cn('hover:bg-accent', !parent && 'bg-muted/50')}>
        <TableCell className={cn(parent ? 'pl-9!' : 'font-bold', hidden && 'text-muted-foreground')}>{menu.title}</TableCell>
        <TableCell className="text-muted-foreground">{menu.path}</TableCell>
        <TableCell className={isReady(menu.path) ? undefined : 'text-muted-foreground'}>
          {/* 소메뉴가 있는 대메뉴는 첫 소메뉴로 이동하므로 화면이 없다 */}
          {childCount > 0 ? '-' : isReady(menu.path) ? '연결됨' : '준비 중'}
        </TableCell>
        <TableCell className={hidden ? 'text-muted-foreground' : undefined}>
          {!menu.used ? '숨김' : hidden ? '숨김 (상위)' : '사용'}
        </TableCell>
        <TableCell>
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`${menu.title} 위로`}
              disabled={busy || index === 0} onClick={() => move(siblings, index, -1)}>
              <ChevronUpIcon />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`${menu.title} 아래로`}
              disabled={busy || index === siblings.length - 1} onClick={() => move(siblings, index, 1)}>
              <ChevronDownIcon />
            </Button>
          </div>
        </TableCell>
        <TableCell>
          <div className="flex gap-1.5">
            <Button type="button" variant="outline" size="sm" aria-label={`${menu.title} 수정`} disabled={busy}
              onClick={() => setEditing({ menu, parent })}>수정</Button>
            {childCount === 0 && (
              <Button type="button" variant="outline" size="sm" className="text-destructive hover:text-destructive"
                aria-label={`${menu.title} 삭제`} disabled={busy} onClick={() => setDeleting(menu)}>삭제</Button>
            )}
            {!parent && (
              <Button type="button" variant="outline" size="sm" aria-label={`${menu.title}에 소메뉴 추가`} disabled={busy}
                onClick={() => setEditing({ parent: menu })}>소메뉴 추가</Button>
            )}
          </div>
        </TableCell>
      </TableRow>
    )
  }

  return (
    <>
      <PageHeader title={title}>
        <Button type="button" aria-haspopup="dialog" onClick={() => setEditing({ parent: null })}>대메뉴 추가</Button>
      </PageHeader>
      <p className="mb-3 text-sm text-muted-foreground">
        바꾼 내용은 모든 직원에게 적용됩니다. 이미 접속 중인 직원은 새로고침하면 보입니다.
      </p>
      <LoadState loading={menus === null} error={error} />
      {menus && <ListTable columns={COLUMNS} empty={tree.length > 0 ? null : '등록된 메뉴가 없습니다.'}>
        {tree.flatMap((top, i) => [
          row(top, tree, i, null, top.children.length),
          ...top.children.map((child, j) => row(child, top.children, j, top, 0)),
        ])}
      </ListTable>}
      {editing && (
        <MenuModal {...editing} topMenus={tree} onClose={() => setEditing(null)} onExpired={onExpired} onSaved={handleSaved} />
      )}
      {deleting && (
        <ConfirmDelete title={`${deleting.title} 메뉴를 삭제할까요?`}
          description="삭제하면 되돌릴 수 없습니다. 잠시 감추려면 수정에서 사용을 꺼 주세요."
          onClose={() => setDeleting(null)}
          onConfirm={() => void run(() => deleteMenu(deleting.menuId), `${deleting.title} 메뉴를 삭제했습니다.`)} />
      )}
    </>
  )
}

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  ApiError,
  errorMessage,
  getMembers,
  getMenuPermissions,
  getOrganizations,
  updateMenuPermission,
  type MenuPermission,
} from '../api'
import CheckList from '../components/CheckList'
import { FormError } from '../components/FormParts'
import LoadState from '../components/LoadState'
import PageHeader from '../components/PageHeader'
import { toRows } from '../orgTree'
import { useLoad } from '../useLoad'

type Props = {
  title: string
  /** 내 메뉴바에도 바로 반영한다. */
  onChanged: () => Promise<void>
  onExpired: () => void
}

const load = async () => {
  const [permissions, orgs, members] = await Promise.all([getMenuPermissions(), getOrganizations(), getMembers()])
  return { permissions, orgs, members }
}

/** 대메뉴 바로 아래에 그 소메뉴가 오도록 펼친다. */
const inOrder = (permissions: MenuPermission[]) =>
  permissions
    .filter((menu) => menu.parentId === null)
    .flatMap((top) => [top, ...permissions.filter((menu) => menu.parentId === top.menuId)])

export default function PermissionPage({ title, onChanged, onExpired }: Props) {
  const { data, error, reload } = useLoad(load, onExpired)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  // 저장하지 않은 변경. 다른 메뉴를 보고 와도 남아 있다
  const [drafts, setDrafts] = useState<Record<number, MenuPermission>>({})
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const menus = data ? inOrder(data.permissions) : []
  const saved = menus.find((menu) => menu.menuId === selectedId) ?? menus[0]
  const current = saved && (drafts[saved.menuId] ?? saved)
  const parent = menus.find((menu) => menu.menuId === current?.parentId)

  function change(patch: Partial<MenuPermission>) {
    setDrafts({ ...drafts, [current.menuId]: { ...current, ...patch } })
    setSaveError('')
  }

  function discard(menuId: number) {
    setDrafts((all) => Object.fromEntries(Object.entries(all).filter(([id]) => Number(id) !== menuId)))
    setSaveError('')
  }

  async function save() {
    const { menuId, restricted, orgIds, memberIds } = current
    setSaving(true)
    setSaveError('')
    try {
      await updateMenuPermission(menuId, { restricted, orgIds, memberIds })
      await reload()
      discard(menuId)
      toast.success(`${current.title} 권한을 저장했습니다.`)
      await onChanged()
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        onExpired()
        return
      }
      setSaveError(errorMessage(e))
    }
    setSaving(false)
  }

  return (
    <>
      <PageHeader title={title} />
      <LoadState loading={data === null} error={error} />
      {data && current && (
        <div className="grid items-start gap-6 border-t-2 border-foreground pt-4 md:grid-cols-[16rem_minmax(0,1fr)]">
          <ul aria-label="메뉴" className="max-h-[calc(100dvh-14rem)] overflow-y-auto border-b md:border-r md:border-b-0 md:pr-3">
            {menus.map((menu) => (
              <li key={menu.menuId}>
                <button type="button" aria-pressed={menu.menuId === current.menuId}
                  onClick={() => { setSelectedId(menu.menuId); setSaveError('') }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm -outline-offset-2 hover:bg-muted',
                    menu.parentId === null ? 'font-bold' : 'pl-7',
                    menu.menuId === current.menuId && 'bg-secondary text-primary hover:bg-secondary',
                  )}>
                  {menu.title}
                  <span className="text-xs font-normal text-muted-foreground">
                    {drafts[menu.menuId] ? '저장 안 됨' : !menu.used ? '숨김' : menu.restricted ? '지정' : '전체'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <section aria-label={`${current.title} 권한`} className="grid max-w-4xl gap-5">
            <div>
              <h2 className="text-[17px] font-bold">{parent ? `${parent.title} > ` : ''}{current.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {parent
                  ? `상위 메뉴인 ${parent.title} 권한도 있어야 쓸 수 있습니다.`
                  : menus.some((menu) => menu.parentId === current.menuId) && '이 대메뉴와 모든 소메뉴에 함께 적용됩니다.'}
              </p>
            </div>
            <fieldset className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <legend className="mb-2 text-[13px] font-semibold">쓸 수 있는 사람</legend>
              {[{ value: false, label: '전체 직원' }, { value: true, label: '지정한 조직과 직원만' }].map(({ value, label }) => (
                <label key={label} className="flex items-center gap-2">
                  <input type="radio" name="restricted" className="size-4 accent-primary" checked={current.restricted === value}
                    onChange={() => change({ restricted: value })} />
                  {label}
                </label>
              ))}
            </fieldset>
            <div className="grid gap-5 lg:grid-cols-2">
              <CheckList key={`org-${current.menuId}`} title="조직" disabled={!current.restricted} empty="등록된 조직이 없습니다. 인사관리에서 먼저 만들어 주세요."
                items={toRows(data.orgs).map((org) => ({ id: org.orgId, label: org.name, depth: org.depth }))}
                selected={current.orgIds} onChange={(orgIds) => change({ orgIds })} />
              <CheckList key={`member-${current.menuId}`} title="직원" disabled={!current.restricted} empty="등록된 직원이 없습니다."
                items={data.members.map((member) => ({ id: member.memberId, label: member.name, note: member.loginId }))}
                selected={current.memberIds} onChange={(memberIds) => change({ memberIds })} />
            </div>
            <p className="text-xs text-muted-foreground">
              조직에 준 권한은 하위 조직 직원에게도 적용됩니다. admin 계정은 항상 모든 메뉴를 쓸 수 있습니다.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
              <div className="mr-auto"><FormError message={saveError} /></div>
              <Button type="button" variant="outline" disabled={saving || !drafts[current.menuId]} onClick={() => discard(current.menuId)}>되돌리기</Button>
              <Button type="button" disabled={saving || !drafts[current.menuId]} onClick={() => void save()}>저장</Button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

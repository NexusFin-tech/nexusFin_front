import { Input } from '@/components/ui/input'
import { createMenu, updateMenu, type Menu } from '../api'
import FormModal from './FormModal'
import { Field, FormSection, Hint, Select } from './FormParts'

type Props = {
  /** 고칠 메뉴. 새로 만들 때는 없다. */
  menu?: Menu
  /** 소메뉴면 상위 대메뉴, 대메뉴면 null. */
  parent: Menu | null
  topMenus: Menu[]
  onClose: () => void
  onExpired: () => void
  onSaved: (title: string) => void
}

export default function MenuModal({ menu, parent, topMenus, onClose, onExpired, onSaved }: Props) {
  async function save(form: FormData) {
    const body = {
      parentId: parent && Number(form.get('parentId')),
      title: String(form.get('title')).trim(),
      path: String(form.get('path')).trim(),
      used: form.get('used') === 'on',
    }
    await (menu ? updateMenu(menu.menuId, body) : createMenu(body))
    onSaved(body.title)
  }

  return (
    <FormModal title={`${parent ? '소메뉴' : '대메뉴'} ${menu ? '수정' : '추가'}`} submitLabel={menu ? '저장' : '추가'}
      onClose={onClose} onExpired={onExpired} onSubmit={save}>
      <FormSection>
        {parent && (
          <Field label="상위 메뉴" htmlFor="parentId" required wide>
            <Select id="parentId" name="parentId" defaultValue={parent.menuId}>
              {topMenus.map((top) => (
                <option key={top.menuId} value={top.menuId}>{top.title}</option>
              ))}
            </Select>
          </Field>
        )}
        <Field label="메뉴명" htmlFor="title" required wide>
          <Input id="title" name="title" defaultValue={menu?.title} required maxLength={20} pattern=".*\S.*"
            title="메뉴명을 입력해 주세요" autoComplete="off" autoFocus />
        </Field>
        <Field label="주소" htmlFor="path" required wide>
          <Input id="path" name="path" defaultValue={menu?.path ?? (parent ? `${parent.path}/` : '/')} required maxLength={200}
            pattern="(/[a-z0-9]+(-[a-z0-9]+)*)+" title="/로 시작하는 영문 소문자, 숫자, 하이픈(-)"
            autoComplete="off" spellCheck={false} aria-describedby="path-hint" />
          <Hint id="path-hint">영문 소문자, 숫자, 하이픈(-). 개발된 화면의 주소와 같아야 그 화면이 열립니다.</Hint>
        </Field>
        <Field label="사용" htmlFor="used" wide>
          <label className="flex items-center gap-2">
            <input id="used" name="used" type="checkbox" defaultChecked={menu?.used ?? true} className="size-4 accent-primary" />
            메뉴에 표시 (끄면 아무도 쓸 수 없습니다)
          </label>
        </Field>
      </FormSection>
    </FormModal>
  )
}

import { CircleUserRoundIcon, LogOutIcon, PanelLeftIcon, PanelTopIcon, TimerResetIcon, UserRoundIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { Member } from '../api'
import type { MenuLayout } from '../menuLayout'
import RemainingTime from './RemainingTime'

export type UserMenuProps = {
  member: Member
  expiresAt: number
  layout: MenuLayout
  onLayoutChange: (layout: MenuLayout) => void
  onExtend: () => void
  onLogout: () => void
}

type Props = UserMenuProps & { side: 'top' | 'bottom'; className?: string }

export default function UserMenu({ member, expiresAt, layout, onLayoutChange, onExtend, onLogout, side, className }: Props) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" className={cn('px-2.5', className)}>
          <CircleUserRoundIcon />
          <span className="truncate font-bold">{member.loginId}</span>
          <span className="text-[13px] font-normal text-muted-foreground">
            <span className="sr-only">남은 시간 </span>
            <RemainingTime expiresAt={expiresAt} />
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align={side === 'bottom' ? 'end' : 'start'} className="w-64 p-1.5">
        <DropdownMenuLabel className="px-2.5 py-2">
          <p className="text-[15px] font-bold text-foreground">{member.name}</p>
          <p className="mt-0.5 text-[13px] font-normal text-muted-foreground">{member.loginId}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <p className="flex items-baseline justify-between px-2.5 pt-2 pb-1 text-sm">
          남은 시간
          <span className="text-lg font-bold">
            <RemainingTime expiresAt={expiresAt} />
          </span>
        </p>
        {/* 새로 시작된 시간을 바로 볼 수 있게 메뉴를 닫지 않는다 */}
        <DropdownMenuItem
          className="text-primary focus:text-primary"
          onSelect={(event) => {
            event.preventDefault()
            onExtend()
          }}
        >
          <TimerResetIcon />
          시간 초기화
        </DropdownMenuItem>
        <DropdownMenuSeparator className="max-md:hidden" />
        {/* 좁은 화면에서는 항상 상단 메뉴를 쓴다 */}
        <div className="max-md:hidden">
          <DropdownMenuLabel className="px-2.5 pt-2 pb-1 text-xs text-muted-foreground">메뉴 위치</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={layout} onValueChange={(value) => onLayoutChange(value as MenuLayout)}>
            <DropdownMenuRadioItem value="top" className="gap-2 px-2.5 py-2">
              <PanelTopIcon />
              상단 메뉴
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="side" className="gap-2 px-2.5 py-2">
              <PanelLeftIcon />
              왼쪽 사이드바
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/my-info">
            <UserRoundIcon />
            내 정보
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onLogout}>
          <LogOutIcon />
          로그아웃
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

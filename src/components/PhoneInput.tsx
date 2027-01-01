import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { Input } from '@/components/ui/input'
import { formatPhone } from '../format'

const PARTS = [
  { label: '휴대폰 앞자리', max: 3, pattern: '01[016789]', placeholder: '010', title: '010, 011, 016~019 중 하나' },
  { label: '휴대폰 중간자리', max: 4, pattern: '[0-9]{3,4}', placeholder: '1234', title: '숫자 3~4자리' },
  { label: '휴대폰 뒷자리', max: 4, pattern: '[0-9]{4}', placeholder: '5678', title: '숫자 4자리' },
]

function split(phone: string) {
  const parts = formatPhone(phone.replace(/\D/g, '')).split('-')
  return parts.length === 3 ? parts : null
}

/** 휴대폰 번호를 세 칸으로 나눠 받고, 폼에는 name="phone" 하나로 합쳐 보낸다. */
export default function PhoneInput({ id, defaultValue = '' }: { id: string; defaultValue?: string }) {
  const [parts, setParts] = useState(() => split(defaultValue) ?? ['010', '', ''])
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  function handleChange(index: number, value: string) {
    const digits = value.replace(/\D/g, '').slice(0, PARTS[index].max)
    setParts(parts.map((part, i) => (i === index ? digits : part)))
    // 칸을 다 채우면 다음 칸으로 넘어간다
    if (digits.length === PARTS[index].max && digits.length > parts[index].length) inputs.current[index + 1]?.select()
  }

  function handleKeyDown(index: number, event: KeyboardEvent) {
    if (event.key === 'Backspace' && parts[index] === '' && index > 0) {
      event.preventDefault()
      inputs.current[index - 1]?.focus()
    }
  }

  // 전체 번호를 붙여넣으면 세 칸에 나눠 넣는다
  function handlePaste(event: ClipboardEvent) {
    const pasted = split(event.clipboardData.getData('text'))
    if (!pasted) return
    event.preventDefault()
    setParts(pasted)
    inputs.current[2]?.focus()
  }

  return (
    <div role="group" aria-label="휴대폰" className="flex items-center gap-1.5">
      {PARTS.map((part, index) => (
        <div key={part.label} className="contents">
          {index > 0 && <span className="text-muted-foreground" aria-hidden="true">-</span>}
          <Input
            ref={(element) => {
              inputs.current[index] = element
            }}
            id={index === 0 ? id : undefined}
            aria-label={part.label}
            className="px-1 text-center tabular-nums"
            type="tel"
            inputMode="numeric"
            autoComplete="off"
            required
            pattern={part.pattern}
            placeholder={part.placeholder}
            title={part.title}
            value={parts[index]}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
          />
        </div>
      ))}
      <input type="hidden" name="phone" value={parts.join('-')} />
    </div>
  )
}

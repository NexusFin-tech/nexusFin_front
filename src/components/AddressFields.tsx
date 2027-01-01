import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Member } from '../api'
import { searchAddress } from '../postcode'
import { Field } from './FormParts'

export default function AddressFields({ member }: { member?: Member }) {
  const [zipCode, setZipCode] = useState(member?.zipCode ?? '')
  const [address, setAddress] = useState(member?.address ?? '')
  const detail = useRef<HTMLInputElement>(null)

  async function handleSearch() {
    try {
      await searchAddress((result) => {
        setZipCode(result.zonecode)
        setAddress(result.address)
        detail.current?.focus()
      })
    } catch {
      toast.error('주소 검색을 열지 못했습니다. 직접 입력해 주세요.')
    }
  }

  return (
    <Field label="주소" htmlFor="zipCode" wide>
      <div className="flex gap-1.5">
        <Input id="zipCode" name="zipCode" aria-label="우편번호" placeholder="우편번호" className="w-28" value={zipCode}
          autoComplete="off" maxLength={10} onChange={(event) => setZipCode(event.target.value)} />
        <Button type="button" variant="outline" onClick={handleSearch}>주소 검색</Button>
      </div>
      <Input name="address" aria-label="주소" placeholder="주소" value={address} autoComplete="off" maxLength={200}
        onChange={(event) => setAddress(event.target.value)} />
      <Input ref={detail} id="addressDetail" name="addressDetail" aria-label="상세주소" placeholder="상세주소"
        defaultValue={member?.addressDetail ?? ''} autoComplete="off" maxLength={200} />
    </Field>
  )
}

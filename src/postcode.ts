// 카카오(다음) 우편번호 서비스. 키 없이 무료로 쓸 수 있고, 검색 버튼을 처음 누를 때만 스크립트를 불러온다.
const SCRIPT_URL = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'

export type PostcodeResult = { zonecode: string; address: string }

type PostcodeConstructor = new (options: { oncomplete: (result: PostcodeResult) => void }) => { open: () => void }

declare global {
  interface Window {
    daum?: { Postcode?: PostcodeConstructor }
  }
}

let loading: Promise<void> | undefined

function load() {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      loading = undefined // 다음에 누르면 다시 시도한다
      reject(new Error('postcode script failed to load'))
    }
    document.head.append(script)
  })
  return loading
}

export async function searchAddress(oncomplete: (result: PostcodeResult) => void) {
  await load()
  if (!window.daum?.Postcode) throw new Error('postcode service is unavailable')
  new window.daum.Postcode({ oncomplete }).open()
}

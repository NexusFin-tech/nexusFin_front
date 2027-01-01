// 화면이 만들어진 업무. 나머지 메뉴는 준비 중으로 표시한다.
export const isReady = (path: string) => path.startsWith('/hr')

// 상단 메뉴와 하위 항목. 여기를 바꾸면 메뉴바와 페이지 주소에 함께 반영된다.
export const menus = [
  {
    title: '대출심사',
    path: '/loan-review',
    children: [
      { title: '대출심사 1', path: '/loan-review/1' },
      { title: '대출심사 2', path: '/loan-review/2' },
      { title: '대출심사 3', path: '/loan-review/3' },
    ],
  },
  {
    title: '채권현황',
    path: '/receivables',
    children: [
      { title: '채권현황 1', path: '/receivables/1' },
      { title: '채권현황 2', path: '/receivables/2' },
      { title: '채권현황 3', path: '/receivables/3' },
    ],
  },
  {
    title: '거래관리',
    path: '/transactions',
    children: [
      { title: '거래관리 1', path: '/transactions/1' },
      { title: '거래관리 2', path: '/transactions/2' },
      { title: '거래관리 3', path: '/transactions/3' },
    ],
  },
  {
    title: '법착관리',
    path: '/legal',
    children: [
      { title: '법착관리 1', path: '/legal/1' },
      { title: '법착관리 2', path: '/legal/2' },
      { title: '법착관리 3', path: '/legal/3' },
    ],
  },
  {
    title: '공지사항',
    path: '/notices',
    children: [
      { title: '공지사항 1', path: '/notices/1' },
      { title: '공지사항 2', path: '/notices/2' },
      { title: '공지사항 3', path: '/notices/3' },
    ],
  },
  {
    title: '인사관리',
    path: '/hr',
    children: [
      { title: '인사관리 리스트', path: '/hr/list' },
      { title: '직원 등록', path: '/hr/new' },
    ],
  },
]

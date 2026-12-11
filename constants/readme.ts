export const SHORTCUTS = [
  { icon: "⌨️", key: "Esc", desc: "활성 창 닫기" },
  { icon: "⌨️", key: "Ctrl + Enter", desc: "활성 창 최대화 또는 복원 (Mac: Cmd + Enter)" },
  { icon: "🖱️", key: "타이틀바 더블클릭", desc: "창 최대화 또는 복원" },
];

export const WINDOW_OPS = [
  { icon: "🖱️", action: "타이틀바 드래그", desc: "창을 원하는 위치로 이동" },
  { icon: "↔️", action: "가장자리 드래그", desc: "창 크기 조절 (데스크톱 전용)" },
  { icon: "➖", action: "_ 버튼", desc: "창을 작업 표시줄로 최소화" },
  { icon: "⬜", action: "□ 버튼", desc: "창 최대화 또는 복원" },
  { icon: "✖️", action: "✕ 버튼", desc: "창 닫기" },
  { icon: "🖱️", action: "작업 표시줄 버튼 클릭", desc: "최소화된 창 복원 또는 활성 창 최소화" },
];

export const DESKTOP_OPS = [
  { icon: "🖱️", action: "아이콘 더블클릭", desc: "앱 창 열기" },
  { icon: "✋", action: "아이콘 드래그", desc: "아이콘 위치 변경 및 저장 (새로 고침 후에도 localStorage에서 복원)" },
  { icon: "🪟", action: "시작 버튼", desc: "시작 메뉴에서 모든 앱 열기" },
  { icon: "🖱️", action: "배경 우클릭", desc: "바로 가기, 아이콘 정렬, 화면 보호기 미리 보기" },
  { icon: "🖱️", action: "아이콘·작업 표시줄 우클릭 (모바일은 길게 누르기)", desc: "창 열기·최소화·닫기 메뉴" },
];

export const GIMMICKS = [
  {
    icon: "🚀",
    title: "부팅 화면",
    desc: "처음 접속하면 Windows 95 스타일의 부팅 애니메이션이 재생된다. 화면을 클릭하면 건너뛸 수 있다.",
  },
  {
    icon: "🌌",
    title: "시차 우주 배경",
    desc: "Three.js로 구현한 4단계 시차 별자리 배경이다. 데스크톱에서는 마우스를 움직이면 별이 단계마다 다른 속도로 움직인다. 모바일에서는 기기를 기울이면 별이 움직인다.",
  },
  {
    icon: "👁️",
    title: "방문자 수 카운터",
    desc: "오른쪽 아래 시스템 트레이에 오늘 방문자 수와 누적 방문자 수를 표시한다. 방문자 수는 Firebase Firestore로 집계한다.",
  },
  {
    icon: "💾",
    title: "아이콘 위치 저장",
    desc: "데스크톱 아이콘을 드래그하면 새 위치를 localStorage에 저장한다. 새로 고침하면 저장한 위치에 아이콘을 표시한다.",
  },
  {
    icon: "🪟",
    title: "창 계단식 배치",
    desc: "앱을 여러 개 열면 창을 20px씩 어긋나게 배치한다. Windows 95의 캐스케이드(cascade) 동작을 재현했다.",
  },
  {
    icon: "📐",
    title: "반응형 레이아웃",
    desc: "모바일에서는 창이 항상 전체 화면으로 열린다.",
  },
];


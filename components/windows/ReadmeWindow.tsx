"use client";

import { Win95Section, Win95StatusBar } from "../ui";
import { useVisibleWindowConfigs } from "@/hooks/useVisibleWindowConfigs";
import { APP } from "@/constants/app";

const SHORTCUTS = [
  { icon: "⌨️", key: "Esc", desc: "활성 창 닫기" },
  { icon: "⌨️", key: "Ctrl + Enter", desc: "활성 창 최대화 또는 복원 (Mac: Cmd + Enter)" },
  { icon: "🖱️", key: "타이틀바 더블클릭", desc: "창 최대화 또는 복원" },
];

const WINDOW_OPS = [
  { icon: "🖱️", action: "타이틀바 드래그", desc: "창을 원하는 위치로 이동" },
  { icon: "↔️", action: "가장자리 드래그", desc: "창 크기 조절 (데스크톱 전용)" },
  { icon: "➖", action: "_ 버튼", desc: "창을 작업 표시줄로 최소화" },
  { icon: "⬜", action: "□ 버튼", desc: "창 최대화 또는 복원" },
  { icon: "✖️", action: "✕ 버튼", desc: "창 닫기" },
  { icon: "🖱️", action: "작업 표시줄 버튼 클릭", desc: "최소화된 창 복원 또는 활성 창 최소화" },
];

const DESKTOP_OPS = [
  { icon: "🖱️", action: "아이콘 더블클릭", desc: "앱 창 열기" },
  { icon: "✋", action: "아이콘 드래그", desc: "아이콘 위치 변경 및 저장 (새로 고침 후에도 localStorage에서 복원)" },
  { icon: "🪟", action: "시작 버튼", desc: "시작 메뉴에서 모든 앱 열기" },
  { icon: "🖱️", action: "배경 우클릭", desc: "바로 가기, 아이콘 정렬, 화면 보호기 미리 보기" },
  { icon: "🖱️", action: "아이콘·작업 표시줄 우클릭 (모바일은 길게 누르기)", desc: "창 열기·최소화·닫기 메뉴" },
];

const GIMMICKS = [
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

// ── 컴포넌트 ──
export default function ReadmeWindow() {
  const visibleConfigs = useVisibleWindowConfigs();

  return (
    <div className="flex flex-col h-full text-system-body">
      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-white p-4">
        {/* Header */}
        <div className="border-b-2 border-blue-900 pb-3 mb-4">
          <p className="font-bold text-blue-900" style={{ fontSize: "1.1em" }}>
            🖥️ {APP.NAME} {APP.VERSION} - 사용 설명서
          </p>
          <p className="text-system-caption text-gray-500 mt-0.5">이 포트폴리오에 숨겨진 기믹들을 소개합니다</p>
        </div>

        {/* Desktop operations */}
        <Win95Section icon="🗂️" title="데스크톱 조작">
          {DESKTOP_OPS.map(({ icon, action, desc }) => (
            <div key={action} className="flex items-start gap-2 mb-3">
              <span className="shrink-0 leading-tight">{icon}</span>
              <p className="leading-snug">
                <span className="font-bold">{action}</span>
                <br />
                <span className="text-system-caption text-gray-700">{desc}</span>
              </p>
            </div>
          ))}
        </Win95Section>

        {/* Keyboard shortcuts */}
        <Win95Section icon="⌨️" title="키보드 단축키">
          {SHORTCUTS.map(({ icon, key, desc }) => (
            <div key={key} className="flex items-start gap-2 mb-3">
              <span className="shrink-0 leading-tight">{icon}</span>
              <p className="leading-snug">
                <span className="font-bold">{key}</span>
                <br />
                <span className="text-system-caption text-gray-700">{desc}</span>
              </p>
            </div>
          ))}
        </Win95Section>

        {/* Window operations */}
        <Win95Section icon="🪟" title="창 조작">
          {WINDOW_OPS.map(({ icon, action, desc }) => (
            <div key={action} className="flex items-start gap-2 mb-3">
              <span className="shrink-0 leading-tight">{icon}</span>
              <p className="leading-snug">
                <span className="font-bold">{action}</span>
                <br />
                <span className="text-system-caption text-gray-700">{desc}</span>
              </p>
            </div>
          ))}
        </Win95Section>

        {/* Hidden gimmicks */}
        <Win95Section icon="✨" title="기타">
          {GIMMICKS.map(({ icon, title, desc }) => (
            <div key={title} className="flex items-start gap-2 mb-3">
              <span className="shrink-0 leading-tight">{icon}</span>
              <p className="leading-snug">
                <span className="font-bold">{title}</span>
                <br />
                <span className="text-system-caption text-gray-700">{desc}</span>
              </p>
            </div>
          ))}
        </Win95Section>

        {/* Apps */}
        <Win95Section icon="📱" title="앱 목록">
          {visibleConfigs.filter((c) => c.readmeDesc !== undefined).map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.id} className="flex items-start gap-2 mb-3">
                <Icon className="shrink-0 w-4 h-4 mt-0.5" />
                <p className="leading-snug">
                  <span className="font-bold">{c.label}</span>
                  <br />
                  <span className="text-system-caption text-gray-700">{c.readmeDesc}</span>
                </p>
              </div>
            );
          })}
        </Win95Section>
      </div>

      <Win95StatusBar>
        <span>도움말 뷰어 1.0 - {APP.NAME} {APP.VERSION}</span>
      </Win95StatusBar>
    </div>
  );
}

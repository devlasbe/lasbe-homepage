"use client";

import { Win95Section, Win95StatusBar } from "../ui";
import { useVisibleWindowConfigs } from "@/hooks/useVisibleWindowConfigs";
import { APP } from "@/constants/app";
import { SHORTCUTS, WINDOW_OPS, DESKTOP_OPS, GIMMICKS } from "@/constants/readme";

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
          <p className="text-system-caption text-gray-700 mt-0.5">이 포트폴리오에 숨겨진 기믹들을 소개합니다</p>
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
                <Icon aria-hidden="true" className="shrink-0 w-4 h-4 mt-0.5" />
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

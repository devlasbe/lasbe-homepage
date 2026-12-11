"use client";

import { useEffect } from "react";
import { getTopWindow, useWindowManager } from "@/hooks/useWindowManager";

export function useKeyboardShortcuts() {
  const { windows, closeWindow, maximizeWindow } = useWindowManager();

  useEffect(function registerWindowShortcuts() {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 입력 필드 안에서는 단축키 비활성화
      if (!(e.target instanceof HTMLElement)) return;
      const target = e.target;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;
      if (isTyping) return;

      // 활성 창 (최상단 비최소화 창)
      const activeWindow = getTopWindow(windows);

      if (!activeWindow) return;

      // Escape — 창 닫기 (플랫폼/브라우저 무관)
      if (e.key === "Escape") {
        const content = target.closest("[data-window-content]");
        const interactive = target.closest("button, a, input, textarea, select, [contenteditable=true], [role=button]");
        if (content && interactive) return;
        e.preventDefault();
        closeWindow(activeWindow.id);
        return;
      }

      // Ctrl+Enter / Cmd+Enter — 최대화/복원 토글
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        maximizeWindow(activeWindow.id);
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [windows, closeWindow, maximizeWindow]);
}

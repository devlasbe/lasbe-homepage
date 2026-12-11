"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ICON_SIZE } from "@/constants/iconSizes";
import type { WindowType } from "@/components/contexts/windowContext";
import { useLongPress } from "@/hooks/useLongPress";
import { useStartMenuContext } from "@/components/contexts/startMenuContext";
import { getTopWindow, useWindowManager } from "@/hooks/useWindowManager";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import SystemTray from "./SystemTray";
import StartMenu from "./StartMenu";

type TaskbarPropsType = { onMenu: (x: number, y: number, win: WindowType) => void };
type TaskbarWindowButtonPropsType = { win: WindowType; active: boolean; onClick: () => void; onMenu: TaskbarPropsType["onMenu"] };

function TaskbarWindowButton({ win, active, onClick, onMenu }: TaskbarWindowButtonPropsType) {
  const longPress = useLongPress((x, y) => onMenu(x, y, win));
  return (
    <button data-taskbar-window-id={win.id}
      className={`flex items-center gap-1 px-2 h-8 text-system-ui max-w-[140px] min-w-[80px] truncate flex-shrink-0 select-none ${active ? "win95-sunken" : "win95-raised"} bg-gray-300`}
      style={{ WebkitTouchCallout: "none" }}
      onTouchStart={longPress.onTouchStart} onTouchMove={longPress.onTouchMove}
      onTouchEnd={longPress.onTouchEnd} onTouchCancel={longPress.onTouchCancel} onClickCapture={longPress.onClickCapture}
      onPointerDown={longPress.onPointerDown} onContextMenu={longPress.onContextMenu}
      onClick={onClick}>
      <win.icon aria-hidden="true" style={{ width: ICON_SIZE.SMALL, height: ICON_SIZE.SMALL, display: "block", flexShrink: 0 }} />
      <span className="truncate">{win.title}</span>
    </button>
  );
}

export default function Taskbar({ onMenu }: TaskbarPropsType) {
  const { isStartMenuOpen, setIsStartMenuOpen } = useStartMenuContext();
  const { windows, focusWindow, minimizeWindow, restoreWindow, closeWindow } = useWindowManager();
  const { isMobile } = useBreakpoint();
  const [isWindowListOpen, setIsWindowListOpen] = useState(false);
  const windowListRef = useRef<HTMLDivElement>(null);
  const windowButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(function closeWindowListOnOutsidePointer() {
    if (isWindowListOpen === false) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && windowListRef.current?.contains(event.target) === false) setIsWindowListOpen(false);
    };
    windowListRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [isWindowListOpen]);

  useEffect(function closeWindowListWhenWindowsAreRemoved() {
    if (windows.length <= 1) setIsWindowListOpen(false);
  }, [windows.length]);

  const activeWindow = getTopWindow(windows) ?? (isMobile ? windows[windows.length - 1] : undefined);
  const activeWindowId = activeWindow?.id ?? null;
  const longPress = useLongPress((x, y) => {
    if (activeWindow) onMenu(x, y, activeWindow);
  });

  const handleTaskbarButtonClick = (id: string) => {
    const win = windows.find((w) => w.id === id);
    if (!win) return;
    if (win.state === "minimized") {
      restoreWindow(id);
    } else if (win.id === activeWindowId) {
      minimizeWindow(id);
    } else {
      focusWindow(id);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-12 win95-raised bg-gray-300 flex items-center px-1 gap-1 z-[9999]">
      {/* Start Button */}
      <div className="relative flex-shrink-0">
        <button
          className={`flex items-center gap-1 px-2 h-10 font-bold text-system-ui-md min-w-[70px] ${
            isStartMenuOpen ? "win95-sunken" : "win95-raised"
          } bg-gray-300`}
          aria-expanded={isStartMenuOpen}
          aria-haspopup="menu"
          onClick={() => setIsStartMenuOpen((prev) => !prev)}
        >
          <Image src="/lasbe_character.jpg" alt="" width={20} height={20} className="rounded-sm object-cover flex-shrink-0" />
          <span>시작</span>
        </button>
        <StartMenu />
      </div>

      {/* Separator */}
      <div className="w-px h-8 bg-gray-500 mx-1 flex-shrink-0" />

      {isMobile ? (
        /* 모바일: 뒤로가기 버튼 + 활성 윈도우 제목 */
        <div ref={windowListRef} className="relative flex items-center flex-1 min-w-0 gap-2">
          {activeWindow && (
            <>
              <button
                className="win95-raised bg-gray-300 px-3 h-8 text-system-ui-md flex-shrink-0"
                onClick={() => closeWindow(activeWindow.id)}
              >
                ← 뒤로
              </button>
              <button ref={windowButtonRef} type="button" aria-haspopup={windows.length > 1 ? "menu" : undefined} aria-expanded={isWindowListOpen && windows.length > 1}
                onClick={() => {
                  if (windows.length > 1) setIsWindowListOpen((open) => open === false);
                  else if (activeWindow.state === "minimized") restoreWindow(activeWindow.id);
                }}
                className="flex items-center gap-1 flex-1 min-w-0 truncate text-system-ui text-center select-none"
                style={{ WebkitTouchCallout: "none" }}
                onTouchStart={longPress.onTouchStart} onTouchMove={longPress.onTouchMove}
                onTouchEnd={longPress.onTouchEnd} onTouchCancel={longPress.onTouchCancel} onClickCapture={longPress.onClickCapture}
                onPointerDown={longPress.onPointerDown} onContextMenu={longPress.onContextMenu}>
                <activeWindow.icon aria-hidden="true" style={{ width: ICON_SIZE.SMALL, height: ICON_SIZE.SMALL, display: "block", flexShrink: 0 }} />
                <span className="truncate">{activeWindow.title}</span>
              </button>
              {isWindowListOpen && windows.length > 1 && <div role="menu" className="absolute bottom-10 left-0 right-0 max-h-[60dvh] overflow-y-auto win95-raised bg-gray-300 shadow-lg"
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    setIsWindowListOpen(false);
                    windowButtonRef.current?.focus();
                    return;
                  }
                  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                  event.preventDefault();
                  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
                  const index = buttons.findIndex((button) => button === document.activeElement);
                  const offset = event.key === "ArrowDown" ? 1 : -1;
                  buttons[(index + offset + buttons.length) % buttons.length]?.focus();
                }}>
                {windows.map((win) => <button key={win.id} role="menuitem" aria-current={win.id === activeWindowId ? "true" : undefined} className="flex w-full items-center gap-2 px-3 py-2 text-left text-system-body hover:bg-blue-900 hover:text-white"
                  onClick={() => {
                    if (win.state === "minimized") restoreWindow(win.id);
                    else focusWindow(win.id);
                    setIsWindowListOpen(false);
                  }}>
                  <win.icon aria-hidden="true" style={{ width: ICON_SIZE.SMALL, height: ICON_SIZE.SMALL, flexShrink: 0 }} />
                  <span className="truncate">{win.title}</span>
                </button>)}
              </div>}
            </>
          )}
        </div>
      ) : (
        /* 데스크톱/태블릿: 열린 윈도우 버튼 목록 */
        <div className="flex gap-1 flex-1 overflow-hidden">
          {windows.map((win) => {
            const isActive = win.id === activeWindowId;
            return (
              <TaskbarWindowButton key={win.id} win={win} active={isActive} onMenu={onMenu}
                onClick={() => handleTaskbarButtonClick(win.id)} />
            );
          })}
        </div>
      )}

      {/* System Tray */}
      <SystemTray />
    </div>
  );
}

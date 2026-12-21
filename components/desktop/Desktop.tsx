"use client";

import { createRef, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import Draggable, { type DraggableEvent, type DraggableData } from "react-draggable";
import { createWindow, DEFAULT_VIEWPORT, DEFAULT_Z_INDEX, getResponsiveLayout, getViewport, useWindowManager } from "@/hooks/useWindowManager";
import { useWindowHistory } from "@/hooks/useWindowHistory";
import { WindowProvider, useWindowContext } from "@/components/contexts/windowContext";
import { usePathname } from "next/navigation";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useScreenSaver } from "@/hooks/useScreenSaver";
import { getDefaultPosition, useIconPositions } from "@/hooks/useIconPositions";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useVisibleWindowConfigs } from "@/hooks/useVisibleWindowConfigs";
import BootScreen from "./BootScreen";
import { PUBLIC_WINDOW_CONFIGS, VISIBLE_WINDOW_CONFIGS } from "@/constants/windowConfigs";
import DesktopIcon from "./DesktopIcon";
import DesktopContextMenu from "./DesktopContextMenu";
import type { ContextMenuItemType } from "./DesktopContextMenu";
import type { WindowConfigType } from "@/constants/windowConfigs";
import type { WindowType } from "@/components/contexts/windowContext";
import { DESKTOP_LINKS, MENU_LABELS, WINDOW_LINKS } from "@/constants/contextMenu";
import Window from "./Window";
import Taskbar from "./Taskbar";
import SpaceBackground from "./SpaceBackground";
import CrtOverlay from "./CrtOverlay";
import { useOpenWindow } from "@/hooks/useOpenWindow";
import WindowTransitionOverlay from "./WindowTransitionOverlay";

type ContextMenuStateType = { x: number; y: number; items: ContextMenuItemType[] };
type LiveDragPositionType = { id: string; x: number; y: number };

const WARP_DESKTOP_MS = 900;
const WARP_MOBILE_MS = 400;

// id별 nodeRef를 Record로 관리
const iconNodeRefs: Record<string, RefObject<HTMLDivElement | null>> = Object.fromEntries(
  VISIBLE_WINDOW_CONFIGS.map((cfg) => [cfg.id, createRef<HTMLDivElement>()])
);

const PUBLIC_WINDOW_IDS = new Set(PUBLIC_WINDOW_CONFIGS.map((cfg) => cfg.id));
const getIconHref = (id: string) => (PUBLIC_WINDOW_IDS.has(id) ? `/${id}` : undefined);

function buildInitialWindows(pathname: string) {
  const id = pathname.split("/")[1];
  const config = PUBLIC_WINDOW_CONFIGS.find((item) => item.id === id);
  if (!config) return [];
  const win = createWindow(config, {
    openCount: 0,
    zIndex: DEFAULT_Z_INDEX + 1,
    historyIdx: 0,
    viewport: DEFAULT_VIEWPORT,
  });
  return [win];
}

export default function Desktop() {
  const pathname = usePathname();
  const [initialWindows] = useState(() => buildInitialWindows(pathname));
  return (
    <WindowProvider initialWindows={initialWindows}>
      <DesktopContent />
    </WindowProvider>
  );
}

function DesktopContent() {
  const { windows, closeWindow, minimizeWindow, maximizeWindow, restoreWindow, cascadeWindows } = useWindowManager();
  const { setWindows } = useWindowContext();
  useWindowHistory();
  useEffect(function adjustInitialWindowLayout() {
    const viewport = getViewport();
    setWindows((previous) => {
      const updated = previous.map((win) => ({ ...win, ...getResponsiveLayout(win.size, viewport) }));
      return updated;
    });
  }, [setWindows]);
  const [isBootComplete, setIsBootComplete] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuStateType | null>(null);
  const [liveDragPos, setLiveDragPos] = useState<LiveDragPositionType | null>(null);
  const { isMobile } = useBreakpoint();
  const reducedMotion = useReducedMotion();
  const { active: screenSaverActive, preview: previewScreenSaver } = useScreenSaver(isBootComplete && !isMobile && !reducedMotion);
  const warpStrengthRef = useRef(0);
  useEffect(function syncScreenSaverWarp() {
    warpStrengthRef.current = screenSaverActive ? 1 : 0;
  }, [screenSaverActive]);
  const warpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(function clearWarpTimer() {
    return () => {
      if (warpTimerRef.current) clearTimeout(warpTimerRef.current);
    };
  }, []);
  const startWarp = () => {
    if (reducedMotion) return;
    if (warpTimerRef.current) clearTimeout(warpTimerRef.current);
    warpStrengthRef.current = 1;
    warpTimerRef.current = setTimeout(() => {
      warpStrengthRef.current = 0;
    }, isMobile ? WARP_MOBILE_MS : WARP_DESKTOP_MS);
  };
  const { getPosition, updatePosition, resetPositions, isReady, windowHeight } = useIconPositions();
  useKeyboardShortcuts();
  // 아이콘 id별 드래그 발생 여부 추적 (re-render 없이 관리)
  const draggedRef = useRef<Set<string>>(new Set());

  const visibleConfigs = useVisibleWindowConfigs();

  const openConfig = useOpenWindow();

  const openNamedWindow = (id: string) => {
    const config = visibleConfigs.find((item) => item.id === id);
    if (config) openConfig(config);
  };

  const openExternal = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const showDesktopMenu = (x: number, y: number) => {
    const items: ContextMenuItemType[] = [
      { label: MENU_LABELS.refresh, action: () => window.location.reload() },
      { label: MENU_LABELS.arrange, action: () => { resetPositions(); setLiveDragPos(null); } },
      ...(isMobile === false ? [{ label: MENU_LABELS.cascade, action: cascadeWindows, disabled: windows.every((win) => win.state === "minimized") }] : []),
      { label: MENU_LABELS.preview, action: previewScreenSaver, disabled: reducedMotion, separatorBefore: true },
      ...DESKTOP_LINKS.map((link, index) => ({
        label: link.label,
        action: () => openExternal(link.href),
        separatorBefore: index === 0,
      })),
      { label: MENU_LABELS.properties, action: () => openNamedWindow("settings"), separatorBefore: true },
    ];
    setContextMenu({ x, y, items });
  };

  const showIconMenu = (config: WindowConfigType, x: number, y: number, element: HTMLElement) => {
    const links = WINDOW_LINKS[config.id];
    const items: ContextMenuItemType[] = [
      { label: MENU_LABELS.open, action: () => openConfig(config, element) },
    ];
    if (links?.site) {
      const url = links.site;
      items.push({ label: MENU_LABELS.site, action: () => openExternal(url), separatorBefore: true });
    }
    if (links?.github) {
      const url = links.github;
      items.push({ label: MENU_LABELS.github, action: () => openExternal(url), separatorBefore: !links.site });
    }
    items.push({ label: MENU_LABELS.properties, action: () => openNamedWindow("readme"), separatorBefore: true });
    setContextMenu({ x, y, items });
  };

  const showWindowMenu = (x: number, y: number, win: WindowType) => {
    const items: ContextMenuItemType[] = [
      ...(!isMobile ? [{ label: MENU_LABELS.restore, disabled: win.state === "normal", action: () => {
        if (win.state === "maximized") maximizeWindow(win.id);
        else restoreWindow(win.id);
      } }] : []),
      { label: MENU_LABELS.minimize, disabled: win.state === "minimized", action: () => minimizeWindow(win.id) },
      ...(!isMobile ? [{ label: MENU_LABELS.maximize, disabled: win.state === "maximized", action: () => {
        if (win.state === "minimized") restoreWindow(win.id);
        maximizeWindow(win.id);
      } }] : []),
      { label: MENU_LABELS.close, action: () => closeWindow(win.id), separatorBefore: true },
    ];
    setContextMenu({ x, y, items });
  };

  function getCurrentPos(id: string, index: number) {
    if (liveDragPos?.id === id) return { x: liveDragPos.x, y: liveDragPos.y };
    return getPosition(id, index);
  }

  return (
    <div className="flex flex-col w-full h-dvh overflow-hidden">
      {/* Desktop area */}
      <div
        className="relative flex-1 bg-black overflow-hidden"
        onContextMenu={(e) => {
          if (isMobile) return;
          e.preventDefault();
          showDesktopMenu(e.clientX, e.clientY);
        }}
      >
        {/* 우주 배경 — 최하단 레이어 */}
        <SpaceBackground warpStrengthRef={warpStrengthRef} />
        <div className={`absolute inset-0 transition-opacity duration-500 ${screenSaverActive ? "opacity-0 pointer-events-none" : "opacity-100"}`} inert={screenSaverActive}>
        {/* 모바일: 기존 중앙 그리드 레이아웃 유지 */}
        {isMobile && (
          <div className="absolute inset-0 flex flex-wrap justify-center content-start gap-6 pt-10 px-6">
            {visibleConfigs.map((cfg) => (
              <DesktopIcon
                key={cfg.id}
                href={getIconHref(cfg.id)}
                icon={cfg.icon}
                label={cfg.label}
                onMenu={(x, y, element) => showIconMenu(cfg, x, y, element)}
                onDoubleClick={(element) => {
                  openConfig(cfg, element);
                }}
              />
            ))}
          </div>
        )}

        {/* 서버 첫 렌더: 부팅 화면 아래에 기본 위치로 아이콘을 그려 서버 HTML에 담는다 (준비되면 아래 Draggable로 교체) */}
        {!isMobile && !isReady && visibleConfigs.map((cfg, index) => {
          const { x, y } = getDefaultPosition(index, DEFAULT_VIEWPORT.height);
          return (
            <div key={cfg.id} className="absolute" style={{ transform: `translate(${x}px,${y}px)` }}>
              <DesktopIcon
                href={getIconHref(cfg.id)}
                icon={cfg.icon}
                label={cfg.label}
                onMenu={(menuX, menuY, element) => showIconMenu(cfg, menuX, menuY, element)}
                onDoubleClick={(element) => openConfig(cfg, element)}
              />
            </div>
          );
        })}

        {/* 태블릿/데스크톱: 절대 좌표 + Draggable */}
        {!isMobile && isReady && (
          <>
            {visibleConfigs.map((cfg, index) => {
              const nodeRef = iconNodeRefs[cfg.id];
              return (
                <Draggable
                  key={`${cfg.id}-${windowHeight}`}
                  nodeRef={nodeRef}
                  bounds="parent"
                  position={getCurrentPos(cfg.id, index)}
                  onStart={(_e: DraggableEvent, _data: DraggableData) => {
                    draggedRef.current.delete(cfg.id);
                  }}
                  onDrag={(_e: DraggableEvent, data: DraggableData) => {
                    draggedRef.current.add(cfg.id);
                    setLiveDragPos({ id: cfg.id, x: data.x, y: data.y });
                  }}
                  onStop={(_e: DraggableEvent, data: DraggableData) => {
                    if (draggedRef.current.has(cfg.id)) {
                      updatePosition(cfg.id, { x: data.x, y: data.y });
                      draggedRef.current.delete(cfg.id);
                    }
                    setLiveDragPos(null);
                  }}
                >
                  <div ref={nodeRef} className="absolute">
                    <DesktopIcon
                      href={getIconHref(cfg.id)}
                      icon={cfg.icon}
                      label={cfg.label}
                      onMenu={(x, y, element) => showIconMenu(cfg, x, y, element)}
                      onDoubleClick={(element) => {
                        if (!draggedRef.current.has(cfg.id)) {
                          openConfig(cfg, element);
                        }
                        draggedRef.current.delete(cfg.id);
                      }}
                    />
                  </div>
                </Draggable>
              );
            })}
          </>
        )}

        {/* Open windows */}
        {windows
          .filter((w) => w.state !== "minimized")
          .map((w) => (
            <Window key={w.id} window={w} onMenu={showWindowMenu} />
          ))}
        </div>
      </div>

      {/* Taskbar */}
      <div className={`transition-opacity duration-500 ${screenSaverActive ? "opacity-0 pointer-events-none" : "opacity-100"}`} inert={screenSaverActive}>
        <Taskbar onMenu={showWindowMenu} />
      </div>
      {contextMenu && <DesktopContextMenu x={contextMenu.x} y={contextMenu.y} items={contextMenu.items} onClose={() => setContextMenu(null)} />}
      <WindowTransitionOverlay isBootComplete={isBootComplete} />
      {screenSaverActive && <div className="fixed inset-0 z-[9999]" aria-hidden="true" />}

      {!isBootComplete && <BootScreen onComplete={() => setIsBootComplete(true)} onWarp={startWarp} />}
      <CrtOverlay isMobile={isMobile} />
    </div>
  );
}

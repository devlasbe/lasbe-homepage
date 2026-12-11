"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { ICON_SIZE } from "@/constants/iconSizes";
import Draggable, { DraggableEvent, DraggableData } from "react-draggable";
import { ResizableBox, ResizeCallbackData } from "react-resizable";
import { useWindowContext } from "@/components/contexts/windowContext";
import type { WindowType } from "@/components/contexts/windowContext";
import { useWindowManager } from "@/hooks/useWindowManager";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import Win95Button from "@/components/ui/Win95Button";
import { Win95WindowToolbar } from "@/components/ui/Win95WindowToolbar";

const MIN_WINDOW_WIDTH = 280;
const MIN_WINDOW_HEIGHT = 200;

type ResizeOriginType = { x: number; width: number };
type WindowPropsType = {
  window: WindowType;
  onMenu: (x: number, y: number, win: WindowType) => void;
};

export default function Window({ window: win, onMenu }: WindowPropsType) {
  const { focusWindow, updatePosition, updateSize, closeWindow, minimizeWindow, maximizeWindow } =
    useWindowManager();
  const { windows } = useWindowContext();
  const { isMobile } = useBreakpoint();
  const nodeRef = useRef<HTMLDivElement>(null);
  const resizeOriginRef = useRef<ResizeOriginType | null>(null);

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(function focusOpenedWindow() {
    const content = contentRef.current;
    const windowElement = content?.closest("[data-window-id]");
    if (!content || !windowElement) return;
    const focusContent = () => content.focus({ preventScroll: true });
    if (getComputedStyle(content).visibility !== "hidden") {
      focusContent();
      return;
    }
    const focusAfterAnimation = (event: Event) => {
      if (event.target === windowElement) focusContent();
    };
    windowElement.addEventListener("animationend", focusAfterAnimation);
    windowElement.addEventListener("animationcancel", focusAfterAnimation);
    return () => {
      windowElement.removeEventListener("animationend", focusAfterAnimation);
      windowElement.removeEventListener("animationcancel", focusAfterAnimation);
    };
  }, []);

  const [localPos, setLocalPos] = useState({ x: win.position.x, y: win.position.y });

  // Sync local position when restored from maximized state
  useEffect(function syncLocalPositionWithWindow() {
    if (win.state === "normal") {
      setLocalPos({ x: win.position.x, y: win.position.y });
    }
  }, [win.state, win.position.x, win.position.y]);

  const handleDragStart = () => {
    focusWindow(win.id);
  };

  const handleDrag = (_e: DraggableEvent, data: DraggableData) => {
    setLocalPos({ x: data.x, y: data.y });
  };

  const handleDragStop = (_e: DraggableEvent, data: DraggableData) => {
    updatePosition(win.id, { x: data.x, y: data.y });
  };

  const handleResizeStart = (_e: React.SyntheticEvent, data: ResizeCallbackData) => {
    focusWindow(win.id);
    if (data.handle === "w" || data.handle === "sw") {
      resizeOriginRef.current = { x: localPos.x, width: win.size.width };
    }
  };

  const handleResize = useCallback((_e: React.SyntheticEvent, data: ResizeCallbackData) => {
    if ((data.handle === "w" || data.handle === "sw") && resizeOriginRef.current) {
      const origin = resizeOriginRef.current;
      const deltaW = data.size.width - origin.width;
      setLocalPos((prev) => ({ ...prev, x: origin.x - deltaW }));
    }
  }, []);

  const handleResizeStop = (_e: React.SyntheticEvent, data: ResizeCallbackData) => {
    if ((data.handle === "w" || data.handle === "sw") && resizeOriginRef.current) {
      const deltaW = data.size.width - resizeOriginRef.current.width;
      const newX = resizeOriginRef.current.x - deltaW;
      updatePosition(win.id, { x: newX, y: localPos.y });
      resizeOriginRef.current = null;
    }
    updateSize(win.id, { width: data.size.width, height: data.size.height });
  };

  const handleTitlebarDoubleClick = () => {
    maximizeWindow(win.id);
  };

  const isFocused = win.zIndex === Math.max(...windows.map((w) => w.zIndex));
  const titleBarBg = isFocused
    ? "bg-gradient-to-r from-blue-900 to-blue-500"
    : "bg-gray-500";
  const titleBarText = isFocused ? "text-white" : "text-gray-300";

  const windowContent = (
    <div
      ref={contentRef}
      role="dialog"
      aria-labelledby={`window-title-${win.id}`}
      tabIndex={-1}
      className="win95-window-border win95-raised bg-gray-300 flex flex-col"
      style={{ width: "100%", height: "100%" }}
    >
      {/* Title bar */}
      <div
        className={`win95-titlebar flex items-center px-1 py-0.5 gap-1 select-none cursor-default flex-shrink-0 ${titleBarBg}`}
        onDoubleClick={handleTitlebarDoubleClick}
        onContextMenu={(event) => {
          event.stopPropagation();
          if (isMobile) return;
          event.preventDefault();
          onMenu(event.clientX, event.clientY, win);
        }}
      >
        <win.icon aria-hidden="true" style={{ width: ICON_SIZE.SMALL, height: ICON_SIZE.SMALL, display: "block", flexShrink: 0 }} />
        <span id={`window-title-${win.id}`} className={`${titleBarText} text-system-ui font-bold truncate flex-1 tracking-wide`}>
          {win.title}
        </span>
        <div className="flex gap-0.5 ml-auto flex-shrink-0">
          {!isMobile && (
            <Win95Button
              size="sm"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => minimizeWindow(win.id)}
              title="최소화"
              aria-label="최소화"
            >
              _
            </Win95Button>
          )}
          {!isMobile && (
            <Win95Button
              size="sm"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => maximizeWindow(win.id)}
              title="최대화/복원"
              aria-label="최대화/복원"
            >
              {win.state === "maximized" ? "❐" : "□"}
            </Win95Button>
          )}
          <Win95Button
            size="sm"
            weight="bold"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => closeWindow(win.id)}
            title="닫기"
            aria-label="닫기"
          >
            ✕
          </Win95Button>
        </div>
      </div>
      {/* Window Toolbar */}
      <Win95WindowToolbar />
      {/* Content area */}
      <div data-window-content className="flex-1 overflow-auto p-1 bg-gray-300">{win.content}</div>
    </div>
  );

  if (win.state === "maximized") {
    return (
      <div
        data-window-id={win.id}
        className="absolute top-0 left-0 right-0 bottom-12"
        style={{ zIndex: win.zIndex }}
        onMouseDown={() => focusWindow(win.id)}
        onContextMenu={(e) => e.stopPropagation()}
      >
        {windowContent}
      </div>
    );
  }

  return (
    <Draggable
      nodeRef={nodeRef}
      handle=".win95-titlebar"
      bounds="parent"
      position={localPos}
      onStart={handleDragStart}
      onDrag={handleDrag}
      onStop={handleDragStop}
      disabled={isMobile}
    >
      <div
        ref={nodeRef}
        data-window-id={win.id}
        className="absolute"
        style={{ zIndex: win.zIndex }}
        onMouseDown={() => focusWindow(win.id)}
        onContextMenu={(e) => e.stopPropagation()}
      >
        <ResizableBox
          width={win.size.width}
          height={win.size.height}
          minConstraints={[MIN_WINDOW_WIDTH, MIN_WINDOW_HEIGHT]}
          resizeHandles={["se", "e", "s", "sw", "w"]}
          onResizeStart={handleResizeStart}
          onResize={handleResize}
          onResizeStop={handleResizeStop}
        >
          {windowContent}
        </ResizableBox>
      </div>
    </Draggable>
  );
}

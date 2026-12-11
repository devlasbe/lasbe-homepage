"use client";

import { Fragment, useCallback, useEffect, useRef } from "react";

const EDGE_GAP_PX = 4;
const MENU_Z_INDEX = 10000;

export type ContextMenuItemType = {
  label: string;
  action: () => void;
  disabled?: boolean;
  separatorBefore?: boolean;
};

type DesktopContextMenuPropsType = {
  x: number;
  y: number;
  items: ContextMenuItemType[];
  onClose: () => void;
};

export default function DesktopContextMenu({ x, y, items, onClose }: DesktopContextMenuPropsType) {
  const menuRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(function positionMenu() {
    const menu = menuRef.current;
    if (!menu) return;
    if (!previousFocus.current && document.activeElement instanceof HTMLElement) {
      previousFocus.current = document.activeElement;
    }
    const left = Math.max(EDGE_GAP_PX, Math.min(x, window.innerWidth - menu.offsetWidth - EDGE_GAP_PX));
    const top = Math.max(EDGE_GAP_PX, Math.min(y, window.innerHeight - menu.offsetHeight - EDGE_GAP_PX));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    menu.focus();
  }, [x, y]);

  const closeMenu = useCallback(() => {
    if (previousFocus.current?.isConnected) previousFocus.current.focus();
    onClose();
  }, [onClose]);

  useEffect(function closeMenuOnOutsidePointerOrEscape() {
    const handlePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) closeMenu();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeMenu();
      }
    };
    document.addEventListener("pointerdown", handlePointer, true);
    document.addEventListener("keydown", handleKey, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointer, true);
      document.removeEventListener("keydown", handleKey, true);
    };
  }, [closeMenu]);

  return (
    <div ref={menuRef} role="menu" tabIndex={-1}
      onKeyDown={(event) => {
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
        if (buttons.length === 0) return;
        const index = buttons.findIndex((button) => button === document.activeElement);
        let next = 0;
        if (event.key === "End") next = buttons.length - 1;
        if (event.key === "ArrowDown") next = (index + 1) % buttons.length;
        if (event.key === "ArrowUp") next = index === -1 ? buttons.length - 1 : (index - 1 + buttons.length) % buttons.length;
        buttons[next]?.focus();
      }}
      className="fixed win95-raised bg-gray-300 min-w-[140px] max-w-[calc(100vw-8px)] max-h-[calc(100dvh-8px)] overflow-auto shadow-lg outline-none"
      style={{ left: x, top: y, zIndex: MENU_Z_INDEX }}>
      {items.map((item) => (
        <Fragment key={item.label}>
          {item.separatorBefore && (
            <div role="separator" className="my-1 mx-2 border-t border-gray-500 border-b border-b-white" />
          )}
          <button role="menuitem" aria-disabled={item.disabled || undefined}
            className="flex items-center w-full px-3 py-1 text-left text-system-caption disabled:text-gray-700 enabled:hover:bg-blue-900 enabled:hover:text-white"
            disabled={item.disabled}
            onClick={() => { closeMenu(); item.action(); }}>
            {item.label}
          </button>
        </Fragment>
      ))}
    </div>
  );
}

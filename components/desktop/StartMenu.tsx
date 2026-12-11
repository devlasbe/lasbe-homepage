"use client";

import { useEffect, useRef } from "react";
import { ICON_SIZE } from "@/constants/iconSizes";
import { useStartMenuContext } from "@/components/contexts/startMenuContext";
import { useOpenWindow } from "@/hooks/useOpenWindow";
import type { WindowConfigType } from "@/constants/windowConfigs";
import { useVisibleWindowConfigs } from "@/hooks/useVisibleWindowConfigs";
import { APP } from "@/constants/app";

export default function StartMenu() {
  const { isStartMenuOpen: isOpen, setIsStartMenuOpen: setIsOpen } = useStartMenuContext();
  const openWindow = useOpenWindow();
  const visibleConfigs = useVisibleWindowConfigs();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(function closeMenuOnOutsidePointer() {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (e.target instanceof Node && menuRef.current && !menuRef.current.parentElement?.contains(e.target)) {
        setIsOpen(false);
      }
    };
    menuRef.current?.querySelector("button")?.focus();
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  const handleItemClick = (cfg: WindowConfigType, element: HTMLElement) => {
    openWindow(cfg, element);
    setIsOpen(false);
  };

  return (
    <div
      ref={menuRef}
      role="menu"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          setIsOpen(false);
          menuRef.current?.parentElement?.querySelector("button")?.focus();
          return;
        }
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
        const index = buttons.findIndex((button) => button === document.activeElement);
        const offset = event.key === "ArrowDown" ? 1 : -1;
        const next = (index + offset + buttons.length) % buttons.length;
        buttons[next]?.focus();
      }}
      className="start-menu-open absolute bottom-12 left-0 win95-raised bg-gray-300 flex shadow-lg"
      style={{ zIndex: 10000 }}
    >
      {/* Left sidebar - "Windows 95" vertical text */}
      <div className="w-8 bg-gradient-to-t from-gray-500 to-blue-900 flex items-end justify-center pb-2 select-none">
        <span
          className="text-white font-bold text-system-caption tracking-widest"
          style={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            letterSpacing: "0.15em",
          }}
        >
          {APP.NAME} {APP.VERSION}
        </span>
      </div>

      {/* Menu items */}
      <div className="flex flex-col min-w-[180px]">
        {visibleConfigs.map((cfg) => (
          <button
            key={cfg.id}
            role="menuitem"
            className="flex items-center gap-2 px-3 py-2 md:py-1.5 text-left text-system-body hover:bg-blue-900 hover:text-white active:bg-blue-900 active:text-white"
            onClick={(event) => handleItemClick(cfg, event.currentTarget)}
          >
            <cfg.icon aria-hidden="true" style={{ width: ICON_SIZE.MEDIUM, height: ICON_SIZE.MEDIUM, display: "block", flexShrink: 0 }} />
            <span>{cfg.label}</span>
          </button>
        ))}

      </div>
    </div>
  );
}

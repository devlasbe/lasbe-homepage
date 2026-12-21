"use client";

import { useState } from "react";
import { ICON_SIZE } from "@/constants/iconSizes";
import { useLongPress } from "@/hooks/useLongPress";
import type { ComponentType, SVGProps } from "react";

type DesktopIconPropsType = {
  href?: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  onDoubleClick: (element: HTMLElement) => void;
  onMenu: (x: number, y: number, element: HTMLElement) => void;
};

export default function DesktopIcon({ href, icon: IconComponent, label, onDoubleClick, onMenu }: DesktopIconPropsType) {
  const [selected, setSelected] = useState(false);
  const longPress = useLongPress(onMenu);

  // 링크는 크롤러용. 클릭은 창 열기 동작 그대로 두고 주소 이동만 막는다(새 탭 열기 조합키는 허용)
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    const isNewTabClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (href && !isNewTabClick) event.preventDefault();
    setSelected(true);
  };

  const handleDoubleClick = (event: React.MouseEvent<HTMLElement>) => {
    setSelected(false);
    onDoubleClick(event.currentTarget);
  };

  const handleBlur = () => {
    setSelected(false);
  };

  // 모바일: 단일 탭으로 바로 열기 (더블탭 불필요)
  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (longPress.onTouchEnd(e)) return;
    e.preventDefault();
    onDoubleClick(e.currentTarget);
  };

  const Tag: React.ElementType = href ? "a" : "div";
  return (
    <Tag
      href={href}
      draggable={href ? false : undefined}
      className="flex flex-col items-center gap-0.5 w-20 md:w-24 cursor-pointer select-none"
      tabIndex={0}
      role={href ? undefined : "button"}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onDoubleClick(event.currentTarget);
        }
      }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onTouchStart={longPress.onTouchStart}
      onTouchMove={longPress.onTouchMove}
      onTouchCancel={longPress.onTouchCancel}
      onTouchEnd={handleTouchEnd}
      onClickCapture={longPress.onClickCapture}
      onPointerDown={longPress.onPointerDown}
      onContextMenu={longPress.onContextMenu}
      style={{ WebkitTouchCallout: "none" }}
      onBlur={handleBlur}
    >
      <div className="relative p-1">
        <IconComponent aria-hidden="true" style={{ width: ICON_SIZE.LARGE, height: ICON_SIZE.LARGE, display: "block" }} />
        {selected && <span aria-hidden="true" className="desktop-icon-selection pointer-events-none absolute inset-1" />}
      </div>
      <span
        className={`text-center text-white text-system-ui leading-tight whitespace-nowrap px-0.5 ${
          selected ? "bg-blue-900" : "bg-transparent"
        }`}
        style={{
          textShadow: selected ? "none" : "1px 1px 0 #000000",
        }}
      >
        {label}
      </span>
    </Tag>
  );
}

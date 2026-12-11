"use client";

import { ICON_SIZE } from "@/constants/iconSizes";
import { useWindowContext } from "@/components/contexts/windowContext";
import { useOpenWindow } from "@/hooks/useOpenWindow";
import { useVisibleWindowConfigs } from "@/hooks/useVisibleWindowConfigs";
import { Icon } from "@/components/ui/icon";

// 기본 variant가 32x32인 아이콘은 16x16 컨텍스트에서 명시적으로 지정
const TOOLBAR_ICON_VARIANT: Map<unknown, string> = new Map([
  [Icon.Wordpad, "16x16_4"],
  [Icon.Mail, "16x16_4"],
  [Icon.Explorer100, "16x16_4"],
  [Icon.Write1, "16x16_4"],
]);

export function Win95WindowToolbar() {
  const { windows } = useWindowContext();
  const openWindow = useOpenWindow();
  const visibleConfigs = useVisibleWindowConfigs();
  const openIds = new Set(windows.filter((w) => w.state !== "minimized").map((w) => w.id));

  return (
    <div className="flex items-center gap-0 md:gap-px px-1 py-0.5 border-b-2 border-gray-500 bg-gray-300 flex-shrink-0 overflow-x-auto max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden md:overflow-visible md:flex-wrap">
      {visibleConfigs.map((cfg) => {
        const IconComponent = cfg.icon;
        const variantProps = { variant: TOOLBAR_ICON_VARIANT.get(IconComponent) };
        const isActive = openIds.has(cfg.id);
        return (
          <button
            key={cfg.id}
            title={cfg.label}
            aria-label={cfg.label}
            onClick={(event) => {
              openWindow(cfg, event.currentTarget);
            }}
            className={`py-1.5 px-2 md:px-2.5 flex-shrink-0 cursor-pointer outline-none ${isActive ? "bg-gray-400" : "hover:bg-gray-200"}`}
          >
            <IconComponent
              width={ICON_SIZE.SMALL}
              height={ICON_SIZE.SMALL}
              {...variantProps}
              aria-hidden="true"
              style={{ display: "block" }}
            />
          </button>
        );
      })}
    </div>
  );
}

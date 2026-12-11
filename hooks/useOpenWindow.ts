"use client";

import { useWindowManager } from "@/hooks/useWindowManager";
import { recordWindowLaunch } from "@/components/desktop/WindowTransitionOverlay";
import type { WindowConfigType } from "@/constants/windowConfigs";

export function useOpenWindow() {
  const { windows, openWindow } = useWindowManager();
  return (config: WindowConfigType, element?: HTMLElement) => {
    if (element && !windows.some((win) => win.id === config.id)) recordWindowLaunch(element);
    openWindow(config);
  };
}

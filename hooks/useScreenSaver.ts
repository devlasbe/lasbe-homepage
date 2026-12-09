"use client";

import { useEffect, useRef, useState } from "react";

const IDLE_TIMEOUT_MS = 180_000;
const ACTIVITY_EVENTS = ["mousemove", "pointerdown", "touchstart", "keydown", "wheel", "scroll"];

export function useScreenSaver(enabled: boolean) {
  const [active, setActive] = useState(false);
  const previousFocus = useRef<Element | null>(null);

  useEffect(function restoreFocus() {
    if (active) return;
    const element = previousFocus.current;
    previousFocus.current = null;
    if (element instanceof HTMLElement && element.isConnected) element.focus();
  }, [active]);

  useEffect(function trackIdleActivity() {
    if (!enabled) {
      setActive(false);
      return;
    }

    let idle = false;
    let timer: ReturnType<typeof setTimeout>;
    const scheduleScreenSaver = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        previousFocus.current = document.activeElement;
        idle = true;
        setActive(true);
      }, IDLE_TIMEOUT_MS);
    };
    const handleActivity = (event: Event) => {
      if (idle) {
        event.stopImmediatePropagation();
        idle = false;
        setActive(false);
      }
      scheduleScreenSaver();
    };

    scheduleScreenSaver();
    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, handleActivity, { passive: true, capture: true });
    }
    return () => {
      clearTimeout(timer);
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, handleActivity, { capture: true });
      }
    };
  }, [enabled]);

  return active;
}

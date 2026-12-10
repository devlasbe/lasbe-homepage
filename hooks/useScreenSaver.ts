"use client";

import { useEffect, useRef, useState } from "react";

const IDLE_TIMEOUT_MS = 180_000;
const PREVIEW_GRACE_MS = 1_000;
const ACTIVITY_EVENTS = ["mousemove", "pointerdown", "touchstart", "keydown", "wheel", "scroll"];

export function useScreenSaver(enabled: boolean) {
  const [active, setActive] = useState(false);
  const idleRef = useRef(false);
  const previewGraceUntil = useRef(0);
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

    idleRef.current = false;
    let timer: ReturnType<typeof setTimeout>;
    const scheduleScreenSaver = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (idleRef.current) return;
        previousFocus.current = document.activeElement;
        idleRef.current = true;
        setActive(true);
      }, IDLE_TIMEOUT_MS);
    };
    const handleActivity = (event: Event) => {
      if (idleRef.current) {
        event.stopImmediatePropagation();
        if (Date.now() < previewGraceUntil.current) return;
        idleRef.current = false;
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

  const preview = () => {
    if (!enabled) return;
    previousFocus.current = document.activeElement;
    previewGraceUntil.current = Date.now() + PREVIEW_GRACE_MS;
    idleRef.current = true;
    setActive(true);
  };

  return { active, preview };
}

"use client";

import { useLayoutEffect, useRef } from "react";
import { useWindowContext } from "@/components/contexts/windowContext";
import type { WindowType } from "@/components/contexts/windowContext";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const TRANSITION_MS = 220;
const CENTER_SIZE = 16;
const TASKBAR_HEIGHT = 48;
const WAIT_CURSOR_MS = 300;
const LAUNCH_RECT_MAX_AGE_MS = 500;

type WindowLaunchType = { rect: DOMRect; recordedAt: number };
type WindowTransitionOverlayPropsType = { isBootComplete: boolean };

let lastLaunch: WindowLaunchType | null = null;

export function recordWindowLaunch(element: HTMLElement) {
  lastLaunch = { rect: element.getBoundingClientRect(), recordedAt: performance.now() };
}

function getWindowRect(win: WindowType) {
  if (win.state === "maximized") {
    return new DOMRect(0, 0, window.innerWidth, window.innerHeight - TASKBAR_HEIGHT);
  }
  return new DOMRect(win.position.x, win.position.y, win.size.width, win.size.height);
}

function getTaskbarRect(id: string) {
  const button = document.querySelector(`[data-taskbar-window-id="${CSS.escape(id)}"]`);
  return button?.getBoundingClientRect() ?? null;
}

function getCenterRect(rect: DOMRect) {
  return new DOMRect(rect.x + rect.width / 2 - CENTER_SIZE / 2, rect.y + rect.height / 2 - CENTER_SIZE / 2, CENTER_SIZE, CENTER_SIZE);
}

export default function WindowTransitionOverlay({ isBootComplete }: WindowTransitionOverlayPropsType) {
  const { windows } = useWindowContext();
  const { isMobile } = useBreakpoint();
  const reducedMotion = useReducedMotion();
  const previousWindows = useRef(windows);
  const overlayRef = useRef<HTMLDivElement>(null);
  const waitCursorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useLayoutEffect(function animateWindowTransitions() {
    const previous = previousWindows.current;
    previousWindows.current = windows;
    const launch = lastLaunch;
    lastLaunch = null;
    const launchRect = launch && performance.now() - launch.recordedAt <= LAUNCH_RECT_MAX_AGE_MS ? launch.rect : null;
    const overlay = overlayRef.current;
    if (!overlay) return;
    if (!isBootComplete || reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      overlay.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
      if (waitCursorTimer.current) clearTimeout(waitCursorTimer.current);
      document.documentElement.classList.remove("window-opening");
      return;
    }

    const showWaitCursor = () => {
      if (waitCursorTimer.current) clearTimeout(waitCursorTimer.current);
      document.documentElement.classList.add("window-opening");
      waitCursorTimer.current = setTimeout(() => {
        document.documentElement.classList.remove("window-opening");
        waitCursorTimer.current = null;
      }, WAIT_CURSOR_MS);
    };
    const showOutline = (from: DOMRect, to: DOMRect) => {
      const outline = document.createElement("div");
      outline.className = "fixed border-2 border-dashed border-white pointer-events-none";
      overlay.appendChild(outline);
      const animation = outline.animate(
        [
          { left: `${from.x}px`, top: `${from.y}px`, width: `${from.width}px`, height: `${from.height}px` },
          { left: `${to.x}px`, top: `${to.y}px`, width: `${to.width}px`, height: `${to.height}px` },
        ],
        { duration: TRANSITION_MS, easing: "ease-out" },
      );
      animation.onfinish = () => outline.remove();
      animation.oncancel = () => outline.remove();
    };
    const revealWindow = (id: string) => {
      const element = document.querySelector(`[data-window-id="${CSS.escape(id)}"]`);
      if (!(element instanceof HTMLElement)) return;
      const className = isMobile ? "window-open-mobile" : "window-open-desktop";
      element.classList.remove("window-open-mobile", "window-open-desktop");
      element.style.setProperty("--window-transition-duration", `${TRANSITION_MS}ms`);
      element.classList.add(className);
      const removeAnimationClass = () => {
        element.classList.remove(className);
        element.removeEventListener("animationend", removeAnimationClass);
        element.removeEventListener("animationcancel", removeAnimationClass);
      };
      element.addEventListener("animationend", removeAnimationClass);
      element.addEventListener("animationcancel", removeAnimationClass);
    };

    for (const win of windows) {
      const old = previous.find((item) => item.id === win.id);
      if (!old) {
        if (win.state === "minimized") continue;
        showWaitCursor();
        revealWindow(win.id);
        if (!isMobile) {
          const destination = getWindowRect(win);
          const center = new DOMRect(window.innerWidth / 2 - CENTER_SIZE / 2, window.innerHeight / 2 - CENTER_SIZE / 2, CENTER_SIZE, CENTER_SIZE);
          showOutline(launchRect ?? center, destination);
        }
      } else if (old.state !== "minimized" && win.state === "minimized") {
        if (isMobile) continue;
        const taskbar = getTaskbarRect(win.id);
        if (taskbar) showOutline(getWindowRect(old), taskbar);
      } else if (old.state === "minimized" && win.state !== "minimized") {
        if (isMobile) {
          revealWindow(win.id);
          continue;
        }
        const taskbar = getTaskbarRect(win.id);
        if (taskbar) {
          revealWindow(win.id);
          showOutline(taskbar, getWindowRect(win));
        }
      }
    }
    if (!isMobile) {
      for (const win of previous) {
        if (windows.some((item) => item.id === win.id) || win.state === "minimized") continue;
        const from = getWindowRect(win);
        showOutline(from, getCenterRect(from));
      }
    }
  }, [windows, isMobile, reducedMotion, isBootComplete]);

  useLayoutEffect(function clearOutlinesOnUnmount() {
    const overlay = overlayRef.current;
    return () => {
      overlay?.replaceChildren();
      if (waitCursorTimer.current) clearTimeout(waitCursorTimer.current);
      document.documentElement.classList.remove("window-opening");
    };
  }, []);

  return <div ref={overlayRef} aria-hidden="true" className="fixed inset-0 pointer-events-none z-[10000]" />;
}

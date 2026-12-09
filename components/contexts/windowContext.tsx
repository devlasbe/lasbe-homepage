"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import type { ComponentType, SVGProps } from "react";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export type WindowStateType = "normal" | "minimized" | "maximized";

export type WindowType = {
  id: string;
  title: string;
  icon: IconType;
  content: React.ReactNode;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  historyIdx: number;
  state: WindowStateType;
  prevPosition?: { x: number; y: number };
  prevSize?: { width: number; height: number };
};

export type OpenWindowConfigType = {
  id: string;
  title: string;
  icon: IconType;
  content: React.ReactNode;
  defaultSize: { width: number; height: number };
};

type WindowContextType = {
  windows: WindowType[];
  windowsRef: React.RefObject<WindowType[]>;
  setWindows: React.Dispatch<React.SetStateAction<WindowType[]>>;
};

const WindowContext = createContext<WindowContextType | null>(null);

export function useWindowContext() {
  const ctx = useContext(WindowContext);
  if (!ctx) throw new Error("useWindowContext must be used within WindowProvider");
  return ctx;
}

export function WindowProvider({ children, initialWindows }: { children: React.ReactNode; initialWindows: WindowType[] }) {
  const [windows, setWindowsState] = useState<WindowType[]>(initialWindows);
  const windowsRef = useRef(initialWindows);
  const setWindows = useCallback<React.Dispatch<React.SetStateAction<WindowType[]>>>((action) => {
    const nextWindows = typeof action === "function" ? action(windowsRef.current) : action;
    windowsRef.current = nextWindows;
    setWindowsState(nextWindows);
  }, []);
  return <WindowContext.Provider value={{ windows, windowsRef, setWindows }}>{children}</WindowContext.Provider>;
}

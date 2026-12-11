"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import type { ComponentType, SVGProps } from "react";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export type WindowStateType = "normal" | "minimized" | "maximized";

export type WindowPositionType = { x: number; y: number };
export type WindowSizeType = { width: number; height: number };

export type WindowType = {
  id: string;
  title: string;
  icon: IconType;
  content: React.ReactNode;
  position: WindowPositionType;
  size: WindowSizeType;
  zIndex: number;
  historyIdx: number;
  state: WindowStateType;
  prevPosition?: WindowPositionType;
  prevSize?: WindowSizeType;
};

export type OpenWindowConfigType = {
  id: string;
  title: string;
  icon: IconType;
  content: React.ReactNode;
  defaultSize: WindowSizeType;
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

type WindowProviderPropsType = { children: React.ReactNode; initialWindows: WindowType[] };

export function WindowProvider({ children, initialWindows }: WindowProviderPropsType) {
  const [windows, setWindowsState] = useState<WindowType[]>(initialWindows);
  const windowsRef = useRef(initialWindows);
  const setWindows = useCallback<React.Dispatch<React.SetStateAction<WindowType[]>>>((action) => {
    const nextWindows = typeof action === "function" ? action(windowsRef.current) : action;
    windowsRef.current = nextWindows;
    setWindowsState(nextWindows);
  }, []);
  return <WindowContext.Provider value={{ windows, windowsRef, setWindows }}>{children}</WindowContext.Provider>;
}

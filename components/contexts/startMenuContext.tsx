"use client";

import { createContext, useContext, useState } from "react";

type StartMenuContextType = {
  isStartMenuOpen: boolean;
  setIsStartMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const StartMenuContext = createContext<StartMenuContextType | null>(null);

export function useStartMenuContext() {
  const ctx = useContext(StartMenuContext);
  if (!ctx) throw new Error("useStartMenuContext must be used within StartMenuProvider");
  return ctx;
}

type StartMenuProviderPropsType = { children: React.ReactNode };

export function StartMenuProvider({ children }: StartMenuProviderPropsType) {
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
  return (
    <StartMenuContext.Provider value={{ isStartMenuOpen, setIsStartMenuOpen }}>
      {children}
    </StartMenuContext.Provider>
  );
}

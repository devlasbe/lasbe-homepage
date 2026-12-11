"use client";

import { ViewCountProvider } from "@/components/contexts/viewCountContext";
import { StartMenuProvider } from "@/components/contexts/startMenuContext";
import { ConfigProvider } from "@/components/contexts/configContext";

type ProviderPropsType = { children: React.ReactNode };

export default function Provider({ children }: ProviderPropsType) {
  return (
    <ConfigProvider>
      <StartMenuProvider>
        <ViewCountProvider>{children}</ViewCountProvider>
      </StartMenuProvider>
    </ConfigProvider>
  );
}

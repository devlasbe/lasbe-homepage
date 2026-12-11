"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useViewCount } from "@/hooks/useViewCount";

type ViewCountsType = { today: number | null; total: number | null };
type ViewCountProviderPropsType = { children: React.ReactNode };

const ViewCountContext = createContext<ViewCountsType>({ today: null, total: null });

export function ViewCountProvider({ children }: ViewCountProviderPropsType) {
  const [counts, setCounts] = useState<ViewCountsType>({ today: null, total: null });
  const requestRef = useRef<Promise<ViewCountsType> | null>(null);
  const { increaseViewCountOneTime, getTodayViewCount, getAllViewCount } = useViewCount();

  useEffect(function loadViewCounts() {
    let active = true;
    if (!requestRef.current) {
      requestRef.current = (async () => {
        try {
          await increaseViewCountOneTime();
        } catch (error) {
          console.error("방문자 수 증가 실패", error);
        }
        const [today, total] = await Promise.all([getTodayViewCount(), getAllViewCount()]);
        return { today, total };
      })();
    }
    requestRef.current.then((result) => {
      if (active) setCounts(result);
    });
    return () => { active = false; };
  }, [increaseViewCountOneTime, getTodayViewCount, getAllViewCount]);

  return <ViewCountContext.Provider value={counts}>{children}</ViewCountContext.Provider>;
}

export function useViewCountContext() {
  return useContext(ViewCountContext);
}

"use client";

import { useState, useEffect } from "react";
import { useViewCount } from "@/hooks/useViewCount";

export default function SystemTray() {
  const [time, setTime] = useState("");
  const [counts, setCounts] = useState<{ today?: number | null; total?: number | null }>({});
  const { getTodayViewCount, getAllViewCount } = useViewCount();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, "0");
      const m = String(now.getMinutes()).padStart(2, "0");
      setTime(`${h}:${m}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    getTodayViewCount().then((today) => setCounts((prev) => ({ ...prev, today })));
    getAllViewCount().then((total) => setCounts((prev) => ({ ...prev, total })));
  }, [getTodayViewCount, getAllViewCount]);

  return (
    <div className="win95-sunken flex items-center gap-2 px-2 h-8 ml-auto text-system-caption">
      <span className="hidden sm:flex items-center gap-1" title="방문자 수">
        <span>👁</span>
        <span>
          {counts.today ?? "-"} / {counts.total ?? "-"}
        </span>
      </span>
      <span className="hidden sm:block w-px h-4 bg-gray-500" />
      <span className="text-system-body">{time}</span>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Win95Button from "@/components/ui/Win95Button";
import { APP } from "@/constants/app";
import { project } from "@/constants/project";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type BootPhaseType = "initial" | "power" | "post" | "booting" | "fading";

type BootScreenPropsType = {
  onComplete: () => void;
  onWarp: () => void;
};

const TOTAL_SEGMENTS = 12;
const INTERVAL_MS = 250;
const POWER_MS = 250;
const POST_MS = 1000;
const POST_STEP_MS = 100;
const MEMORY_KB = 65536;
const FADE_MS = 500;
const POST_SESSION_KEY = "lasbe-post-seen";
const POST_DEVICE_LIMIT = 8;
const PROJECT_STACKS = Object.values(project).flatMap((projectEntry) => projectEntry.stack);
const POST_DEVICES = [...new Set(PROJECT_STACKS)].slice(0, POST_DEVICE_LIMIT);

export default function BootScreen({ onComplete, onWarp }: BootScreenPropsType) {
  const [phase, setPhase] = useState<BootPhaseType>("initial");
  const [progress, setProgress] = useState(0);
  const [postStep, setPostStep] = useState(0);
  const reducedMotion = useReducedMotion();
  const onCompleteRef = useRef(onComplete);
  const onWarpRef = useRef(onWarp);
  onCompleteRef.current = onComplete;
  onWarpRef.current = onWarp;

  useEffect(function startBoot() {
    let seen = false;
    try {
      seen = sessionStorage.getItem(POST_SESSION_KEY) === "1";
      sessionStorage.setItem(POST_SESSION_KEY, "1");
    } catch {
      seen = false;
    }
    if (seen) {
      setPhase("booting");
      return;
    }
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(prefersReducedMotion ? "post" : "power");
  }, []);

  useEffect(function advanceBootScenes() {
    if (phase === "power") {
      const timer = setTimeout(() => setPhase("post"), POWER_MS);
      return () => clearTimeout(timer);
    }
    if (phase === "post") {
      const timer = setTimeout(() => setPhase("booting"), POST_MS);
      if (reducedMotion) return () => clearTimeout(timer);
      const interval = setInterval(() => setPostStep((step) => step + 1), POST_STEP_MS);
      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
    if (phase === "booting") {
      const interval = setInterval(() => setProgress((previous) => previous + 1), INTERVAL_MS);
      return () => clearInterval(interval);
    }
    if (phase === "fading") {
      const timer = setTimeout(() => onCompleteRef.current(), reducedMotion ? 0 : FADE_MS);
      return () => clearTimeout(timer);
    }
  }, [phase, reducedMotion]);

  useEffect(function finishLogin() {
    if (phase !== "booting" || progress < TOTAL_SEGMENTS) return;
    if (!reducedMotion) onWarpRef.current();
    setPhase("fading");
  }, [phase, progress, reducedMotion]);

  const handleSkip = () => {
    if (phase === "fading") return;
    setPhase("fading");
  };

  if (phase === "initial" || phase === "power") {
    return (
      <div className="fixed inset-0 z-[9999] cursor-pointer bg-black" onClick={handleSkip}>
        {phase === "power" && <div className="absolute inset-0 bg-white animate-crt-power" />}
      </div>
    );
  }

  if (phase === "post") {
    const memory = reducedMotion ? MEMORY_KB : Math.min(MEMORY_KB, Math.floor(MEMORY_KB * postStep * POST_STEP_MS / POST_MS));
    const visibleDevices = reducedMotion ? POST_DEVICES.length : postStep;
    return (
      <div className="fixed inset-0 z-[9999] cursor-pointer bg-black p-4 font-main text-system-caption text-white sm:p-8 sm:text-system-body" onClick={handleSkip}>
        <p>{APP.NAME} BIOS</p>
        <p className="mt-4">Memory Test: {memory} KB</p>
        <div className="mt-4 break-words">
          {POST_DEVICES.slice(0, visibleDevices).map((device) => <p key={device}>Detecting device: {device} ... OK</p>)}
        </div>
        <button className="absolute bottom-4 right-4 underline" onClick={handleSkip}>건너뛰기</button>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-teal-500 flex items-center justify-center cursor-pointer transition-opacity duration-500 ${phase === "fading" ? "opacity-0" : "opacity-100"}`}
      onClick={handleSkip}
    >
      <div
        className="win95-raised bg-gray-300 w-[320px] md:w-[360px] select-none"
        onClick={(event) => event.stopPropagation()}
      >
        {/* 타이틀바 */}
        <div className="bg-blue-900 flex items-center justify-between px-2 py-1">
          <span className="text-white text-system-body">{APP.NAME} {APP.VERSION}</span>
          <div className="flex gap-1">
            <Win95Button size="sm" className="w-5 h-5 leading-none text-black">
              ─
            </Win95Button>
            <Win95Button size="sm" className="w-5 h-5 leading-none text-black">
              □
            </Win95Button>
            <Win95Button size="sm" className="w-5 h-5 leading-none text-black">
              ✕
            </Win95Button>
          </div>
        </div>

        {/* 콘텐츠 */}
        <div className="p-4 flex flex-col gap-3">
          {/* 프로필 영역 */}
          <div className="flex items-center gap-4">
            <div className="win95-sunken w-20 h-20 flex-shrink-0 overflow-hidden">
              <Image
                src="/lasbe_character.jpg"
                alt="LASBE"
                width={80}
                height={80}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <div>
              <p className="text-system-heading text-black leading-tight">LASBE</p>
              <p className="text-system-body text-black leading-tight">장성우 포트폴리오</p>
            </div>
          </div>

          {/* 구분선 */}
          <div className="win95-sunken h-[2px]" />

          {/* 상태 텍스트 */}
          <p className="text-system-body text-black">로그인 중...</p>

          {/* 프로그레스바 */}
          <div className="win95-sunken p-1 flex gap-0.5">
            {Array.from({ length: TOTAL_SEGMENTS }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-4 ${i < progress ? "bg-blue-900" : "bg-gray-300"}`}
              />
            ))}
          </div>

          {/* 건너뛰기 버튼 */}
          <div className="flex justify-end">
            <Win95Button size="lg" className="text-black" onClick={handleSkip}>
              건너뛰기
            </Win95Button>
          </div>
        </div>
      </div>
    </div>
  );
}

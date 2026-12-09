"use client";

import { useReducedMotion } from "@/hooks/useReducedMotion";

const OVERLAY_Z_INDEX = 2147483647;
const DESKTOP_LINE_SPACING_PX = 4;
const MOBILE_LINE_SPACING_PX = 6;
const LINE_WIDTH_PX = 1;
const DESKTOP_LINE_OPACITY = 0.035;
const MOBILE_LINE_OPACITY = 0.02;
const VIGNETTE_OPACITY = 0.13;
const VIGNETTE_START_PERCENT = 45;

type CrtOverlayPropsType = {
  isMobile: boolean;
};

export default function CrtOverlay({ isMobile }: CrtOverlayPropsType) {
  const reducedMotion = useReducedMotion();
  const lineSpacing = isMobile ? MOBILE_LINE_SPACING_PX : DESKTOP_LINE_SPACING_PX;
  const lineOpacity = isMobile ? MOBILE_LINE_OPACITY : DESKTOP_LINE_OPACITY;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 text-black" style={{ zIndex: OVERLAY_Z_INDEX }}>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(to bottom, currentColor 0, currentColor ${LINE_WIDTH_PX}px, transparent ${LINE_WIDTH_PX}px, transparent ${lineSpacing}px)`,
          opacity: lineOpacity,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(ellipse at center, transparent ${VIGNETTE_START_PERCENT}%, currentColor 100%)`,
          opacity: VIGNETTE_OPACITY,
        }}
      />
      {!isMobile && !reducedMotion && (
        <div className="absolute inset-0 bg-black opacity-0 motion-safe:md:animate-crt-flicker" />
      )}
    </div>
  );
}

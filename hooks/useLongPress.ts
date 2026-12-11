"use client";

import { useEffect, useRef } from "react";
import type { TouchEvent } from "react";

const LONG_PRESS_MS = 500;
const MAX_MOVEMENT_PX = 10;

type LongPressPositionType = { x: number; y: number };

export function useLongPress(onLongPress: (x: number, y: number, element: HTMLElement) => void) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = useRef<LongPressPositionType | null>(null);
  const consumed = useRef(false);

  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(function clearLongPressTimer() {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onTouchStart = (event: TouchEvent<HTMLElement>) => {
    cancel();
    consumed.current = false;
    const touch = event.touches[0];
    if (!touch || event.touches.length !== 1) return;
    const { clientX: x, clientY: y } = touch;
    const element = event.currentTarget;
    start.current = { x, y };
    timer.current = setTimeout(() => {
      consumed.current = true;
      onLongPress(x, y, element);
    }, LONG_PRESS_MS);
  };

  const onTouchMove = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    const origin = start.current;
    if (!touch || !origin || Math.hypot(touch.clientX - origin.x, touch.clientY - origin.y) > MAX_MOVEMENT_PX) {
      cancel();
      start.current = null;
    }
  };

  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    cancel();
    const wasConsumed = consumed.current || !start.current;
    start.current = null;
    if (wasConsumed) event.preventDefault();
    return wasConsumed;
  };

  const onTouchCancel = () => {
    cancel();
    start.current = null;
  };

  const onClickCapture = (event: React.MouseEvent<HTMLElement>) => {
    if (!consumed.current) return;
    event.preventDefault();
    event.stopPropagation();
    consumed.current = false;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") consumed.current = false;
  };

  const onContextMenu = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (consumed.current) return;
    onLongPress(event.clientX, event.clientY, event.currentTarget);
  };

  return { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel, onClickCapture, onPointerDown, onContextMenu };
}

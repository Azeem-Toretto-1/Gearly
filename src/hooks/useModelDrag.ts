"use client";

import {
  useMemo,
  useRef,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  createDragRotationState,
  type DragRotationState,
} from "@/lib/threeMaterials";

export type ModelDragHandlers = HTMLAttributes<HTMLDivElement> & {
  "data-cursor"?: string;
};

/**
 * Provides an independent damped drag-rotation ref and pointer handlers
 * for an interactive 3D product slot.
 */
export function useModelDrag() {
  const dragRef = useRef<DragRotationState>(createDragRotationState());
  const pointerRef = useRef<{
    id: number | null;
    lastX: number;
    lastY: number;
  }>({ id: null, lastX: 0, lastY: 0 });

  const handlers = useMemo<ModelDragHandlers>(
    () => ({
      "data-cursor": "drag",
      onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        pointerRef.current = {
          id: e.pointerId,
          lastX: e.clientX,
          lastY: e.clientY,
        };
        dragRef.current.isDragging = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      },
      onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
        if (
          !dragRef.current.isDragging ||
          pointerRef.current.id !== e.pointerId
        ) {
          return;
        }
        const dx = e.clientX - pointerRef.current.lastX;
        const dy = e.clientY - pointerRef.current.lastY;
        pointerRef.current.lastX = e.clientX;
        pointerRef.current.lastY = e.clientY;

        dragRef.current.targetYaw += dx * 0.0085;
        dragRef.current.targetPitch = Math.max(
          -0.65,
          Math.min(0.65, dragRef.current.targetPitch + dy * 0.0065)
        );
      },
      onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => {
        if (pointerRef.current.id !== e.pointerId) return;
        dragRef.current.isDragging = false;
        pointerRef.current.id = null;
      },
      onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => {
        if (pointerRef.current.id !== e.pointerId) return;
        dragRef.current.isDragging = false;
        pointerRef.current.id = null;
      },
    }),
    []
  );

  return { dragRef, handlers };
}

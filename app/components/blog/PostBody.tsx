"use client";

import { CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Minus, Plus, RotateCcw, X } from "lucide-react";

const MIN_SCALE = 1;
const MAX_SCALE = 8;
const DOUBLE_TAP_SCALE = 2.5;

type Point = { x: number; y: number };
type OpenImage = { src: string; alt: string };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Renders post HTML and turns every image inside it into a zoomable lightbox.
 *
 * The markup comes from markdown, so the images cannot carry their own handlers.
 * A single delegated click listener on the container covers all of them, present
 * and future, without walking the DOM after each render.
 */
export default function PostBody({ html, style }: { html: string; style?: CSSProperties }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<OpenImage | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    function handleClick(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!(target instanceof HTMLImageElement)) return;
      // An image inside a link belongs to the link, not to the lightbox.
      if (target.closest("a")) return;
      event.preventDefault();
      // data-full holds the original file (the inline image is a resized copy from
      // the optimizer), so zooming in shows full resolution.
      setOpen({ src: target.dataset.full || target.currentSrc || target.src, alt: target.alt });
    }

    container.addEventListener("click", handleClick);
    return () => container.removeEventListener("click", handleClick);
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        className="post-content"
        style={style}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {open && <Lightbox image={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Lightbox({ image, onClose }: { image: OpenImage; onClose: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });

  // Live pointer positions, keyed by pointerId: one entry means pan, two mean pinch.
  const pointers = useRef(new Map<number, Point>());
  const panStart = useRef<{ pointer: Point; offset: Point } | null>(null);
  const pinchStart = useRef<{ distance: number; scale: number } | null>(null);
  const lastTap = useRef(0);

  const reset = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  /** Zooms around a viewport point so whatever sits under the finger stays put. */
  const zoomAt = useCallback((clientX: number, clientY: number, nextScale: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const cx = clientX - (rect.left + rect.width / 2);
    const cy = clientY - (rect.top + rect.height / 2);

    setScale((current) => {
      const target = clamp(nextScale, MIN_SCALE, MAX_SCALE);
      setOffset((prev) => {
        if (target === MIN_SCALE) return { x: 0, y: 0 };
        return {
          x: cx - ((cx - prev.x) / current) * target,
          y: cy - ((cy - prev.y) / current) * target,
        };
      });
      return target;
    });
  }, []);

  const zoomByStep = useCallback(
    (factor: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      setScale((current) => {
        zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, current * factor);
        return current;
      });
    },
    [zoomAt]
  );

  // Escape closes, and the page behind must not scroll while the overlay is up.
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  // Registered natively because React marks wheel listeners as passive, which
  // makes preventDefault a no-op and lets the page scroll behind the overlay.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    function handleWheel(event: WheelEvent) {
      event.preventDefault();
      setScale((current) => {
        zoomAt(event.clientX, event.clientY, current * Math.exp(-event.deltaY * 0.0015));
        return current;
      });
    }

    stage.addEventListener("wheel", handleWheel, { passive: false });
    return () => stage.removeEventListener("wheel", handleWheel);
  }, [zoomAt]);

  function handlePointerDown(event: React.PointerEvent) {
    (event.target as Element).setPointerCapture?.(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchStart.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale };
      panStart.current = null;
    } else if (pointers.current.size === 1) {
      panStart.current = { pointer: { x: event.clientX, y: event.clientY }, offset };
    }
  }

  function handlePointerMove(event: React.PointerEvent) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size >= 2 && pinchStart.current) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(
        (a.x + b.x) / 2,
        (a.y + b.y) / 2,
        (distance / pinchStart.current.distance) * pinchStart.current.scale
      );
      return;
    }

    // Panning only makes sense once the image overflows the stage.
    if (panStart.current && scale > 1) {
      setOffset({
        x: panStart.current.offset.x + (event.clientX - panStart.current.pointer.x),
        y: panStart.current.offset.y + (event.clientY - panStart.current.pointer.y),
      });
    }
  }

  function handlePointerUp(event: React.PointerEvent) {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
    if (pointers.current.size === 0) panStart.current = null;
  }

  /** Double click on desktop, double tap on mobile: toggle between fit and zoomed. */
  function handleImageClick(event: React.MouseEvent) {
    event.stopPropagation();
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (scale > 1) reset();
      else zoomAt(event.clientX, event.clientY, DOUBLE_TAP_SCALE);
      lastTap.current = 0;
      return;
    }
    lastTap.current = now;
  }

  const overlay = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || "Image"}
      className="fixed inset-0 z-[100] flex flex-col"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.92)" }}
    >
      {/* Controls */}
      <div className="flex items-center justify-end gap-2 p-3 sm:p-4">
        <LightboxButton onClick={() => zoomByStep(1 / 1.4)} label="Zoom out">
          <Minus className="w-5 h-5" aria-hidden="true" />
        </LightboxButton>
        <LightboxButton onClick={() => zoomByStep(1.4)} label="Zoom in">
          <Plus className="w-5 h-5" aria-hidden="true" />
        </LightboxButton>
        <LightboxButton onClick={reset} label="Reset zoom">
          <RotateCcw className="w-5 h-5" aria-hidden="true" />
        </LightboxButton>
        <LightboxButton onClick={onClose} label="Close" ref={closeRef}>
          <X className="w-5 h-5" aria-hidden="true" />
        </LightboxButton>
      </div>

      {/* Stage: clicking the empty area closes, touch gestures never reach the browser */}
      <div
        ref={stageRef}
        onClick={onClose}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex-1 overflow-hidden flex items-center justify-center select-none"
        style={{ touchAction: "none" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt={image.alt}
          draggable={false}
          onClick={handleImageClick}
          className="max-w-full max-h-full object-contain"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transformOrigin: "center",
            transition: pointers.current.size > 0 ? "none" : "transform 0.15s ease-out",
            cursor: scale > 1 ? "grab" : "zoom-in",
          }}
        />
      </div>
    </div>
  );

  return createPortal(overlay, document.body);
}

function LightboxButton({
  onClick,
  label,
  children,
  ref,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  ref?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex items-center justify-center w-10 h-10 rounded-full border transition-colors"
      style={{
        color: "#fff",
        backgroundColor: "rgba(255, 255, 255, 0.08)",
        borderColor: "rgba(255, 255, 255, 0.2)",
      }}
    >
      {children}
    </button>
  );
}

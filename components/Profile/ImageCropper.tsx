"use client";

import { useEffect, useRef } from "react";

import { useI18n } from "@/lib/i18n/client";
import {
  clampCrop,
  coverScale,
  MAX_ZOOM,
  MIN_ZOOM,
  type CropState,
} from "@/lib/imageCrop";

const VIEWPORT = 280;
const PREVIEW = 88;

interface ImageCropperProps {
  imageSrc: string;
  naturalWidth: number;
  naturalHeight: number;
  crop: CropState;
  onCropChange: (crop: CropState) => void;
}

/**
 * Interactive 1:1 crop area: drag to reposition, slider/wheel/keyboard to
 * zoom, with a live preview of the cropped result. Geometry is delegated to
 * `lib/imageCrop`; this component only handles interaction and rendering.
 */
export default function ImageCropper({
  imageSrc,
  naturalWidth,
  naturalHeight,
  crop,
  onCropChange,
}: ImageCropperProps) {
  const { t } = useI18n();
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const scale = coverScale(naturalWidth, naturalHeight, VIEWPORT) * crop.zoom;
  const displayedWidth = naturalWidth * scale;
  const displayedHeight = naturalHeight * scale;

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    // Wheel zoom needs a non-passive native listener.
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      onCropChange(
        clampCrop(
          { ...crop, zoom: crop.zoom * (event.deltaY < 0 ? 1.08 : 0.92) },
          naturalWidth,
          naturalHeight,
          VIEWPORT,
        ),
      );
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [crop, naturalWidth, naturalHeight, onCropChange]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = dragRef.current;
    if (!start) return;
    dragRef.current = { x: event.clientX, y: event.clientY };
    onCropChange(
      clampCrop(
        { ...crop, x: crop.x + (event.clientX - start.x), y: crop.y + (event.clientY - start.y) },
        naturalWidth,
        naturalHeight,
        VIEWPORT,
      ),
    );
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = 12;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      onCropChange(
        clampCrop(
          { ...crop, x: crop.x + move[0], y: crop.y + move[1] },
          naturalWidth,
          naturalHeight,
          VIEWPORT,
        ),
      );
    } else if (event.key === "+" || event.key === "=" || event.key === "-") {
      event.preventDefault();
      onCropChange(
        clampCrop(
          { ...crop, zoom: crop.zoom + (event.key === "-" ? -0.15 : 0.15) },
          naturalWidth,
          naturalHeight,
          VIEWPORT,
        ),
      );
    }
  }

  const imageStyle: React.CSSProperties = {
    width: displayedWidth,
    height: displayedHeight,
    left: `calc(50% + ${crop.x}px)`,
    top: `calc(50% + ${crop.y}px)`,
    transform: "translate(-50%, -50%)",
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        ref={viewportRef}
        role="application"
        aria-label={t("profileCropArea")}
        aria-describedby="crop-help"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative touch-none overflow-hidden rounded-2xl border border-line-subtle bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        style={{ width: VIEWPORT, height: VIEWPORT, cursor: "grab" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt=""
          draggable={false}
          style={imageStyle}
          className="pointer-events-none absolute max-w-none select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/40"
        />
      </div>

      <p id="crop-help" className="sr-only">
        {t("profileCropHelp")}
      </p>

      <div className="flex w-full max-w-[280px] items-center gap-3">
        <label htmlFor="crop-zoom" className="text-xs text-ink-secondary">
          {t("profileCropZoom")}
        </label>
        <input
          id="crop-zoom"
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.01}
          value={crop.zoom}
          onChange={(event) =>
            onCropChange(
              clampCrop(
                { ...crop, zoom: Number(event.target.value) },
                naturalWidth,
                naturalHeight,
                VIEWPORT,
              ),
            )
          }
          className="h-2 flex-1 cursor-pointer accent-[var(--action-bg)]"
        />
      </div>

      <div className="flex items-center gap-4">
        <div
          className="relative overflow-hidden rounded-xl border border-line-subtle bg-ink/5"
          style={{ width: PREVIEW, height: PREVIEW }}
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt=""
            draggable={false}
            style={{
              width: displayedWidth * (PREVIEW / VIEWPORT),
              height: displayedHeight * (PREVIEW / VIEWPORT),
              left: `calc(50% + ${(crop.x * PREVIEW) / VIEWPORT}px)`,
              top: `calc(50% + ${(crop.y * PREVIEW) / VIEWPORT}px)`,
              transform: "translate(-50%, -50%)",
            }}
            className="absolute max-w-none select-none"
          />
        </div>
        <p className="text-xs leading-6 text-ink-secondary">{t("profileCropPreview")}</p>
      </div>
    </div>
  );
}

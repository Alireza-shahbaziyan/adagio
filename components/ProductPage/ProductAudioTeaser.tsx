"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type WaveSurfer from "wavesurfer.js";

import { useI18n } from "@/lib/i18n/client";
import { BRAND_PALETTE, withBrandAlpha } from "@/lib/brand";
import { useTheme } from "@/lib/theme";
import type { Audio } from "@/types/products";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

export default function ProductAudioTeaser({ audio }: { audio: Audio | null }) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const waveformRef = useRef<HTMLDivElement | null>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!audio?.url || !waveformRef.current) return;

    let cancelled = false;
    setHasError(false);

    const proxiedUrl = `/api/audio?src=${encodeURIComponent(audio.url)}`;
    const isDark = theme === "dark";

    import("wavesurfer.js").then(({ default: WaveSurfer }) => {
      if (cancelled || !waveformRef.current) return;
      const wavesurfer = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: isDark
          ? withBrandAlpha(BRAND_PALETTE.orangeLight, 0.35)
          : withBrandAlpha(BRAND_PALETTE.orange, 0.25),
        progressColor: isDark ? BRAND_PALETTE.orangeLight : BRAND_PALETTE.orange,
        cursorWidth: 0,
        barWidth: 2,
        barGap: 2,
        barRadius: 2,
        height: 40,
        normalize: true,
        url: proxiedUrl,
      });

      wavesurferRef.current = wavesurfer;
      wavesurfer.on("ready", () => {
        setIsReady(true);
        setDuration(wavesurfer.getDuration());
      });
      wavesurfer.on("play", () => setIsPlaying(true));
      wavesurfer.on("pause", () => setIsPlaying(false));
      wavesurfer.on("finish", () => setIsPlaying(false));
      wavesurfer.on("timeupdate", (time) => setCurrentTime(time));
      wavesurfer.on("error", () => {
        if (!cancelled) setHasError(true);
      });
    });

    return () => {
      cancelled = true;
      wavesurferRef.current?.destroy();
      wavesurferRef.current = null;
      setIsReady(false);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    };
  }, [audio, theme]);

  function handleToggleMute() {
    const wavesurfer = wavesurferRef.current;
    if (!wavesurfer) return;
    const next = !isMuted;
    wavesurfer.setMuted(next);
    setIsMuted(next);
  }

  if (!audio) return null;

  return (
    <div className="mb-7 rounded-2xl border border-line-subtle bg-card p-4 text-card-foreground">
      <div className="flex items-center gap-3">
        {audio.cover ? (
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-background">
            <Image src={audio.cover} alt={audio.title} fill sizes="56px" className="object-cover" />
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => wavesurferRef.current?.playPause()}
          disabled={!isReady}
          aria-label={isPlaying ? t("productAudioPause") : t("productAudioPlay")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-action text-action-foreground disabled:opacity-40"
        >
          {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>

        <div className="min-w-0 flex-1">
          <p className="mb-0.5 text-[11px] text-ink-secondary">{t("productAudioLabel")}</p>
          <p className="truncate text-sm font-bold text-card-foreground">
            {audio.title}
            <span className="mx-1.5 text-ink-secondary">/</span>
            <span className="font-normal text-ink-secondary">{audio.artist}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          disabled={!isReady}
          aria-label={isMuted ? t("productAudioUnmute") : t("productAudioMute")}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-subtle text-ink transition-colors hover:border-line disabled:opacity-40"
        >
          {isMuted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
        </button>
      </div>

      <div ref={waveformRef} className="mt-2" />

      {hasError ? (
        <p className="mt-1.5 text-[11px] text-danger" role="alert">{t("productAudioError")}</p>
      ) : (
        <div dir="ltr" className="mt-1.5 flex items-center justify-between text-[11px] tabular-nums text-ink-secondary">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Maximize2, Pause, Play, X } from "lucide-react";

import type { GalleryItem } from "@/content/site";
import { cn } from "@/lib/cn";

type VideoGalleryItem = Extract<GalleryItem, { kind: "video" }>;

const AUTO_ROTATE_MS = 4200;
const VIDEO_READY_FOR_PLAYBACK = 4;

function getLoopOffset(index: number, activeIndex: number, total: number) {
  let offset = index - activeIndex;

  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;

  return offset;
}

export function MediaGallery({ items }: { items: VideoGalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const galleryItems = items;
  const active = galleryItems[activeIndex] ?? galleryItems[0];
  const preview = previewIndex === null ? null : galleryItems[previewIndex] ?? null;

  const wrapIndex = useCallback(
    (index: number) => {
      if (!galleryItems.length) return 0;

      return ((index % galleryItems.length) + galleryItems.length) % galleryItems.length;
    },
    [galleryItems.length],
  );

  const goToNext = useCallback(
    (direction: number) => {
      if (!galleryItems.length) return;

      setActiveIndex((current) => wrapIndex(current + direction));
    },
    [galleryItems.length, wrapIndex],
  );

  const openPreview = useCallback(
    (index: number) => {
      if (!galleryItems.length) return;

      const nextIndex = wrapIndex(index);
      setActiveIndex(nextIndex);
      setPreviewIndex(nextIndex);
      setIsPaused(true);
    },
    [galleryItems.length, wrapIndex],
  );

  const closePreview = useCallback(() => {
    setPreviewIndex(null);
  }, []);

  const goToPreview = useCallback(
    (direction: number) => {
      if (!galleryItems.length) return;

      setPreviewIndex((current) => {
        const nextIndex = wrapIndex((current ?? activeIndex) + direction);
        setActiveIndex(nextIndex);
        return nextIndex;
      });
    },
    [activeIndex, galleryItems.length, wrapIndex],
  );


  useEffect(() => {
    if (isPaused || previewIndex !== null || galleryItems.length < 2) return;

    const timer = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % galleryItems.length);
    }, AUTO_ROTATE_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, galleryItems.length, isPaused, previewIndex]);

  useEffect(() => {
    if (!preview) return;

    const video = previewVideoRef.current;
    if (!video) return;

    let isCancelled = false;

    const startPlayback = () => {
      if (isCancelled) return;
      video.play().catch(() => undefined);
    };

    video.pause();
    video.muted = true;

    try {
      video.currentTime = 0;
    } catch {
      // Some browsers reject currentTime before metadata is ready.
    }

    video.load();

    if (video.readyState >= VIDEO_READY_FOR_PLAYBACK) {
      startPlayback();
    } else {
      video.addEventListener("canplay", startPlayback, { once: true });
    }

    return () => {
      isCancelled = true;
      video.removeEventListener("canplay", startPlayback);
      video.pause();
    };
  }, [preview]);

  useEffect(() => {
    if (previewIndex === null) return;

    const previousMediaModalState = document.body.dataset.mediaModalOpen;
    const previousOverflow = document.body.style.overflow;
    const pausedBackgroundVideos = Array.from(document.querySelectorAll("video")).filter(
      (video) => video !== previewVideoRef.current && !video.paused,
    );

    document.body.dataset.mediaModalOpen = "true";
    pausedBackgroundVideos.forEach((video) => video.pause());

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closePreview();
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPreview(-1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToPreview(1);
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousMediaModalState === undefined) {
        delete document.body.dataset.mediaModalOpen;
      } else {
        document.body.dataset.mediaModalOpen = previousMediaModalState;
      }
      pausedBackgroundVideos.forEach((video) => {
        if (video.isConnected) video.play().catch(() => undefined);
      });
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closePreview, goToPreview, previewIndex]);

  if (!galleryItems.length || !active) return null;

  return (
    <div
      className="relative overflow-hidden rounded-[28px] border border-[rgba(var(--accent-rgb),0.24)] bg-[#020807] shadow-[0_28px_90px_rgba(0,0,0,0.55),0_0_70px_rgba(var(--accent-rgb),0.10)]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="pointer-events-none absolute inset-0 opacity-85 [background:radial-gradient(680px_360px_at_44%_14%,rgba(var(--accent-rgb),0.22),transparent_70%),radial-gradient(560px_300px_at_88%_82%,rgba(var(--gold-rgb),0.12),transparent_72%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(var(--accent-rgb),0.75)] to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20" />

      <div className="relative grid gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8 lg:py-10">
        <div className="relative min-h-[500px] overflow-hidden rounded-[24px] bg-black/30 sm:min-h-[560px] lg:min-h-[610px]">
          <div className="absolute left-1/2 top-1/2 h-[470px] w-full max-w-5xl -translate-x-1/2 -translate-y-1/2 [perspective:1500px] sm:h-[540px] lg:h-[580px]">
            <div className="relative h-full w-full [transform-style:preserve-3d]">
              {galleryItems.map((item, idx) => {
                const offset = getLoopOffset(idx, activeIndex, galleryItems.length);
                const absOffset = Math.abs(offset);
                const isActive = offset === 0;
                const posterSrc = item.poster;

                if (absOffset > 2) return null;

                const x = offset * 260;
                const z = isActive ? 120 : -absOffset * 115;
                const scale = Math.max(0.68, 1 - absOffset * 0.12);
                const rotateY = offset * -19;
                const rotateZ = offset * 2.4;
                const opacity = isActive ? 1 : absOffset === 1 ? 0.62 : 0.28;

                return (
                  <button
                    key={`${item.src}-${idx}`}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => {
                      if (isActive) {
                        openPreview(idx);
                        return;
                      }

                      setActiveIndex(idx);
                    }}
                    className={cn(
                      "group absolute left-1/2 top-1/2 h-[410px] w-[min(76vw,320px)] overflow-hidden rounded-[22px] border bg-[#050807] text-left shadow-[0_30px_90px_rgba(0,0,0,0.72)] outline-none transition-[filter,opacity,border-color,box-shadow] duration-700 sm:h-[470px] sm:w-[350px] lg:h-[510px] lg:w-[380px]",
                      isActive
                        ? "border-[rgba(var(--accent-rgb),0.72)] shadow-[0_30px_95px_rgba(0,0,0,0.8),0_0_48px_rgba(var(--accent-rgb),0.34)]"
                        : "border-white/10 grayscale-[0.28] hover:border-white/25",
                    )}
                    style={{
                      opacity,
                      zIndex: 30 - absOffset,
                      transform: `translate3d(calc(-50% + ${x}px), -50%, ${z}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
                      transition:
                        "transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease, filter 520ms ease, border-color 320ms ease, box-shadow 320ms ease",
                    }}
                    aria-label={isActive ? `Open ${item.alt}` : `Show ${item.alt}`}
                    data-cursor-text={isActive ? "PLAY" : "VIEW"}
                  >
                    <div className="absolute inset-0 bg-[radial-gradient(70%_38%_at_50%_0%,rgba(var(--accent-rgb),0.25),transparent_70%)]" />
                    {posterSrc ? (
                      <Image
                        src={posterSrc}
                        alt={item.alt}
                        fill
                        loading={isActive ? "eager" : "lazy"}
                        sizes="(max-width: 640px) 76vw, (max-width: 1024px) 350px, 380px"
                        className={cn(
                          "transition duration-700",
                          item.fit === "contain" ? "object-contain p-3" : "object-cover",
                        )}
                      />
                    ) : (
                      <div className="absolute inset-0 bg-[radial-gradient(70%_40%_at_50%_30%,rgba(var(--accent-rgb),0.22),transparent_68%),linear-gradient(135deg,#07120f,#020807)]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/12 to-black/18" />
                    <div className="absolute left-4 top-4 z-10 inline-flex items-center rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-white/78 backdrop-blur">
                      {item.label ?? "VIDEO"}
                    </div>
                    <div className="absolute inset-0 z-10 flex items-center justify-center">
                      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white shadow-[0_0_24px_rgba(var(--accent-rgb),0.30)] backdrop-blur transition duration-300 group-hover:scale-105">
                        <Play className="ml-1 h-6 w-6" />
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 z-10 p-4">
                      <div className="rounded-[18px] border border-white/12 bg-black/62 p-4 backdrop-blur-md">
                        <div className="text-[10px] font-semibold tracking-[0.22em] text-[var(--accent)]">
                          {String(idx + 1).padStart(2, "0")} /{" "}
                          {String(galleryItems.length).padStart(2, "0")}
                        </div>
                        <div className="mt-1 font-mono text-xl text-white">
                          {item.title ?? item.alt}
                        </div>
                        <div className="mt-2 line-clamp-2 text-xs leading-5 text-white/68">
                          {item.caption ?? item.alt}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-black/72 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-black/72 to-transparent" />
        </div>

        <aside className="flex min-h-[430px] flex-col justify-between rounded-[24px] border border-white/10 bg-black/42 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_0_42px_rgba(var(--accent-rgb),0.08)] backdrop-blur-md">
          <div>
            <div className="inline-flex rounded-full border border-[rgba(var(--accent-rgb),0.32)] bg-[rgba(var(--accent-rgb),0.10)] px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-[var(--accent)]">
              RACE REELS
            </div>
            <h3 className="mt-5 font-mono text-2xl leading-tight text-white">
              {active.title ?? active.alt}
            </h3>
            <p className="mt-4 text-sm leading-7 text-white/68">
              {active.caption ?? active.alt}
            </p>

            <div className="mt-6 overflow-hidden rounded-[18px] border border-white/10 bg-white/[0.04]">
              <div className="relative aspect-video">
                {active.poster ? (
                  <Image
                    src={active.poster}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 100vw, 340px"
                    className="object-cover brightness-[0.78] contrast-[1.1]"
                  />
                ) : (
                  <div className="h-full w-full bg-[radial-gradient(70%_55%_at_50%_35%,rgba(var(--accent-rgb),0.20),transparent_68%),linear-gradient(135deg,#07120f,#020807)]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                <button
                  type="button"
                  onClick={() => openPreview(activeIndex)}
                  className="absolute inset-0 flex items-center justify-center text-white"
                  aria-label={`Play ${active.alt}`}
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/55 shadow-[0_0_22px_rgba(var(--accent-rgb),0.28)] backdrop-blur">
                    <Play className="ml-0.5 h-5 w-5" />
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[18px] border border-white/10 bg-white/[0.04] p-4">
                <div className="text-[10px] font-bold tracking-[0.2em] text-white/45">
                  MOTION
                </div>
                <div className="mt-2 font-mono text-lg text-white">Track Energy</div>
              </div>
              <div className="rounded-[18px] border border-white/10 bg-white/[0.04] p-4">
                <div className="text-[10px] font-bold tracking-[0.2em] text-white/45">
                  CONTENT
                </div>
                <div className="mt-2 font-mono text-lg text-white">Campus Reels</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => goToNext(-1)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/78 transition hover:border-[rgba(var(--accent-rgb),0.5)] hover:text-white"
                aria-label="Previous gallery item"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goToNext(1)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/78 transition hover:border-[rgba(var(--accent-rgb),0.5)] hover:text-white"
                aria-label="Next gallery item"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPaused((current) => !current)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/78 transition hover:border-[rgba(var(--accent-rgb),0.5)] hover:text-white"
                aria-label={isPaused ? "Resume carousel auto-rotation" : "Pause carousel auto-rotation"}
                aria-pressed={isPaused}
              >
                {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => openPreview(activeIndex)}
                className="ml-auto inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-xs font-bold text-white transition hover:bg-[var(--accent-strong)]"
                data-cursor-text="PLAY"
              >
                <Maximize2 className="h-4 w-4" />
                Open
              </button>
            </div>

            <div className="flex gap-2">
              {galleryItems.map((item, idx) => (
                <button
                  key={`${item.src}-dot-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition",
                    idx === activeIndex ? "bg-[var(--accent)]" : "bg-white/16 hover:bg-white/30",
                  )}
                  aria-label={`Show gallery item ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {preview ? (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={preview.title ?? preview.alt}
            onClick={closePreview}
          >
            <motion.div
              initial={{ scale: 0.985, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.985, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative w-full max-w-5xl overflow-hidden rounded-[20px] border border-white/12 bg-black shadow-[0_18px_58px_rgba(0,0,0,0.55)]"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={closePreview}
                className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 transition hover:bg-white/[0.08]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="absolute left-3 top-3 z-10 rounded-full border border-white/12 bg-black/55 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-white/72 backdrop-blur">
                {String((previewIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                {String(galleryItems.length).padStart(2, "0")}
              </div>

              <button
                type="button"
                onClick={() => goToPreview(-1)}
                className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/58 text-white/82 backdrop-blur transition hover:border-[rgba(var(--accent-rgb),0.58)] hover:text-white"
                aria-label="Previous video"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => goToPreview(1)}
                className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/58 text-white/82 backdrop-blur transition hover:border-[rgba(var(--accent-rgb),0.58)] hover:text-white"
                aria-label="Next video"
              >
                <ArrowRight className="h-5 w-5" />
              </button>

              <div className="relative aspect-video w-full bg-black">
                <video
                  key={preview.src}
                  ref={previewVideoRef}
                  src={preview.src}
                  poster={preview.poster}
                  controls
                  muted
                  loop
                  playsInline
                  preload="auto"
                  controlsList="nodownload"
                  className="h-full w-full bg-black object-contain [transform:translateZ(0)]"
                />
              </div>

              <div className="border-t border-white/10 p-4">
                <div className="text-[10px] font-semibold tracking-[0.22em] text-[var(--accent)]">
                  {preview.label ?? "VIDEO"}
                </div>
                <div className="mt-1 font-mono text-xl text-white">{preview.title ?? preview.alt}</div>
                {preview.caption ? (
                  <p className="mt-2 text-sm leading-6 text-white/62">{preview.caption}</p>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}





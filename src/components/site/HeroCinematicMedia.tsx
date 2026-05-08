"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

export function HeroCinematicMedia({
  videoSrc,
  posterSrc,
}: {
  videoSrc: string;
  posterSrc: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(true);

  const telemetry = useMemo(
    () => [
      { k: "SCENE", v: "LIVE" },
      { k: "MODE", v: "CINEMATIC" },
      { k: "SYNC", v: "LOCKED" },
    ],
    [],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const io = new IntersectionObserver(
      (entries) => {
        const active = entries.some((e) => e.isIntersecting);
        setInView(active);
      },
      { threshold: 0.18 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (inView) {
      void video.play().catch(() => null);
    } else {
      video.pause();
    }
  }, [inView]);

  return (
    <div className="absolute inset-0">
      <video
        ref={videoRef}
        className="h-full w-full object-cover opacity-30"
        src={videoSrc}
        poster={posterSrc}
        autoPlay
        muted={muted}
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,10,0.5),rgba(5,6,10,0.82)_35%,rgba(5,6,10,0.92))]" />
      <div className="absolute inset-0 [background:radial-gradient(65%_50%_at_65%_35%,rgba(65,230,255,0.12),transparent_62%),radial-gradient(50%_35%_at_25%_70%,rgba(255,59,107,0.08),transparent_64%)]" />

      <div className="pointer-events-none absolute right-4 top-24 z-20 hidden rounded-2xl border border-white/12 bg-black/45 px-3 py-2 backdrop-blur sm:flex sm:items-center sm:gap-2">
        {telemetry.map((item) => (
          <div key={item.k} className="rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
            <div className="text-[9px] font-semibold tracking-[0.2em] text-white/50">
              {item.k}
            </div>
            <div className="text-[11px] font-semibold text-white/80">{item.v}</div>
          </div>
        ))}
      </div>

      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
        <button
          suppressHydrationWarning
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-black/45 text-white/80 backdrop-blur transition hover:bg-black/60"
          onClick={() => {
            const video = videoRef.current;
            if (!video) return;
            if (video.paused) {
              void video.play();
            } else {
              video.pause();
            }
          }}
          aria-label={playing ? "Pause hero video" : "Play hero video"}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        <button
          suppressHydrationWarning
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-black/45 text-white/80 backdrop-blur transition hover:bg-black/60"
          onClick={() => {
            const video = videoRef.current;
            if (!video) return;
            video.muted = !video.muted;
            setMuted(video.muted);
          }}
          aria-label={muted ? "Unmute hero video" : "Mute hero video"}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}


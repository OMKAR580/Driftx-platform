import { HeroKartScene } from "@/components/three/HeroKartScene";

export function HeroCinematicMedia({
  videoSrc,
  posterSrc,
}: {
  videoSrc: string;
  posterSrc: string;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[var(--bg-0)]">
      <video
        className="absolute inset-0 h-full w-full scale-105 object-cover object-[52%_50%] opacity-[0.65] brightness-[0.52] contrast-[1.18] saturate-[1.05] sm:object-[58%_50%] lg:object-[64%_50%]"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={posterSrc}
        aria-hidden="true"
      >
        <source src={videoSrc} type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--bg-0)_0%,rgba(4,4,5,0.96)_24%,rgba(4,4,5,0.78)_50%,rgba(4,4,5,0.42)_78%,rgba(4,4,5,0.72)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,4,5,0.72),rgba(4,4,5,0.28)_30%,rgba(4,4,5,0.9)_100%)]" />
      <div className="absolute inset-0 [background:radial-gradient(50%_38%_at_74%_28%,rgba(var(--accent-rgb),0.08),transparent_68%),radial-gradient(42%_30%_at_80%_72%,rgba(var(--gold-rgb),0.04),transparent_72%),linear-gradient(115deg,rgba(var(--accent-rgb),0.04),transparent_46%)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--bg-0)] to-transparent" />
      <div className="absolute left-0 top-0 h-full w-px bg-gradient-to-b from-transparent via-[rgba(var(--accent-rgb),0.5)] to-transparent opacity-50" />

      <div className="pointer-events-auto absolute bottom-6 left-[2%] right-[2%] top-[52%] z-[2] opacity-95 drop-shadow-[0_28px_60px_rgba(0,0,0,0.58)] sm:left-[10%] sm:right-[10%] sm:top-[48%] lg:bottom-10 lg:left-[54%] lg:right-[3%] lg:top-[18%] xl:left-[58%]">
        <HeroKartScene />
      </div>
    </div>
  );
}

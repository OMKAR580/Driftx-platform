import Image from "next/image";

import { socialPosts } from "@/content/social";
import { cn } from "@/lib/cn";

export function SocialProof() {
  const isSinglePost = socialPosts.length === 1;

  return (
    <section id="social" className="py-16 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)]">
              SOCIAL / TRACK FEED
            </div>
            <h2 className="mt-3 font-mono text-3xl tracking-normal text-[var(--fg-0)] sm:text-4xl">
              Content that sells the next race.
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-[var(--fg-1)]">
            Add real Instagram reels, shorts, and event clips here as the brand grows. These cards are
            built to show proof without slowing down the page.
          </p>
        </div>

        <div className={cn("mt-10 grid gap-4", isSinglePost ? "mx-auto max-w-5xl" : "md:grid-cols-3")}>
          {socialPosts.map((post) => (
            <a
              key={`${post.platform}-${post.title}`}
              href={post.href}
              target="_blank"
              rel="noreferrer"
              className="group relative overflow-hidden rounded-[28px] border border-[rgba(var(--accent-rgb),0.42)] bg-[#020807] p-2 shadow-[0_34px_100px_rgba(0,0,0,0.58),0_0_54px_rgba(var(--accent-rgb),0.18)] transition duration-500 hover:-translate-y-1 hover:border-[rgba(var(--accent-rgb),0.72)] hover:shadow-[0_42px_120px_rgba(0,0,0,0.68),0_0_78px_rgba(var(--accent-rgb),0.30)]"
              data-cursor-text="OPEN"
            >
              <div className="pointer-events-none absolute -inset-24 opacity-70 blur-3xl transition duration-500 group-hover:opacity-100 [background:radial-gradient(circle_at_28%_18%,rgba(var(--accent-rgb),0.34),transparent_34%),radial-gradient(circle_at_82%_88%,rgba(var(--gold-rgb),0.20),transparent_34%)]" />
              <div
                className={cn(
                  "relative overflow-hidden rounded-[22px] bg-[var(--bg-2)]",
                  isSinglePost ? "min-h-[540px] sm:min-h-[620px] lg:min-h-[680px]" : "aspect-[4/5]",
                )}
              >
                {post.media.kind === "video" ? (
                  <video
                    src={post.media.src}
                    poster={post.media.poster}
                    autoPlay
                    preload="metadata"
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <Image
                    src={post.media.src}
                    alt={post.title}
                    fill
                    sizes={isSinglePost ? "(max-width: 1024px) 94vw, 1040px" : "(max-width: 768px) 100vw, 33vw"}
                    className="object-cover object-[center_38%] opacity-95 brightness-[0.9] contrast-[1.08] saturate-[0.98] transition duration-700 group-hover:scale-[1.03] group-hover:brightness-100"
                  />
                )}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,8,7,0.02),rgba(2,8,7,0.08)_44%,rgba(2,8,7,0.82)),radial-gradient(62%_40%_at_50%_0%,rgba(var(--accent-rgb),0.18),transparent_72%)]" />
                <div className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/10" />
                <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7">
                  <div className="mb-3 h-px w-full bg-gradient-to-r from-[rgba(var(--accent-rgb),0.86)] via-[rgba(var(--accent-rgb),0.26)] to-transparent" />
                  <div className="font-mono text-3xl font-black leading-tight text-white drop-shadow-[0_8px_24px_rgba(0,0,0,0.55)] sm:text-5xl">
                    {post.title}
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

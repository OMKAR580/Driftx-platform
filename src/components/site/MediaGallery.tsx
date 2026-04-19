"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, X } from "lucide-react";

import type { GalleryItem } from "@/content/site";
import { cn } from "@/lib/cn";

export function MediaGallery({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<GalleryItem | null>(null);

  const grid = useMemo(() => items.slice(0, 8), [items]);

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {grid.map((item, idx) => {
          const span =
            idx === 0 ? "lg:col-span-7 lg:row-span-2" : idx === 1 ? "lg:col-span-5" : "lg:col-span-4";
          return (
            <button
              key={`${item.src}-${idx}`}
              onClick={() => setActive(item)}
              className={cn(
                "group dx-hover-card relative overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.03] text-left shadow-[0_18px_70px_rgba(0,0,0,0.45)]",
                span,
              )}
            >
              <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(80%_60%_at_50%_40%,rgba(65,230,255,0.14),transparent_65%)]" />

              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={item.kind === "image" ? item.src : item.poster ?? item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-center opacity-[0.92] transition duration-500 group-hover:scale-[1.02] group-hover:opacity-100"
                />
                {item.kind === "video" ? (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white/85 backdrop-blur">
                      <Play className="h-5 w-5" />
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <div className="rounded-2xl border border-white/10 bg-black/55 px-4 py-3 backdrop-blur">
                  <div className="text-xs font-semibold tracking-[0.22em] text-white/60">
                    {item.kind === "video" ? "VIDEO" : "PHOTO"}
                  </div>
                  <div className="dx-hover-text mt-1 text-sm text-white/85">{item.alt}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {active ? (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.98, y: 10, filter: "blur(10px)" }}
              animate={{ scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ scale: 0.98, y: 10, filter: "blur(10px)" }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="relative w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/12 bg-black/60 shadow-[0_25px_90px_rgba(0,0,0,0.65)]"
            >
              <button
                onClick={() => setActive(null)}
                className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/80 transition hover:bg-white/[0.08]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/9] w-full">
                {active.kind === "video" ? (
                  <video
                    src={active.src}
                    poster={active.poster}
                    controls
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={active.src}
                    alt={active.alt}
                    fill
                    sizes="(max-width: 1280px) 100vw, 1200px"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="border-t border-white/10 p-4">
                <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                  DRIFTX PROOF
                </div>
                <div className="mt-1 text-sm text-white/80">{active.alt}</div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}


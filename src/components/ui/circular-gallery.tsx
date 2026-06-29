"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import {
  forwardRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/cn";

export interface CircularGalleryItem {
  title: string;
  subtitle: string;
  label?: string;
  caption?: string;
  image: {
    src: string;
    alt: string;
    pos?: string;
    fit?: "cover" | "contain";
  };
}

interface CircularGalleryProps extends HTMLAttributes<HTMLDivElement> {
  items: CircularGalleryItem[];
  radius?: number;
  autoRotateSpeed?: number;
}

export const CircularGallery = forwardRef<HTMLDivElement, CircularGalleryProps>(
  ({ items, className, radius = 560, autoRotateSpeed = 0.018, ...props }, ref) => {
    const [rotation, setRotation] = useState(0);
    const [isScrolling, setIsScrolling] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [isPortalReady, setIsPortalReady] = useState(false);
    const [viewportWidth, setViewportWidth] = useState(1200);
    const dragStateRef = useRef({ startX: 0, startRotation: 0, hasMoved: false });
    const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    const anglePerItem = items.length ? 360 / items.length : 0;
    const selectedItem = selectedIndex === null ? null : items[selectedIndex] ?? null;

    useEffect(() => {
      const updateViewport = () => setViewportWidth(window.innerWidth);

      updateViewport();
      window.addEventListener("resize", updateViewport);

      return () => window.removeEventListener("resize", updateViewport);
    }, []);

    useEffect(() => {
      setIsPortalReady(true);
    }, []);

    useEffect(() => {
      if (selectedIndex === null) return;

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }, [selectedIndex]);



    useEffect(() => {
      const handleScroll = () => {
        setIsScrolling(true);

        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }

        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollProgress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

        setRotation(scrollProgress * 360);

        scrollTimeoutRef.current = setTimeout(() => {
          setIsScrolling(false);
        }, 150);
      };

      window.addEventListener("scroll", handleScroll, { passive: true });

      return () => {
        window.removeEventListener("scroll", handleScroll);

        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
      };
    }, []);

    useEffect(() => {
      const autoRotate = () => {
        const hasMediaModalOpen = document.body.dataset.mediaModalOpen === "true";

        if (!isScrolling && selectedIndex === null && !hasMediaModalOpen) {
          setRotation((current) => current + autoRotateSpeed);
        }

        animationFrameRef.current = requestAnimationFrame(autoRotate);
      };

      animationFrameRef.current = requestAnimationFrame(autoRotate);

      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    }, [autoRotateSpeed, isScrolling, selectedIndex]);

    const geometry = useMemo(() => {
      if (viewportWidth < 640) {
        return { radius: Math.min(radius, 255), width: 218, height: 306 };
      }

      if (viewportWidth < 1024) {
        return { radius: Math.min(radius, 390), width: 260, height: 365 };
      }

      return { radius, width: 310, height: 430 };
    }, [radius, viewportWidth]);

    if (!items.length) return null;

    function temporarilyHoldRotation(duration = 320) {
      setIsScrolling(true);

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, duration);
    }

    function rotateBy(direction: number) {
      temporarilyHoldRotation();
      setRotation((current) => current + direction * anglePerItem);
    }

    function selectPoster(index: number) {
      const normalizedIndex = ((index % items.length) + items.length) % items.length;

      temporarilyHoldRotation(420);
      setSelectedIndex(normalizedIndex);
      setRotation(-normalizedIndex * anglePerItem);
    }

    function showSelectedBy(direction: number) {
      if (selectedIndex === null) return;
      selectPoster(selectedIndex + direction);
    }

    function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
      setIsScrolling(true);
      dragStateRef.current = {
        startX: event.clientX,
        startRotation: rotation,
        hasMoved: false,
      };
    }

    function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
      if (!isDragging) return;

      const deltaX = event.clientX - dragStateRef.current.startX;
      dragStateRef.current.hasMoved = Math.abs(deltaX) > 4;
      setRotation(dragStateRef.current.startRotation + deltaX * 0.22);
    }

    function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
      if (!isDragging) return;

      event.currentTarget.releasePointerCapture(event.pointerId);
      setIsDragging(false);

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 180);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      if (selectedIndex !== null) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        rotateBy(1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        rotateBy(-1);
      }
    }

    return (
      <div
        ref={ref}
        role="region"
        aria-label="DriftX partner poster gallery"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={cn(
          "relative flex h-full w-full cursor-grab select-none items-center justify-center outline-none active:cursor-grabbing",
          className,
        )}
        style={{ perspective: "2000px" }}
        {...props}
      >
        <div
          className="relative h-full w-full will-change-transform"
          style={{
            transform: `rotateY(${rotation}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {items.map((item, index) => {
            const itemAngle = index * anglePerItem;
            const totalRotation = rotation % 360;
            const relativeAngle = (itemAngle + totalRotation + 360) % 360;
            const normalizedAngle = Math.abs(relativeAngle > 180 ? 360 - relativeAngle : relativeAngle);
            const opacity = normalizedAngle > 112 ? 0 : Math.max(0.08, 1 - normalizedAngle / 105);
            const isDimmed = normalizedAngle > 52;

            return (
              <button
                type="button"
                suppressHydrationWarning
                key={`${item.image.src}-${index}`}
                onPointerDown={(event) => {
                  event.stopPropagation();
                  dragStateRef.current.hasMoved = false;
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  selectPoster(index);
                }}
                aria-label={`Open ${item.title}`}
                className={cn(
                  "group absolute cursor-zoom-in overflow-hidden rounded-[22px] border bg-[#050807] text-left shadow-[0_32px_90px_rgba(0,0,0,0.68)] outline-none transition-[opacity,filter,border-color,box-shadow] duration-300 focus-visible:border-[rgba(var(--accent-rgb),0.72)] focus-visible:shadow-[0_32px_90px_rgba(0,0,0,0.68),0_0_0_2px_rgba(var(--accent-rgb),0.32)]",
                  isDimmed
                    ? "border-white/10 grayscale-[0.35]"
                    : "border-[rgba(var(--accent-rgb),0.62)] shadow-[0_32px_90px_rgba(0,0,0,0.68),0_0_34px_rgba(var(--accent-rgb),0.16)]",
                )}
                style={{
                  width: geometry.width,
                  height: geometry.height,
                  left: "50%",
                  top: "50%",
                  marginLeft: geometry.width / -2,
                  marginTop: geometry.height / -2,
                  opacity,
                  transform: `rotateY(${itemAngle}deg) translateZ(${geometry.radius}px)`,
                  transition: "opacity 0.3s linear, filter 0.3s ease, border-color 0.3s ease",
                  backfaceVisibility: "hidden",
                  pointerEvents: normalizedAngle > 112 ? "none" : "auto",
                }}
              >
                <div className="absolute inset-0 bg-[radial-gradient(78%_38%_at_50%_0%,rgba(var(--accent-rgb),0.28),transparent_70%),linear-gradient(135deg,rgba(255,255,255,0.08),transparent_34%,rgba(var(--gold-rgb),0.08))]" />
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  sizes="(max-width: 640px) 218px, (max-width: 1024px) 260px, 310px"
                  className={cn(
                    "transition duration-500 group-hover:scale-[1.025]",
                    item.image.fit === "contain" ? "object-contain p-4" : "object-cover",
                  )}
                  style={{ objectPosition: item.image.pos ?? "center" }}
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/12 to-black/18" />
                <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-white/75 backdrop-blur">
                  {item.label ?? "PARTNER"}
                </div>
                <div className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/75 opacity-0 backdrop-blur transition group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <h3 className="font-mono text-xl leading-tight">{item.title}</h3>
                  <p className="mt-1 text-xs font-semibold tracking-[0.16em] text-[var(--accent)]">
                    {item.subtitle}
                  </p>
                  {item.caption ? (
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-white/66">
                      {item.caption}
                    </p>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-x-3 top-1/2 z-30 flex -translate-y-1/2 justify-between sm:inset-x-5">
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              rotateBy(1);
            }}
            className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/12 bg-black/58 text-white/82 shadow-[0_18px_45px_rgba(0,0,0,0.45)] backdrop-blur transition hover:border-[rgba(var(--accent-rgb),0.6)] hover:bg-[rgba(var(--accent-rgb),0.14)] hover:text-white"
            aria-label="Previous partner poster"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              rotateBy(-1);
            }}
            className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/12 bg-black/58 text-white/82 shadow-[0_18px_45px_rgba(0,0,0,0.45)] backdrop-blur transition hover:border-[rgba(var(--accent-rgb),0.6)] hover:bg-[rgba(var(--accent-rgb),0.14)] hover:text-white"
            aria-label="Next partner poster"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {isPortalReady
          ? createPortal(
            <AnimatePresence>
              {selectedItem ? (
            <motion.div
              className="fixed inset-0 z-[110] flex items-center justify-center bg-black/78 p-3 backdrop-blur sm:p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-label={selectedItem.title}
              onClick={() => setSelectedIndex(null)}
              onPointerDown={(event) => event.stopPropagation()}
              onPointerMove={(event) => event.stopPropagation()}
              onPointerUp={(event) => event.stopPropagation()}
            >
              <motion.div
                initial={{ scale: 0.97, y: 12, filter: "blur(10px)" }}
                animate={{ scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ scale: 0.97, y: 12, filter: "blur(10px)" }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] border border-[rgba(var(--accent-rgb),0.38)] bg-[#020807] shadow-[0_32px_120px_rgba(0,0,0,0.82),0_0_86px_rgba(var(--accent-rgb),0.22)] sm:max-h-[calc(100dvh-2rem)]"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="absolute right-3 top-3 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-black/55 text-white/80 backdrop-blur transition hover:bg-white/[0.08]"
                  aria-label="Close partner poster"
                >
                  <X className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    showSelectedBy(-1);
                  }}
                  className="absolute left-3 top-1/2 z-30 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/55 text-white/82 backdrop-blur transition hover:border-[rgba(var(--accent-rgb),0.58)] hover:text-white"
                  aria-label="Previous large partner poster"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    showSelectedBy(1);
                  }}
                  className="absolute right-3 top-1/2 z-30 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-black/55 text-white/82 backdrop-blur transition hover:border-[rgba(var(--accent-rgb),0.58)] hover:text-white"
                  aria-label="Next large partner poster"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                <div className="relative h-[min(62dvh,640px)] w-full shrink-0 bg-black sm:h-[min(66dvh,700px)]">
                  <div className="absolute left-4 top-4 z-20 rounded-full border border-white/12 bg-black/55 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-white/72 backdrop-blur">
                    {String((selectedIndex ?? 0) + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                  </div>
                  <Image
                    src={selectedItem.image.src}
                    alt={selectedItem.image.alt}
                    fill
                    sizes="(max-width: 1280px) 94vw, 1024px"
                    className={cn(
                      selectedItem.image.fit === "contain" ? "object-contain p-4 sm:p-6" : "object-cover",
                    )}
                    style={{ objectPosition: selectedItem.image.pos ?? "center" }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/12" />
                </div>

                <div className="shrink-0 border-t border-white/10 p-4 sm:p-5">
                  <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)]">
                    {selectedItem.subtitle}
                  </div>
                  <h3 className="mt-2 font-mono text-2xl text-white">{selectedItem.title}</h3>
                  {selectedItem.caption ? (
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/68">
                      {selectedItem.caption}
                    </p>
                  ) : null}
                </div>
              </motion.div>
            </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
      </div>
    );
  },
);

CircularGallery.displayName = "CircularGallery";

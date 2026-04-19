export const driftxStats = [
  { label: "Cities activated", value: 12, suffix: "+" },
  { label: "Campus footfall", value: 180000, suffix: "+" },
  { label: "Brand impressions", value: 4200000, suffix: "+" },
  { label: "Show runtime", value: 240, suffix: " min" },
];

export const advantages = [
  {
    title: "Pro Drift Fleet",
    body: "Real machines. Real sound. Real smoke. A curated drift lineup built for safety, reliability, and repeatable campus execution.",
    accent: "cyan",
  },
  {
    title: "Telemetry-Led Experience",
    body: "Live-feel UI, timing, counters, and performance moments that turn a show into a premium product experience.",
    accent: "violet",
  },
  {
    title: "Elite Safety + Ops",
    body: "Barrier strategy, marshals, entry flows, and backstage discipline—built like a motorsport operation, not a fest stall.",
    accent: "coral",
  },
  {
    title: "Sponsor-Ready Activation",
    body: "Tiered visibility, content amplification, and premium integration points designed for brand partners who care about recall.",
    accent: "cyan",
  },
  {
    title: "Scalable Setup",
    body: "Modular track footprint, rapid install, and consistent quality across cities—built to scale with your event calendar.",
    accent: "violet",
  },
  {
    title: "Crowd Energy Engineering",
    body: "Pre-show build-up, high-impact moments, and post-event content loops—so the experience travels beyond the venue.",
    accent: "coral",
  },
];

export const processSteps = [
  {
    k: "01",
    title: "Plan + Align",
    body: "College/fest goals, sponsor objectives, space assessment, and show format locked with clear checkpoints.",
  },
  {
    k: "02",
    title: "Track + Safety",
    body: "Barrier layout, marshals, entry flows, staging zones, and risk controls—mapped like a proper motorsport run.",
  },
  {
    k: "03",
    title: "Brand Integration",
    body: "Activation packages, visibility points, on-ground placement, and content hooks designed for sponsor ROI.",
  },
  {
    k: "04",
    title: "Show Execution",
    body: "Cinematic timing, crowd control, high-impact moments, and disciplined operations from setup to teardown.",
  },
];

export type GalleryItem =
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; poster?: string; alt: string };

export const heroMedia = {
  video: "/media/hero/DrifitX.mp4",
  poster: "/media/hero/DrifitX-1.jpeg",
};

export const sectionMedia = {
  about: "/media/hero/DrifitX-2.jpeg",
  colleges: "/media/hero/DrifitX-4.jpeg",
  sponsors: "/media/hero/DrifitX-3.jpeg",
};

export const gallery: GalleryItem[] = [
  {
    kind: "image",
    src: "/media/hero/DrifitX-1.jpeg",
    alt: "DriftX campus motorsport moment",
  },
  {
    kind: "image",
    src: "/media/hero/DrifitX-2.jpeg",
    alt: "Crowd energy and sponsor visibility",
  },
  {
    kind: "video",
    src: "/media/hero/DrifitX.mp4",
    poster: "/media/hero/DrifitX-3.jpeg",
    alt: "Cinematic DriftX highlight reel",
  },
  {
    kind: "image",
    src: "/media/hero/DrifitX-4.jpeg",
    alt: "Track setup and safety operations",
  },
];


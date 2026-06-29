export const driftxStats = [
  { label: "Karting sessions planned", value: 320, suffix: "+" },
  { label: "Student racers engaged", value: 18000, suffix: "+" },
  { label: "Brand reach potential", value: 1200000, suffix: "+" },
  { label: "Avg event runtime", value: 210, suffix: " min" },
];

export const advantages = [
  {
    title: "Race-Day Karting Format",
    body: "Timed heats, leaderboard finals, podium moments, and clean participant flow built for students, families, and organizations.",
    accent: "cyan",
  },
  {
    title: "Telemetry-Led Experience",
    body: "Lap timing, race control screens, result tables, and digital passes that make every event feel product-grade.",
    accent: "violet",
  },
  {
    title: "Elite Safety + Ops",
    body: "Barrier strategy, marshals, entry flows, helmets, waivers, and backstage discipline built for repeatable execution.",
    accent: "coral",
  },
  {
    title: "Sponsor-Ready Activation",
    body: "Tiered visibility, content amplification, and premium integration points designed for brand partners who care about recall.",
    accent: "cyan",
  },
  {
    title: "Scalable Setup",
    body: "Modular track footprint, rapid install, and consistent quality across cities and campuses.",
    accent: "violet",
  },
  {
    title: "Crowd Energy Engineering",
    body: "Pre-show build-up, high-impact moments, and post-event content loops - so the experience travels beyond the venue.",
    accent: "coral",
  },
];

export const processSteps = [
  {
    k: "01",
    title: "Plan + Align",
    body: "College, brand, or organization goals mapped to a karting format, space plan, ticketing model, and sponsor visibility.",
  },
  {
    k: "02",
    title: "Track + Safety",
    body: "Barrier layout, marshals, entry flows, staging zones, and risk controls mapped before race day.",
  },
  {
    k: "03",
    title: "Brand Integration",
    body: "Activation packages, visibility points, on-ground placement, and content hooks designed for sponsor ROI.",
  },
  {
    k: "04",
    title: "Show Execution",
    body: "Timed heats, crowd control, content capture, podium moments, and disciplined operations from setup to teardown.",
  },
];

export type GalleryItem =
  | {
      kind: "image";
      src: string;
      alt: string;
      title?: string;
      label?: string;
      caption?: string;
      fit?: "cover" | "contain";
    }
  | {
      kind: "video";
      src: string;
      poster?: string;
      alt: string;
      title?: string;
      label?: string;
      caption?: string;
      fit?: "cover" | "contain";
    };

export const heroMedia = {
  video: "/media/hero/driftx-hero-loop.mp4",
  poster: "/media/hero/driftx-team-win.webp",
};

export const sectionMedia = {
  about: "/media/gallery/covers/cover2.jpg",
  colleges: "/media/hero/driftx-team-win.webp",
  sponsors: "/media/gallery/posters/red bull.webp",
};

export const galleryVideos: Extract<GalleryItem, { kind: "video" }>[] = [
  {
    kind: "video",
    src: "/media/gallery/videos/driftx-lpu-reel.mp4",
    poster: "/media/gallery/covers/cover2.jpg",
    alt: "DriftX LPU Instagram race reel",
    title: "LPU race reel",
    label: "INSTAGRAM VIDEO",
    caption: "Helmet-on race energy from DriftX's Instagram proof, built for students and campus buzz.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/driftx-techkriti-reel.mp4",
    poster: "/media/hero/driftx-team-win.webp",
    alt: "DriftX Techkriti IIT Kanpur Instagram reel",
    title: "Techkriti x DriftX",
    label: "CAMPUS REEL",
    caption: "A festival-scale proof clip that shows DriftX can travel with major campus energy.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/driftx-advitiya-reel.mp4",
    poster: "/media/gallery/covers/cover4.jpg",
    alt: "DriftX Advitiya event Instagram reel",
    title: "Advitiya drift reel",
    label: "EVENT REEL",
    caption: "A high-motion event reel that keeps the gallery feeling alive between partner cards.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQMG0VAPIY-Ncr4FSt2CLR7F5a1JgNS29LeTFPAVoNqKzuOcnmjCRaEUAXWBd2sXx-dvLdtOhKLCAKE1jFsXoC2bZnNEDBja1u7NwOw.mp4",
    poster: "/media/gallery/covers/cover1.jpg",
    alt: "DriftX race reel clip 04",
    title: "Trackside race cut",
    label: "DRIFTX REEL",
    caption: "Fast karting motion from the DriftX content bank.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQNBiX_fkTDiruNrmLS1_nnL17QmHhRKkPuXwFiN-PXoHezERSQOckS_K7ZGlcWwSdsZ74qv1mSnxkne3SpSC7AvmtdWmB7qZSlO3wk.mp4",
    poster: "/media/gallery/covers/cover2.jpg",
    alt: "DriftX race reel clip 05",
    title: "Campus karting pulse",
    label: "DRIFTX REEL",
    caption: "A punchy short-form clip for event energy and social proof.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQNmAKVxxo-h8XbKgNA-Ik4NWbQHIiLMCeN5Y6bn5EPNfTWO17wLwLWVCanCPw6UulriTwc6iF5ajUTF1Un5-FGXUdsnR4RjCTF7yBg.mp4",
    poster: "/media/gallery/covers/cover3.jpg",
    alt: "DriftX race reel clip 06",
    title: "Race lane highlight",
    label: "DRIFTX REEL",
    caption: "More motion depth for the reel carousel without repeating the same proof card.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQONTs2k-m5YJUL7GIIxBlcoDE2Xwzq8Pq2Q73NsBq7AuOihIR3wrYn0y2UUwHVvPyhjB-XCcTT_UeK3GJXpet-6avTeyk5ccIUxqLk.mp4",
    poster: "/media/gallery/covers/cover4.jpg",
    alt: "DriftX race reel clip 07",
    title: "Festival track energy",
    label: "DRIFTX REEL",
    caption: "A saved DriftX clip added into the premium race-reel orbit.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQO_k9V96H5Kk8CfD_FMb-72NAEVPfXCsDsiW87YujCggAenZF2ihhTXifai5p1-PhLxZPbTqCtDXmCwoqdhW5fLEqcV7RPZGrLF4gk.mp4",
    poster: "/media/gallery/covers/download.jpg",
    alt: "DriftX race reel clip 08",
    title: "Kart reveal moment",
    label: "DRIFTX REEL",
    caption: "A clean reel slot for another saved event video.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQPNPf7doGCtszYgxtmmGtv6VxxWJ6Gd7qn0epAh9qjGfadXuhmfEkt55q9U74WzMhyCrjT6NIjyxlasEj-5OA46nGQhBH2H_5Gm464.mp4",
    poster: "/media/gallery/covers/cover1.jpg",
    alt: "DriftX race reel clip 09",
    title: "Race-day reel",
    label: "DRIFTX REEL",
    caption: "Short-form proof that keeps the media section feeling complete.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQMomjP9yZDmVFQllRBt_UQoGjy8sINpNmba0DatzBZxfiv7jrv2qBxNf6L8tbzAhjYTf_uYjTYZNBz09eoZ_NqvB3qGb-zWujkH99A.mp4",
    poster: "/media/gallery/covers/cover2.jpg",
    alt: "DriftX race reel clip 10",
    title: "Track crowd cut",
    label: "DRIFTX REEL",
    caption: "Another saved reel added to the interactive video stage.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQMJLN87zRj3f3YEz5qQacHjl97aLNmL1J0dGkL0ggAJDsB_SIo0e_ivf4Z8OHV_UN28lF3KrZJjkQj84oFuzT6kroKLnM-N64p3XJw.mp4",
    poster: "/media/gallery/covers/cover3.jpg",
    alt: "DriftX race reel clip 11",
    title: "Crew-side motion",
    label: "DRIFTX REEL",
    caption: "A compact motion clip for the DriftX video carousel.",
  },
  {
    kind: "video",
    src: "/media/gallery/videos/AQP8JwUnVOgxgBkMgW2ARD5q8sl5cCfVBvteLujAyp_x2qZlTFqW1RPFDdDh_9Zh2-w8bOWS6HetA4h9KJH7wfPJtFDJqLda_m0IGSk.mp4",
    poster: "/media/gallery/covers/cover4.jpg",
    alt: "DriftX race reel clip 12",
    title: "Speed pass reel",
    label: "DRIFTX REEL",
    caption: "The saved reel folder now feeds the premium video carousel instead of only three cards.",
  },
];
export const galleryPhotos: Extract<GalleryItem, { kind: "image" }>[] = [
  {
    kind: "image",
    src: "/media/gallery/posters/red bull.webp",
    alt: "DriftX Red Bull official partner poster",
    title: "Red Bull partner",
    label: "OFFICIAL PARTNER",
    caption: "The strongest PR proof card: partner trust, logo recall, and sponsor credibility in one frame.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/Domino's.webp",
    alt: "DriftX Domino's official partner poster",
    title: "Domino's partner",
    label: "OFFICIAL PARTNER",
    caption: "Food partner visibility adds mainstream recall to the DriftX race-day experience.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/IDFC FIRST Bank.webp",
    alt: "DriftX IDFC FIRST Bank official partner poster",
    title: "IDFC FIRST Bank",
    label: "OFFICIAL PARTNER",
    caption: "A finance partner card that gives the sponsor wall a more serious institutional signal.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/abhibus.webp",
    alt: "DriftX Abhibus official travel partner poster",
    title: "Abhibus partner",
    label: "TRAVEL PARTNER",
    caption: "Travel partner proof that helps DriftX feel bigger than a single venue.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/belgian waffle.webp",
    alt: "DriftX Belgian Waffle official partner poster",
    title: "Belgian Waffle",
    label: "OFFICIAL PARTNER",
    caption: "A lifestyle partner card that adds campus-friendly brand texture to the gallery.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/The Applicable.webp",
    alt: "DriftX The Applicable official partner poster",
    title: "The Applicable",
    label: "OFFICIAL PARTNER",
    caption: "A clean sponsor announcement that expands the partner story beyond headline names.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/Prera.webp",
    alt: "DriftX Prera official marketing and branding partner poster",
    title: "Prera partner",
    label: "MARKETING PARTNER",
    caption: "Branding partner proof that supports DriftX's content and activation positioning.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/Deja brew.webp",
    alt: "DriftX Deja Brew official partner poster",
    title: "Deja Brew",
    label: "OFFICIAL PARTNER",
    caption: "A premium lifestyle partner card that keeps the PR wall varied and memorable.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/Nalanda foundation.webp",
    alt: "DriftX Nalanda Foundation official partner poster",
    title: "Nalanda Foundation",
    label: "OFFICIAL PARTNER",
    caption: "A foundation partner card that widens the credibility mix behind DriftX.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/Pitchin.webp",
    alt: "DriftX Pitchin official partner poster",
    title: "Pitchin partner",
    label: "OFFICIAL PARTNER",
    caption: "A stage and ideas partner that helps the collaboration story feel event-ready.",
    fit: "contain",
  },
  {
    kind: "image",
    src: "/media/gallery/posters/DrifitX-3.jpeg",
    alt: "DriftX Codemia official partner poster",
    title: "Codemia partner",
    label: "OFFICIAL PARTNER",
    caption: "A tech-community partner card that rounds out the full DriftX collaboration wall.",
    fit: "contain",
  },
];



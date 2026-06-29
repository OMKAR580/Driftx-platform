export type SocialPost = {
  platform: "Instagram" | "YouTube" | "LinkedIn";
  title: string;
  metric: string;
  href: string;
  media: {
    kind: "image" | "video";
    src: string;
    poster?: string;
  };
};

export const socialPosts: SocialPost[] = [
  {
    platform: "Instagram",
    title: "DriftX Trackside Crew",
    metric: "",
    href: "https://instagram.com/",
    media: {
      kind: "image",
      src: "/media/hero/driftx-team-win.webp",
    },
  },
];

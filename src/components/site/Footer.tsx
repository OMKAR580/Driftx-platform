"use client";

import { useSyncExternalStore } from "react";
import BeamWordmarkFooter from "@/components/ui/beam-wordmark-footer";

function getActiveTheme(): "red" | "green" {
  if (typeof document === "undefined") return "red";
  return document.documentElement.dataset.theme === "green" ? "green" : "red";
}

function subscribeTheme(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("driftx-theme-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("driftx-theme-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function Footer() {
  const theme = useSyncExternalStore(subscribeTheme, getActiveTheme, () => "red");
  const isGreen = theme === "green";

  return (
    <div id="contact" className="w-full">
      <BeamWordmarkFooter
        brand="DriftX India"
        wordmark="DRIFTX"
        company="DriftX India"
        background={isGreen ? "#07120f" : "#040405"}
        ink={isGreen ? "#f6fff9" : "#fafafa"}
        muted={isGreen ? "#a8b8b0" : "#a1a1aa"}
        accent={isGreen ? "#14b8a6" : "#b91c1c"}
        wordTop={isGreen ? "#0f766e" : "#7f1d1d"}
        wordFoot={isGreen ? "#04120f" : "#120303"}
        wordWeight={700}
        socials={[
          { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
          { label: "YouTube", href: "https://youtube.com", icon: "youtube" },
          { label: "X", href: "https://x.com", icon: "x" },
          { label: "LinkedIn", href: "https://linkedin.com", icon: "linkedin" },
        ]}
        credits={[
          { lead: "Motorsport & Campus Events across ", label: "India", tail: " — Mumbai • Bangalore • Delhi NCR" },
          { lead: "Direct desk: ", label: "hello@driftxindia.com", href: "mailto:hello@driftxindia.com" },
        ]}
        columns={[
          {
            title: "Experiences",
            links: [
              { label: "About DriftX", href: "#about" },
              { label: "Race Packages", href: "#packages" },
              { label: "Proof & Metrics", href: "#achievements" },
              { label: "Event Format", href: "#process" },
              { label: "Media Gallery", href: "#media" },
            ],
          },
          {
            title: "Events & Access",
            links: [
              { label: "Upcoming Events", href: "/events" },
              { label: "Book Race Tickets", href: "/events" },
              { label: "Verify Ticket QR", href: "/verify-ticket" },
              { label: "Campus & Corporate", href: "#register" },
              { label: "Admin Console", href: "/admin/login" },
            ],
          },
        ]}
      />
    </div>
  );
}

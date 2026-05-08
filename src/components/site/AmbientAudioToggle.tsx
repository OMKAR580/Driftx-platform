"use client";

import { useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function AmbientAudioToggle() {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <audio ref={ref} loop preload="none" src="/audio/engine-ambience.mp3" />
      <button
        suppressHydrationWarning
        className="dx-hover-card inline-flex h-11 items-center gap-2 rounded-full border border-white/12 bg-black/50 px-4 text-sm text-white/80 backdrop-blur"
        onClick={async () => {
          const a = ref.current;
          if (!a) return;
          if (on) {
            a.pause();
            setOn(false);
          } else {
            try {
              a.volume = 0.25;
              await a.play();
              setOn(true);
            } catch {
              setOn(false);
            }
          }
        }}
      >
        {on ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        {on ? "Ambient On" : "Ambient Off"}
      </button>
    </div>
  );
}


import React, { useEffect, useRef } from "react";
import { EventFeedItem } from "./simulationData";
import { Info, AlertTriangle, CheckCircle, Flame } from "lucide-react";
import gsap from "gsap";

export function RaceControlFeed({ feed }: { feed: EventFeedItem[] }) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (listRef.current && listRef.current.firstElementChild) {
      gsap.fromTo(
        listRef.current.firstElementChild,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }
      );
    }
  }, [feed]);

  const getIcon = (type: EventFeedItem["type"]) => {
    switch (type) {
      case "warning": return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case "success": return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "critical": return <Flame className="w-4 h-4 text-[var(--accent)]" />;
      default: return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="dx-hover-card flex flex-col h-full rounded-[32px] border border-[var(--stroke)] bg-[var(--card)] p-6 shadow-[var(--shadow-soft)] overflow-hidden">
      <div className="flex items-center gap-3 mb-6 border-b border-[var(--stroke)] pb-4">
        <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
        <div className="font-mono text-sm tracking-widest text-[var(--fg-0)]">RACE CONTROL FEED</div>
      </div>
      
      <div className="flex-1 overflow-hidden relative">
        {/* Gradient mask for fading out bottom items */}
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[var(--bg-0)] to-transparent z-10 pointer-events-none" />
        
        <ul ref={listRef} className="space-y-3 h-full overflow-y-auto pb-12 pr-2 custom-scrollbar">
          {feed.length === 0 ? (
             <li className="text-sm text-[var(--fg-1)] font-mono italic">Waiting for events...</li>
          ) : (
            feed.map((item) => (
              <li key={item.id} className="flex gap-3 text-sm bg-[var(--glass)] p-3 rounded-xl border border-[var(--stroke)] items-start">
                <div className="mt-0.5">{getIcon(item.type)}</div>
                <div className="flex-1">
                  <div className="text-[var(--fg-0)]">{item.message}</div>
                  <div className="text-[10px] text-[var(--fg-1)] font-mono mt-1">{item.time}</div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

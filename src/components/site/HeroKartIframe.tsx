"use client";

export function HeroKartIframe() {
  return (
    <div className="driftx-kart-stage flex-col">
      <div className="kart-frame group">
        <iframe
          title="GO-KART MODEL"
          src="https://sketchfab.com/models/4d9614a898434d23b8d2a995ea22dd12/embed?autostart=1&autospin=0.5&transparent=1&ui_infos=0&ui_hint=0&ui_annotations=0&ui_controls=0&ui_stop=0"
          frameBorder="0"
          allow="autoplay; fullscreen; xr-spatial-tracking"
          allowFullScreen
          className="pointer-events-none group-hover:pointer-events-auto w-full h-full border-0"
        ></iframe>
      </div>

      <p className="kart-credit">
        3D model by <a href="https://sketchfab.com/VertaScan" target="_blank" rel="nofollow">VertaScan</a>
      </p>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, ExternalLink, Printer } from "lucide-react";
import QRCode from "react-qr-code";

export type TicketPassDetails = {
  bookingRefId: string;
  eventTitle: string;
  eventDateLabel: string;
  eventLocation: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  ticketTypeName: string;
  zoneName: string;
  quantity: number;
  amountRupees: number;
  ticketToken: string;
};

export function TicketPassActions({ pass }: { pass: TicketPassDetails }) {
  const qrWrapperRef = useRef<HTMLDivElement>(null);
  const holoCanvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const [downloading, setDownloading] = useState(false);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  useEffect(() => {
    const canvas = holoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Low-res offscreen grid scaled up smoothly for silky fluid waves + crisp grain overlay
    const w = 160;
    const h = 88;
    canvas.width = w;
    canvas.height = h;
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;

    let raf = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      const t = (now - start) * 0.001;
      const ptr = pointerRef.current;
      const mx = ptr.x;
      const my = ptr.y;

      for (let y = 0; y < h; y++) {
        const ny = y / h;
        for (let x = 0; x < w; x++) {
          const nx = x / w;

          // Domain-warped fluid wave matching the reference video's flowing silk pattern
          const warpX = nx + 0.25 * Math.sin(ny * 4.2 + t * 0.8) + (ptr.active ? (mx - 0.5) * 0.35 : 0);
          const warpY = ny + 0.25 * Math.cos(nx * 3.8 - t * 0.65) + (ptr.active ? (my - 0.5) * 0.35 : 0);

          const v1 = Math.sin(warpX * 5.0 + warpY * 3.2 + t * 0.9);
          const v2 = Math.cos(warpX * 3.1 - warpY * 4.8 - t * 0.7);
          const wave = Math.max(0, Math.min(1, 0.5 + 0.35 * v1 + 0.25 * v2));

          // Pointer hologram spotlight boost
          const dx = nx - mx;
          const dy = ny - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const spot = ptr.active ? Math.max(0, 1 - dist * 2.2) * 0.45 : 0;

          // Grainy dither noise
          const grain = (Math.random() - 0.5) * 34;

          // Pure Red + Black fluid hologram with subtle grain
          const intensity = Math.pow(wave, 1.4) + spot * 0.65;
          const r = Math.max(0, Math.min(255, 8 + intensity * 215 + grain));
          const g = Math.max(0, Math.min(255, 2 + Math.pow(intensity, 3.2) * 18 + grain * 0.2));
          const b = Math.max(0, Math.min(255, 3 + Math.pow(intensity, 3.2) * 20 + grain * 0.2));

          const idx = (y * w + x) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }

      ctx.putImageData(imgData, 0, 0);
      if (!reduced) {
        raf = requestAnimationFrame(renderFrame);
      }
    };

    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const verifyPath = `/verify-ticket?token=${encodeURIComponent(pass.ticketToken)}`;
  const qrValue = origin ? `${origin}${verifyPath}` : verifyPath;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    pointerRef.current = { x: px, y: py, active: true };
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleMouseLeave = () => {
    pointerRef.current = { x: 0.5, y: 0.5, active: false };
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleDownloadPng = async () => {
    const svg = qrWrapperRef.current?.querySelector("svg");
    if (!svg) return;

    setDownloading(true);
    try {
      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);

      const qrImage = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = svgUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = 1280;
      canvas.height = 660;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Outer dark canvas
      ctx.fillStyle = "#040405";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Ticket body rounded path with top & bottom perforation notches
      const tx = 40;
      const ty = 40;
      const tw = 1200;
      const th = 580;
      const r = 28;
      const stubX = 920;
      const notchR = 22;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tx + r, ty);
      ctx.lineTo(stubX - notchR, ty);
      ctx.arc(stubX, ty, notchR, Math.PI, 0, true);
      ctx.lineTo(tx + tw - r, ty);
      ctx.quadraticCurveTo(tx + tw, ty, tx + tw, ty + r);
      ctx.lineTo(tx + tw, ty + th - r);
      ctx.quadraticCurveTo(tx + tw, ty + th, tx + tw - r, ty + th);
      ctx.lineTo(stubX + notchR, ty + th);
      ctx.arc(stubX, ty + th, notchR, 0, Math.PI, true);
      ctx.lineTo(tx + r, ty + th);
      ctx.quadraticCurveTo(tx, ty + th, tx, ty + th - r);
      ctx.lineTo(tx, ty + r);
      ctx.quadraticCurveTo(tx, ty, tx + r, ty);
      ctx.closePath();
      ctx.clip();

      // Base black + red flowing gradient
      const baseGrad = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
      baseGrad.addColorStop(0, "#140406");
      baseGrad.addColorStop(0.35, "#7f1d1d");
      baseGrad.addColorStop(0.62, "#090608");
      baseGrad.addColorStop(0.88, "#991b1b");
      baseGrad.addColorStop(1, "#090608");
      ctx.fillStyle = baseGrad;
      ctx.fillRect(tx, ty, tw, th);

      const wave1 = ctx.createRadialGradient(tx + 240, ty + 420, 30, tx + 240, ty + 420, 480);
      wave1.addColorStop(0, "rgba(220, 38, 38, 0.55)");
      wave1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = wave1;
      ctx.fillRect(tx, ty, tw, th);

      const wave2 = ctx.createRadialGradient(tx + 760, ty + 150, 20, tx + 760, ty + 150, 420);
      wave2.addColorStop(0, "rgba(185, 28, 28, 0.48)");
      wave2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = wave2;
      ctx.fillRect(tx, ty, tw, th);

      // Dashed perforation line
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(stubX, ty + notchR + 10);
      ctx.lineTo(stubX, ty + th - notchR - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // Left body text
      ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
      ctx.font = "bold 20px monospace";
      ctx.fillText(
        `DRIFTX INDIA // ${pass.eventTitle.toUpperCase().slice(0, 34)} • ${pass.bookingRefId}`,
        tx + 56,
        ty + 96,
      );

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 64px sans-serif";
      ctx.fillText(pass.attendeeName.toUpperCase().slice(0, 22), tx + 56, ty + 235);

      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.font = "600 22px monospace";
      ctx.fillText(
        `${pass.quantity}x ${pass.ticketTypeName.toUpperCase()}  •  ${pass.zoneName.toUpperCase()}`,
        tx + 56,
        ty + 315,
      );

      ctx.fillStyle = "#fca5a5";
      ctx.font = "bold 26px monospace";
      ctx.fillText(
        `AMOUNT PAID: RS ${pass.amountRupees.toLocaleString("en-IN")}  •  STATUS: PAID`,
        tx + 56,
        ty + 375,
      );

      ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
      ctx.font = "600 20px monospace";
      ctx.fillText(
        `${pass.eventDateLabel.toUpperCase()}  •  ${pass.eventLocation.toUpperCase().slice(0, 32)}`,
        tx + 56,
        ty + 505,
      );

      // Right stub: QR + vertical tier label
      const qrBoxSize = 230;
      const qrX = stubX + (tx + tw - stubX - qrBoxSize) / 2;
      const qrY = ty + 110;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(qrX, qrY, qrBoxSize, qrBoxSize);
      ctx.drawImage(qrImage, qrX + 14, qrY + 14, qrBoxSize - 28, qrBoxSize - 28);
      URL.revokeObjectURL(svgUrl);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px monospace";
      ctx.textAlign = "center";
      ctx.fillText("SCAN TO VERIFY", stubX + (tx + tw - stubX) / 2, qrY + qrBoxSize + 44);

      ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
      ctx.font = "bold 18px monospace";
      ctx.fillText(pass.bookingRefId, stubX + (tx + tw - stubX) / 2, qrY + qrBoxSize + 80);

      ctx.restore();

      // Subtle outer border
      ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
      ctx.lineWidth = 2;
      ctx.strokeRect(tx, ty, tw, th);

      const pngUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = `DriftX-Ticket-${pass.bookingRefId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Perforated Horizontal Animated Red + Black + White Ticket */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 180ms ease-out",
        }}
        className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-[24px] border border-white/15 bg-[#070405] shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
      >
        {/* Animated Grainy Fluid Hologram Canvas + Foil Specular Sheen */}
        <canvas
          ref={holoCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `
              radial-gradient(circle 340px at ${tilt.gx}% ${tilt.gy}%, rgba(220,38,38,0.22), rgba(153,27,27,0.08) 45%, transparent 70%),
              linear-gradient(115deg, transparent 25%, rgba(220,38,38,0.09) 48%, transparent 70%)
            `,
            mixBlendMode: "screen",
          }}
        />

        {/* Ticket Content Grid */}
        <div className="relative z-10 grid md:grid-cols-[1fr_270px]">
          {/* Left Main Ticket Section */}
          <div className="flex flex-col justify-between p-7 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs uppercase tracking-[0.2em] text-white/80">
              <span>
                DRIFTX INDIA // {pass.eventTitle}
              </span>
              <span className="rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-bold text-white">
                {pass.bookingRefId}
              </span>
            </div>

            <div className="my-8 sm:my-10">
              <div className="text-[11px] font-mono uppercase tracking-[0.24em] text-white/60">
                Verified Attendee
              </div>
              <h2 className="mt-2 font-sans text-3xl font-black uppercase leading-none tracking-tight text-white sm:text-5xl">
                {pass.attendeeName}
              </h2>
              <div className="mt-2 font-mono text-xs text-white/70">
                {pass.attendeeEmail} • {pass.attendeePhone}
              </div>
            </div>

            <div className="grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                  Pass &amp; Zone
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-white">
                  {pass.quantity}x {pass.ticketTypeName}
                </div>
                <div className="font-mono text-xs text-white/75">{pass.zoneName}</div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                  Amount Paid
                </div>
                <div className="mt-1 font-mono text-base font-black text-white">
                  ₹{pass.amountRupees.toLocaleString("en-IN")}
                </div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Paid &amp; Confirmed
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                  Date &amp; Venue
                </div>
                <div className="mt-1 font-mono text-xs font-semibold text-white">
                  {pass.eventDateLabel}
                </div>
                <div className="font-mono text-xs text-white/75">{pass.eventLocation}</div>
              </div>
            </div>
          </div>

          {/* Right Perforated Stub with QR Scanner */}
          <div className="relative flex flex-col items-center justify-center border-t border-dashed border-white/30 bg-black/35 p-7 md:border-l md:border-t-0">
            {/* Top & Bottom Perforation Cutout Notches (Desktop) */}
            <div className="pointer-events-none absolute -left-4 -top-4 hidden h-8 w-8 rounded-full bg-[var(--bg-0)] md:block" />
            <div className="pointer-events-none absolute -bottom-4 -left-4 hidden h-8 w-8 rounded-full bg-[var(--bg-0)] md:block" />

            <div
              ref={qrWrapperRef}
              className="rounded-2xl border border-white/20 bg-white p-3.5 shadow-[0_12px_35px_rgba(0,0,0,0.65)]"
            >
              <QRCode value={qrValue} size={156} />
            </div>

            <div className="mt-4 text-center font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white">
              {pass.ticketTypeName}
            </div>
            <div className="mt-1 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-white/65">
              Scan at Entry Gate
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(var(--accent-rgb),0.35)] transition hover:bg-[var(--accent-strong)] disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {downloading ? "Generating Ticket..." : "Download Ticket (PNG)"}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3 text-sm font-bold text-white transition hover:bg-white/[0.1]"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>

        <a
          href={verifyPath}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3 text-sm font-bold text-white transition hover:bg-white/[0.1]"
        >
          <ExternalLink className="h-4 w-4" />
          Verify Ticket Online
        </a>
      </div>
    </div>
  );
}

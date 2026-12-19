"use client";

import { useRef, useState } from "react";
import { Download, ExternalLink, Printer } from "lucide-react";
import QRCode from "react-qr-code";

export type TicketPassDetails = {
  bookingRefId: string;
  eventTitle: string;
  eventDateLabel: string;
  eventLocation: string;
  attendeeName: string;
  attendeeEmail: string;
  ticketTypeName: string;
  zoneName: string;
  quantity: number;
  amountRupees: number;
  ticketToken: string;
};

export function TicketPassActions({ pass }: { pass: TicketPassDetails }) {
  const qrWrapperRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const verifyPath = `/verify-ticket?token=${encodeURIComponent(pass.ticketToken)}`;
  const qrValue =
    typeof window !== "undefined" ? `${window.location.origin}${verifyPath}` : verifyPath;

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
      canvas.width = 900;
      canvas.height = 1220;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      ctx.fillStyle = "#0a0a0c";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Card border
      ctx.strokeStyle = "#27272a";
      ctx.lineWidth = 3;
      ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

      // Accent header
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(32, 32, canvas.width - 64, 120);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px monospace";
      ctx.textAlign = "center";
      ctx.fillText("OFFICIAL DRIFTX ENTRY PASS", canvas.width / 2, 82);

      ctx.font = "bold 36px monospace";
      ctx.fillText(pass.bookingRefId, canvas.width / 2, 128);

      // QR white box
      const qrBoxSize = 300;
      const qrBoxX = (canvas.width - qrBoxSize) / 2;
      const qrBoxY = 195;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);
      ctx.drawImage(qrImage, qrBoxX + 20, qrBoxY + 20, qrBoxSize - 40, qrBoxSize - 40);

      URL.revokeObjectURL(svgUrl);

      // Status badge
      ctx.fillStyle = "#10b981";
      ctx.font = "bold 22px monospace";
      ctx.fillText("CONFIRMED & PAID • SCAN AT ENTRY", canvas.width / 2, 540);

      // Details
      ctx.textAlign = "left";
      const leftX = 84;
      let y = 615;
      const rowGap = 92;

      const drawField = (label: string, value: string, accent = false) => {
        ctx.fillStyle = "#a1a1aa";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText(label.toUpperCase(), leftX, y);
        ctx.fillStyle = accent ? "#fb7185" : "#ffffff";
        ctx.font = "bold 28px sans-serif";
        ctx.fillText(value.slice(0, 44), leftX, y + 36);
        y += rowGap;
      };

      drawField("Event", pass.eventTitle, true);
      drawField("Attendee", `${pass.attendeeName} (${pass.attendeeEmail})`);
      drawField("Ticket & Zone", `${pass.quantity}x ${pass.ticketTypeName} • ${pass.zoneName}`);
      drawField("Date", pass.eventDateLabel);
      drawField("Location", pass.eventLocation);
      drawField("Amount Paid", `Rs ${pass.amountRupees.toLocaleString("en-IN")}`);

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
    <div className="border-t border-[var(--stroke)] pt-6">
      <div className="flex flex-col items-center gap-4">
        <div
          ref={qrWrapperRef}
          className="rounded-2xl border border-white/15 bg-white p-4 shadow-lg"
        >
          <QRCode value={qrValue} size={164} />
        </div>
        <p className="text-center text-xs uppercase tracking-widest text-[var(--fg-1)]">
          Scan this QR code at the venue gate for entry verification
        </p>

        <div className="mt-2 flex w-full flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--accent-strong)] disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Generating..." : "Download Ticket (PNG)"}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--stroke)] bg-[rgba(255,255,255,0.06)] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[rgba(255,255,255,0.12)]"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>

          <a
            href={verifyPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--stroke)] bg-[rgba(255,255,255,0.06)] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[rgba(255,255,255,0.12)]"
          >
            <ExternalLink className="h-4 w-4" />
            Verify Ticket
          </a>
        </div>
      </div>
    </div>
  );
}


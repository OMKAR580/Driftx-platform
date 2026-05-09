import Image from "next/image";

import { Navbar } from "@/components/site/Navbar";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { HeroOrb3D } from "@/components/three/HeroOrb";
import { HeroCinematicMedia } from "@/components/site/HeroCinematicMedia";
import { HeroStoryBeats } from "@/components/site/HeroStoryBeats";
import { MagneticLink } from "@/components/site/MagneticLink";
import { StickyTelemetryRail } from "@/components/site/StickyTelemetryRail";
import { SponsorComparator } from "@/components/site/SponsorComparator";
import { AmbientAudioToggle } from "@/components/site/AmbientAudioToggle";
import { LeadForms } from "@/components/site/LeadForms";
import { MediaGallery } from "@/components/site/MediaGallery";
import { LiveEventSimulation } from "@/components/site/LiveEventSimulation";
import { AmbientParticles } from "@/components/site/AmbientParticles";
import {
  advantages,
  driftxStats,
  gallery,
  heroMedia,
  processSteps,
  sectionMedia,
} from "@/content/site";
import { cn } from "@/lib/cn";
import { Collaborations } from "@/components/site/Collaborations";
import { Testimonials } from "@/components/site/Testimonials";
import { FundingHighlight } from "@/components/site/FundingHighlight";
import { EventsHighlight } from "@/components/site/EventsHighlight";

function SectionHeading({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
        {eyebrow}
      </div>
      <h2 className="dx-glow-text mt-3 font-mono text-3xl tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      <p className="mt-4 text-sm leading-7 text-white/65 sm:text-base">
        {body}
      </p>
    </div>
  );
}

function Pill({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-sm text-white/80 backdrop-blur">
      <span className="text-white/55">{k}</span>{" "}
      <span className="font-semibold text-white">{v}</span>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <StickyTelemetryRail />
      <AmbientAudioToggle />

      {/* HERO */}
      <section id="hero" className="relative overflow-hidden pt-24">
        <HeroCinematicMedia videoSrc={heroMedia.video} posterSrc={heroMedia.poster} />
        <div className="pointer-events-none absolute inset-0">
          <AmbientParticles />
          <div className="dx-scanline top-28" />
          <div className="absolute -top-24 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[rgba(225,6,0,0.12)] blur-[70px] dx-drift" />
          <div className="absolute -bottom-40 right-[-140px] h-[520px] w-[520px] rounded-full bg-[rgba(122,5,5,0.10)] blur-[85px] dx-drift" />
        </div>
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:pb-24">
          <div className="lg:col-span-6">
            <Reveal>
              <div className="inline-flex items-center gap-3 rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-semibold tracking-[0.20em] text-white/70">
                <span className="h-2 w-2 rounded-full bg-[rgba(225,6,0,0.95)] shadow-[0_0_22px_rgba(225,6,0,0.65)]" />
                CINEMATIC MOTORSPORT • CAMPUS ACTIVATION • EVENT-TECH
              </div>
            </Reveal>

            <Reveal delay={0.05} y={26} blur={14} variant="zoom">
              <h1 className="dx-glow-text mt-6 font-mono text-5xl leading-[0.99] tracking-tight text-white sm:text-7xl">
                DriftX India
                <span className="block text-white/70">
                  turns campuses into{" "}
                  <span className="text-white">premium motorsport arenas</span>.
                </span>
              </h1>
            </Reveal>

            <Reveal delay={0.1} y={18} blur={12}>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
                A sponsor-ready, ops-first drift experience with product-grade execution—built for
                colleges, fest teams, brand partners, and high-energy audiences.
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <MagneticLink href="/events" className="rounded-full">
                  <span className="dx-hover-card inline-flex h-14 items-center justify-center rounded-full bg-[#e10600] hover:bg-[#c00500] px-6 text-[15px] font-bold tracking-[0.02em] text-white transition-colors shadow-[0_0_20px_rgba(225,6,0,0.3)] hover:shadow-[0_0_30px_rgba(225,6,0,0.5)]">
                    View Events & Tickets
                  </span>
                </MagneticLink>
                <MagneticLink href="#media" className="rounded-full">
                  <span className="dx-hover-card inline-flex h-14 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-6 text-[15px] font-semibold tracking-[0.02em] text-white">
                    Watch the proof
                  </span>
                </MagneticLink>
              </div>
            </Reveal>
            <Reveal delay={0.19} variant="left">
              <HeroStoryBeats />
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-10 flex flex-wrap gap-2">
                <Pill k="Ops-grade safety" v="Barrier + marshal planning" />
                <Pill k="Brand-ready" v="Activation packages" />
                <Pill k="Scale" v="Multi-city execution" />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.12} y={26}>
              <div className="relative">
                <div className="absolute -inset-6 -z-10 opacity-60 blur-2xl [background:radial-gradient(55%_45%_at_55%_35%,rgba(225,6,0,0.18),transparent_60%),radial-gradient(45%_40%_at_20%_80%,rgba(122,5,5,0.14),transparent_60%)]" />
                <HeroOrb3D />

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="dx-hover-card rounded-[20px] border border-white/10 bg-white/[0.04] p-4">
                    <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                      SIGNAL
                    </div>
                    <div className="mt-2 text-sm text-white/80">
                      Telemetry-style UI moments for a premium “live” feel.
                    </div>
                  </div>
                  <div className="dx-hover-card rounded-[20px] border border-white/10 bg-white/[0.04] p-4">
                    <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                      TRUST
                    </div>
                    <div className="mt-2 text-sm text-white/80">
                      Real media + repeatable ops. Built for stakeholders.
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* LIVE EVENT SIMULATION */}
      <LiveEventSimulation />

      {/* ABOUT */}
      <section id="about" className="relative py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="TRUSTED EXPERIENCE"
            title="Not a stunt. A system."
            body="DriftX is engineered like an event-tech product: repeatable ops, premium storytelling, sponsor integration, and crowd energy that scales across campuses."
          />

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Reveal className="lg:col-span-7" variant="left">
              <div className="dx-hover-card relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03]">
                <div className="absolute inset-0 opacity-70 [background:radial-gradient(80%_55%_at_30%_20%,rgba(225,6,0,0.15),transparent_60%),radial-gradient(70%_45%_at_80%_70%,rgba(122,5,5,0.12),transparent_60%)]" />
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={sectionMedia.about}
                    alt="DriftX proof placeholder"
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover opacity-[0.85]"
                    priority
                  />
                </div>
              </div>
            </Reveal>
            <Reveal className="lg:col-span-5" delay={0.06} variant="right">
              <div className="grid gap-3">
                {[
                  ["Ops discipline", "Setup, safety, crowd flow, and teardown mapped with clean responsibility."],
                  ["Premium story", "Cinematic moments + controlled neon—not chaos, not poster-design."],
                  ["Sponsor ROI", "Visibility points, content hooks, and activation tiers built into the run."],
                ].map(([t, b]) => (
                  <div
                    key={t}
                    className="dx-hover-card rounded-[24px] border border-white/10 bg-white/[0.04] p-5"
                  >
                    <div className="dx-hover-text font-mono text-lg text-white">{t}</div>
                    <div className="mt-2 text-sm leading-6 text-white/65">{b}</div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* COLLABORATIONS */}
      <Collaborations />

      {/* ADVANTAGES */}
      <section id="advantages" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="SIGNATURE ADVANTAGES"
            title="Built to impress organizers. Designed to satisfy sponsors."
            body="Every detail is intentional—ops, visuals, activations, and the “live” feeling that turns a crowd into a moment."
          />

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {advantages.map((a, i) => (
              <Reveal key={a.title} delay={i * 0.03} variant={i % 2 ? "up" : "zoom"}>
                <div className="group">
                  <div className="dx-hover-card dx-sweep relative overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.04] p-6 transition-transform duration-300 hover:-translate-y-[2px]">
                  <div
                    className={cn(
                      "pointer-events-none absolute -inset-10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100",
                      a.accent === "cyan"
                        ? "[background:radial-gradient(45%_35%_at_30%_20%,rgba(225,6,0,0.16),transparent_60%)]"
                        : a.accent === "violet"
                          ? "[background:radial-gradient(45%_35%_at_30%_20%,rgba(122,5,5,0.14),transparent_60%)]"
                          : "[background:radial-gradient(45%_35%_at_30%_20%,rgba(255,42,31,0.12),transparent_60%)]",
                    )}
                  />
                  <div className="relative">
                    <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                      ADVANTAGE
                    </div>
                    <div className="dx-hover-text mt-3 font-mono text-xl text-white">{a.title}</div>
                    <div className="mt-3 text-sm leading-6 text-white/65">{a.body}</div>
                    <div className="mt-6 h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                    <div className="mt-4 text-xs font-semibold tracking-[0.22em] text-white/55">
                      PREMIUM EXECUTION • CONSISTENT DELIVERY
                    </div>
                  </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="EVENT PROCESS"
            title="A pipeline, not a poster."
            body="A drift show is a system: planning, safety, brand integration, execution. Here’s how DriftX runs it like a control flow."
          />

          <div className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {processSteps.map((s, i) => (
              <Reveal key={s.k} delay={i * 0.04} variant={i % 2 ? "left" : "right"}>
                <div className="dx-hover-card relative overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.04] p-6">
                  <div className="absolute inset-0 opacity-70 [background:radial-gradient(60%_45%_at_20%_20%,rgba(225,6,0,0.10),transparent_62%)]" />
                  <div className="relative flex items-start gap-4">
                    <div className="font-mono text-3xl text-white/55">{s.k}</div>
                    <div>
                      <div className="font-mono text-xl text-white">{s.title}</div>
                      <div className="mt-2 text-sm leading-6 text-white/65">
                        {s.body}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* COLLEGES */}
      <section id="colleges" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="WHY COLLEGES CHOOSE DRIFTX"
            title="Footfall, identity, and sponsor pull—without operational chaos."
            body="A premium attraction that elevates your fest brand, delivers measurable sponsor value, and reduces organizer stress with ops-first execution."
          />

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Reveal className="lg:col-span-5" variant="left">
              <div className="dx-hover-card rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
                <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                  OUTCOMES
                </div>
                <ul className="mt-4 space-y-3 text-sm leading-6 text-white/75">
                  <li>
                    <span className="text-white">High footfall magnet</span>{" "}
                    with premium positioning.
                  </li>
                  <li>
                    <span className="text-white">Sponsor-ready story</span>{" "}
                    with activation hooks.
                  </li>
                  <li>
                    <span className="text-white">Operational reliability</span>{" "}
                    across setup → show → teardown.
                  </li>
                  <li>
                    <span className="text-white">Content engine</span>{" "}
                    that extends the event beyond the day.
                  </li>
                </ul>
                <div className="mt-6">
                  <a
                    href="#register"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold tracking-[0.02em] text-white transition hover:border-white/25 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
                  >
                    Request a proposal
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal className="lg:col-span-7" delay={0.06} variant="right">
              <div className="dx-hover-card relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03]">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={sectionMedia.colleges}
                    alt="Campus crowd proof placeholder"
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover opacity-[0.9]"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SPONSORS */}
      <section id="sponsors" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="SPONSORS / BRAND ACTIVATION"
            title="Visibility that looks expensive."
            body="DriftX is built to make brand partners look premium: controlled integration points, content amplification, and measurable moments."
          />

          <div className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-3">
            <Reveal className="lg:col-span-3" variant="zoom">
              <div className="dx-hover-card relative mb-1 overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.03]">
                <div className="relative aspect-[16/6] w-full">
                  <Image
                    src={sectionMedia.sponsors}
                    alt="Sponsor-facing DriftX activation proof"
                    fill
                    sizes="100vw"
                    className="object-cover opacity-[0.82]"
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[rgba(5,6,10,0.75)] via-transparent to-[rgba(5,6,10,0.6)]" />
              </div>
            </Reveal>
            {[
              ["Title Activation", "Top-of-show ownership, hero visibility points, premium content hooks, and highest recall."],
              ["Zone Takeover", "Interactive activations, booth + track presence, and crowd engagement built into the run."],
              ["Content Partner", "Creator-ready moments, post-event edits, and amplification formats designed for socials."],
            ].map(([t, b], i) => (
              <Reveal key={t} delay={i * 0.04} variant={i === 1 ? "zoom" : "up"}>
                <div className="dx-hover-card rounded-[26px] border border-white/10 bg-white/[0.04] p-6">
                  <div className="dx-hover-text font-mono text-xl text-white">{t}</div>
                  <div className="mt-3 text-sm leading-6 text-white/65">{b}</div>
                  <div className="mt-6 h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                  <div className="mt-4 text-xs font-semibold tracking-[0.22em] text-white/55">
                    REQUEST SPONSOR DECK
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-4">
            <Reveal variant="zoom">
              <SponsorComparator />
            </Reveal>
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section id="impact" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="METRICS / IMPACT DASHBOARD"
            title="Make the impact visible."
            body="A telemetry-style view of scale."
          />

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {driftxStats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.03}>
                <div className="dx-hover-card dx-sweep relative overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.04] p-6">
                  <div className="absolute inset-0 opacity-70 [background:radial-gradient(60%_45%_at_20%_20%,rgba(225,6,0,0.12),transparent_62%)]" />
                  <div className="relative">
                    <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                      METRIC
                    </div>
                    <div className="mt-4 font-mono text-3xl text-white">
                      <CountUp value={s.value} suffix={s.suffix} />
                    </div>
                    <div className="mt-2 text-sm text-white/65">{s.label}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3D SHOWCASE */}
      <section id="showcase" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="IMMERSIVE 3D SHOWCASE"
            title="A futuristic ‘event access’ moment."
            body="A controlled 3D highlight—lightweight, premium, and purposeful. Think: access credential, telemetry object, or holo-module."
          />

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <HeroOrb3D />
            </Reveal>
            <Reveal className="lg:col-span-5" delay={0.06}>
              <div className="dx-hover-card rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
                <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                  MODULE
                </div>
                <div className="mt-3 font-mono text-xl text-white">
                  DriftX Access Credential
                </div>
                <p className="mt-3 text-sm leading-6 text-white/65">
                  Growing campus network. Built for scalable college events and partnership-ready activations.
                </p>
                <div className="mt-6 grid gap-3">
                  {[
                    ["Security-first", "Server-side validation + clean separation of concerns."],
                    ["Sponsor-ready", "Activation and payments architecture built-in."],
                    ["Media-first", "Real photos/videos drive trust, not decoration."],
                  ].map(([t, b]) => (
                    <div key={t} className="dx-hover-card rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <div className="dx-hover-text text-sm font-semibold text-white">{t}</div>
                      <div className="mt-1 text-sm text-white/65">{b}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* EVENTS HIGHLIGHT */}
      <EventsHighlight />

      {/* FUNDING / GROWTH HIGHLIGHT */}
      <FundingHighlight />

      {/* TESTIMONIALS */}
      <Testimonials />

      {/* MEDIA */}
      <section id="media" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="GALLERY / MEDIA PROOF"
            title="Where the brand proves itself."
            body="Media-ready event moments showcasing scale, crowd energy, and sponsor visibility."
          />

          <div className="mt-10">
            <MediaGallery items={gallery} />
          </div>
        </div>
      </section>

      {/* REGISTER / CONTACT */}
      <section id="register" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <Reveal className="lg:col-span-5">
              <div className="dx-hover-card rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
                <div className="text-xs font-semibold tracking-[0.22em] text-white/55">
                  REGISTRATION / BOOKING
                </div>
                <h3 className="mt-3 font-mono text-2xl tracking-tight text-white">
                  Let’s build your DriftX moment.
                </h3>
                <p className="mt-3 text-sm leading-7 text-white/65">
                  Register interest, request a proposal, or start a sponsor conversation.
                  Everything here is stored securely in the database for pipeline tracking.
                </p>
                <div className="mt-6 grid gap-3">
                  <div className="dx-hover-card rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="text-sm font-semibold text-white">WhatsApp CTA</div>
                    <div className="mt-1 text-sm text-white/65">
                      Connect directly with our ops team for instant queries.
                    </div>
                    <div className="mt-3">
                      <a
                        href="https://wa.me/910000000000"
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-[rgba(225,6,0,0.95)] hover:underline"
                      >
                        Message DriftX Team
                      </a>
                    </div>
                  </div>
                  <div className="dx-hover-card rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="text-sm font-semibold text-white">Email CTA</div>
                    <div className="mt-1 text-sm text-white/65">
                      Reach out for detailed proposals and sponsor decks.
                    </div>
                    <div className="mt-3">
                      <a
                        href="mailto:hello@driftxindia.com"
                        className="text-sm font-semibold text-white/85 hover:underline"
                      >
                        hello@driftxindia.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-7" delay={0.06}>
              <LeadForms />
            </Reveal>
          </div>
        </div>
      </section>

      <footer id="contact" className="border-t border-white/10 py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-lg text-white">DriftX India</div>
            <div className="mt-1 text-sm text-white/55">
              Premium motorsport experiences • Sponsor-ready campus activations
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-white/65">
            <a className="hover:text-white" href="/events">
              Events & Tickets
            </a>
            <a className="hover:text-white" href="#about">
              About
            </a>
            <a className="hover:text-white" href="#media">
              Media
            </a>
            <a className="hover:text-white" href="/admin/login">
              Admin
            </a>
          </div>
          <div className="text-xs text-white/45">
            © {new Date().getFullYear()} DriftX India. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

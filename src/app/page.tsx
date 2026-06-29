import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Flag, ShieldCheck, Trophy, Users } from "lucide-react";

import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { HeroCinematicMedia } from "@/components/site/HeroCinematicMedia";
import { KartingPackages } from "@/components/site/KartingPackages";
import { LeadForms } from "@/components/site/LeadForms";
import { LiveEventSimulation } from "@/components/site/LiveEventSimulation";
import { MediaGallery } from "@/components/site/MediaGallery";
import { Navbar } from "@/components/site/Navbar";
import { SocialProof } from "@/components/site/SocialProof";
import { Collaborators } from "@/components/site/Collaborators";
import { CircularGallery } from "@/components/ui/circular-gallery";
import { getPublicGalleryItems, getPublicPackageComparison, getPublicProofMetrics } from "@/server/publicData";
import {
  advantages,
  heroMedia,
  processSteps,
  sectionMedia,
} from "@/content/site";

const raceFormats = [
  ["Student Race Night", "Open ticketed heats, live leaderboard, podium photos, sponsor zones."],
  ["College Fest Activation", "Managed karting attraction with crowd control, passes, and organizer reporting."],
  ["Corporate Grand Prix", "Team-based endurance format for companies, clubs, and organizations."],
] as const;

const achievementRows = [
  ["Fastest setup model", "Modular circuit and check-in lanes planned before race day"],
  ["Ticket + pass flow", "Razorpay test/live checkout, QR pass, and admin resend path"],
  ["Sponsor proof", "Media wall, race village placements, leaderboard ownership"],
  ["Ops discipline", "Helmet control, marshal flow, briefing, and timed heat rotation"],
] as const;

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
      <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)]">
        {eyebrow}
      </div>
      <h2 className="mt-3 font-mono text-3xl tracking-normal text-[var(--fg-0)] sm:text-4xl">
        {title}
      </h2>
      <p className="mt-4 text-sm leading-7 text-[var(--fg-1)] sm:text-base">{body}</p>
    </div>
  );
}

function MetricCard({ label, value, suffix }: { label: string; value: number; suffix: string }) {
  return (
    <div className="dx-hover-card rounded-[20px] border border-[var(--stroke)] bg-[var(--card)] p-5">
      <div className="text-xs font-semibold tracking-[0.18em] text-[var(--fg-1)]">METRIC</div>
      <div className="mt-4 font-mono text-3xl text-[var(--fg-0)]">
        <CountUp value={value} suffix={suffix} />
      </div>
      <div className="mt-2 text-sm text-[var(--fg-1)]">{label}</div>
    </div>
  );
}

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ videos, photos }, packageComparison, proofMetrics] = await Promise.all([
    getPublicGalleryItems(),
    getPublicPackageComparison(),
    getPublicProofMetrics(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <section id="hero" className="relative min-h-[92vh] overflow-hidden pt-24">
        <HeroCinematicMedia videoSrc={heroMedia.video} posterSrc={heroMedia.poster} />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_45%_at_72%_28%,rgba(var(--accent-rgb),0.22),transparent_65%)]" />

        <div className="pointer-events-none relative z-10 mx-auto flex min-h-[calc(92vh-6rem)] w-full max-w-7xl flex-col justify-center px-4 pb-12 sm:px-6">
          <div className="pointer-events-auto max-w-[660px] lg:max-w-[640px] xl:max-w-[660px]">
            <Reveal>
              <div className="inline-flex w-fit items-center gap-3 rounded-full border border-[var(--stroke)] bg-[var(--glass)] px-4 py-2 text-xs font-semibold tracking-[0.18em] text-[var(--fg-0)] backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-[var(--gold)] shadow-[0_0_20px_rgba(var(--gold-rgb),0.65)]" />
                GO-KARTING EVENTS - TICKETS - CAMPUS RACE NIGHTS
              </div>
            </Reveal>

            <Reveal delay={0.05} y={24}>
              <h1 className="mt-6 font-mono text-5xl font-black uppercase leading-[0.95] tracking-normal sm:text-6xl xl:text-7xl">
                <span className="bg-gradient-to-r from-[var(--hero-gradient-from)] to-[var(--hero-gradient-to)] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(74,222,128,0.5)]">DriftX turns karting into </span>
                <span className="text-white">a premium race-day experience.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
                Book tickets for upcoming karting events, run student race nights, and give sponsors
                a sharp, media-ready track platform built for colleges and organizations.
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/events"
                  className="inline-flex h-14 items-center justify-center rounded-full bg-[var(--accent)] px-6 text-sm font-bold text-white shadow-[0_0_24px_rgba(var(--accent-rgb),0.35)] transition hover:bg-[var(--accent-strong)]"
                  data-cursor-text="BOOK"
                >
                  Book Events & Tickets
                </Link>
                <a
                  href="#packages"
                  className="inline-flex h-14 items-center justify-center rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
                  data-cursor-text="VIEW"
                >
                  View race formats
                </a>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {raceFormats.map(([title, body], index) => (
                <Reveal key={title} delay={0.18 + index * 0.04}>
                  <div className="dx-hover-card rounded-[18px] border border-white/15 bg-black/25 p-4 text-white backdrop-blur">
                    <div className="font-mono text-sm">{title}</div>
                    <div className="mt-2 text-sm leading-6 text-white/65">{body}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Collaborators />

      <section id="about" className="scroll-mt-28 py-16 sm:scroll-mt-32 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="WHAT DRIFTX DOES"
            title="A ticketing platform and a karting activation brand."
            body="DriftX helps students book race passes, while organizations can host managed go-karting events with safety, media, ticketing, and sponsor visibility built in."
          />

          <div className="mt-10 grid gap-4 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <Parallax speed={1.2}>
                <div className="dx-hover-card relative min-h-[470px] overflow-hidden rounded-[24px] border border-[var(--stroke)] bg-[#020807] sm:min-h-[520px] lg:min-h-[520px]">
                  <Image
                    src={sectionMedia.about}
                    alt="Dramatic motorsport smoke and race energy"
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover object-[center_66%] brightness-[0.56] contrast-[1.2] saturate-[0.88]"
                  />
                  <div className="absolute inset-0 bg-[radial-gradient(72%_52%_at_38%_34%,rgba(var(--accent-rgb),0.20),transparent_68%),linear-gradient(180deg,rgba(2,8,7,0.45),rgba(2,8,7,0.08)_42%,rgba(2,8,7,0.90))]" />
                  <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#020807] via-[#020807]/70 to-transparent" />
                  <div className="absolute left-5 top-5 rounded-full border border-white/12 bg-black/45 px-4 py-2 text-[10px] font-bold tracking-[0.22em] text-white/72 backdrop-blur">
                    KARTING ACTIVATION MOOD
                  </div>
                  <div className="absolute bottom-5 left-5 right-5 z-10 max-w-sm">
                    <div className="text-xs font-semibold tracking-[0.2em] text-[var(--accent)]">
                      EXPERIENCE DESIGN
                    </div>
                    <div className="mt-2 font-mono text-2xl leading-tight text-white">
                      Built for rush, recall, and sponsor-ready content.
                    </div>
                    <p className="mt-3 text-sm leading-6 text-white/68">
                      DriftX pairs race-day operations with cinematic content moments that look
                      strong on campus screens, reels, and partner decks.
                    </p>
                  </div>
                </div>
              </Parallax>
            </Reveal>
            <Reveal className="lg:col-span-5" delay={0.06}>
              <div className="grid gap-3">
                {advantages.slice(0, 3).map((item, index) => {
                  const Icon = index === 0 ? Flag : index === 1 ? Trophy : ShieldCheck;
                  return (
                    <div key={item.title} className="dx-hover-card rounded-[20px] border border-[var(--stroke)] bg-[var(--card)] p-5">
                      <Icon className="h-5 w-5 text-[var(--accent)]" />
                      <div className="mt-3 font-mono text-lg text-[var(--fg-0)]">{item.title}</div>
                      <p className="mt-2 text-sm leading-6 text-[var(--fg-1)]">{item.body}</p>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <KartingPackages packages={packageComparison.packages} insights={packageComparison.insights} />

      <section id="achievements" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="ACHIEVEMENTS / OPERATING MODEL"
            title="Built to look exciting, run clean, and report clearly."
            body="The brand needs both wow and trust. These metrics now update from admin events, ticket reservations, student signups, media assets, and organization demand."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {proofMetrics.map((stat) => (
              <MetricCard key={stat.label} {...stat} />
            ))}
          </div>

          <div className="dx-hover-card mt-8 overflow-x-auto rounded-[22px] border border-[var(--stroke)] bg-[var(--card)] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead className="bg-[var(--card-strong)] text-left text-xs font-semibold tracking-[0.16em] text-[var(--fg-1)]">
                <tr>
                  <th className="p-4">Capability</th>
                  <th className="p-4">What It Proves</th>
                </tr>
              </thead>
              <tbody>
                {achievementRows.map(([capability, proof]) => (
                  <tr key={capability} className="dx-glow-row border-t border-[var(--stroke)]">
                    <td className="p-4 font-mono text-[var(--fg-0)]">{capability}</td>
                    <td className="p-4 text-[var(--fg-1)]">{proof}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <LiveEventSimulation />

      <section id="process" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="EVENT FLOW"
            title="From booking to podium without chaos."
            body="A karting event is a timed operation. DriftX keeps check-in, heats, safety, media, and sponsor moments moving in one flow."
          />

          <div className="mt-10 grid gap-3 md:grid-cols-2">
            {processSteps.map((step) => (
              <div key={step.k} className="dx-hover-card rounded-[20px] border border-[var(--stroke)] bg-[var(--card)] p-6">
                <div className="font-mono text-3xl text-[var(--accent)]">{step.k}</div>
                <div className="mt-3 font-mono text-xl text-[var(--fg-0)]">{step.title}</div>
                <p className="mt-2 text-sm leading-6 text-[var(--fg-1)]">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="events" className="py-16 sm:py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)]">
              UPCOMING EVENTS
            </div>
            <h2 className="mt-3 font-mono text-3xl text-[var(--fg-0)] sm:text-4xl">
              Book a pass or request a private race day.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[var(--fg-1)]">
              The events page handles the ticket flow: select city, choose pass, pick a zone, pay
              through Razorpay, and get a QR pass instantly.
            </p>
            <Link
              href="/events"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-white transition hover:bg-[var(--accent-strong)]"
            >
              Open ticket booking
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                [CalendarDays, "City race nights", "Ticketed karting events with timed heats."],
                [Users, "College activations", "High-footfall race villages for fests."],
                [Trophy, "Org tournaments", "Team brackets, finals, and podium moments."],
              ].map(([Icon, title, body]) => {
                const CardIcon = Icon as typeof CalendarDays;
                return (
                  <div key={title as string} className="dx-hover-card rounded-[20px] border border-[var(--stroke)] bg-[var(--card)] p-5">
                    <CardIcon className="h-5 w-5 text-[var(--accent)]" />
                    <div className="mt-4 font-mono text-base text-[var(--fg-0)]">{title as string}</div>
                    <p className="mt-2 text-sm leading-6 text-[var(--fg-1)]">{body as string}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <SocialProof />

      <section id="media" className="scroll-mt-28 py-16 sm:scroll-mt-32 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="PR GALLERY"
            title="Race reels first, partner proof in a separate orbit."
            body="Instagram video gets its own motion stage, while official partner posters rotate as a premium collaboration wall."
          />
          <div className="mt-10">
            <MediaGallery items={videos} />
          </div>

          <div className="mt-14">
            <div className="mx-auto max-w-3xl text-center">
              <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)]">
                COLLABORATION WALL
              </div>
              <h3 className="mt-3 font-mono text-2xl text-[var(--fg-0)] sm:text-3xl">
                Official partner posters in a scroll-controlled 3D gallery.
              </h3>
              <p className="mt-3 text-sm leading-7 text-[var(--fg-1)]">
                Sponsor credibility stays separate from race reels, so each brand card has room to
                breathe and still feels connected to the DriftX event story.
              </p>
            </div>

            <div className="relative mt-8 min-h-[220vh]">
              <div className="sticky top-20 h-[calc(100vh-5rem)] overflow-hidden rounded-[28px] border border-[var(--stroke)] bg-[#020807] shadow-[0_28px_90px_rgba(0,0,0,0.55)]">
                <div className="pointer-events-none absolute inset-0 opacity-80 [background:radial-gradient(680px_360px_at_50%_18%,rgba(var(--accent-rgb),0.20),transparent_70%),radial-gradient(540px_300px_at_18%_82%,rgba(var(--gold-rgb),0.10),transparent_70%)]" />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:74px_74px] opacity-[0.18]" />
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-[#020807] to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-[#020807] to-transparent" />
                <div className="absolute left-4 top-4 z-20 rounded-full border border-[rgba(var(--accent-rgb),0.32)] bg-black/50 px-4 py-2 text-[10px] font-bold tracking-[0.2em] text-[var(--accent)] backdrop-blur">
                  PARTNER ORBIT
                </div>
                <CircularGallery
                  items={photos.map((item) => ({
                    title: item.title ?? item.alt,
                    subtitle: item.label ?? "OFFICIAL PARTNER",
                    label: item.label,
                    caption: item.caption,
                    image: {
                      src: item.src,
                      alt: item.alt,
                      fit: item.fit,
                    },
                  }))}
                  radius={560}
                  className="relative z-0"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="register" className="py-16 sm:py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="dx-hover-card rounded-[24px] border border-[var(--stroke)] bg-[var(--card)] p-6">
              <div className="text-xs font-semibold tracking-[0.22em] text-[var(--accent)]">
                BOOKINGS / SPONSORS
              </div>
              <h2 className="mt-3 font-mono text-2xl text-[var(--fg-0)]">
                Bring DriftX to your campus, company, or brand activation.
              </h2>
              <p className="mt-3 text-sm leading-7 text-[var(--fg-1)]">
                Collect student interest, request an organization booking, or start a sponsor
                conversation. Every submission lands in the admin dashboard for follow-up.
              </p>
              <div className="mt-6 rounded-[18px] border border-[var(--stroke)] bg-[var(--glass)] p-4">
                <div className="font-semibold text-[var(--fg-0)]">Fastest contact path</div>
                <a
                  href="mailto:hello@driftxindia.com"
                  className="mt-2 inline-flex text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  hello@driftxindia.com
                </a>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <LeadForms />
          </div>
        </div>
      </section>

      <footer id="contact" className="border-t border-[var(--stroke)] py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-lg text-[var(--fg-0)]">DriftX India</div>
            <div className="mt-1 text-sm text-[var(--fg-1)]">
              Premium go-karting events, ticketing, and sponsor-ready race experiences.
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-[var(--fg-1)]">
            <Link className="hover:text-[var(--fg-0)]" href="/events">
              Events & Tickets
            </Link>
            <a className="hover:text-[var(--fg-0)]" href="#packages">
              Packages
            </a>
            <a className="hover:text-[var(--fg-0)]" href="#media">
              Media
            </a>
            <Link className="hover:text-[var(--fg-0)]" href="/admin/login">
              Admin
            </Link>
          </div>
          <div className="text-xs text-[var(--fg-1)]">
            Copyright {new Date().getFullYear()} DriftX India.
          </div>
        </div>
      </footer>
    </div>
  );
}





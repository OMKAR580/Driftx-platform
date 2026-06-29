import type { GalleryItem } from "@/content/site";
import { galleryPhotos, galleryVideos } from "@/content/site";
import { MOCK_EVENTS, MOCK_TICKET_TYPES, type DriftEvent, type EventStatus } from "@/components/tickets/ticketData";
import { mediaAssetToGalleryItem } from "@/lib/mediaTags";
import { prisma } from "@/server/db";

const GALLERY_MANAGED_SETTING_KEY = "media.gallery.managed";

export type PackageComparisonRow = {
  name: string;
  audience: string;
  price: string;
  bestFor: string;
  features: string[];
};

export type PackageInsight = {
  label: string;
  value: number;
  detail: string;
};

export type ProofMetric = {
  label: string;
  value: number;
  suffix: string;
};

function formatEventTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function formatRupees(value: number) {
  return "From Rs " + new Intl.NumberFormat("en-IN").format(value);
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

function splitLocation(location: string) {
  const parts = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    return { venue: location, city: location };
  }

  return {
    venue: parts.slice(0, -1).join(", "),
    city: parts.at(-1) ?? location,
  };
}

function getEventStatus(event: {
  date: Date;
  ticketTypes: { capacity: number; sold: number }[];
}): EventStatus {
  const hasCapacity = event.ticketTypes.some((ticket) => ticket.capacity > 0);
  const totalCapacity = event.ticketTypes.reduce((sum, ticket) => sum + Math.max(0, ticket.capacity), 0);
  const totalSold = event.ticketTypes.reduce((sum, ticket) => sum + Math.max(0, ticket.sold), 0);

  if (hasCapacity && totalCapacity > 0 && totalSold >= totalCapacity) return "Sold Out";
  if (hasCapacity && totalCapacity > 0 && totalCapacity - totalSold <= Math.max(8, totalCapacity * 0.12)) {
    return "Limited Slots";
  }

  const daysUntilEvent = Math.ceil((event.date.getTime() - Date.now()) / 86_400_000);
  if (daysUntilEvent > 30) return "Early Bird";

  return "Upcoming";
}

function parseBenefits(description?: string | null) {
  return description
    ? description
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];
}

type PackageBucketKey = "student" | "race" | "premium";

const packageBuckets: Record<PackageBucketKey, {
  name: string;
  audience: string;
  bestFor: string;
  fallbackFeatures: string[];
}> = {
  student: {
    name: "Student Entry",
    audience: "Students / attendees",
    bestFor: "Race-village access and student crowd energy",
    fallbackFeatures: ["Digital pass", "Grandstand / village access", "Food and merch zone"],
  },
  race: {
    name: "Race Pass",
    audience: "Student racers",
    bestFor: "Timed karting heat and leaderboard",
    fallbackFeatures: ["One timed heat", "Lap timing", "Priority check-in"],
  },
  premium: {
    name: "Premium Race Pass",
    audience: "Premium guests / teams",
    bestFor: "Paddock-style race-day access",
    fallbackFeatures: ["Premium viewing", "Priority check-in", "Race-day hospitality"],
  },
};

function packageBucketForTicket(name: string): PackageBucketKey {
  const lower = name.toLowerCase();
  if (lower.includes("vip") || lower.includes("paddock") || lower.includes("premium") || lower.includes("pro")) return "premium";
  if (lower.includes("driver") || lower.includes("heat") || lower.includes("lap") || lower.includes("timed")) return "race";
  return "student";
}

type TicketSource = {
  name: string;
  price: number;
  description: string | null;
  capacity: number;
  sold: number;
  eventTitle: string;
};

function buildPackageRows({
  tickets,
  organizationRequests,
  expectedAudience,
}: {
  tickets: TicketSource[];
  organizationRequests: number;
  expectedAudience: number;
}): PackageComparisonRow[] {
  const grouped = new Map<PackageBucketKey, {
    key: PackageBucketKey;
    price: number;
    capacity: number;
    sold: number;
    benefits: string[];
    eventTitles: Set<string>;
  }>();

  for (const ticket of tickets) {
    const key = packageBucketForTicket(ticket.name);
    const current = grouped.get(key);
    const benefits = parseBenefits(ticket.description);

    if (!current) {
      grouped.set(key, {
        key,
        price: ticket.price,
        capacity: Math.max(0, ticket.capacity),
        sold: Math.max(0, ticket.sold),
        benefits,
        eventTitles: new Set([ticket.eventTitle]),
      });
      continue;
    }

    current.price = Math.min(current.price, ticket.price);
    current.capacity += Math.max(0, ticket.capacity);
    current.sold += Math.max(0, ticket.sold);
    current.benefits.push(...benefits);
    current.eventTitles.add(ticket.eventTitle);
  }

  const orderedBuckets: PackageBucketKey[] = ["student", "race", "premium"];
  const ticketRows = orderedBuckets
    .map((key) => grouped.get(key))
    .filter((bucket): bucket is NonNullable<typeof bucket> => Boolean(bucket))
    .map<PackageComparisonRow>((bucket) => {
      const config = packageBuckets[bucket.key];
      const available = bucket.capacity > 0 ? Math.max(0, bucket.capacity - bucket.sold) : null;
      const eventCount = bucket.eventTitles.size;
      const benefitFeatures = bucket.benefits.length > 0 ? bucket.benefits : config.fallbackFeatures;
      const features = [
        ...benefitFeatures.slice(0, 3),
        available === null ? "Flexible capacity" : `${formatNumber(available)} slots available`,
        eventCount > 1 ? `${eventCount} active events` : Array.from(bucket.eventTitles)[0],
      ].filter(Boolean);

      return {
        name: config.name,
        audience: config.audience,
        price: formatRupees(Math.round(bucket.price / 100)),
        bestFor: config.bestFor,
        features: Array.from(new Set(features)).slice(0, 5),
      };
    });

  const orgFeatures = [
    organizationRequests > 0 ? `${formatNumber(organizationRequests)} organization requests` : "Managed race-day planning",
    expectedAudience > 0 ? `${formatNumber(expectedAudience)} expected audience in pipeline` : "Audience and layout planning",
    "Team heats",
    "Sponsor placements",
    "Reporting deck",
  ];

  return [
    ...ticketRows,
    {
      name: "Organization Race Day",
      audience: "Colleges / companies",
      price: "Custom",
      bestFor: expectedAudience > 0
        ? `Managed activation for ${formatNumber(expectedAudience)}+ audience pipeline`
        : "Private race day with branding",
      features: orgFeatures,
    },
  ];
}
function buildPackageInsights({
  activeEvents,
  tickets,
  confirmedTickets,
  organizationRequests,
}: {
  activeEvents: number;
  tickets: TicketSource[];
  confirmedTickets: number;
  organizationRequests: number;
}): PackageInsight[] {
  const capacity = tickets.reduce((sum, ticket) => sum + Math.max(0, ticket.capacity), 0);
  const soldFromTickets = tickets.reduce((sum, ticket) => sum + Math.max(0, ticket.sold), 0);
  const sold = Math.max(soldFromTickets, confirmedTickets);
  const fillRate = capacity > 0 ? Math.min(100, Math.round((sold / capacity) * 100)) : 0;
  const uniqueTicketTypes = new Set(tickets.map((ticket) => ticket.name.trim().toLowerCase())).size;

  return [
    {
      label: "Seat Fill Rate",
      value: fillRate,
      detail: capacity > 0 ? `${formatNumber(sold)} / ${formatNumber(capacity)} seats` : "No limited-capacity tickets yet",
    },
    {
      label: "Ticket Types Live",
      value: Math.min(100, uniqueTicketTypes * 20),
      detail: `${formatNumber(uniqueTicketTypes)} active ticket types`,
    },
    {
      label: "Org Request Pipeline",
      value: Math.min(100, organizationRequests * 12),
      detail: `${formatNumber(organizationRequests)} admin leads`,
    },
    {
      label: "Event Coverage",
      value: Math.min(100, activeEvents * 25),
      detail: `${formatNumber(activeEvents)} active events`,
    },
  ];
}

function fallbackPackageData() {
  const tickets = MOCK_EVENTS.flatMap((event) =>
    MOCK_TICKET_TYPES.map((ticket) => ({
      name: ticket.name,
      price: ticket.price * 100,
      description: ticket.benefits.join("\n"),
      capacity: ticket.availableQuantity,
      sold: 0,
      eventTitle: event.name,
    })),
  );

  return {
    packages: buildPackageRows({ tickets, organizationRequests: 0, expectedAudience: 0 }),
    insights: buildPackageInsights({ activeEvents: MOCK_EVENTS.length, tickets, confirmedTickets: 0, organizationRequests: 0 }),
  };
}

export async function getPublicEvents(): Promise<DriftEvent[]> {
  try {
    const events = await prisma.event.findMany({
      where: { isActive: true },
      orderBy: { date: "asc" },
      include: { ticketTypes: { orderBy: { price: "asc" } } },
    });

    if (events.length > 0) {
      return events.map((event) => {
        const { venue, city } = splitLocation(event.location);
        const ticketTypes = event.ticketTypes.map((ticket, index) => ({
          id: ticket.id,
          name: ticket.name,
          price: Math.round(ticket.price / 100),
          benefits: ticket.description
            ? ticket.description
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
            : ["Race-day entry", "Digital ticket", "Live event access"],
          isRecommended: index === 1 || (event.ticketTypes.length === 1 && index === 0),
          availableQuantity:
            ticket.capacity > 0 ? Math.max(0, ticket.capacity - ticket.sold) : 999,
        }));

        return {
          id: event.id,
          name: event.title,
          city,
          date: event.date.toISOString(),
          time: formatEventTime(event.date),
          venue,
          description: event.description ?? "Premium DriftX karting experience.",
          status: getEventStatus(event),
          startingPrice: ticketTypes[0]?.price ?? 0,
          ticketTypes,
        };
      });
    }
  } catch {
    // Keep public pages available when the database is unreachable.
  }

  return MOCK_EVENTS.map((event) => ({ ...event, ticketTypes: MOCK_TICKET_TYPES }));
}

export async function getPublicPackageComparison(): Promise<{
  packages: PackageComparisonRow[];
  insights: PackageInsight[];
}> {
  try {
    const [events, confirmedBookings, bookingLeads, organizerRegistrations, sponsorInquiries] = await Promise.all([
      prisma.event.findMany({
        where: { isActive: true },
        orderBy: { date: "asc" },
        include: { ticketTypes: { orderBy: { price: "asc" } } },
      }),
      prisma.ticketBooking.findMany({
        where: { bookingStatus: "CONFIRMED" },
        select: { quantity: true },
      }),
      prisma.bookingLead.findMany({
        where: { status: { not: "SPAM" } },
        select: { expectedAudience: true },
      }),
      prisma.organizerRegistration.findMany({
        where: { status: { not: "SPAM" } },
        select: { id: true },
      }),
      prisma.inquiry.findMany({
        where: { type: { in: ["SPONSOR", "PROPOSAL"] }, status: { not: "SPAM" } },
        select: { audienceSize: true },
      }),
    ]);

    if (events.length === 0) return fallbackPackageData();

    const tickets = events.flatMap((event) =>
      event.ticketTypes.map<TicketSource>((ticket) => ({
        name: ticket.name,
        price: ticket.price,
        description: ticket.description,
        capacity: ticket.capacity,
        sold: ticket.sold,
        eventTitle: event.title,
      })),
    );
    const confirmedTickets = confirmedBookings.reduce((sum, booking) => sum + Math.max(0, booking.quantity), 0);
    const expectedAudience = bookingLeads.reduce((sum, lead) => sum + Math.max(0, lead.expectedAudience ?? 0), 0)
      + sponsorInquiries.reduce((sum, inquiry) => sum + Math.max(0, inquiry.audienceSize ?? 0), 0);
    const organizationRequests = bookingLeads.length + organizerRegistrations.length + sponsorInquiries.length;

    return {
      packages: buildPackageRows({ tickets, organizationRequests, expectedAudience }),
      insights: buildPackageInsights({ activeEvents: events.length, tickets, confirmedTickets, organizationRequests }),
    };
  } catch {
    return fallbackPackageData();
  }
}

export async function getPublicProofMetrics(): Promise<ProofMetric[]> {
  try {
    const [activeEvents, confirmedBookings, registrations, bookingLeads, sponsorInquiries, mediaCount] = await Promise.all([
      prisma.event.count({ where: { isActive: true } }),
      prisma.ticketBooking.findMany({
        where: { bookingStatus: "CONFIRMED" },
        select: { quantity: true },
      }),
      prisma.registration.count({ where: { status: { not: "SPAM" } } }),
      prisma.bookingLead.findMany({
        where: { status: { not: "SPAM" } },
        select: { expectedAudience: true },
      }),
      prisma.inquiry.findMany({
        where: { type: { in: ["SPONSOR", "PROPOSAL"] }, status: { not: "SPAM" } },
        select: { audienceSize: true },
      }),
      prisma.mediaAsset.count({ where: { isActive: true, tags: { has: "gallery" } } }),
    ]);

    const ticketsSold = confirmedBookings.reduce((sum, booking) => sum + Math.max(0, booking.quantity), 0);
    const leadAudience = bookingLeads.reduce((sum, lead) => sum + Math.max(0, lead.expectedAudience ?? 0), 0)
      + sponsorInquiries.reduce((sum, inquiry) => sum + Math.max(0, inquiry.audienceSize ?? 0), 0);
    const studentSignals = ticketsSold + registrations;
    const reachPotential = leadAudience + studentSignals * 20;

    return [
      { label: "Active race events", value: activeEvents, suffix: "" },
      { label: "Tickets sold / reserved", value: ticketsSold, suffix: "" },
      { label: "Student signup signals", value: studentSignals, suffix: "" },
      { label: "Reach potential", value: reachPotential, suffix: reachPotential > 0 ? "+" : "" },
      { label: "Gallery assets live", value: mediaCount, suffix: "" },
    ];
  } catch {
    const fallbackCapacity = MOCK_TICKET_TYPES.reduce((sum, ticket) => sum + ticket.availableQuantity, 0);
    return [
      { label: "Active race events", value: MOCK_EVENTS.length, suffix: "" },
      { label: "Tickets sold / reserved", value: 0, suffix: "" },
      { label: "Student signup signals", value: fallbackCapacity, suffix: "+" },
      { label: "Reach potential", value: fallbackCapacity * 20, suffix: "+" },
      { label: "Gallery assets live", value: galleryPhotos.length + galleryVideos.length, suffix: "" },
    ];
  }
}

export async function getPublicGalleryItems(): Promise<{
  videos: Extract<GalleryItem, { kind: "video" }>[];
  photos: Extract<GalleryItem, { kind: "image" }>[];
}> {
  try {
    const [assets, managedSetting] = await Promise.all([
      prisma.mediaAsset.findMany({
        where: { isActive: true, tags: { has: "gallery" } },
        orderBy: { createdAt: "asc" },
      }),
      prisma.siteSetting.findUnique({ where: { key: GALLERY_MANAGED_SETTING_KEY } }),
    ]);
    const isManaged = Boolean(managedSetting);

    const items = assets
      .map(mediaAssetToGalleryItem)
      .filter((item): item is GalleryItem => Boolean(item));

    const videos = items.filter(
      (item): item is Extract<GalleryItem, { kind: "video" }> => item.kind === "video",
    );
    const photos = items.filter(
      (item): item is Extract<GalleryItem, { kind: "image" }> => item.kind === "image",
    );

    if (isManaged) return { videos, photos };

    if (videos.length > 0 || photos.length > 0) {
      return {
        videos: videos.length > 0 ? videos : galleryVideos,
        photos: photos.length > 0 ? photos : galleryPhotos,
      };
    }
  } catch {
    // Keep public pages available when the database is unreachable.
  }

  return { videos: galleryVideos, photos: galleryPhotos };
}



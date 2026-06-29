export type EventStatus = "Upcoming" | "Limited Slots" | "VIP Available" | "Early Bird" | "Sold Out";

export interface DriftEvent {
  id: string;
  name: string;
  city: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  status: EventStatus;
  startingPrice: number;
  ticketTypes?: TicketType[];
}

export interface Zone {
  id: string;
  name: string;
  description: string;
  isAvailable: boolean;
  baseMultiplier: number;
  svgPath: string;
  centerPos: { x: number; y: number };
}

export interface TicketType {
  id: string;
  name: string;
  price: number;
  benefits: string[];
  isRecommended?: boolean;
  availableQuantity: number;
}

export const MOCK_EVENTS: DriftEvent[] = [
  {
    id: "evt_mumbai_01",
    name: "DriftX Kart Rush Mumbai",
    city: "Mumbai",
    date: "2026-11-15",
    time: "17:00 - 22:30",
    venue: "BKC Karting Arena",
    description: "A premium night-karting race festival with timed heats, finals, food zones, and creator-ready track moments.",
    status: "Limited Slots",
    startingPrice: 899,
  },
  {
    id: "evt_blr_02",
    name: "DriftX Campus Grand Prix",
    city: "Bangalore",
    date: "2026-12-05",
    time: "15:00 - 21:00",
    venue: "BIEC Pop-up Kart Circuit",
    description: "Student teams, leaderboard heats, sponsor zones, and a race-day format built for college festivals.",
    status: "Early Bird",
    startingPrice: 749,
  },
  {
    id: "evt_delhi_03",
    name: "DriftX Corporate Endurance Cup",
    city: "Delhi NCR",
    date: "2027-01-20",
    time: "16:00 - 22:00",
    venue: "Noida Karting Park",
    description: "A team-based endurance karting event for organizations, colleges, and brand-hosted communities.",
    status: "Upcoming",
    startingPrice: 1299,
  },
];

export const MOCK_TICKET_TYPES: TicketType[] = [
  {
    id: "tt_general",
    name: "Trackside Access",
    price: 899,
    benefits: ["Race village entry", "Grandstand viewing", "Food court and merch access"],
    availableQuantity: 600,
  },
  {
    id: "tt_grandstand",
    name: "Driver Heat Pass",
    price: 2499,
    benefits: ["One timed karting heat", "Digital lap timing", "Priority check-in", "Viewing access included"],
    isRecommended: true,
    availableQuantity: 180,
  },
  {
    id: "tt_vip",
    name: "Paddock Pro Pass",
    price: 5999,
    benefits: ["Two timed heats", "Pit-lane lounge", "Leaderboard finals eligibility", "Premium food vouchers"],
    availableQuantity: 60,
  },
];

export const MOCK_ZONES: Zone[] = [
  {
    id: "z_general_north",
    name: "Start Grid View",
    description: "High-energy view of launches, grid lights, and race starts.",
    isAvailable: true,
    baseMultiplier: 1.0,
    svgPath: "M 50 50 L 250 50 L 200 150 L 100 150 Z",
    centerPos: { x: 150, y: 100 },
  },
  {
    id: "z_grandstand_east",
    name: "Apex Grandstand",
    description: "Elevated view of the fastest turn and overtaking zone.",
    isAvailable: true,
    baseMultiplier: 1.2,
    svgPath: "M 270 50 L 370 50 L 370 250 L 220 250 L 270 150 Z",
    centerPos: { x: 310, y: 150 },
  },
  {
    id: "z_vip_south",
    name: "Paddock Lounge",
    description: "Premium lounge next to kart prep, timing, and team areas.",
    isAvailable: true,
    baseMultiplier: 1.5,
    svgPath: "M 100 270 L 370 270 L 370 350 L 100 350 Z",
    centerPos: { x: 235, y: 310 },
  },
  {
    id: "z_general_west",
    name: "Podium Bend",
    description: "Standing area near the final corner. (Sold Out)",
    isAvailable: false,
    baseMultiplier: 1.0,
    svgPath: "M 50 170 L 180 170 L 80 250 L 50 250 Z",
    centerPos: { x: 90, y: 210 },
  },
];

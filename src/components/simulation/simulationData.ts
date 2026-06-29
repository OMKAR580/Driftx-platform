export type SimulationStatus = "idle" | "running" | "paused" | "finished";

export interface Driver {
  id: string;
  name: string;
  car: string;
  sponsor: string;
  score: number;
}

export interface TelemetryData {
  speed: number;
  driftAngle: number;
  gForce: number;
  crowdEnergy: number;
  smokeLevel: number;
  sectorTime: string;
}

export interface EventFeedItem {
  id: string;
  time: string;
  message: string;
  type: "info" | "warning" | "success" | "critical";
}

export const MOCK_DRIVERS: Driver[] = [
  { id: "d1", name: "Apex Juniors", car: "Sodi RT8 Kart", sponsor: "Campus Partner", score: 92.5 },
  { id: "d2", name: "Neon Racers", car: "Birel ART Kart", sponsor: "Fuel Partner", score: 88.0 },
  { id: "d3", name: "Grid Kings", car: "Tony Kart Racer", sponsor: "Merch Partner", score: 95.2 },
];

export const TRACK_PATH_SVG = "M 100,500 C 100,200 300,100 500,100 C 700,100 900,200 900,500 C 900,800 700,900 500,900 C 300,900 100,800 100,500 Z"; // Simplified track path

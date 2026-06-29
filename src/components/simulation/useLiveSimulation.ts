import { useState, useEffect, useCallback, useRef } from "react";
import { Driver, TelemetryData, EventFeedItem, MOCK_DRIVERS, SimulationStatus } from "./simulationData";

const FEED_MESSAGES = [
  "Driver entering start grid",
  "Grip level rising at Turn 2",
  "Clean apex detected",
  "Crowd energy spike",
  "Final sector attack started",
  "Run completed",
  "Racing line hit perfectly",
  "Corner confidence increased",
  "Speed dropping for hairpin",
  "Maximum G-force sustained"
];

export function useLiveSimulation() {
  const [status, setStatus] = useState<SimulationStatus>("idle");
  const [driver, setDriver] = useState<Driver>(MOCK_DRIVERS[0]);
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    speed: 0,
    driftAngle: 0,
    gForce: 0,
    crowdEnergy: 10,
    smokeLevel: 0,
    sectorTime: "00.000",
  });
  const [feed, setFeed] = useState<EventFeedItem[]>([]);
  const [carProgress, setCarProgress] = useState(0); // 0 to 1

  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  // Generate random telemetry
  const updateTelemetry = useCallback(() => {
    setTelemetry((prev) => {
      const targetSpeed = 60 + Math.random() * 120; // 60-180
      const targetAngle = 15 + Math.random() * 40; // 15-55
      const targetG = 0.8 + Math.random() * 1.6; // 0.8-2.4
      const targetCrowd = Math.min(100, Math.max(20, prev.crowdEnergy + (Math.random() * 20 - 10)));
      const targetSmoke = Math.min(100, Math.max(0, prev.smokeLevel + (Math.random() * 30 - 10)));

      return {
        speed: Math.round(prev.speed + (targetSpeed - prev.speed) * 0.2),
        driftAngle: Math.round(prev.driftAngle + (targetAngle - prev.driftAngle) * 0.2),
        gForce: Number((prev.gForce + (targetG - prev.gForce) * 0.2).toFixed(2)),
        crowdEnergy: Math.round(targetCrowd),
        smokeLevel: Math.round(targetSmoke),
        sectorTime: (Math.random() * 15 + 10).toFixed(3),
      };
    });
  }, []);

  // Event feed loop
  useEffect(() => {
    if (status !== "running") return;

    const interval = setInterval(() => {
      if (Math.random() > 0.4) {
        const feedType: EventFeedItem["type"] =
          Math.random() > 0.8 ? "success" : Math.random() > 0.9 ? "warning" : "info";
        const newMessage: EventFeedItem = {
          id: Math.random().toString(36).substr(2, 9),
          time: new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }),
          message: FEED_MESSAGES[Math.floor(Math.random() * FEED_MESSAGES.length)],
          type: feedType,
        };
        setFeed((prev) => [newMessage, ...prev].slice(0, 10)); // Keep last 10
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [status]);

  // Telemetry loop
  useEffect(() => {
    if (status !== "running") {
      if (status === "idle" || status === "finished") {
        setTimeout(() => {
          setTelemetry((prev) => ({
            ...prev,
            speed: Math.max(0, prev.speed - 5),
            driftAngle: Math.max(0, prev.driftAngle - 2),
            gForce: Math.max(0, prev.gForce - 0.1),
            smokeLevel: Math.max(0, prev.smokeLevel - 5),
          }));
        }, 0);
      }
      return;
    }

    const interval = setInterval(updateTelemetry, 1000);
    return () => clearInterval(interval);
  }, [status, updateTelemetry]);

  // Car progress loop
  useEffect(() => {
    if (status !== "running") {
      cancelAnimationFrame(animationRef.current);
      return;
    }

    const updateProgress = (time: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const deltaTime = time - lastTimeRef.current;
      lastTimeRef.current = time;

      setCarProgress((prev) => {
        const racePace = Math.max(72, telemetry.speed) / 100;
        let newProgress = prev + (deltaTime * 0.000055 * racePace);
        if (newProgress >= 1) {
          // Lap finished
          newProgress = 0;
          setStatus("finished");
        }
        return newProgress;
      });

      animationRef.current = requestAnimationFrame(updateProgress);
    };

    animationRef.current = requestAnimationFrame(updateProgress);

    return () => {
      cancelAnimationFrame(animationRef.current);
      lastTimeRef.current = 0;
    };
  }, [status, telemetry.speed]);

  const startSimulation = useCallback(() => {
    setStatus("running");
    if (carProgress >= 1) setCarProgress(0);
    setTelemetry((prev) => ({
      ...prev,
      speed: Math.max(prev.speed, 92),
      driftAngle: Math.max(prev.driftAngle, 18),
      gForce: Math.max(prev.gForce, 1.1),
      crowdEnergy: Math.max(prev.crowdEnergy, 42),
      smokeLevel: Math.max(prev.smokeLevel, 16),
      sectorTime: prev.sectorTime === "00.000" ? "12.840" : prev.sectorTime,
    }));
    const feedType: EventFeedItem["type"] = "info";
    setFeed((prev) => [{
      id: `start-${Date.now()}`,
      time: new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      message: "Simulation started. Driver on track.",
      type: feedType,
    }, ...prev].slice(0, 10));
  }, [carProgress]);

  const pauseSimulation = useCallback(() => {
    setStatus("paused");
  }, []);

  const resetSimulation = useCallback(() => {
    setStatus("idle");
    setCarProgress(0);
    setTelemetry({
      speed: 0,
      driftAngle: 0,
      gForce: 0,
      crowdEnergy: 10,
      smokeLevel: 0,
      sectorTime: "00.000",
    });
    setFeed([]);
    setDriver(MOCK_DRIVERS[Math.floor(Math.random() * MOCK_DRIVERS.length)]);
  }, []);

  return {
    status,
    driver,
    telemetry,
    feed,
    carProgress,
    startSimulation,
    pauseSimulation,
    resetSimulation
  };
}

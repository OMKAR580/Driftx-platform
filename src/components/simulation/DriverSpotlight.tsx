import React from "react";
import { Driver, SimulationStatus } from "./simulationData";
import { User, Shield } from "lucide-react";

interface DriverSpotlightProps {
  driver: Driver;
  status: SimulationStatus;
}

export function DriverSpotlight({ driver, status }: DriverSpotlightProps) {
  return (
    <div className="dx-hover-card rounded-[32px] border border-[var(--stroke)] bg-[linear-gradient(135deg,var(--card),rgba(var(--accent-rgb),0.06))] p-6 shadow-[0_20px_70px_rgba(var(--accent-rgb),0.15)] relative overflow-hidden group">
      {/* Background glow and lines */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(var(--accent-rgb),0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(var(--accent-rgb),0.05)_1px,transparent_1px)] bg-[size:20px_20px] opacity-20" />
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-[var(--accent)] rounded-full blur-[60px] opacity-20" />
      
      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-full bg-[var(--glass)] border border-[var(--stroke)] flex items-center justify-center">
               <User className="w-6 h-6 text-[var(--fg-1)]" />
             </div>
             <div>
               <div className="text-xs font-semibold tracking-widest text-[var(--accent)] mb-1">CURRENT DRIVER</div>
               <div className="font-mono text-xl text-[var(--fg-0)] leading-none">{driver.name}</div>
             </div>
          </div>
          
          {/* Status Badge */}
          <div className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest border uppercase
            ${status === 'running' ? 'bg-[var(--accent)]/20 border-[var(--accent)]/40 text-[var(--accent)] animate-pulse' : 
              status === 'paused' ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-500' : 
              status === 'finished' ? 'bg-green-500/20 border-green-500/40 text-green-500' :
              'bg-[var(--glass)] border-[var(--stroke)] text-[var(--fg-1)]'}`}>
            {status === 'idle' ? 'PREPARING' : status === 'running' ? 'ON TRACK' : status === 'paused' ? 'PAUSED' : 'FINISHED'}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-2 border-t border-[var(--stroke)] pt-4">
           <div>
             <div className="text-[10px] text-[var(--fg-1)] tracking-widest mb-1">VEHICLE</div>
             <div className="text-sm text-[var(--fg-0)] font-medium">{driver.car}</div>
           </div>
           <div>
             <div className="text-[10px] text-[var(--fg-1)] tracking-widest mb-1">TEAM / SPONSOR</div>
             <div className="flex items-center gap-1.5 text-sm text-[var(--fg-0)] font-medium">
               <Shield className="w-3.5 h-3.5 text-[var(--accent)]" />
               {driver.sponsor}
             </div>
           </div>
           <div className="col-span-2">
             <div className="text-[10px] text-[var(--fg-1)] tracking-widest mb-1">LAST SCORE</div>
             <div className="flex items-baseline gap-1">
                <span className="font-mono text-2xl text-[var(--fg-0)]">{driver.score}</span>
                <span className="text-xs text-[var(--fg-1)]">/ 100</span>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}

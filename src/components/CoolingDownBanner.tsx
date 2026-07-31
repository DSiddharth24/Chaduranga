import React from 'react';
import { Timer, AlertTriangle } from 'lucide-react';

interface CoolingDownBannerProps {
  cooldownSeconds: number;
  backoffStep: number;
}

export const CoolingDownBanner: React.FC<CoolingDownBannerProps> = ({
  cooldownSeconds,
  backoffStep,
}) => {
  return (
    <div className="w-full bg-amber-950/90 border border-amber-600/70 text-amber-200 px-4 py-2.5 rounded-xl shadow-lg flex items-center justify-between gap-3 animate-pulse">
      <div className="flex items-center gap-2 text-xs font-semibold">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          Gemini Free Tier Rate Limit (429) hit. Cooling down... retrying in{' '}
          <span className="text-white font-extrabold font-mono text-sm underline">{cooldownSeconds}s</span>
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] font-mono bg-amber-900/80 px-2.5 py-1 rounded-lg border border-amber-700/50">
        <Timer className="w-3.5 h-3.5 text-amber-300" />
        <span>Backoff Level {backoffStep}</span>
      </div>
    </div>
  );
};

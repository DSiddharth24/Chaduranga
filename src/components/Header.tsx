import React from 'react';
import { ModelTier, APIStats, GameStatus } from '../types';
import {
  Swords,
  Zap,
  RotateCcw,
  History,
  Users,
  BookOpen,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface HeaderProps {
  modelTier: ModelTier;
  setModelTier: (tier: ModelTier) => void;
  apiStats: APIStats;
  gameStatus: GameStatus;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  onNewGame: () => void;
  onOpenPastGames: () => void;
  onOpenPersonas: () => void;
  onOpenLore: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  modelTier,
  setModelTier,
  apiStats,
  gameStatus,
  soundEnabled,
  setSoundEnabled,
  onNewGame,
  onOpenPastGames,
  onOpenPersonas,
  onOpenLore,
}) => {
  return (
    <header className="bg-slate-900 border-b border-amber-900/40 text-slate-100 px-4 py-3 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 flex items-center justify-center shadow-lg shadow-amber-900/30 border border-amber-500/30">
            <Swords className="w-6 h-6 text-amber-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 font-serif">
                Chaturanga
              </h1>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                AI vs AI
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Ancient Origins • Gemini-Powered Conversational Chess
            </p>
          </div>
        </div>

        {/* Status / Model & Request Counter */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* API Counter */}
          <div
            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 text-amber-300"
            title="Total Gemini API calls in this browser session"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/30" />
            <span>Reqs: {apiStats.sessionRequests}</span>
          </div>

          {/* Model Selector Dropdown */}
          <div className="flex items-center bg-slate-800/80 border border-slate-700/60 rounded-lg p-0.5">
            <select
              value={modelTier}
              onChange={(e) => setModelTier(e.target.value as ModelTier)}
              disabled={gameStatus === 'thinking_white' || gameStatus === 'thinking_black'}
              className="bg-transparent text-xs font-medium text-slate-200 px-2 py-1 focus:outline-none cursor-pointer disabled:opacity-50"
            >
              <option value="gemini-3.1-flash-lite" className="bg-slate-900 text-slate-200">
                ⚡ Flash-Lite (Fast / Free Quota Friendly)
              </option>
              <option value="gemini-3.6-flash" className="bg-slate-900 text-slate-200">
                🎯 Flash 3.6 (Enhanced Reasoning)
              </option>
            </select>
          </div>

          {/* Audio Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1.5 rounded-lg border transition-all text-xs flex items-center justify-center ${
              soundEnabled
                ? 'bg-slate-800 border-amber-500/40 text-amber-300 hover:bg-slate-700'
                : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title={soundEnabled ? 'Mute move sounds' : 'Enable move sounds'}
            aria-label="Toggle sound"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Nav Controls */}
          <button
            onClick={onOpenPersonas}
            className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
          >
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Personas</span>
          </button>

          <button
            onClick={onOpenPastGames}
            className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
          >
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Past Games</span>
          </button>

          <button
            onClick={onOpenLore}
            className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
            title="Chaturanga Lore"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Lore</span>
          </button>

          <button
            onClick={onNewGame}
            className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-900/40 transition active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Game</span>
          </button>
        </div>
      </div>
    </header>
  );
};

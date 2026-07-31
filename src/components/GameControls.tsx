import React from 'react';
import { GameStatus } from '../types';
import { Play, Pause, FastForward, RotateCcw, StepForward } from 'lucide-react';

interface GameControlsProps {
  gameStatus: GameStatus;
  onStartGame: () => void;
  onPauseGame: () => void;
  onResumeGame: () => void;
  onStepMove: () => void;
  onResetGame: () => void;
  gameSpeed: number; // delay in ms: 1000, 2500, 5000
  setGameSpeed: (speed: number) => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  gameStatus,
  onStartGame,
  onPauseGame,
  onResumeGame,
  onStepMove,
  onResetGame,
  gameSpeed,
  setGameSpeed,
}) => {
  const isPlaying = gameStatus === 'thinking_white' || gameStatus === 'thinking_black';
  const isPaused = gameStatus === 'paused';
  const isIdle = gameStatus === 'idle';

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-lg flex flex-wrap items-center justify-between gap-3">
      {/* Primary Action Buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        {isIdle && (
          <button
            onClick={onStartGame}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold text-xs shadow-md shadow-amber-900/40 transition active:scale-95"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Game</span>
          </button>
        )}

        {isPlaying && (
          <button
            onClick={onPauseGame}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-bold text-xs shadow-md transition active:scale-95"
          >
            <Pause className="w-4 h-4 fill-amber-300" />
            <span>Pause Game</span>
          </button>
        )}

        {isPaused && (
          <button
            onClick={onResumeGame}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition active:scale-95"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Resume</span>
          </button>
        )}

        {/* Step Single Move Button */}
        <button
          onClick={onStepMove}
          disabled={isPlaying}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-slate-200 text-xs font-semibold transition"
          title="Trigger a single turn move"
        >
          <StepForward className="w-3.5 h-3.5" />
          <span>Step Move</span>
        </button>

        <button
          onClick={onResetGame}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Speed Slider / Toggle */}
      <div className="flex items-center gap-2 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
        <FastForward className="w-3.5 h-3.5 text-amber-400 ml-1" />
        <span className="text-slate-400 font-medium text-[11px]">Speed:</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setGameSpeed(4500)}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
              gameSpeed === 4500
                ? 'bg-amber-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Safe pace for Free Tier quota (~13 RPM)"
          >
            Safe (4.5s)
          </button>
          <button
            onClick={() => setGameSpeed(2500)}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
              gameSpeed === 2500
                ? 'bg-amber-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Balanced speed"
          >
            Medium (2.5s)
          </button>
          <button
            onClick={() => setGameSpeed(1000)}
            className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
              gameSpeed === 1000
                ? 'bg-amber-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title="Fast pace (may trigger short cooling down breaks on Free Tier)"
          >
            Fast (1s)
          </button>
        </div>
      </div>
    </div>
  );
};

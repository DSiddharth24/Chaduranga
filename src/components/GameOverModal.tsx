import React from 'react';
import { GameResult, PlayerConfig } from '../types';
import { Trophy, RotateCcw, Eye, Sparkles } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: GameResult | null;
  playerConfig: PlayerConfig;
  totalPlies: number;
  onNewGame: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  onClose,
  result,
  playerConfig,
  totalPlies,
  onNewGame,
}) => {
  if (!isOpen || !result) return null;

  const winnerPlayer =
    result.winner === 'w'
      ? playerConfig.white
      : result.winner === 'b'
      ? playerConfig.black
      : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/50 text-slate-100 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden p-6 text-center space-y-4 animate-in fade-in zoom-in duration-300">
        {/* Icon */}
        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg shadow-amber-900/40 text-slate-950">
          {winnerPlayer ? <Trophy className="w-8 h-8 fill-slate-950" /> : <Sparkles className="w-8 h-8" />}
        </div>

        {/* Title */}
        <div>
          <h2 className="text-xl font-extrabold font-serif text-amber-200">
            {winnerPlayer ? `${winnerPlayer.name} Victorious!` : 'Game Drawn!'}
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">{result.description}</p>
        </div>

        {/* Details Box */}
        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1.5 text-slate-300">
          <div className="flex justify-between">
            <span className="text-slate-500">Winner:</span>
            <span className="font-bold text-amber-300">
              {winnerPlayer ? `${winnerPlayer.name} (${result.winner === 'w' ? 'White' : 'Black'})` : 'Draw / No Winner'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Reason:</span>
            <span className="font-medium text-slate-200 uppercase text-[11px]">{result.reason.replace(/_/g, ' ')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Total Moves:</span>
            <span className="font-bold text-slate-200">{totalPlies} plies ({Math.ceil(totalPlies / 2)} moves)</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
          >
            <Eye className="w-4 h-4 text-slate-400" />
            <span>Review Board</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onNewGame();
            }}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white shadow-md transition active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
};

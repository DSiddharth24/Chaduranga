import React from 'react';
import { SavedGame } from '../types';
import { X, Trophy, Play, Trash2, Calendar, Swords } from 'lucide-react';

interface PastGamesModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedGames: SavedGame[];
  onSelectReplayGame: (game: SavedGame) => void;
  onDeleteGame: (gameId: string) => void;
}

export const PastGamesModal: React.FC<PastGamesModalProps> = ({
  isOpen,
  onClose,
  savedGames,
  onSelectReplayGame,
  onDeleteGame,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-slate-100">Saved Game History & Replays</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
          {savedGames.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Swords className="w-10 h-10 mx-auto mb-2 text-slate-600" />
              <p className="font-semibold text-slate-300">No Past Games Saved Yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Completed games will be automatically saved here for instant replay with full commentary logs!
              </p>
            </div>
          ) : (
            savedGames.map((game) => (
              <div
                key={game.id}
                className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 hover:border-slate-700 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-amber-300">
                      {game.whitePersona.name} vs {game.blackPersona.name}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      {game.modelTier}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(game.date).toLocaleDateString()} {new Date(game.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span>• {game.totalPlies} plies</span>
                  </div>

                  <p className="text-xs font-medium text-slate-300">
                    Result: <span className="text-amber-400 font-bold">{game.result.description}</span>
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      onSelectReplayGame(game);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow transition active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Replay</span>
                  </button>

                  <button
                    onClick={() => onDeleteGame(game.id)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-red-950/60 text-slate-400 hover:text-red-400 border border-slate-700 transition"
                    title="Delete saved game"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

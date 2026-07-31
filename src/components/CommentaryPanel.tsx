import React, { useEffect, useRef } from 'react';
import { MoveRecord, PlayerConfig, GameStatus } from '../types';
import { MessageSquare, Sparkles, BrainCircuit, Bot } from 'lucide-react';

interface CommentaryPanelProps {
  moves: MoveRecord[];
  activeStreamingChunk: string;
  gameStatus: GameStatus;
  playerConfig: PlayerConfig;
  turn: 'w' | 'b';
  retryCount: number;
}

export const CommentaryPanel: React.FC<CommentaryPanelProps> = ({
  moves,
  activeStreamingChunk,
  gameStatus,
  playerConfig,
  turn,
  retryCount,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom as new commentary arrives
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moves, activeStreamingChunk, gameStatus]);

  const activePlayer = turn === 'w' ? playerConfig.white : playerConfig.black;
  const isThinking = gameStatus === 'thinking_white' || gameStatus === 'thinking_black';

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-amber-400" />
          <h2 className="font-bold text-sm text-slate-100">Live Agent Commentary</h2>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
          {moves.length} Plies
        </span>
      </div>

      {/* Commentary Log Stream */}
      <div
        ref={scrollRef}
        className="flex-1 p-4 overflow-y-auto space-y-4 scroll-smooth min-h-[350px] max-h-[550px] font-sans text-sm"
      >
        {moves.length === 0 && !isThinking && (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 my-12">
            <Bot className="w-10 h-10 mb-3 text-slate-600 animate-pulse" />
            <p className="font-semibold text-slate-300">The Board is Set</p>
            <p className="text-xs text-slate-500 max-w-xs mt-1">
              Press <span className="text-amber-400 font-bold">Start Game</span> to let {playerConfig.white.name} and {playerConfig.black.name} battle and narrate their strategies!
            </p>
          </div>
        )}

        {moves.map((m) => {
          const isWhite = m.turn === 'w';
          const player = isWhite ? playerConfig.white : playerConfig.black;

          return (
            <div
              key={`${m.ply}-${m.san}`}
              className={`p-3.5 rounded-xl border transition-all ${
                isWhite
                  ? 'bg-amber-950/20 border-amber-800/40 text-amber-100/90'
                  : 'bg-indigo-950/20 border-indigo-800/40 text-indigo-100/90'
              }`}
            >
              {/* Card Meta */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{player.avatar}</span>
                  <span className="font-bold text-xs text-slate-200">{player.name}</span>
                  <span
                    className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                      isWhite ? 'bg-amber-500/20 text-amber-300' : 'bg-indigo-500/20 text-indigo-300'
                    }`}
                  >
                    {isWhite ? `${m.moveNumber}. ${m.san}` : `${m.moveNumber}... ${m.san}`}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">
                  {(m.durationMs / 1000).toFixed(1)}s
                </span>
              </div>

              {/* Reasoning Commentary */}
              <p className="text-xs leading-relaxed text-slate-300 font-normal italic">
                "{m.reasoning}"
              </p>
            </div>
          );
        })}

        {/* Active Thinking / Streaming State */}
        {isThinking && (
          <div
            className={`p-3.5 rounded-xl border animate-pulse ${
              turn === 'w'
                ? 'bg-amber-950/30 border-amber-600/60 text-amber-100'
                : 'bg-indigo-950/30 border-indigo-600/60 text-indigo-100'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{activePlayer.avatar}</span>
                <span className="font-bold text-xs text-slate-100">{activePlayer.name}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800/80 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <BrainCircuit className="w-3 h-3 animate-spin text-amber-400" />
                  Analyzing...
                </span>
              </div>
              {retryCount > 0 && (
                <span className="text-[10px] font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-600">
                  Retry #{retryCount}
                </span>
              )}
            </div>

            {/* Live Streaming Content or Placeholder */}
            {activeStreamingChunk ? (
              <p className="text-xs leading-relaxed text-slate-200 font-mono bg-slate-950/50 p-2 rounded-lg border border-slate-800">
                {activeStreamingChunk}
                <span className="inline-block w-2 h-3 ml-1 bg-amber-400 animate-pulse" />
              </p>
            ) : (
              <p className="text-xs italic text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                Formulating tactical plan and calculating lines...
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

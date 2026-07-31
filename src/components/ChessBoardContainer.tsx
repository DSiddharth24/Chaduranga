import React from 'react';
import { Chessboard } from 'react-chessboard';
import { PlayerConfig, GameStatus } from '../types';
import { ArrowLeftRight, Copy, Check, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Shield, Swords } from 'lucide-react';

interface ChessBoardContainerProps {
  fen: string;
  orientation: 'white' | 'black';
  lastMove: { from: string; to: string } | null;
  turn: 'w' | 'b';
  playerConfig: PlayerConfig;
  gameStatus: GameStatus;
  currentPly: number;
  totalPlies: number;
  viewingPly: number;
  onNavigatePly: (ply: number) => void;
  onFlipBoard: () => void;
  pgnText: string;
  checkState: { inCheck: boolean; isCheckmate: boolean; isStalemate: boolean };
}

// Calculate material advantage & captured pieces from FEN
function getMaterialStats(fen: string) {
  const pieceValues: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const initialCounts: Record<string, number> = { P: 8, N: 2, B: 2, R: 2, Q: 1, p: 8, n: 2, b: 2, r: 2, q: 1 };
  
  const currentCounts: Record<string, number> = { P: 0, N: 0, B: 0, R: 0, Q: 0, p: 0, n: 0, b: 0, r: 0, q: 0 };
  
  const boardPart = fen.split(' ')[0];
  for (const char of boardPart) {
    if (currentCounts[char] !== undefined) {
      currentCounts[char]++;
    }
  }

  // Captured pieces
  const capturedByWhite: string[] = []; // Black pieces captured
  const capturedByBlack: string[] = []; // White pieces captured

  for (const p of ['p', 'n', 'b', 'r', 'q']) {
    const missing = Math.max(0, initialCounts[p] - (currentCounts[p] || 0));
    for (let i = 0; i < missing; i++) capturedByWhite.push(p);
  }

  for (const p of ['P', 'N', 'B', 'R', 'Q']) {
    const missing = Math.max(0, initialCounts[p] - (currentCounts[p] || 0));
    for (let i = 0; i < missing; i++) capturedByBlack.push(p.toLowerCase());
  }

  let whiteScore = 0;
  let blackScore = 0;

  for (const [char, count] of Object.entries(currentCounts)) {
    const val = pieceValues[char.toLowerCase()] || 0;
    if (char === char.toUpperCase()) {
      whiteScore += count * val;
    } else {
      blackScore += count * val;
    }
  }

  const diff = whiteScore - blackScore;

  return {
    capturedByWhite,
    capturedByBlack,
    diff, // >0 means White advantage, <0 means Black advantage
  };
}

const pieceSymbolMap: Record<string, string> = {
  p: '♟',
  n: '♞',
  b: '♝',
  r: '♜',
  q: '♛',
};

export const ChessBoardContainer: React.FC<ChessBoardContainerProps> = ({
  fen,
  orientation,
  lastMove,
  turn,
  playerConfig,
  gameStatus,
  currentPly,
  totalPlies,
  viewingPly,
  onNavigatePly,
  onFlipBoard,
  pgnText,
  checkState,
}) => {
  const [copiedFen, setCopiedFen] = React.useState(false);
  const [copiedPgn, setCopiedPgn] = React.useState(false);

  const stats = React.useMemo(() => getMaterialStats(fen), [fen]);

  const handleCopyFen = () => {
    navigator.clipboard.writeText(fen);
    setCopiedFen(true);
    setTimeout(() => setCopiedFen(false), 2000);
  };

  const handleCopyPgn = () => {
    navigator.clipboard.writeText(pgnText);
    setCopiedPgn(true);
    setTimeout(() => setCopiedPgn(false), 2000);
  };

  // Custom square highlights for last move
  const customSquareStyles = React.useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (lastMove) {
      styles[lastMove.from] = { backgroundColor: 'rgba(217, 119, 6, 0.4)' };
      styles[lastMove.to] = { backgroundColor: 'rgba(217, 119, 6, 0.6)' };
    }
    return styles;
  }, [lastMove]);

  const topPlayer = orientation === 'white' ? playerConfig.black : playerConfig.white;
  const bottomPlayer = orientation === 'white' ? playerConfig.white : playerConfig.black;
  const topTurn = orientation === 'white' ? 'b' : 'w';
  const bottomTurn = orientation === 'white' ? 'w' : 'b';

  const isThinking = (t: 'w' | 'b') => {
    return (t === 'w' && gameStatus === 'thinking_white') || (t === 'b' && gameStatus === 'thinking_black');
  };

  return (
    <div className="flex flex-col items-center w-full max-w-xl mx-auto space-y-3">
      {/* Top Player Card */}
      <div className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all ${
        turn === topTurn && gameStatus !== 'game_over'
          ? 'bg-slate-800 border-amber-500/60 shadow-lg shadow-amber-950/30'
          : 'bg-slate-900/80 border-slate-800'
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="text-xl p-1.5 rounded-lg bg-slate-800 border border-slate-700">
            {topPlayer.avatar}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-slate-100">{topPlayer.name}</span>
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                {topTurn === 'w' ? 'White' : 'Black'}
              </span>
              {isThinking(topTurn) && (
                <span className="flex items-center gap-1 text-[11px] text-amber-400 font-semibold animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  Thinking...
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 line-clamp-1">{topPlayer.title}</p>
          </div>
        </div>

        {/* Captured pieces by top player */}
        <div className="flex items-center gap-1">
          <div className="flex text-sm text-slate-300">
            {(topTurn === 'w' ? stats.capturedByWhite : stats.capturedByBlack).map((p, i) => (
              <span key={i} className="hover:scale-110 transition">{pieceSymbolMap[p]}</span>
            ))}
          </div>
          {((topTurn === 'w' && stats.diff > 0) || (topTurn === 'b' && stats.diff < 0)) && (
            <span className="text-xs font-bold text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/40">
              +{Math.abs(stats.diff)}
            </span>
          )}
        </div>
      </div>

      {/* Main Board Container */}
      <div className="relative w-full aspect-square max-w-[500px] rounded-2xl overflow-hidden border-2 border-amber-900/50 shadow-2xl bg-slate-950 flex items-center justify-center">
        <Chessboard
          options={{
            position: fen,
            boardOrientation: orientation,
            allowDragging: false,
            squareStyles: customSquareStyles,
            darkSquareStyle: { backgroundColor: '#78350f' },
            lightSquareStyle: { backgroundColor: '#fef3c7' },
            boardStyle: {
              borderRadius: '0.75rem',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
            },
            animationDurationInMs: 300,
          }}
        />

        {/* Check & Mate Overlay Banner */}
        {(checkState.inCheck || checkState.isCheckmate || checkState.isStalemate) && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-red-950/90 border border-red-500/60 text-red-200 text-xs font-bold shadow-xl backdrop-blur-md flex items-center gap-2 animate-bounce">
            <Swords className="w-4 h-4 text-red-400" />
            <span>
              {checkState.isCheckmate
                ? 'CHECKMATE!'
                : checkState.isStalemate
                ? 'STALEMATE!'
                : 'CHECK!'}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Player Card */}
      <div className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all ${
        turn === bottomTurn && gameStatus !== 'game_over'
          ? 'bg-slate-800 border-amber-500/60 shadow-lg shadow-amber-950/30'
          : 'bg-slate-900/80 border-slate-800'
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="text-xl p-1.5 rounded-lg bg-slate-800 border border-slate-700">
            {bottomPlayer.avatar}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-slate-100">{bottomPlayer.name}</span>
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                {bottomTurn === 'w' ? 'White' : 'Black'}
              </span>
              {isThinking(bottomTurn) && (
                <span className="flex items-center gap-1 text-[11px] text-amber-400 font-semibold animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  Thinking...
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 line-clamp-1">{bottomPlayer.title}</p>
          </div>
        </div>

        {/* Captured pieces by bottom player */}
        <div className="flex items-center gap-1">
          <div className="flex text-sm text-slate-300">
            {(bottomTurn === 'w' ? stats.capturedByWhite : stats.capturedByBlack).map((p, i) => (
              <span key={i} className="hover:scale-110 transition">{pieceSymbolMap[p]}</span>
            ))}
          </div>
          {((bottomTurn === 'w' && stats.diff > 0) || (bottomTurn === 'b' && stats.diff < 0)) && (
            <span className="text-xs font-bold text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/40">
              +{Math.abs(stats.diff)}
            </span>
          )}
        </div>
      </div>

      {/* Board & Move Navigation Bar */}
      <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2 flex items-center justify-between text-xs gap-2">
        {/* Flip & Copy Tools */}
        <div className="flex items-center gap-1">
          <button
            onClick={onFlipBoard}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition"
            title="Flip Board"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <button
            onClick={handleCopyFen}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition"
            title="Copy FEN String"
          >
            {copiedFen ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">FEN</span>
          </button>
          <button
            onClick={handleCopyPgn}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition"
            title="Copy PGN History"
          >
            {copiedPgn ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">PGN</span>
          </button>
        </div>

        {/* Move History Stepper */}
        <div className="flex items-center gap-1 bg-slate-950/80 rounded-lg p-1 border border-slate-800">
          <button
            onClick={() => onNavigatePly(0)}
            disabled={viewingPly <= 0}
            className="p-1 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent"
            title="Start of game"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigatePly(viewingPly - 1)}
            disabled={viewingPly <= 0}
            className="p-1 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent"
            title="Previous move"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 font-mono text-[11px] font-semibold text-amber-300">
            {viewingPly}/{totalPlies}
          </span>
          <button
            onClick={() => onNavigatePly(viewingPly + 1)}
            disabled={viewingPly >= totalPlies}
            className="p-1 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent"
            title="Next move"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigatePly(totalPlies)}
            disabled={viewingPly >= totalPlies}
            className="p-1 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent"
            title="Current live position"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

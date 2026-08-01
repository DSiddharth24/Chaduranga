/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  ModelTier,
  PlayerConfig,
  MoveRecord,
  GameStatus,
  GameResult,
  SavedGame,
  APIStats,
} from './types';
import { PRESET_WHITE_PERSONAS, PRESET_BLACK_PERSONAS } from './data/personas';
import { playSound } from './utils/audio';
import { getSavedGames, saveGame, deleteSavedGame } from './utils/storage';

import { Header } from './components/Header';
import { ChessBoardContainer } from './components/ChessBoardContainer';
import { CommentaryPanel } from './components/CommentaryPanel';
import { GameControls } from './components/GameControls';
import { CoolingDownBanner } from './components/CoolingDownBanner';
import { PersonaSettingsModal } from './components/PersonaSettingsModal';
import { PastGamesModal } from './components/PastGamesModal';
import { ChaturangaLoreModal } from './components/ChaturangaLoreModal';
import { GameOverModal } from './components/GameOverModal';

export default function App() {
  // Chess engine instance
  const chessRef = useRef(new Chess());

  // App & Game State
  const [fen, setFen] = useState<string>(chessRef.current.fen());
  const [boardOrientation, setBoardOrientation] = useState<'white' | 'black'>('white');
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [gameStatus, setGameStatus] = useState<GameStatus>('idle');
  const [gameSpeed, setGameSpeed] = useState<number>(4000); // 4s delay between turns (fits 15 RPM rate limit)
  const [modelTier, setModelTier] = useState<ModelTier>('gemini-3.1-flash-lite');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Player Config
  const [playerConfig, setPlayerConfig] = useState<PlayerConfig>({
    white: PRESET_WHITE_PERSONAS[0],
    black: PRESET_BLACK_PERSONAS[0],
  });

  // Moves & Commentary Log
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [activeStreamingChunk, setActiveStreamingChunk] = useState<string>('');
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [retryContext, setRetryContext] = useState<string | null>(null);

  // Replay Navigation State
  const [viewingPly, setViewingPly] = useState<number>(0);
  const [replayingGame, setReplayingGame] = useState<SavedGame | null>(null);

  // Rate Limiting & Cooldown
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [backoffStep, setBackoffStep] = useState<number>(1);

  // API Stats
  const [apiStats, setApiStats] = useState<APIStats>({
    sessionRequests: 0,
    lastRequestTime: null,
    totalTokensEstimate: 0,
    rateLimitHits: 0,
  });

  // Modals
  const [isPersonasOpen, setIsPersonasOpen] = useState(false);
  const [isPastGamesOpen, setIsPastGamesOpen] = useState(false);
  const [isLoreOpen, setIsLoreOpen] = useState(false);
  const [isGameOverOpen, setIsGameOverOpen] = useState(false);
  const [savedGames, setSavedGames] = useState<SavedGame[]>([]);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);

  // Guards to prevent duplicate concurrent turns
  const inFlightRef = useRef<boolean>(false);
  const gameStatusRef = useRef<GameStatus>(gameStatus);
  gameStatusRef.current = gameStatus;

  // Load saved games on mount
  useEffect(() => {
    setSavedGames(getSavedGames());
  }, []);

  // Cooldown countdown timer effect
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  // Check Game Over Helper
  const checkAndHandleGameOver = useCallback(
    (c: Chess, currentMovesList: MoveRecord[]): GameResult | null => {
      let res: GameResult | null = null;

      if (c.isCheckmate()) {
        const winner = c.turn() === 'w' ? 'b' : 'w';
        const winnerName = winner === 'w' ? playerConfig.white.name : playerConfig.black.name;
        res = {
          winner,
          reason: 'checkmate',
          description: `Checkmate! ${winnerName} delivers a decisive checkmate.`,
        };
      } else if (c.isStalemate()) {
        res = {
          winner: null,
          reason: 'stalemate',
          description: 'Game drawn by stalemate — no legal moves remaining.',
        };
      } else if (c.isThreefoldRepetition()) {
        res = {
          winner: null,
          reason: 'threefold_repetition',
          description: 'Game drawn by threefold repetition.',
        };
      } else if (c.isDraw()) {
        res = {
          winner: null,
          reason: 'fifty_moves',
          description: 'Game drawn by 50-move rule or insufficient material.',
        };
      }

      if (res) {
        setGameResult(res);
        setGameStatus('game_over');
        if (soundEnabled) playSound('gameover');

        // Save game to localStorage
        const newSavedGame: SavedGame = {
          id: `game_${Date.now()}`,
          date: new Date().toISOString(),
          whitePersona: playerConfig.white,
          blackPersona: playerConfig.black,
          moves: currentMovesList,
          finalFen: c.fen(),
          result: res,
          modelTier,
          totalPlies: currentMovesList.length,
        };
        saveGame(newSavedGame);
        setSavedGames(getSavedGames());
        setIsGameOverOpen(true);
      }

      return res;
    },
    [playerConfig, modelTier, soundEnabled]
  );

  // Core Turn Execution Function
  const makeTurnRequest = useCallback(async () => {
    if (inFlightRef.current) return;
    const currentStatus = gameStatusRef.current;
    if (currentStatus !== 'thinking_white' && currentStatus !== 'thinking_black') return;

    inFlightRef.current = true;
    const c = chessRef.current;
    const currentTurn = c.turn();
    const currentFen = c.fen();
    const legalMoves = c.moves();

    // Check game over first
    if (c.isGameOver()) {
      checkAndHandleGameOver(c, moves);
      inFlightRef.current = false;
      return;
    }

    const player = currentTurn === 'w' ? playerConfig.white : playerConfig.black;
    const startTime = Date.now();

    // Prepare History SAN strings
    const historySAN = moves.map((m) =>
      m.turn === 'w' ? `${m.moveNumber}. ${m.san}` : `${m.moveNumber}... ${m.san}`
    );

    try {
      setActiveStreamingChunk('');

      const response = await fetch('/api/chess/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fen: currentFen,
          history: historySAN,
          legalMoves,
          turn: currentTurn,
          player,
          model: modelTier,
          retryContext,
        }),
      });

      setApiStats((prev) => ({
        ...prev,
        sessionRequests: prev.sessionRequests + 1,
        lastRequestTime: Date.now(),
      }));

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';

      if (reader) {
        let doneReading = false;
        while (!doneReading) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunkStr = decoder.decode(value, { stream: true });
          const lines = chunkStr.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.error) {
                  if (data.isRateLimit) {
                    // Use server-provided retry delay or calculate fallback
                    const waitSecs = data.retryDelaySeconds || Math.max(15, Math.pow(2, backoffStep) * 5);
                    setCooldownSeconds(waitSecs);
                    setBackoffStep((prev) => Math.min(prev + 1, 4));
                    setGameStatus('cooling_down');
                    setApiStats((prev) => ({
                      ...prev,
                      rateLimitHits: prev.rateLimitHits + 1,
                    }));

                    setTimeout(() => {
                      if (gameStatusRef.current === 'cooling_down') {
                        setGameStatus(currentTurn === 'w' ? 'thinking_white' : 'thinking_black');
                      }
                    }, waitSecs * 1000);

                    inFlightRef.current = false;
                    return;
                  } else {
                    throw new Error(data.error);
                  }
                }

                if (data.chunk) {
                  accumulatedText += data.chunk;
                  setActiveStreamingChunk(accumulatedText);
                }
              } catch {
                // Ignore chunk parsing errors
              }
            }
          }
        }
      }

      // Reset backoff step on successful response
      setBackoffStep(1);

      // Attempt to parse JSON response
      let parsedMove: { move: string; reasoning: string } | null = null;
      try {
        // Strip markdown code fences if present
        let cleanText = accumulatedText.trim();
        if (cleanText.startsWith('```json')) {
          cleanText = cleanText.slice(7);
        }
        if (cleanText.startsWith('```')) {
          cleanText = cleanText.slice(3);
        }
        if (cleanText.endsWith('```')) {
          cleanText = cleanText.slice(0, -3);
        }
        parsedMove = JSON.parse(cleanText.trim());
      } catch (err) {
        console.warn('JSON parsing failed for move output:', accumulatedText);
      }

      // Validate move against chess.js
      let appliedMove = null;
      if (parsedMove?.move) {
        try {
          appliedMove = c.move(parsedMove.move);
        } catch {
          appliedMove = null;
        }
      }

      if (appliedMove) {
        // Valid move!
        const durationMs = Date.now() - startTime;
        const newFen = c.fen();
        const moveNumber = Math.ceil((moves.length + 1) / 2);

        const record: MoveRecord = {
          ply: moves.length + 1,
          moveNumber,
          turn: currentTurn,
          player: player.name,
          san: appliedMove.san,
          from: appliedMove.from,
          to: appliedMove.to,
          fenBefore: currentFen,
          fenAfter: newFen,
          reasoning: parsedMove?.reasoning || `Plays ${appliedMove.san}`,
          timestamp: Date.now(),
          durationMs,
          modelUsed: modelTier,
        };

        const updatedMoves = [...moves, record];
        setMoves(updatedMoves);
        setFen(newFen);
        setLastMove({ from: appliedMove.from, to: appliedMove.to });
        setViewingPly(updatedMoves.length);
        setTurn(c.turn());

        // Play sounds
        if (soundEnabled) {
          if (c.inCheck()) {
            playSound('check');
          } else if (appliedMove.captured) {
            playSound('capture');
          } else {
            playSound('move');
          }
        }

        // Reset retries
        setRetryCount(0);
        setRetryContext(null);
        setActiveStreamingChunk('');

        // Check if move ended the game
        const gameOverRes = checkAndHandleGameOver(c, updatedMoves);

        if (!gameOverRes) {
          // Schedule next turn after gameSpeed delay
          const nextTurn = c.turn();
          setTimeout(() => {
            if (gameStatusRef.current === 'thinking_white' || gameStatusRef.current === 'thinking_black') {
              setGameStatus(nextTurn === 'w' ? 'thinking_white' : 'thinking_black');
            }
          }, gameSpeed);
        }
      } else {
        // Illegal Move or Parse Error: retry up to 3 times
        const nextRetry = retryCount + 1;
        setRetryCount(nextRetry);

        if (nextRetry < 3) {
          setRetryContext(
            `Attempt #${nextRetry} failed. The move "${parsedMove?.move || 'invalid'}" was not a legal move in this position. Pick strictly from: ${JSON.stringify(
              legalMoves
            )}`
          );
          // Retry turn immediately
          setTimeout(() => {
            inFlightRef.current = false;
            makeTurnRequest();
          }, 500);
          return;
        } else {
          // Auto-resign after 3 failed retries
          const resignWinner = currentTurn === 'w' ? 'b' : 'w';
          const resignWinnerName =
            resignWinner === 'w' ? playerConfig.white.name : playerConfig.black.name;

          const resignResult: GameResult = {
            winner: resignWinner,
            reason: 'illegal_move_resignation',
            description: `${player.name} auto-resigned after 3 invalid move attempts. ${resignWinnerName} wins!`,
          };

          setGameResult(resignResult);
          setGameStatus('game_over');
          if (soundEnabled) playSound('gameover');

          const newSavedGame: SavedGame = {
            id: `game_${Date.now()}`,
            date: new Date().toISOString(),
            whitePersona: playerConfig.white,
            blackPersona: playerConfig.black,
            moves,
            finalFen: c.fen(),
            result: resignResult,
            modelTier,
            totalPlies: moves.length,
          };
          saveGame(newSavedGame);
          setSavedGames(getSavedGames());
          setIsGameOverOpen(true);
        }
      }
    } catch (err: unknown) {
      console.error('Turn execution error:', err);
      // Safely pause the game on unhandled network/execution errors
      if (gameStatusRef.current === 'thinking_white' || gameStatusRef.current === 'thinking_black') {
        setGameStatus('paused');
      }
    } finally {
      inFlightRef.current = false;
    }
  }, [
    moves,
    playerConfig,
    modelTier,
    retryContext,
    retryCount,
    gameSpeed,
    soundEnabled,
    backoffStep,
    checkAndHandleGameOver,
  ]);

  // Trigger turn request whenever status becomes thinking_white or thinking_black
  useEffect(() => {
    if (gameStatus === 'thinking_white' || gameStatus === 'thinking_black') {
      makeTurnRequest();
    }
  }, [gameStatus, makeTurnRequest]);

  // Game Control Handlers
  const handleStartGame = () => {
    if (soundEnabled) playSound('click');
    setReplayingGame(null);
    chessRef.current.reset();
    setFen(chessRef.current.fen());
    setMoves([]);
    setLastMove(null);
    setViewingPly(0);
    setTurn('w');
    setRetryCount(0);
    setRetryContext(null);
    setGameStatus('thinking_white');
  };

  const handlePauseGame = () => {
    if (soundEnabled) playSound('click');
    setGameStatus('paused');
  };

  const handleResumeGame = () => {
    if (soundEnabled) playSound('click');
    const currentTurn = chessRef.current.turn();
    setGameStatus(currentTurn === 'w' ? 'thinking_white' : 'thinking_black');
  };

  const handleStepMove = () => {
    if (soundEnabled) playSound('click');
    const currentTurn = chessRef.current.turn();
    setGameStatus(currentTurn === 'w' ? 'thinking_white' : 'thinking_black');
  };

  const handleResetGame = () => {
    if (soundEnabled) playSound('click');
    setReplayingGame(null);
    chessRef.current.reset();
    setFen(chessRef.current.fen());
    setMoves([]);
    setLastMove(null);
    setViewingPly(0);
    setTurn('w');
    setRetryCount(0);
    setRetryContext(null);
    setGameStatus('idle');
  };

  // Replay Navigation Handler
  const handleNavigatePly = (targetPly: number) => {
    const activeMoves = replayingGame ? replayingGame.moves : moves;
    const clampedPly = Math.max(0, Math.min(targetPly, activeMoves.length));
    setViewingPly(clampedPly);

    if (clampedPly === 0) {
      setFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      setLastMove(null);
    } else {
      const targetRecord = activeMoves[clampedPly - 1];
      setFen(targetRecord.fenAfter);
      setLastMove({ from: targetRecord.from, to: targetRecord.to });
    }
  };

  // Select Saved Game for Replay
  const handleSelectReplayGame = (game: SavedGame) => {
    setReplayingGame(game);
    setPlayerConfig({
      white: game.whitePersona,
      black: game.blackPersona,
    });
    setMoves(game.moves);
    setViewingPly(game.moves.length);
    if (game.moves.length > 0) {
      const last = game.moves[game.moves.length - 1];
      setFen(last.fenAfter);
      setLastMove({ from: last.from, to: last.to });
    }
    setGameStatus('paused');
    setGameResult(game.result);
  };

  const handleDeleteSavedGame = (id: string) => {
    setSavedGames(deleteSavedGame(id));
  };

  // Check state calculations
  const checkState = {
    inCheck: chessRef.current.inCheck(),
    isCheckmate: chessRef.current.isCheckmate(),
    isStalemate: chessRef.current.isStalemate(),
  };

  // Active moves list (either current live game or historical replay)
  const displayMoves = replayingGame ? replayingGame.moves : moves;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Header */}
      <Header
        modelTier={modelTier}
        setModelTier={setModelTier}
        apiStats={apiStats}
        gameStatus={gameStatus}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onNewGame={handleStartGame}
        onOpenPastGames={() => setIsPastGamesOpen(true)}
        onOpenPersonas={() => setIsPersonasOpen(true)}
        onOpenLore={() => setIsLoreOpen(true)}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-4">
        {/* Rate limit 429 Cooldown Banner */}
        {cooldownSeconds > 0 && (
          <CoolingDownBanner cooldownSeconds={cooldownSeconds} backoffStep={backoffStep} />
        )}

        {/* Replay Banner */}
        {replayingGame && (
          <div className="bg-amber-950/60 border border-amber-600/50 p-2.5 rounded-xl text-xs font-semibold text-amber-200 flex items-center justify-between">
            <span>
              📼 Replaying Saved Game: {replayingGame.whitePersona.name} vs {replayingGame.blackPersona.name} ({replayingGame.result.description})
            </span>
            <button
              onClick={handleResetGame}
              className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold hover:bg-amber-500"
            >
              Exit Replay
            </button>
          </div>
        )}

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Center Column: Animated Chess Board */}
          <div className="lg:col-span-7 space-y-4">
            <ChessBoardContainer
              fen={fen}
              orientation={boardOrientation}
              lastMove={lastMove}
              turn={turn}
              playerConfig={playerConfig}
              gameStatus={gameStatus}
              currentPly={moves.length}
              totalPlies={displayMoves.length}
              viewingPly={viewingPly}
              onNavigatePly={handleNavigatePly}
              onFlipBoard={() =>
                setBoardOrientation((prev) => (prev === 'white' ? 'black' : 'white'))
              }
              pgnText={chessRef.current.pgn()}
              checkState={checkState}
            />

            {/* Game Controls Bar */}
            <GameControls
              gameStatus={gameStatus}
              onStartGame={handleStartGame}
              onPauseGame={handlePauseGame}
              onResumeGame={handleResumeGame}
              onStepMove={handleStepMove}
              onResetGame={handleResetGame}
              gameSpeed={gameSpeed}
              setGameSpeed={setGameSpeed}
            />
          </div>

          {/* Right Column: Live Streamed Commentary Panel */}
          <div className="lg:col-span-5 h-full">
            <CommentaryPanel
              moves={displayMoves}
              activeStreamingChunk={activeStreamingChunk}
              gameStatus={gameStatus}
              playerConfig={playerConfig}
              turn={turn}
              retryCount={retryCount}
            />
          </div>
        </div>
      </main>

      {/* Modals */}
      <PersonaSettingsModal
        isOpen={isPersonasOpen}
        onClose={() => setIsPersonasOpen(false)}
        playerConfig={playerConfig}
        onSavePlayerConfig={setPlayerConfig}
      />

      <PastGamesModal
        isOpen={isPastGamesOpen}
        onClose={() => setIsPastGamesOpen(false)}
        savedGames={savedGames}
        onSelectReplayGame={handleSelectReplayGame}
        onDeleteGame={handleDeleteSavedGame}
      />

      <ChaturangaLoreModal isOpen={isLoreOpen} onClose={() => setIsLoreOpen(false)} />

      <GameOverModal
        isOpen={isGameOverOpen}
        onClose={() => setIsGameOverOpen(false)}
        result={gameResult}
        playerConfig={playerConfig}
        totalPlies={moves.length}
        onNewGame={handleStartGame}
      />
    </div>
  );
}

export type ModelTier = 'gemini-3.1-flash-lite' | 'gemini-3.6-flash';

export interface AgentPersona {
  id: string;
  name: string;
  title: string;
  avatar: string; // lucide icon identifier or emoji
  color: string; // Tailwind color class
  accentHex: string;
  systemPrompt: string;
  temperature: number;
}

export interface PlayerConfig {
  white: AgentPersona;
  black: AgentPersona;
}

export interface MoveRecord {
  ply: number; // 1-indexed ply count (1 = White move 1, 2 = Black move 1, 3 = White move 2, etc.)
  moveNumber: number; // 1, 2, 3...
  turn: 'w' | 'b';
  player: string;
  san: string;
  from: string;
  to: string;
  fenBefore: string;
  fenAfter: string;
  reasoning: string;
  timestamp: number;
  durationMs: number;
  modelUsed: string;
}

export type GameStatus =
  | 'idle'
  | 'thinking_white'
  | 'thinking_black'
  | 'paused'
  | 'cooling_down'
  | 'game_over';

export type GameResultReason =
  | 'checkmate'
  | 'stalemate'
  | 'threefold_repetition'
  | 'fifty_moves'
  | 'insufficient_material'
  | 'illegal_move_resignation'
  | 'manual_stop';

export interface GameResult {
  winner: 'w' | 'b' | 'draw' | null;
  reason: GameResultReason;
  description: string;
}

export interface SavedGame {
  id: string;
  date: string;
  whitePersona: AgentPersona;
  blackPersona: AgentPersona;
  moves: MoveRecord[];
  finalFen: string;
  result: GameResult;
  modelTier: ModelTier;
  totalPlies: number;
}

export interface APIStats {
  sessionRequests: number;
  lastRequestTime: number | null;
  totalTokensEstimate: number;
  rateLimitHits: number;
}

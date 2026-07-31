import { SavedGame } from '../types';

const GAMES_KEY = 'chaturanga_games';

export function getSavedGames(): SavedGame[] {
  try {
    const raw = localStorage.getItem(GAMES_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading saved games:', err);
    return [];
  }
}

export function saveGame(game: SavedGame): void {
  try {
    const games = getSavedGames();
    // Prepend new game, keeping up to 50 games
    const updated = [game, ...games.filter((g) => g.id !== game.id)].slice(0, 50);
    localStorage.setItem(GAMES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error saving game to localStorage:', err);
  }
}

export function deleteSavedGame(gameId: string): SavedGame[] {
  try {
    const games = getSavedGames();
    const filtered = games.filter((g) => g.id !== gameId);
    localStorage.setItem(GAMES_KEY, JSON.stringify(filtered));
    return filtered;
  } catch (err) {
    console.error('Error deleting saved game:', err);
    return getSavedGames();
  }
}

export function clearSavedGames(): void {
  try {
    localStorage.removeItem(GAMES_KEY);
  } catch (err) {
    console.error('Error clearing saved games:', err);
  }
}

import { describe, it, expect, beforeEach } from 'vitest';
import { getPlayers, savePlayers, playersForGame } from './players';

const store: Record<string, string> = {};
beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  (globalThis as any).localStorage = {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
  };
});

describe('shared players', () => {
  it('starts empty', () => expect(getPlayers()).toEqual([]));
  it('saves real names and drops blanks and placeholders', () => {
    savePlayers(['Asha', '  ', 'Player 3', ' Ravi ']);
    expect(getPlayers()).toEqual(['Asha', 'Ravi']);
  });
  it('pads to the game minimum', () => {
    savePlayers(['Asha', 'Ravi']);
    expect(playersForGame(4, 10)).toEqual(['Asha', 'Ravi', 'Player 3', 'Player 4']);
  });
  it('caps at the game maximum', () => {
    savePlayers(['A', 'B', 'C', 'D', 'E']);
    expect(playersForGame(2, 3)).toEqual(['A', 'B', 'C']);
  });
});

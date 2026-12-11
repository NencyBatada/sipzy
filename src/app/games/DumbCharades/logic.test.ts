import { describe, it, expect } from 'vitest';
import { parseCharades, buildDeck, drinkingTeam, teamForTurn, isGameOver, winner } from './logic';

const csv = `Title
Sholay
"Kabhi Khushi, Kabhie Gham"
Stree 2
sholay

Dunki,Easy
`;

describe('parseCharades', () => {
  const items = parseCharades(csv);
  it('reads one movie per row, skipping the header, blanks and duplicates', () => {
    expect(items.map((i) => i.title)).toEqual(['Sholay', 'Kabhi Khushi, Kabhie Gham', 'Stree 2', 'Dunki']);
  });
  it('ignores any extra columns', () => expect(items[3].title).toBe('Dunki'));
  it('returns nothing for an HTML page', () => expect(parseCharades('<!doctype html><html>')).toEqual([]));
});

describe('buildDeck', () => {
  it('contains every movie once', () => {
    const items = parseCharades(csv);
    const deck = buildDeck(items);
    expect(deck).toHaveLength(items.length);
    expect(new Set(deck.map((d) => d.title)).size).toBe(items.length);
  });
});

describe('drinks and turns', () => {
  it('guessed: the other team drinks', () => expect(drinkingTeam(0, true)).toBe(1));
  it('missed: the acting team drinks', () => expect(drinkingTeam(1, false)).toBe(1));
  it('alternates teams', () => expect([0, 1, 2, 3].map(teamForTurn)).toEqual([0, 1, 0, 1]));
  it('ends after both teams play all rounds or the deck runs out', () => {
    expect(isGameOver(9, 5, 20)).toBe(false);
    expect(isGameOver(10, 5, 20)).toBe(true);
    expect(isGameOver(3, 5, 0)).toBe(true);
  });
  it('picks the winner or a tie', () => {
    expect(winner([3, 2])).toBe(0);
    expect(winner([2, 2])).toBe('tie');
  });
});

import { describe, it, expect } from 'vitest';
import { parseCharades, buildDeck, pointsFor, drinkResult, teamForTurn, isGameOver, winner } from './logic';

const csv = `Title,Level
Sholay,Easy
"Kabhi Khushi, Kabhie Gham",Hard
Gully Boy,medium
sholay,Easy

Swades,
,Easy
Don,1`;

describe('parseCharades', () => {
  const items = parseCharades(csv);
  it('skips the header, blank rows, rows without a title and duplicates', () => {
    expect(items.map((i) => i.title)).toEqual(['Sholay', 'Kabhi Khushi, Kabhie Gham', 'Gully Boy', 'Swades', 'Don']);
  });
  it('reads levels case-insensitively, as numbers, and defaults to Medium', () => {
    expect(items.map((i) => i.level)).toEqual(['Easy', 'Hard', 'Medium', 'Medium', 'Easy']);
  });
  it('returns nothing for an HTML page', () => expect(parseCharades('<!doctype html><html>')).toEqual([]));
});

describe('buildDeck', () => {
  const items = parseCharades(csv);
  it('filters by level', () => expect(buildDeck(items, 'Easy').map((c) => c.title).sort()).toEqual(['Don', 'Sholay']));
  it('Mixed contains every item once', () => {
    const deck = buildDeck(items, 'Mixed');
    expect(deck).toHaveLength(items.length);
    expect(new Set(deck.map((d) => d.title)).size).toBe(items.length);
  });
});

describe('points and drinks', () => {
  it('scores 1/2/3 by level', () => expect([pointsFor('Easy'), pointsFor('Medium'), pointsFor('Hard')]).toEqual([1, 2, 3]));
  it('guessed right: the other team drinks', () => expect(drinkResult(0, true, 'Hard')).toEqual({ team: 1, sips: 3 }));
  it('not guessed: the acting team drinks', () => expect(drinkResult(1, false, 'Easy')).toEqual({ team: 1, sips: 1 }));
});

describe('turns', () => {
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

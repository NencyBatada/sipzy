import { describe, it, expect } from 'vitest';
import { parseCharades, categoriesOf, buildDeck, teamForTurn, isGameOver, winner } from './logic';

const csv = `Title,Category
Sholay,Bollywood
"Kabhi Khushi, Kabhie Gham",Bollywood
Titanic,Hollywood
sholay,Bollywood

Break the ice,
,Bollywood`;

describe('parseCharades', () => {
  const items = parseCharades(csv);
  it('skips the header, blank rows and rows without a title', () => {
    expect(items.map((i) => i.title)).toEqual(['Sholay', 'Kabhi Khushi, Kabhie Gham', 'Titanic', 'Break the ice']);
  });
  it('keeps commas inside quoted titles', () => {
    expect(items[1]).toEqual({ title: 'Kabhi Khushi, Kabhie Gham', category: 'Bollywood' });
  });
  it('drops duplicates case-insensitively', () => {
    expect(items.filter((i) => i.title.toLowerCase() === 'sholay')).toHaveLength(1);
  });
  it('puts rows without a category under Other', () => {
    expect(items[3].category).toBe('Other');
  });
  it('returns nothing for an HTML page', () => {
    expect(parseCharades('<!doctype html><html>')).toEqual([]);
  });
});

describe('categoriesOf / buildDeck', () => {
  const items = parseCharades(csv);
  it('lists unique categories', () => expect(categoriesOf(items)).toEqual(['Bollywood', 'Hollywood', 'Other']));
  it('filters by category', () => {
    expect(buildDeck(items, 'Hollywood').map((c) => c.title)).toEqual(['Titanic']);
  });
  it('All contains every item exactly once', () => {
    const deck = buildDeck(items, 'All');
    expect(deck).toHaveLength(items.length);
    expect(new Set(deck.map((d) => d.title)).size).toBe(items.length);
  });
});

describe('turns and scoring', () => {
  it('alternates teams', () => expect([0, 1, 2, 3].map(teamForTurn)).toEqual([0, 1, 0, 1]));
  it('ends after both teams play all rounds', () => {
    expect(isGameOver(9, 5, 20)).toBe(false);
    expect(isGameOver(10, 5, 20)).toBe(true);
  });
  it('ends early when the deck runs out', () => expect(isGameOver(3, 5, 0)).toBe(true));
  it('picks the winner or a tie', () => {
    expect(winner([3, 2])).toBe(0);
    expect(winner([1, 4])).toBe(1);
    expect(winner([2, 2])).toBe('tie');
  });
});

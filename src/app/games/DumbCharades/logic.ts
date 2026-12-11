// Pure logic for Dumb Charades (Bollywood, drinking edition).
// Sheet format (first row is a header):
//   Title, Level
//   Sholay, Easy
//   "Kabhi Khushi, Kabhie Gham", Hard

export const LEVELS = ['Easy', 'Medium', 'Hard'] as const;
export type Level = (typeof LEVELS)[number];
export type LevelChoice = Level | 'Mixed';
export type Charade = { title: string; level: Level };

const splitRow = (row: string) =>
  row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map((c) => c.trim().replace(/^"|"$/g, '').replace(/""/g, '"').trim());

function toLevel(raw: string): Level {
  const v = raw.toLowerCase();
  if (v.startsWith('e') || v === '1') return 'Easy';
  if (v.startsWith('h') || v === '3') return 'Hard';
  return 'Medium';
}

export function parseCharades(csv: string): Charade[] {
  const rows = csv.split(/\r?\n/).filter((r) => r.trim() !== '');
  const seen = new Set<string>();
  const out: Charade[] = [];
  for (const row of rows.slice(1)) {
    const [title = '', level = ''] = splitRow(row);
    if (!title || seen.has(title.toLowerCase())) continue;
    seen.add(title.toLowerCase());
    out.push({ title, level: toLevel(level) });
  }
  return out;
}

/** Shuffled deck for the chosen level ('Mixed' = everything). */
export function buildDeck(items: Charade[], level: LevelChoice, rand: () => number = Math.random): Charade[] {
  const pool = level === 'Mixed' ? [...items] : items.filter((c) => c.level === level);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

/** Harder movies are worth more points, and cost more sips. */
export const pointsFor = (level: Level) => LEVELS.indexOf(level) + 1;

/**
 * Who drinks after a turn: if the acting team guessed it, the other team drinks;
 * if they didn't, the acting team drinks. Sips = the movie's level (1-3).
 */
export function drinkResult(actingTeam: number, guessed: boolean, level: Level) {
  return { team: guessed ? 1 - actingTeam : actingTeam, sips: pointsFor(level) };
}

export const teamForTurn = (turn: number) => turn % 2;

export function isGameOver(turn: number, roundsPerTeam: number, deckLeft: number): boolean {
  return turn >= roundsPerTeam * 2 || deckLeft === 0;
}

export function winner(scores: [number, number]): 0 | 1 | 'tie' {
  if (scores[0] === scores[1]) return 'tie';
  return scores[0] > scores[1] ? 0 : 1;
}

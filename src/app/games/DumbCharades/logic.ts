// Pure logic for Dumb Charades. Sheet format (first row is a header):
//   Title, Category
//   Sholay, Bollywood
//   "Kabhi Khushi, Kabhie Gham", Bollywood

export type Charade = { title: string; category: string };

const splitRow = (row: string) =>
  row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map((c) => c.trim().replace(/^"|"$/g, '').replace(/""/g, '"').trim());

export function parseCharades(csv: string): Charade[] {
  const rows = csv.split(/\r?\n/).filter((r) => r.trim() !== '');
  const seen = new Set<string>();
  const out: Charade[] = [];
  for (const row of rows.slice(1)) {
    const [title = '', category = ''] = splitRow(row);
    if (!title) continue;
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ title, category: category || 'Other' });
  }
  return out;
}

export function categoriesOf(items: Charade[]): string[] {
  return [...new Set(items.map((c) => c.category))].sort();
}

/** Shuffled deck for the chosen category ('All' = everything). */
export function buildDeck(items: Charade[], category: string, rand: () => number = Math.random): Charade[] {
  const pool = category === 'All' ? [...items] : items.filter((c) => c.category === category);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

/** Teams alternate: turn 0 = team 0, turn 1 = team 1, ... */
export const teamForTurn = (turn: number) => turn % 2;

/** The game is over once both teams have had `roundsPerTeam` turns, or the deck ran out. */
export function isGameOver(turn: number, roundsPerTeam: number, deckLeft: number): boolean {
  return turn >= roundsPerTeam * 2 || deckLeft === 0;
}

export function winner(scores: [number, number]): 0 | 1 | 'tie' {
  if (scores[0] === scores[1]) return 'tie';
  return scores[0] > scores[1] ? 0 : 1;
}

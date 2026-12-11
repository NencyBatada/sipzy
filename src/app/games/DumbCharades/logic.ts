// Pure logic for Dumb Charades (Bollywood, drinking edition).
// Sheet format: one movie per row in column A, with "Title" as the header in A1.
// Any extra columns are ignored.

export type Charade = { title: string };

const firstCell = (row: string) =>
  (row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)[0] ?? '').trim().replace(/^"|"$/g, '').replace(/""/g, '"').trim();

export function parseCharades(csv: string): Charade[] {
  const rows = csv.split(/\r?\n/).filter((r) => r.trim() !== '');
  const seen = new Set<string>();
  const out: Charade[] = [];
  for (const row of rows.slice(1)) {
    const title = firstCell(row);
    if (!title || seen.has(title.toLowerCase())) continue;
    seen.add(title.toLowerCase());
    out.push({ title });
  }
  return out;
}

/** Shuffled copy of the movie list. */
export function buildDeck(items: Charade[], rand: () => number = Math.random): Charade[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

/** Guessed: the other team drinks. Missed: the acting team drinks. */
export function drinkingTeam(actingTeam: number, guessed: boolean): number {
  return guessed ? 1 - actingTeam : actingTeam;
}

export const teamForTurn = (turn: number) => turn % 2;

export function isGameOver(turn: number, roundsPerTeam: number, deckLeft: number): boolean {
  return turn >= roundsPerTeam * 2 || deckLeft === 0;
}

export function winner(scores: [number, number]): 0 | 1 | 'tie' {
  if (scores[0] === scores[1]) return 'tie';
  return scores[0] > scores[1] ? 0 : 1;
}

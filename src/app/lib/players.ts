// One shared player list for every game, so names are typed once.
const KEY = 'party_players';
const PLACEHOLDER = /^player \d+$/i;

/** Saved real names (placeholders like "Player 3" and blanks are dropped). */
export function getPlayers(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(saved)) return saved.filter((n) => typeof n === 'string' && n.trim()).map((n) => n.trim());
  } catch { /* ignore */ }
  return [];
}

export function savePlayers(names: string[]) {
  const real = names.map((n) => n.trim()).filter((n) => n && !PLACEHOLDER.test(n));
  localStorage.setItem(KEY, JSON.stringify(real));
}

/** Saved names padded with "Player N" up to `min`, capped at `max`. */
export function playersForGame(min: number, max: number): string[] {
  const names = getPlayers().slice(0, max);
  while (names.length < min) names.push(`Player ${names.length + 1}`);
  return names;
}

export const FREE_DARES = 5;
export const DARES_PER_AD = 10;

/** How many dares the player can currently see. */
export function visibleLimit(total: number, unlockedByAds: number, isPaid: boolean): number {
  if (isPaid) return total;
  return Math.min(total, FREE_DARES + unlockedByAds);
}

/** What pressing "Next" does from the given position. */
export function nextStep(
  index: number,
  total: number,
  unlockedByAds: number,
  isPaid: boolean,
): { type: 'go'; index: number } | { type: 'unlock' } {
  const limit = visibleLimit(total, unlockedByAds, isPaid);
  if (index < limit - 1) return { type: 'go', index: index + 1 };
  if (limit < total) return { type: 'unlock' };
  return { type: 'go', index: 0 }; // seen everything: start over
}

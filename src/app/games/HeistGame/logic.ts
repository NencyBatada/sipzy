// Pure game logic for "Traitor amongst Chors" (HeistGame). Kept free of React so it can be unit tested.

export type Feedback = { correct: number; misplaced: number };
export type Outcome = 'chors' | 'traitor' | null;

const randomDigit = (rand: () => number) => Math.floor(rand() * 10).toString();

/** Unique digits, one per chor, sorted ascending (the "Golden Rule"). */
export function generateVaultCode(chorCount: number, rand: () => number = Math.random): string[] {
  if (chorCount < 1 || chorCount > 9) {
    // 9 max so there is always a digit left over for the Traitor's fake digit.
    throw new Error(`chorCount must be between 1 and 9, got ${chorCount}`);
  }
  const digits: string[] = [];
  while (digits.length < chorCount) {
    const num = randomDigit(rand);
    if (!digits.includes(num)) digits.push(num);
  }
  return digits.sort((a, b) => parseInt(a) - parseInt(b));
}

/** A digit that is NOT in the vault code, given to the Traitor to mislead the gang. */
export function generateFakeDigit(code: string[], rand: () => number = Math.random): string {
  if (code.length >= 10) throw new Error('No digit left for a fake digit');
  let fake = randomDigit(rand);
  while (code.includes(fake)) fake = randomDigit(rand);
  return fake;
}

/** Mastermind-style feedback: right digit in the right place vs. right digit in the wrong place. */
export function getFeedback(code: string[], guess: string[]): Feedback {
  let correct = 0;
  let misplaced = 0;
  const tempCode = [...code];
  const tempGuess = [...guess];

  tempGuess.forEach((digit, i) => {
    if (digit === tempCode[i]) {
      correct++;
      tempCode[i] = '_';
      tempGuess[i] = 'X';
    }
  });

  tempGuess.forEach((digit) => {
    if (digit !== 'X' && tempCode.includes(digit)) {
      misplaced++;
      tempCode[tempCode.indexOf(digit)] = '_';
    }
  });

  return { correct, misplaced };
}

/** The secret digit a player sees on reveal, or null for the Traitor. Chors skip over the Traitor's seat. */
export function getChorDigit(code: string[], playerIndex: number, traitorIndex: number): string | null {
  if (playerIndex === traitorIndex) return null;
  return code[playerIndex > traitorIndex ? playerIndex - 1 : playerIndex];
}

/** Result after a player is kicked out: who won, or null if the game continues. */
export function outcomeAfterKick(
  kicked: number[],
  traitorIndex: number,
  playerCount: number,
): Outcome {
  if (kicked.includes(traitorIndex)) return 'chors';
  if (playerCount - kicked.length <= 1) return 'traitor';
  return null;
}

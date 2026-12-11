import { describe, it, expect } from 'vitest';
import {
  generateVaultCode,
  generateFakeDigit,
  getFeedback,
  getChorDigit,
  outcomeAfterKick,
} from './logic';

describe('generateVaultCode', () => {
  it.each([3, 4, 6, 9])('gives %i unique digits sorted ascending', (n) => {
    for (let run = 0; run < 50; run++) {
      const code = generateVaultCode(n);
      expect(code).toHaveLength(n);
      expect(new Set(code).size).toBe(n);
      code.forEach((d) => expect(d).toMatch(/^[0-9]$/));
      expect([...code].sort((a, b) => +a - +b)).toEqual(code);
    }
  });

  it('rejects chor counts that leave no room for a fake digit', () => {
    expect(() => generateVaultCode(0)).toThrow();
    expect(() => generateVaultCode(10)).toThrow();
  });
});

describe('generateFakeDigit', () => {
  it('never returns a digit that is in the code', () => {
    for (let run = 0; run < 100; run++) {
      const code = generateVaultCode(9); // only one digit left over
      const fake = generateFakeDigit(code);
      expect(code).not.toContain(fake);
      expect(fake).toMatch(/^[0-9]$/);
    }
  });
});

describe('getFeedback', () => {
  const code = ['2', '4', '5', '8'];

  it('counts an exact match as all correct', () => {
    expect(getFeedback(code, ['2', '4', '5', '8'])).toEqual({ correct: 4, misplaced: 0 });
  });

  it('counts right digits in the wrong place as misplaced', () => {
    expect(getFeedback(code, ['8', '5', '4', '2'])).toEqual({ correct: 0, misplaced: 4 });
  });

  it('handles a mix of correct, misplaced and wrong digits', () => {
    expect(getFeedback(code, ['2', '5', '9', '1'])).toEqual({ correct: 1, misplaced: 1 });
  });

  it('does not double count repeated guess digits', () => {
    expect(getFeedback(code, ['2', '2', '2', '2'])).toEqual({ correct: 1, misplaced: 0 });
    expect(getFeedback(code, ['4', '4', '0', '0'])).toEqual({ correct: 1, misplaced: 0 });
  });

  it('treats blank slots as wrong', () => {
    expect(getFeedback(code, ['', '', '', ''])).toEqual({ correct: 0, misplaced: 0 });
  });
});

describe('getChorDigit', () => {
  const code = ['1', '3', '6', '7'];

  it('gives the Traitor no digit', () => {
    expect(getChorDigit(code, 2, 2)).toBeNull();
  });

  it('gives every chor a different digit and covers the whole code', () => {
    for (let traitor = 0; traitor < 5; traitor++) {
      const digits = [0, 1, 2, 3, 4]
        .map((p) => getChorDigit(code, p, traitor))
        .filter((d) => d !== null);
      expect(digits).toEqual(code);
    }
  });
});

describe('outcomeAfterKick', () => {
  it('chors win when the Traitor is kicked out', () => {
    expect(outcomeAfterKick([0, 3], 3, 5)).toBe('chors');
  });

  it('the game continues while more than one player remains', () => {
    expect(outcomeAfterKick([0], 3, 5)).toBeNull();
    expect(outcomeAfterKick([0, 1, 2], 4, 5)).toBeNull();
  });

  it('the Traitor wins once only they are left', () => {
    expect(outcomeAfterKick([0, 1, 2, 3], 4, 5)).toBe('traitor');
  });
});

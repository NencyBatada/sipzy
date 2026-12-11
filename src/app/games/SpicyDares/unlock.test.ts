import { describe, it, expect } from 'vitest';
import { nextStep, visibleLimit } from './unlock';

describe('visibleLimit', () => {
  it('shows 5 free dares by default', () => expect(visibleLimit(57, 0, false)).toBe(5));
  it('adds 10 per ad watched', () => expect(visibleLimit(57, 20, false)).toBe(25));
  it('never exceeds the total', () => expect(visibleLimit(12, 10, false)).toBe(12));
  it('shows everything for legacy paid users', () => expect(visibleLimit(57, 0, true)).toBe(57));
  it('handles a sheet with fewer than 5 dares', () => expect(visibleLimit(3, 0, false)).toBe(3));
});

describe('nextStep', () => {
  it('moves forward inside the free dares', () => {
    expect(nextStep(0, 57, 0, false)).toEqual({ type: 'go', index: 1 });
  });
  it('asks for an ad after the 5th free dare', () => {
    expect(nextStep(4, 57, 0, false)).toEqual({ type: 'unlock' });
  });
  it('continues into the newly unlocked dares', () => {
    expect(nextStep(4, 57, 10, false)).toEqual({ type: 'go', index: 5 });
    expect(nextStep(14, 57, 10, false)).toEqual({ type: 'unlock' });
  });
  it('starts over once every dare has been unlocked and seen', () => {
    expect(nextStep(56, 57, 60, false)).toEqual({ type: 'go', index: 0 });
    expect(nextStep(56, 57, 0, true)).toEqual({ type: 'go', index: 0 });
  });
});

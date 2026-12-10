import { describe, it, expect } from 'vitest';
import { cleanForSpeech } from './speech';

describe('cleanForSpeech', () => {
  it('strips straight double quotes', () => {
    expect(cleanForSpeech('He says, "Hello!"')).toBe('He says, Hello!');
  });

  it('strips curly double quotes', () => {
    expect(cleanForSpeech('He says, “Hello”')).toBe('He says, Hello');
  });

  it('collapses extra whitespace', () => {
    expect(cleanForSpeech('a  b\n c')).toBe('a b c');
  });

  it('keeps apostrophes in contractions', () => {
    expect(cleanForSpeech("I'm happy")).toBe("I'm happy");
  });
});

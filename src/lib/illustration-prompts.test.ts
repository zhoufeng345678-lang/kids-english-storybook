import { describe, it, expect } from 'vitest';
import { buildCoverPrompt, buildPagePrompt, ILLUSTRATION_STYLE } from './illustration-prompts';

describe('illustration prompts', () => {
  it('cover prompt includes title, style, and forbids text', () => {
    const prompt = buildCoverPrompt('My Apple Friend');
    expect(prompt).toContain('My Apple Friend');
    expect(prompt).toContain(ILLUSTRATION_STYLE);
    expect(prompt.toLowerCase()).toContain('no text');
  });

  it('page prompt includes scene text and style', () => {
    const prompt = buildPagePrompt('I have a red apple.');
    expect(prompt).toContain('I have a red apple.');
    expect(prompt).toContain(ILLUSTRATION_STYLE);
  });
});

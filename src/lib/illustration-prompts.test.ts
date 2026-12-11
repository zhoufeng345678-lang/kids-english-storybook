import { describe, it, expect } from 'vitest';
import { buildCoverPrompt, buildPagePrompt, buildCharacterSheetPrompt, ILLUSTRATION_STYLE } from './illustration-prompts';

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

  it('uses the selected style when provided', () => {
    const prompt = buildCoverPrompt('T', 'watercolor');
    expect(prompt).toContain('watercolor');
    expect(prompt).not.toContain(ILLUSTRATION_STYLE);
  });

  it('falls back to default style for unknown style key', () => {
    const prompt = buildPagePrompt('A scene.', 'unknown');
    expect(prompt).toContain(ILLUSTRATION_STYLE);
  });

  it('character sheet lists all characters with descriptions', () => {
    const prompt = buildCharacterSheetPrompt(
      [
        { name: 'the boy', description: 'a boy with brown hair' },
        { name: 'the cat', description: 'a white cat' },
      ],
      false,
    );
    expect(prompt).toContain('the boy');
    expect(prompt).toContain('the cat');
    expect(prompt).toContain('brown hair');
    expect(prompt).toContain('lineup');
  });

  it('character sheet mentions main reference when provided', () => {
    const prompt = buildCharacterSheetPrompt(
      [{ name: 'the boy', description: 'a boy with brown hair' }],
      true,
    );
    expect(prompt).toContain('reference image');
  });
});

import { describe, it, expect } from 'vitest';
import { buildVideoPrompt } from './video-ai';

describe('buildVideoPrompt', () => {
  it('includes title, scene and style', () => {
    const prompt = buildVideoPrompt('My Apple Friend', 'I have a red apple.');
    expect(prompt).toContain('My Apple Friend');
    expect(prompt).toContain('I have a red apple.');
    expect(prompt).toContain('storybook');
  });

  it('handles missing first text', () => {
    const prompt = buildVideoPrompt('Title');
    expect(prompt).toContain('Title');
  });
});

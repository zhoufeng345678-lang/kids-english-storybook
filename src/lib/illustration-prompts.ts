import { type StoryCharacter } from './story';

export const ILLUSTRATION_STYLE =
  "cute children's picture book illustration, soft rounded shapes, bright warm colors, simple clean background";

export type IllustrationStyle = 'cartoon' | 'watercolor' | 'flat';

export const ILLUSTRATION_STYLES: Record<IllustrationStyle, { label: string; prompt: string }> = {
  cartoon: { label: '卡通', prompt: ILLUSTRATION_STYLE },
  watercolor: {
    label: '水彩',
    prompt: "soft watercolor children's book illustration, gentle pastel colors, dreamy atmosphere",
  },
  flat: {
    label: '扁平',
    prompt: "flat vector children's illustration, bold simple shapes, vibrant colors, minimal detail",
  },
};

function resolveStyle(style?: string): string {
  if (style && style in ILLUSTRATION_STYLES) {
    return ILLUSTRATION_STYLES[style as IllustrationStyle].prompt;
  }
  return ILLUSTRATION_STYLE;
}

export function buildCoverPrompt(title: string, style?: string): string {
  return `${resolveStyle(style)}. A storybook cover scene for a children's story titled "${title}". No text, no letters.`;
}

export function buildPagePrompt(text: string, style?: string): string {
  return `${resolveStyle(style)}. Scene illustrating: ${text}`;
}

export function buildCharacterSheetPrompt(
  characters: StoryCharacter[],
  hasMainReference: boolean,
): string {
  const list = characters.map((c, i) => `${i + 1}) ${c.name}: ${c.description}`).join('. ');
  const main = hasMainReference
    ? ' The main character (first in the list) must match the reference image exactly.'
    : '';
  return `Character lineup sheet for a children's picture book, showing every character side by side in the same consistent style. ${list}.${main}`;
}

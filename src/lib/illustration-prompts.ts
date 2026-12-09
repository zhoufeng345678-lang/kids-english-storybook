export const ILLUSTRATION_STYLE =
  "cute children's picture book illustration, soft rounded shapes, bright warm colors, simple clean background";

export function buildCoverPrompt(title: string): string {
  return `${ILLUSTRATION_STYLE}. A storybook cover scene for a children's story titled "${title}". No text, no letters.`;
}

export function buildPagePrompt(text: string): string {
  return `${ILLUSTRATION_STYLE}. Scene illustrating: ${text}`;
}

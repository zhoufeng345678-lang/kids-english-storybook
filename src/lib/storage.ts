import path from 'path';

const STORAGE_ROOT = path.join(process.cwd(), 'storage');
const SAFE_FILE_PATTERN = /^\/(uploads|videos)\/([a-zA-Z0-9-]+\.(png|jpg|jpeg|gif|webp|mp4))$/;

export function storagePathFromUrl(url: string): string | null {
  const match = url.match(SAFE_FILE_PATTERN);
  if (!match) return null;
  return path.join(STORAGE_ROOT, match[1], match[2]);
}

export function storyVideoFilename(storyId: string, kind: 'video' | 'video-ai'): string {
  return kind === 'video' ? `story-${storyId}.mp4` : `story-${storyId}-ai.mp4`;
}

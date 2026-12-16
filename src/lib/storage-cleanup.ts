import { rm } from 'fs/promises';
import path from 'path';
import { storagePathFromUrl, storyVideoFilename } from './storage';

export async function removeStorageFile(url: string | null | undefined): Promise<void> {
  if (!url) return;
  const filePath = storagePathFromUrl(url);
  if (!filePath) return;
  await rm(filePath, { force: true });
}

export async function removeStoryVideos(storyId: string): Promise<void> {
  const dir = path.join(process.cwd(), 'storage', 'videos');
  await Promise.all([
    rm(path.join(dir, storyVideoFilename(storyId, 'video')), { force: true }),
    rm(path.join(dir, storyVideoFilename(storyId, 'video-ai')), { force: true }),
  ]);
}

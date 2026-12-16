import { describe, it, expect } from 'vitest';
import path from 'path';
import { storagePathFromUrl, storyVideoFilename } from './storage';

describe('storagePathFromUrl', () => {
  it('maps upload image urls into the uploads directory', () => {
    const resolved = storagePathFromUrl('/uploads/cover-abc123.png');
    expect(resolved).toBe(path.join(process.cwd(), 'storage', 'uploads', 'cover-abc123.png'));
  });

  it('maps video urls into the videos directory', () => {
    const resolved = storagePathFromUrl('/videos/story-abc123-ai.mp4');
    expect(resolved).toBe(path.join(process.cwd(), 'storage', 'videos', 'story-abc123-ai.mp4'));
  });

  it('rejects traversal and unsupported urls', () => {
    expect(storagePathFromUrl('/uploads/../../etc/passwd')).toBeNull();
    expect(storagePathFromUrl('/uploads/evil.exe')).toBeNull();
    expect(storagePathFromUrl('https://example.com/a.png')).toBeNull();
    expect(storagePathFromUrl('/uploads/a.png?x=1')).toBeNull();
  });
});

describe('storyVideoFilename', () => {
  it('uses the slideshow and ai naming conventions', () => {
    expect(storyVideoFilename('abc', 'video')).toBe('story-abc.mp4');
    expect(storyVideoFilename('abc', 'video-ai')).toBe('story-abc-ai.mp4');
  });
});

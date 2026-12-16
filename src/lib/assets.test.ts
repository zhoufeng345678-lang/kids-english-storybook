import { describe, it, expect } from 'vitest';
import { buildStoryAssets, filterAssets, isVideoAsset, type StoryAsset } from './assets';
import { type StoryPage } from './story';

const pages: StoryPage[] = [
  { index: 0, text: 'This is an apple.', highlight: ['apple'], imageUrl: '/uploads/page-s1-0.png' },
  { index: 1, text: 'It is red.', highlight: ['red'] },
];

describe('buildStoryAssets', () => {
  it('collects cover, page illustrations, and existing videos in order', () => {
    const assets = buildStoryAssets({
      id: 's1',
      title: 'Apple Day',
      coverImageUrl: '/uploads/cover-s1.png',
      pages,
      createdAt: new Date('2026-01-02T03:04:05Z'),
      videos: { slideshow: true, ai: false },
    });

    expect(assets.map((a) => a.kind)).toEqual(['cover', 'illustration', 'video']);
    expect(assets[0].url).toBe('/uploads/cover-s1.png');
    expect(assets[1]).toMatchObject({ kind: 'illustration', pageIndex: 0, storyId: 's1' });
    expect(assets[2].url).toBe('/videos/story-s1.mp4');
    expect(assets[0].createdAt).toBe('2026-01-02T03:04:05.000Z');
  });

  it('skips a missing cover and pages without images', () => {
    const assets = buildStoryAssets({
      id: 's2',
      title: 'No Pictures',
      coverImageUrl: null,
      pages,
      createdAt: '2026-01-03T00:00:00.000Z',
      videos: { slideshow: false, ai: false },
    });

    expect(assets).toHaveLength(1);
    expect(assets[0]).toMatchObject({ kind: 'illustration', pageIndex: 0 });
  });

  it('uses unique ids per asset', () => {
    const assets = buildStoryAssets({
      id: 's3',
      title: 'All',
      coverImageUrl: '/uploads/cover-s3.png',
      pages,
      createdAt: '2026-01-03T00:00:00.000Z',
      videos: { slideshow: true, ai: true },
    });

    expect(new Set(assets.map((a) => a.id)).size).toBe(assets.length);
  });
});

describe('filterAssets', () => {
  const all: StoryAsset[] = [
    { id: '1', kind: 'cover', url: '/uploads/cover.png', storyId: 's', storyTitle: 'S', createdAt: '' },
    { id: '2', kind: 'illustration', url: '/uploads/page.png', storyId: 's', storyTitle: 'S', createdAt: '' },
    { id: '3', kind: 'video', url: '/videos/story.mp4', storyId: 's', storyTitle: 'S', createdAt: '' },
    { id: '4', kind: 'video-ai', url: '/videos/story-ai.mp4', storyId: 's', storyTitle: 'S', createdAt: '' },
  ];

  it('returns everything for the all filter', () => {
    expect(filterAssets(all, 'all')).toHaveLength(4);
  });

  it('returns only images for the image filter', () => {
    expect(filterAssets(all, 'image').map((a) => a.kind)).toEqual(['cover', 'illustration']);
  });

  it('returns only videos for the video filter', () => {
    expect(filterAssets(all, 'video').map((a) => a.kind)).toEqual(['video', 'video-ai']);
  });
});

describe('isVideoAsset', () => {
  it('recognizes both video kinds', () => {
    expect(isVideoAsset('video')).toBe(true);
    expect(isVideoAsset('video-ai')).toBe(true);
    expect(isVideoAsset('cover')).toBe(false);
    expect(isVideoAsset('illustration')).toBe(false);
  });
});

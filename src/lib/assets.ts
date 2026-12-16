import { type StoryPage } from './story';
import { storyVideoFilename } from './storage';

export type AssetKind = 'cover' | 'illustration' | 'video' | 'video-ai';
export type AssetFilter = 'all' | 'image' | 'video';

export interface StoryAsset {
  id: string;
  kind: AssetKind;
  url: string;
  storyId: string;
  storyTitle: string;
  createdAt: string;
  pageIndex?: number;
}

export interface StoryAssetInput {
  id: string;
  title: string;
  coverImageUrl: string | null;
  pages: readonly StoryPage[];
  createdAt: Date | string;
  videos: { slideshow: boolean; ai: boolean };
}

export const ASSET_KIND_LABELS: Record<AssetKind, string> = {
  cover: '封面',
  illustration: '插画',
  video: '绘本视频',
  'video-ai': 'AI 视频',
};

export function isVideoAsset(kind: AssetKind): boolean {
  return kind === 'video' || kind === 'video-ai';
}

export function buildStoryAssets(story: StoryAssetInput): StoryAsset[] {
  const createdAt =
    typeof story.createdAt === 'string' ? story.createdAt : story.createdAt.toISOString();
  const base = {
    storyId: story.id,
    storyTitle: story.title,
    createdAt,
  };

  const assets: StoryAsset[] = [];

  if (story.coverImageUrl) {
    assets.push({
      ...base,
      id: `${story.id}:cover`,
      kind: 'cover',
      url: story.coverImageUrl,
    });
  }

  for (const page of story.pages) {
    if (!page.imageUrl) continue;
    assets.push({
      ...base,
      id: `${story.id}:page:${page.index}`,
      kind: 'illustration',
      url: page.imageUrl,
      pageIndex: page.index,
    });
  }

  if (story.videos.slideshow) {
    assets.push({
      ...base,
      id: `${story.id}:video`,
      kind: 'video',
      url: `/videos/${storyVideoFilename(story.id, 'video')}`,
    });
  }

  if (story.videos.ai) {
    assets.push({
      ...base,
      id: `${story.id}:video-ai`,
      kind: 'video-ai',
      url: `/videos/${storyVideoFilename(story.id, 'video-ai')}`,
    });
  }

  return assets;
}

export function filterAssets(
  assets: readonly StoryAsset[],
  filter: AssetFilter,
): StoryAsset[] {
  if (filter === 'all') return [...assets];
  if (filter === 'video') return assets.filter((asset) => isVideoAsset(asset.kind));
  return assets.filter((asset) => !isVideoAsset(asset.kind));
}

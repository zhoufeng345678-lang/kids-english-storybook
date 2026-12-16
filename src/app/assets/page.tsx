import { redirect } from 'next/navigation';
import { existsSync } from 'fs';
import path from 'path';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { type StoryPage } from '@/lib/story';
import { buildStoryAssets, isVideoAsset } from '@/lib/assets';
import { storyVideoFilename } from '@/lib/storage';
import AppNav from '@/components/AppNav';
import AssetLibrary from './AssetLibrary';

export const dynamic = 'force-dynamic';

export default async function AssetsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const [user, stories] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.storyBook.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const videoDir = path.join(process.cwd(), 'storage', 'videos');
  const assets = stories.flatMap((story) => {
    const pages = JSON.parse(story.pages) as StoryPage[];
    return buildStoryAssets({
      id: story.id,
      title: story.title,
      coverImageUrl: story.coverImageUrl,
      pages,
      createdAt: story.createdAt,
      videos: {
        slideshow: existsSync(path.join(videoDir, storyVideoFilename(story.id, 'video'))),
        ai: existsSync(path.join(videoDir, storyVideoFilename(story.id, 'video-ai'))),
      },
    });
  });

  const imageCount = assets.filter((asset) => !isVideoAsset(asset.kind)).length;
  const videoCount = assets.length - imageCount;

  return (
    <>
      <AppNav username={user?.username} />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <section className="animate-rise">
          <p className="eyebrow">Assets</p>
          <h1 className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
            素材库
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-soft">
            所有故事的封面、插画和视频都保存在这里。随时预览、下载或清理,不再散落在各个故事里。
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="chip">{imageCount} 张图片</span>
            <span className="chip">{videoCount} 个视频</span>
            <span className="chip">{stories.length} 篇故事</span>
          </div>
        </section>

        <AssetLibrary assets={assets} />
      </main>
    </>
  );
}

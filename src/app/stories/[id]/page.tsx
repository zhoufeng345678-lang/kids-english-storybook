import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { existsSync } from 'fs';
import path from 'path';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { type StoryPage } from '@/lib/story';
import AppNav from '@/components/AppNav';
import Reader from '@/components/Reader';
import ShareButton from '@/components/ShareButton';
import IllustrateButton from './IllustrateButton';
import VideoSection from './VideoSection';

export const dynamic = 'force-dynamic';

const LEVEL_LABELS: Record<string, string> = {
  'primary-low': '小学低段',
  'primary-mid': '小学中段',
  'primary-high': '小学高段',
};

export default async function ReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { id } = await params;
  const [user, story] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.storyBook.findUnique({ where: { id } }),
  ]);
  if (!story || story.userId !== session.user.id) notFound();

  const targetWords = JSON.parse(story.targetWords) as string[];
  const pages = JSON.parse(story.pages) as StoryPage[];
  const hasImages = Boolean(story.coverImageUrl) || pages.some((p) => p.imageUrl);

  const slideshowPath = path.join(process.cwd(), 'storage', 'videos', `story-${story.id}.mp4`);
  const aiVideoPath = path.join(process.cwd(), 'storage', 'videos', `story-${story.id}-ai.mp4`);
  const videoUrl = existsSync(slideshowPath)
    ? `/videos/story-${story.id}.mp4`
    : existsSync(aiVideoPath)
      ? `/videos/story-${story.id}-ai.mp4`
      : null;

  return (
    <>
      <AppNav username={user?.username} />
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-6 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link href="/stories" className="btn btn-ghost -ml-3 px-3 py-1.5 text-[13px]">
            ← 我的故事
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={`/stories/${story.id}/export`}
              className="btn btn-secondary px-4 py-2 text-[13px]"
            >
              导出
            </Link>
            <ShareButton storyId={story.id} />
          </div>
        </div>

        <header className="animate-rise mt-7">
          <p className="eyebrow">
            {LEVEL_LABELS[story.level] ?? story.level} · {pages.length} 页
          </p>
          <h1
            lang="en"
            className="mt-2 font-serif text-[clamp(2rem,5vw,3rem)] leading-[1.1] tracking-[-0.02em]"
          >
            {story.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {targetWords.map((word) => (
              <span key={word} className="chip">
                {word}
              </span>
            ))}
          </div>
        </header>

        <Reader
          title={story.title}
          coverImageUrl={story.coverImageUrl}
          pages={pages}
          targetWords={targetWords}
        />

        <section className="mt-9">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[17px] font-semibold tracking-tight">创作工具</h2>
            <Link
              href="/assets"
              className="text-[13px] font-semibold text-accent-deep transition hover:text-accent"
            >
              素材库 →
            </Link>
          </div>

          {hasImages ? (
            <VideoSection storyId={story.id} initialVideoUrl={videoUrl} />
          ) : (
            <IllustrateButton storyId={story.id} />
          )}

          {hasImages && (
            <p className="mt-4 text-center text-[12px] text-faint">
              这篇故事的封面、插画与视频都可以在
              <Link href="/assets" className="mx-1 font-semibold text-accent-deep hover:underline">
                素材库
              </Link>
              中统一管理
            </p>
          )}
        </section>
      </main>
    </>
  );
}

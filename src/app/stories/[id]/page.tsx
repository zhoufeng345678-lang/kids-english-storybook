import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { existsSync } from 'fs';
import path from 'path';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { type StoryPage } from '@/lib/story';
import Reader from '@/components/Reader';
import ShareButton from '@/components/ShareButton';
import IllustrateButton from './IllustrateButton';
import VideoSection from './VideoSection';

export const dynamic = 'force-dynamic';

export default async function ReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { id } = await params;
  const story = await prisma.storyBook.findUnique({ where: { id } });
  if (!story || story.userId !== session.user.id) notFound();

  const targetWords = JSON.parse(story.targetWords) as string[];
  const pages = JSON.parse(story.pages) as StoryPage[];
  const hasImages = Boolean(story.coverImageUrl) || pages.some((p) => p.imageUrl);

  const videoPath = path.join(process.cwd(), 'storage', 'videos', `story-${story.id}.mp4`);
  const videoUrl = existsSync(videoPath) ? `/videos/story-${story.id}.mp4` : null;

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <div className="flex items-center justify-between">
        <Link href="/stories" className="text-sm font-semibold text-inksoft transition-colors hover:text-ink">
          ← 我的故事
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/stories/${story.id}/export`}
            className="rounded-xl bg-cream px-4 py-2 text-sm font-semibold shadow-soft transition-colors hover:bg-blush"
          >
            导出
          </Link>
          <ShareButton storyId={story.id} />
        </div>
      </div>

      <Reader
        title={story.title}
        coverImageUrl={story.coverImageUrl}
        pages={pages}
        targetWords={targetWords}
      />

      {!hasImages && <IllustrateButton storyId={story.id} />}
      {hasImages && <VideoSection storyId={story.id} initialVideoUrl={videoUrl} />}
    </main>
  );
}

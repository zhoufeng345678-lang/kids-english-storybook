import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { type StoryPage } from '@/lib/story';
import Reader from '@/components/Reader';

export const dynamic = 'force-dynamic';

export default async function SharedReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const story = await prisma.storyBook.findUnique({ where: { id } });
  if (!story) notFound();

  const targetWords = JSON.parse(story.targetWords) as string[];
  const pages = JSON.parse(story.pages) as StoryPage[];

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <header className="mb-2 text-center text-sm text-stone-400">儿童英语绘本 · 分享阅读</header>
      <Reader
        title={story.title}
        coverImageUrl={story.coverImageUrl}
        pages={pages}
        targetWords={targetWords}
      />
    </main>
  );
}

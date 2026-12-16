import { notFound } from 'next/navigation';
import Link from 'next/link';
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
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-xl px-4 py-8 sm:px-6">
        <header className="flex items-center justify-center gap-2 text-[12px] font-medium text-faint">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-accent to-[#46a6ff] text-white">
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z" />
              <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20" />
            </svg>
          </span>
          单词绘本 · 分享阅读
        </header>

        <Reader
          title={story.title}
          coverImageUrl={story.coverImageUrl}
          pages={pages}
          targetWords={targetWords}
        />

        <footer className="mt-8 text-center text-[11px] text-faint">
          <Link href="/" className="transition hover:text-ink">
            用 3–5 个单词,生成属于孩子的英文绘本 →
          </Link>
        </footer>
      </div>
    </main>
  );
}

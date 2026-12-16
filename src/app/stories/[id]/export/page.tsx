import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { type StoryPage } from '@/lib/story';
import PrintButton from './PrintButton';

export const dynamic = 'force-dynamic';

export default async function ExportPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { id } = await params;
  const story = await prisma.storyBook.findUnique({ where: { id } });
  if (!story || story.userId !== session.user.id) notFound();

  const pages = JSON.parse(story.pages) as StoryPage[];

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6">
      <div className="no-print mb-6 flex items-center justify-between gap-3">
        <Link href={`/stories/${story.id}`} className="btn btn-ghost -ml-3 px-3 py-1.5 text-[13px]">
          ← 返回阅读
        </Link>
        <PrintButton />
      </div>

      <div className="space-y-6">
        <section className="print-page card p-8 text-center sm:p-10">
          {story.coverImageUrl && (
            <img
              src={story.coverImageUrl}
              alt={story.title}
              className="mx-auto aspect-square w-full max-w-sm rounded-2xl object-cover"
            />
          )}
          <p className="eyebrow mt-7">A Little Story</p>
          <h1
            lang="en"
            className="mt-2 font-serif text-[34px] leading-tight tracking-[-0.01em]"
          >
            {story.title}
          </h1>
        </section>

        {pages.map((page, i) => (
          <section key={page.index} className="print-page card p-8 sm:p-10">
            {page.imageUrl && (
              <img
                src={page.imageUrl}
                alt=""
                className="mx-auto mb-6 aspect-square w-full max-w-sm rounded-2xl object-cover"
              />
            )}
            <p lang="en" className="font-serif text-[21px] leading-[1.65]">
              {page.text}
            </p>
            <p className="mt-6 text-right text-[11px] text-faint">第 {i + 1} 页</p>
          </section>
        ))}
      </div>
    </main>
  );
}

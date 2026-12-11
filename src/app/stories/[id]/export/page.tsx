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
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="no-print mb-6 flex items-center justify-between">
        <Link href={`/stories/${story.id}`} className="text-sm text-amber-700">
          ← 返回阅读
        </Link>
        <PrintButton />
      </div>

      <div className="space-y-6">
        <section className="print-page rounded-2xl bg-white p-8 text-center shadow-sm">
          {story.coverImageUrl && (
            <img
              src={story.coverImageUrl}
              alt={story.title}
              className="mx-auto w-full max-w-sm aspect-square rounded-xl object-cover"
            />
          )}
          <h1 className="mt-6 text-3xl font-bold">{story.title}</h1>
        </section>

        {pages.map((page) => (
          <section key={page.index} className="print-page rounded-2xl bg-white p-8 shadow-sm">
            {page.imageUrl && (
              <img
                src={page.imageUrl}
                alt=""
                className="mx-auto mb-6 w-full max-w-sm aspect-square rounded-xl object-cover"
              />
            )}
            <p className="text-xl leading-relaxed">{page.text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}

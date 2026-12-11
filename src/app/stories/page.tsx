import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import LogoutButton from '@/components/LogoutButton';
import DeleteStoryButton from '@/components/DeleteStoryButton';

export const dynamic = 'force-dynamic';

const LEVEL_LABELS: Record<string, string> = {
  'primary-low': '小学低段',
  'primary-mid': '小学中段',
  'primary-high': '小学高段',
};

export default async function StoriesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const stories = await prisma.storyBook.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📖</span>
          <h1 className="text-xl font-bold">我的故事</h1>
        </div>
        <nav className="flex items-center gap-1">
          <Link
            href="/words"
            className="rounded-xl bg-cream px-4 py-2 text-sm font-semibold shadow-soft transition-colors hover:bg-blush"
          >
            词库
          </Link>
          <LogoutButton />
        </nav>
      </header>

      {stories.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-cream p-10 text-center shadow-soft">
          <div className="text-5xl">🌱</div>
          <p className="mt-3 text-inksoft">还没有故事,去词库选词生成一篇吧</p>
          <Link
            href="/words"
            className="mt-4 inline-block rounded-xl bg-sun px-6 py-2.5 font-bold text-ink shadow-soft transition-colors hover:bg-sundeep"
          >
            去生成故事
          </Link>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {stories.map((story) => (
            <li
              key={story.id}
              className="flex items-center gap-3 rounded-2xl bg-cream p-4 shadow-soft transition-shadow hover:shadow-card"
            >
              <Link href={`/stories/${story.id}`} className="flex flex-1 items-center gap-4">
                {story.coverImageUrl ? (
                  <img src={story.coverImageUrl} alt="" className="h-16 w-16 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blush text-2xl">📖</div>
                )}
                <div className="flex-1">
                  <div className="font-bold">{story.title}</div>
                  <div className="mt-1 text-sm text-inksoft">
                    {new Date(story.createdAt).toLocaleDateString('zh-CN')} · {LEVEL_LABELS[story.level] ?? story.level}
                  </div>
                </div>
              </Link>
              <DeleteStoryButton storyId={story.id} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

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
    <main className="mx-auto max-w-2xl p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">我的故事</h1>
        <nav className="flex items-center gap-2">
          <Link href="/words" className="rounded-lg px-3 py-1.5 text-sm text-amber-700 hover:bg-amber-100">
            词库
          </Link>
          <LogoutButton />
        </nav>
      </header>

      {stories.length === 0 ? (
        <p className="mt-6 text-stone-500">
          还没有故事,去 <Link href="/words" className="text-amber-600">词库</Link> 选词生成一篇吧。
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {stories.map((story) => (
            <li key={story.id}>
              <Link
                href={`/stories/${story.id}`}
                className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm transition-colors hover:bg-amber-50"
              >
                <div>
                  <div className="font-semibold">{story.title}</div>
                  <div className="mt-1 text-sm text-stone-500">
                    {new Date(story.createdAt).toLocaleDateString('zh-CN')} ·{' '}
                    {LEVEL_LABELS[story.level] ?? story.level}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <DeleteStoryButton storyId={story.id} />
                  <span className="text-stone-400">→</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

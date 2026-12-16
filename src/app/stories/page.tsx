import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { type StoryPage } from '@/lib/story';
import AppNav from '@/components/AppNav';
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

  const [user, stories] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.storyBook.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const items = stories.map((story) => {
    const pages = JSON.parse(story.pages) as StoryPage[];
    const targetWords = JSON.parse(story.targetWords) as string[];
    return {
      id: story.id,
      title: story.title,
      level: story.level,
      coverImageUrl: story.coverImageUrl,
      createdAt: story.createdAt,
      pageCount: pages.length,
      targetWords,
      illustrated: Boolean(story.coverImageUrl) || pages.some((page) => page.imageUrl),
    };
  });
  const illustratedCount = items.filter((item) => item.illustrated).length;

  return (
    <>
      <AppNav username={user?.username} />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <section className="animate-rise">
          <p className="eyebrow">Story Books</p>
          <h1 className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
            我的故事
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-soft">
            每一篇都是孩子自己的小小世界。打开阅读、生成插画,或者导出成一本纸质绘本。
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="chip">{items.length} 篇故事</span>
            <span className="chip">{illustratedCount} 篇已配图</span>
          </div>
        </section>

        {items.length === 0 ? (
          <div className="card mt-8 overflow-hidden">
            <div className="relative flex flex-col items-center px-6 py-16 text-center">
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-br from-accent-soft/70 via-transparent to-gold-soft/60"
              />
              <div className="relative">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-surface text-3xl shadow-card">
                  📖
                </div>
                <h2 className="mt-5 text-xl font-semibold">还没有故事</h2>
                <p className="mt-2 text-sm text-soft">
                  去词库选 3–5 个单词,生成第一篇绘本。
                </p>
                <Link href="/words" className="btn btn-primary mt-6">
                  去生成故事
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((story) => (
              <li key={story.id} className="card card-hover group overflow-hidden">
                <Link href={`/stories/${story.id}`} className="block">
                  <div className="relative aspect-[4/3] overflow-hidden bg-canvas">
                    {story.coverImageUrl ? (
                      <img
                        src={story.coverImageUrl}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-soft via-surface to-gold-soft text-5xl">
                        📖
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-soft backdrop-blur">
                      {LEVEL_LABELS[story.level] ?? story.level}
                    </span>
                    {story.illustrated && (
                      <span className="absolute right-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-accent-deep shadow-soft backdrop-blur">
                        已配图
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h2 className="truncate text-[17px] font-semibold tracking-tight">
                      {story.title}
                    </h2>
                    <p className="mt-1 text-xs text-faint">
                      {story.createdAt.toLocaleDateString('zh-CN')} · {story.pageCount} 页
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {story.targetWords.slice(0, 3).map((word) => (
                        <span key={word} className="chip px-2 py-0.5">
                          {word}
                        </span>
                      ))}
                      {story.targetWords.length > 3 && (
                        <span className="chip px-2 py-0.5">
                          +{story.targetWords.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
                <div className="flex items-center justify-between border-t border-line-soft px-4 py-2.5">
                  <Link
                    href={`/stories/${story.id}`}
                    className="text-[13px] font-semibold text-accent-deep transition hover:text-accent"
                  >
                    打开阅读 →
                  </Link>
                  <DeleteStoryButton storyId={story.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

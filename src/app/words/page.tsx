import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { collectGroups } from '@/lib/word-utils';
import AppNav from '@/components/AppNav';
import CharacterUpload from './CharacterUpload';
import WordLibrary from './WordLibrary';

export const dynamic = 'force-dynamic';

export default async function WordsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const [user, cards] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.wordCard.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const dtoCards = cards.map((card) => ({
    id: card.id,
    word: card.word,
    translation: card.translation,
    phonetic: card.phonetic,
    example: card.example,
    group: card.group,
  }));
  const groups = collectGroups(dtoCards);

  return (
    <>
      <AppNav username={user?.username} />
      <main className="mx-auto max-w-6xl px-4 pb-40 pt-8 sm:px-6 lg:pb-16">
        <section className="animate-rise">
          <p className="eyebrow">Word Library</p>
          <h1 className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
            词库
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-soft">
            收集想让孩子认识的单词,挑选 3–5 个,生成一篇属于他的英文小故事。
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="chip">{dtoCards.length} 个单词</span>
            <span className="chip">{groups.length} 个分组</span>
            <span className="chip">一次最多选 5 个</span>
          </div>
        </section>

        <WordLibrary
          initialCards={dtoCards}
          characterPanel={
            <CharacterUpload currentImageUrl={user?.characterImageUrl ?? null} />
          }
        />
      </main>
    </>
  );
}

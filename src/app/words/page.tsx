import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import LogoutButton from '@/components/LogoutButton';
import WordLibrary from './WordLibrary';
import CharacterUpload from './CharacterUpload';

export const dynamic = 'force-dynamic';

export default async function WordsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  const cards = await prisma.wordCard.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  const dtoCards = cards.map((c) => ({
    id: c.id,
    word: c.word,
    translation: c.translation,
    phonetic: c.phonetic,
    example: c.example,
    group: c.group,
  }));

  return (
    <main className="mx-auto max-w-2xl p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">我的词库</h1>
        <nav className="flex items-center gap-2">
          <Link href="/stories" className="rounded-lg px-3 py-1.5 text-sm text-amber-700 hover:bg-amber-100">
            我的故事
          </Link>
          <LogoutButton />
        </nav>
      </header>

      <CharacterUpload currentImageUrl={user?.characterImageUrl ?? null} />
      <WordLibrary initialCards={dtoCards} />
    </main>
  );
}

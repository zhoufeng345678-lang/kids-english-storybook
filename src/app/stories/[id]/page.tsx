import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { escapeRegExp, type StoryPage } from '@/lib/story';
import IllustrateButton from './IllustrateButton';

export const dynamic = 'force-dynamic';

function HighlightedText({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return <>{text}</>;

  const escaped = [...words].sort((a, b) => b.length - a.length).map(escapeRegExp);
  const pattern = new RegExp(`\\b(?:${escaped.join('|')})(?:s|es|ed|ing)?\\b`, 'gi');

  const nodes: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    nodes.push(
      <mark key={index} className="rounded bg-amber-200 px-0.5 font-semibold">
        {match[0]}
      </mark>,
    );
    last = index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));

  return <>{nodes}</>;
}

export default async function ReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { id } = await params;
  const story = await prisma.storyBook.findUnique({ where: { id } });
  if (!story || story.userId !== session.user.id) notFound();

  const targetWords = JSON.parse(story.targetWords) as string[];
  const pages = JSON.parse(story.pages) as StoryPage[];
  const hasImages = Boolean(story.coverImageUrl) || pages.some((p) => p.imageUrl);

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link href="/stories" className="text-sm text-amber-700">
        ← 我的故事
      </Link>

      {story.coverImageUrl && (
        <img
          src={story.coverImageUrl}
          alt={story.title}
          className="mt-4 w-full aspect-square rounded-2xl object-cover shadow-sm"
        />
      )}

      <h1 className="mt-4 text-3xl font-bold">{story.title}</h1>

      {!hasImages && <IllustrateButton storyId={story.id} />}

      <div className="mt-6 space-y-4">
        {pages.map((page) => (
          <section key={page.index} className="rounded-2xl bg-white p-6 shadow-sm">
            {page.imageUrl && (
              <img
                src={page.imageUrl}
                alt=""
                className="mb-4 w-full aspect-square rounded-xl object-cover"
              />
            )}
            <p className="text-xl leading-relaxed">
              <HighlightedText text={page.text} words={targetWords} />
            </p>
          </section>
        ))}
      </div>
    </main>
  );
}

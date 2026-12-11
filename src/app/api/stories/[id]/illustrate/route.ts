import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateIllustrations } from '@/lib/illustration';
import { type StoryPage, type StoryCharacter } from '@/lib/story';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
  }

  const { id } = await params;
  const story = await prisma.storyBook.findUnique({ where: { id } });
  if (!story || story.userId !== session.user.id) {
    return NextResponse.json({ success: false, error: '未找到' }, { status: 404 });
  }

  const pages = JSON.parse(story.pages) as StoryPage[];
  const characters = story.characters ? (JSON.parse(story.characters) as StoryCharacter[]) : [];

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });

  const body: unknown = await request.json().catch(() => null);
  const style = (body && typeof body === 'object' && 'style' in body)
    ? String((body as { style?: unknown }).style ?? '')
    : '';

  try {
    const { coverImageUrl, pages: illustrated } = await generateIllustrations({
      storyId: story.id,
      title: story.title,
      pages,
      style,
      characterImageUrl: user?.characterImageUrl ?? null,
      characters,
    });

    const updated = await prisma.storyBook.update({
      where: { id },
      data: {
        coverImageUrl,
        pages: JSON.stringify(illustrated),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : '插画生成失败';
    return NextResponse.json({ success: false, error: message }, { status: 502 });
  }
}

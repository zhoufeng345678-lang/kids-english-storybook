import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateAndSaveImage } from '@/lib/illustration';
import { buildCoverPrompt, buildPagePrompt } from '@/lib/illustration-prompts';
import { type StoryPage } from '@/lib/story';

export async function POST(
  _request: Request,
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

  const body: unknown = await _request.json().catch(() => null);
  const style = (body && typeof body === 'object' && 'style' in body)
    ? String((body as { style?: unknown }).style ?? '')
    : '';

  try {
    // 封面 + 各页并行生成(MXAPI 支持并发,6-7 张约 30-40s)
    const results = await Promise.all([
      generateAndSaveImage(buildCoverPrompt(story.title, style), `cover-${story.id}`),
      ...pages.map((page) =>
        generateAndSaveImage(buildPagePrompt(page.text, style), `page-${story.id}-${page.index}`),
      ),
    ]);

    const coverImageUrl = results[0];
    const pageImageUrls = results.slice(1);
    const illustrated: StoryPage[] = pages.map((page, i) => ({
      ...page,
      imageUrl: pageImageUrls[i],
    }));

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

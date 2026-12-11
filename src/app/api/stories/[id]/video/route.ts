import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateStoryVideo } from '@/lib/video';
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

  try {
    const videoUrl = await generateStoryVideo({
      storyId: story.id,
      title: story.title,
      coverImageUrl: story.coverImageUrl,
      pages,
    });
    return NextResponse.json({ success: true, data: { videoUrl } });
  } catch (err) {
    const message = err instanceof Error ? err.message : '视频生成失败';
    return NextResponse.json({ success: false, error: message }, { status: 502 });
  }
}

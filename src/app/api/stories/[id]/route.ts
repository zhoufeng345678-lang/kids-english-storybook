import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { type StoryPage } from '@/lib/story';
import { removeStorageFile, removeStoryVideos } from '@/lib/storage-cleanup';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.storyBook.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ success: false, error: '未找到' }, { status: 404 });
  }

  const pages = JSON.parse(existing.pages) as StoryPage[];

  await prisma.storyBook.delete({ where: { id } });

  // 清理该故事的插画与视频文件(忽略不存在)
  await Promise.all([
    removeStorageFile(existing.coverImageUrl),
    ...pages.map((page) => removeStorageFile(page.imageUrl)),
    removeStoryVideos(id),
  ]);

  return NextResponse.json({ success: true });
}

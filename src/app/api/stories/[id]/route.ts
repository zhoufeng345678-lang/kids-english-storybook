import { NextResponse } from 'next/server';
import { rm } from 'fs/promises';
import path from 'path';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

  await prisma.storyBook.delete({ where: { id } });

  // 清理生成的视频文件(忽略不存在)
  const videoDir = path.join(process.cwd(), 'storage', 'videos');
  await Promise.all([
    rm(path.join(videoDir, `story-${id}.mp4`), { force: true }),
    rm(path.join(videoDir, `story-${id}-ai.mp4`), { force: true }),
  ]);

  return NextResponse.json({ success: true });
}

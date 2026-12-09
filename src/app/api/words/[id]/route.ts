import { NextResponse } from 'next/server';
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
  const existing = await prisma.wordCard.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ success: false, error: '未找到' }, { status: 404 });
  }

  await prisma.wordCard.delete({ where: { id } });
  return NextResponse.json({ success: true });
}

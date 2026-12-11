import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { wordSchema } from '@/lib/validators';

export async function GET(): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
  }

  const cards = await prisma.wordCard.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ success: true, data: cards });
}

export async function POST(request: Request): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = wordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message ?? '参数错误' },
      { status: 400 },
    );
  }

  const card = await prisma.wordCard.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  return NextResponse.json({ success: true, data: card }, { status: 201 });
}

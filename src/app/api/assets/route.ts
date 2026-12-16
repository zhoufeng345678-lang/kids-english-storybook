import { NextResponse } from 'next/server';
import { rm } from 'fs/promises';
import path from 'path';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { type StoryPage } from '@/lib/story';
import { storyVideoFilename } from '@/lib/storage';
import { removeStorageFile } from '@/lib/storage-cleanup';

const DELETE_KINDS = ['cover', 'page', 'video', 'video-ai'] as const;
type DeleteKind = (typeof DELETE_KINDS)[number];

function isDeleteKind(value: unknown): value is DeleteKind {
  return typeof value === 'string' && (DELETE_KINDS as readonly string[]).includes(value);
}

interface DeleteAssetBody {
  storyId: string;
  kind: DeleteKind;
  pageIndex: number;
}

function parseBody(body: unknown): DeleteAssetBody | null {
  if (typeof body !== 'object' || body === null) return null;
  const record = body as Record<string, unknown>;
  const { storyId, kind, pageIndex } = record;

  if (typeof storyId !== 'string' || storyId.length === 0) return null;
  if (!isDeleteKind(kind)) return null;
  if (kind === 'page') {
    if (typeof pageIndex !== 'number' || !Number.isInteger(pageIndex)) return null;
    return { storyId, kind, pageIndex };
  }
  return { storyId, kind, pageIndex: -1 };
}

export async function DELETE(request: Request): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = parseBody(body);
  if (!parsed) {
    return NextResponse.json({ success: false, error: '参数错误' }, { status: 400 });
  }

  const story = await prisma.storyBook.findUnique({ where: { id: parsed.storyId } });
  if (!story || story.userId !== session.user.id) {
    return NextResponse.json({ success: false, error: '未找到' }, { status: 404 });
  }

  if (parsed.kind === 'cover') {
    await removeStorageFile(story.coverImageUrl);
    await prisma.storyBook.update({ where: { id: story.id }, data: { coverImageUrl: null } });
    return NextResponse.json({ success: true });
  }

  if (parsed.kind === 'page') {
    const pages = JSON.parse(story.pages) as StoryPage[];
    const page = pages.find((item) => item.index === parsed.pageIndex);
    if (!page?.imageUrl) {
      return NextResponse.json({ success: false, error: '素材不存在' }, { status: 404 });
    }

    await removeStorageFile(page.imageUrl);
    const nextPages = pages.map((item) =>
      item.index === parsed.pageIndex ? { ...item, imageUrl: undefined } : item,
    );
    await prisma.storyBook.update({
      where: { id: story.id },
      data: { pages: JSON.stringify(nextPages) },
    });
    return NextResponse.json({ success: true });
  }

  const filename = storyVideoFilename(story.id, parsed.kind);
  await rm(path.join(process.cwd(), 'storage', 'videos', filename), { force: true });
  return NextResponse.json({ success: true });
}

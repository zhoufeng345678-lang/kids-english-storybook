import { NextResponse } from 'next/server';
import { mkdir, writeFile, rm } from 'fs/promises';
import path from 'path';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

function extFromType(type: string): string {
  if (type === 'image/png') return 'png';
  if (type === 'image/jpeg' || type === 'image/jpg') return 'jpg';
  if (type === 'image/gif') return 'gif';
  if (type === 'image/webp') return 'webp';
  return 'png';
}

export async function POST(request: Request): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('image');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ success: false, error: '请上传图片文件' }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ success: false, error: '仅支持 JPEG/PNG/GIF/WebP' }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ success: false, error: '图片最大 10MB' }, { status: 400 });
  }

  // 删除旧的主角图(忽略不存在)
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (user?.characterImageUrl) {
    await rm(path.join(UPLOAD_DIR, path.basename(user.characterImageUrl)), { force: true });
  }

  const data = new Uint8Array(await file.arrayBuffer());
  const filename = `char-${session.user.id}.${extFromType(file.type)}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, filename), data);

  const localUrl = `/uploads/${filename}`;
  await prisma.user.update({
    where: { id: session.user.id },
    data: { characterImageUrl: localUrl },
  });

  return NextResponse.json({ success: true, data: { characterImageUrl: localUrl } });
}

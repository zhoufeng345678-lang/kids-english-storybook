import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const VIDEO_DIR = path.join(process.cwd(), 'storage', 'videos');

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
): Promise<NextResponse> {
  const { filename } = await params;

  if (!/^[a-zA-Z0-9-]+\.mp4$/.test(filename)) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    const data = await readFile(path.join(VIDEO_DIR, filename));
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': 'video/mp4',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}

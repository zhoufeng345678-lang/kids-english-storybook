import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateStorySchema } from '@/lib/validators';
import { generateStoryText } from '@/lib/deepseek';
import { buildUserPrompt } from '@/lib/prompt';
import { parseStoryResponse, validateStory, type Story } from '@/lib/story';

const MAX_ATTEMPTS = 3;

export async function POST(request: Request): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: '未登录' }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = generateStorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message ?? '参数错误' },
      { status: 400 },
    );
  }

  const { wordIds, level, pageCount } = parsed.data;

  const cards = await prisma.wordCard.findMany({
    where: { id: { in: wordIds }, userId: session.user.id },
  });
  if (cards.length !== wordIds.length) {
    return NextResponse.json(
      { success: false, error: '部分单词不存在或不属于当前用户' },
      { status: 400 },
    );
  }
  const targetWords = cards.map((card) => card.word);

  let story: Story | null = null;
  let lastIssues: string[] = [];

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const feedback = attempt > 0 ? lastIssues : undefined;

    let candidate: Story;
    try {
      const raw = await generateStoryText(buildUserPrompt(targetWords, level, pageCount, feedback));
      candidate = parseStoryResponse(raw);
    } catch (err) {
      lastIssues = [err instanceof Error ? err.message : '解析失败'];
      continue;
    }

    const issues = validateStory(candidate, targetWords, pageCount);
    if (issues.length === 0) {
      story = candidate;
      break;
    }
    lastIssues = issues;
  }

  if (!story) {
    return NextResponse.json(
      { success: false, error: `生成失败: ${lastIssues.join('; ')}` },
      { status: 502 },
    );
  }

  const saved = await prisma.storyBook.create({
    data: {
      userId: session.user.id,
      title: story.title,
      level,
      targetWords: JSON.stringify(story.targetWords),
      characters: story.characters ? JSON.stringify(story.characters) : null,
      pages: JSON.stringify(story.pages),
    },
  });

  return NextResponse.json({ success: true, data: saved }, { status: 201 });
}

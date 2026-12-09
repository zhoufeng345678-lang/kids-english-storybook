import { mkdir, writeFile } from 'fs/promises';
import path from 'path';

const VIDEO_BASE = process.env.VIDEO_API_BASE_URL || 'https://open.mxapi.org/api/v2';
const API_KEY = process.env.IMAGE_API_KEY; // MXAPI access key(图像/视频共用)

const STORAGE_DIR = path.join(process.cwd(), 'storage', 'videos');

interface SubmitResponse {
  data?: { task_id?: string };
}

interface TaskResponse {
  data?: { status?: string; video_url?: string; error_msg?: string };
}

export function buildVideoPrompt(title: string, firstText?: string): string {
  const scene = firstText ? ` ${firstText}` : '';
  return `A cute children's picture book animation, soft warm colors, storybook style. "${title}".${scene}`;
}

export async function generateAiVideo(input: {
  storyId: string;
  prompt: string;
  duration?: number;
  ratio?: string;
}): Promise<string> {
  if (!API_KEY) {
    throw new Error('IMAGE_API_KEY 未配置');
  }
  const { storyId, prompt, duration = 8, ratio = '16:9' } = input;

  const submitRes = await fetch(`${VIDEO_BASE}/video/minimax-h3`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify({
      model: 'MiniMax-H3',
      content: [{ type: 'text', text: prompt }],
      resolution: '768P',
      duration,
      ratio,
    }),
  });
  if (!submitRes.ok) {
    throw new Error(`MXAPI 视频提交失败 ${submitRes.status}: ${await submitRes.text()}`);
  }
  const submitJson = (await submitRes.json()) as SubmitResponse;
  const taskId = submitJson.data?.task_id;
  if (!taskId) {
    throw new Error(`MXAPI 视频提交无 task_id: ${JSON.stringify(submitJson)}`);
  }

  let videoUrl = '';
  for (let i = 0; i < 72; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    const taskRes = await fetch(`${VIDEO_BASE}/video/task?task_id=${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    if (!taskRes.ok) continue;
    const taskJson = (await taskRes.json()) as TaskResponse;
    const status = taskJson.data?.status;
    if (status === 'completed' && taskJson.data?.video_url) {
      videoUrl = taskJson.data.video_url;
      break;
    }
    if (status === 'failed') {
      throw new Error(`MXAPI 视频生成失败: ${taskJson.data?.error_msg ?? '未知错误'}`);
    }
  }
  if (!videoUrl) {
    throw new Error('MXAPI 视频生成超时');
  }

  const imgRes = await fetch(videoUrl);
  if (!imgRes.ok) {
    throw new Error(`下载视频失败 ${imgRes.status}`);
  }
  const data = new Uint8Array(await imgRes.arrayBuffer());

  const filename = `story-${storyId}-ai.mp4`;
  await mkdir(STORAGE_DIR, { recursive: true });
  await writeFile(path.join(STORAGE_DIR, filename), data);

  return `/videos/${filename}`;
}

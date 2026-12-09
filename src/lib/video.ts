import { execFile } from 'child_process';
import { promisify } from 'util';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import os from 'os';

const execFileAsync = promisify(execFile);

const STORAGE_DIR = path.join(process.cwd(), 'storage', 'videos');

interface VideoSlide {
  imagePath: string;
  subtitle: string;
  duration: number;
}

function durationForText(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.min(8, 2 + words * 0.6));
}

function imageUrlToPath(imageUrl: string): string {
  const rel = imageUrl.replace(/^\/+/, '');
  return path.join(process.cwd(), 'storage', rel);
}

async function buildSegment(slide: VideoSlide, index: number, workDir: string): Promise<string> {
  const outPath = path.join(workDir, `seg-${index}.mp4`);
  const subtitleFile = path.join(workDir, `sub-${index}.txt`);
  await writeFile(subtitleFile, slide.subtitle, 'utf8');

  const filter = [
    '[0:v]scale=1024:1024:force_original_aspect_ratio=increase',
    'crop=1024:1024',
    "zoompan=z='min(zoom+0.0015,1.2)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1024x1024:fps=25",
    `drawtext=textfile='${subtitleFile}':fontcolor=white:fontsize=40:box=1:boxcolor=black@0.5:boxborderw=10:x=(w-text_w)/2:y=h-text_h-60`,
    'format=yuv420p[v]',
  ].join(',');

  await execFileAsync('ffmpeg', [
    '-y',
    '-loop',
    '1',
    '-i',
    slide.imagePath,
    '-t',
    slide.duration.toFixed(1),
    '-filter_complex',
    filter,
    '-map',
    '[v]',
    '-c:v',
    'libx264',
    '-r',
    '25',
    '-t',
    slide.duration.toFixed(1),
    outPath,
  ]);
  return outPath;
}

async function concatSegments(segments: string[], outPath: string, workDir: string): Promise<void> {
  const listFile = path.join(workDir, 'list.txt');
  const content = segments.map((s) => `file '${s}'`).join('\n');
  await writeFile(listFile, content, 'utf8');
  await execFileAsync('ffmpeg', [
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    listFile,
    '-c',
    'copy',
    outPath,
  ]);
}

export async function generateStoryVideo(input: {
  storyId: string;
  title: string;
  coverImageUrl: string | null;
  pages: { text: string; imageUrl?: string | null }[];
}): Promise<string> {
  const slides: VideoSlide[] = [];
  if (input.coverImageUrl) {
    slides.push({
      imagePath: imageUrlToPath(input.coverImageUrl),
      subtitle: input.title,
      duration: 4,
    });
  }
  for (const page of input.pages) {
    if (page.imageUrl) {
      slides.push({
        imagePath: imageUrlToPath(page.imageUrl),
        subtitle: page.text,
        duration: durationForText(page.text),
      });
    }
  }
  if (slides.length === 0) {
    throw new Error('请先生成插画');
  }

  const workDir = path.join(os.tmpdir(), `kes-video-${input.storyId}`);
  await mkdir(workDir, { recursive: true });

  const segments: string[] = [];
  for (let i = 0; i < slides.length; i++) {
    segments.push(await buildSegment(slides[i], i, workDir));
  }

  const filename = `story-${input.storyId}.mp4`;
  await mkdir(STORAGE_DIR, { recursive: true });
  const outPath = path.join(STORAGE_DIR, filename);
  await concatSegments(segments, outPath, workDir);

  return `/videos/${filename}`;
}

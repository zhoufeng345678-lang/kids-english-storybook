import { execFile } from 'child_process';
import { promisify } from 'util';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import os from 'os';
import { cleanForSpeech } from './speech';

const execFileAsync = promisify(execFile);

const STORAGE_DIR = path.join(process.cwd(), 'storage', 'videos');
const TTS_VOICE = process.env.TTS_VOICE || 'Samantha';

interface VideoSlide {
  imagePath: string;
  subtitle: string;
}

function imageUrlToPath(imageUrl: string): string {
  const rel = imageUrl.replace(/^\/+/, '');
  return path.join(process.cwd(), 'storage', rel);
}

async function generateNarration(text: string, outPath: string): Promise<void> {
  await execFileAsync('say', ['-v', TTS_VOICE, '-o', outPath, cleanForSpeech(text)]);
}

async function getDuration(filePath: string): Promise<number> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]);
  const value = parseFloat(stdout.trim());
  return Number.isNaN(value) ? 3 : value;
}

async function buildSegment(slide: VideoSlide, index: number, workDir: string): Promise<string> {
  const narrationFile = path.join(workDir, `narr-${index}.m4a`);
  await generateNarration(slide.subtitle, narrationFile);
  const narrationDuration = await getDuration(narrationFile);
  const duration = narrationDuration + 1; // 每页旁白后留 1s 停顿

  const subtitleFile = path.join(workDir, `sub-${index}.txt`);
  await writeFile(subtitleFile, slide.subtitle, 'utf8');

  const filter = [
    '[0:v]scale=1024:1024:force_original_aspect_ratio=increase',
    'crop=1024:1024',
    "zoompan=z='min(zoom+0.0015,1.2)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1024x1024:fps=25",
    `drawtext=textfile='${subtitleFile}':fontcolor=white:fontsize=40:box=1:boxcolor=black@0.5:boxborderw=10:x=(w-text_w)/2:y=h-text_h-60`,
    'format=yuv420p[v]',
  ].join(',');

  const outPath = path.join(workDir, `seg-${index}.mp4`);
  await execFileAsync('ffmpeg', [
    '-y',
    '-loop',
    '1',
    '-i',
    slide.imagePath,
    '-i',
    narrationFile,
    '-filter_complex',
    filter,
    '-map',
    '[v]',
    '-map',
    '1:a',
    '-c:v',
    'libx264',
    '-r',
    '25',
    '-c:a',
    'aac',
    '-af',
    'apad',
    '-t',
    duration.toFixed(1),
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
    slides.push({ imagePath: imageUrlToPath(input.coverImageUrl), subtitle: input.title });
  }
  for (const page of input.pages) {
    if (page.imageUrl) {
      slides.push({ imagePath: imageUrlToPath(page.imageUrl), subtitle: page.text });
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

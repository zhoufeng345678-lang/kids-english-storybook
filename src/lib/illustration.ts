import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { getImageProvider } from './image/mxapi';
import { type GeneratedImage } from './image/types';
import { buildCoverPrompt, buildPagePrompt } from './illustration-prompts';
import { type StoryPage } from './story';

const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

function extFromContentType(contentType: string): string {
  if (contentType.includes('png')) return 'png';
  if (contentType.includes('jpeg') || contentType.includes('jpg')) return 'jpg';
  if (contentType.includes('gif')) return 'gif';
  if (contentType.includes('webp')) return 'webp';
  return 'png';
}

async function saveImage(image: GeneratedImage, filename: string): Promise<string> {
  const ext = extFromContentType(image.contentType);
  const name = `${filename}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), image.data);
  return `/uploads/${name}`;
}

export async function generateIllustrations(input: {
  storyId: string;
  title: string;
  pages: StoryPage[];
  style?: string;
}): Promise<{ coverImageUrl: string; pages: StoryPage[] }> {
  const provider = getImageProvider();

  // 1. 先生成封面,确立主角形象与风格
  const cover = await provider.generateImage(buildCoverPrompt(input.title, input.style));
  const coverRef = cover.sourceUrl;

  // 2. 逐页生成,以封面为参考图保持角色一致
  const pageImages = await Promise.all(
    input.pages.map((page) =>
      provider.generateImage(
        `${buildPagePrompt(page.text, input.style)} Keep the exact same character appearance as the reference image.`,
        undefined,
        [coverRef],
      ),
    ),
  );

  const coverImageUrl = await saveImage(cover, `cover-${input.storyId}`);
  const illustrated: StoryPage[] = [];
  for (let i = 0; i < input.pages.length; i++) {
    const imageUrl = await saveImage(pageImages[i], `page-${input.storyId}-${input.pages[i].index}`);
    illustrated.push({ ...input.pages[i], imageUrl });
  }

  return { coverImageUrl, pages: illustrated };
}

import { mkdir, writeFile, readFile } from 'fs/promises';
import path from 'path';
import { getImageProvider, uploadToMxapiTempImage } from './image/mxapi';
import { type GeneratedImage } from './image/types';
import { buildCoverPrompt, buildPagePrompt, buildCharacterSheetPrompt } from './illustration-prompts';
import { type StoryPage, type StoryCharacter } from './story';

const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

function extFromContentType(contentType: string): string {
  if (contentType.includes('png')) return 'png';
  if (contentType.includes('jpeg') || contentType.includes('jpg')) return 'jpg';
  if (contentType.includes('gif')) return 'gif';
  if (contentType.includes('webp')) return 'webp';
  return 'png';
}

function contentTypeFromExt(ext: string): string {
  if (ext === 'png') return 'image/png';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'gif') return 'image/gif';
  if (ext === 'webp') return 'image/webp';
  return 'image/png';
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
  characterImageUrl?: string | null;
  characters?: StoryCharacter[];
}): Promise<{ coverImageUrl: string; pages: StoryPage[] }> {
  const provider = getImageProvider();

  // 1. 上传主角图到 MXAPI 临时图床(如有)
  let characterRef: string | null = null;
  if (input.characterImageUrl) {
    const filename = path.basename(input.characterImageUrl);
    const data = await readFile(path.join(UPLOAD_DIR, filename));
    const ext = path.extname(filename).replace('.', '');
    characterRef = await uploadToMxapiTempImage(
      new Uint8Array(data),
      filename,
      contentTypeFromExt(ext),
    );
  }

  // 2. 生成「角色设定图」锚定所有角色(含主角 + 配角),保证跨页一致
  let sheetRef: string | null = null;
  const characters = input.characters ?? [];
  if (characters.length > 0) {
    const sheet = await provider.generateImage(
      buildCharacterSheetPrompt(characters, Boolean(characterRef)),
      undefined,
      characterRef ? [characterRef] : undefined,
    );
    sheetRef = sheet.sourceUrl;
  }

  // 参考图优先级:角色设定图 > 主角图
  const baseRef = sheetRef ?? characterRef;

  // 3. 封面
  const coverPrompt = baseRef
    ? `${buildCoverPrompt(input.title, input.style)} Keep the same characters as the reference image.`
    : buildCoverPrompt(input.title, input.style);
  const cover = await provider.generateImage(
    coverPrompt,
    undefined,
    baseRef ? [baseRef] : undefined,
  );

  // 各页参考图:角色设定图/主角图,否则用封面
  const pageRef = baseRef ?? cover.sourceUrl;

  // 4. 逐页生成,参考图保持所有角色一致
  const pageImages = await Promise.all(
    input.pages.map((page) =>
      provider.generateImage(
        `${buildPagePrompt(page.text, input.style)} Keep the exact same characters as the reference image.`,
        undefined,
        [pageRef],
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

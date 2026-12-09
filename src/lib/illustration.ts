import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { getImageProvider } from './image/mxapi';

const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

function extFromContentType(contentType: string): string {
  if (contentType.includes('png')) return 'png';
  if (contentType.includes('jpeg') || contentType.includes('jpg')) return 'jpg';
  if (contentType.includes('gif')) return 'gif';
  if (contentType.includes('webp')) return 'webp';
  return 'png';
}

export async function generateAndSaveImage(prompt: string, filename: string): Promise<string> {
  const provider = getImageProvider();
  const { data, contentType } = await provider.generateImage(prompt);

  const ext = extFromContentType(contentType);
  const name = `${filename}.${ext}`;

  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), data);

  return `/uploads/${name}`;
}

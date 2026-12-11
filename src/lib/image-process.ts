import { execFile } from 'child_process';
import { promisify } from 'util';
import { writeFile, readFile, rm } from 'fs/promises';
import path from 'path';
import os from 'os';

const execFileAsync = promisify(execFile);

export async function centerCropSquare(input: Uint8Array, size = 1024): Promise<Uint8Array> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const inputPath = path.join(os.tmpdir(), `char-in-${id}`);
  const outputPath = path.join(os.tmpdir(), `char-out-${id}.png`);

  await writeFile(inputPath, input);
  try {
    await execFileAsync('ffmpeg', [
      '-y',
      '-i',
      inputPath,
      '-vf',
      `scale=${size}:${size}:force_original_aspect_ratio=increase,crop=${size}:${size}`,
      '-frames:v',
      '1',
      outputPath,
    ]);
    const data = await readFile(outputPath);
    return new Uint8Array(data);
  } finally {
    await rm(inputPath, { force: true });
    await rm(outputPath, { force: true });
  }
}

import { type ImageProvider, type GeneratedImage } from './types';

const BASE_URL = process.env.IMAGE_API_BASE_URL || 'https://open.mxapi.org/v1';
const API_KEY = process.env.IMAGE_API_KEY;
const MODEL = process.env.IMAGE_MODEL || 'gpt-image-2';

interface MxapiSuccess {
  data?: { url?: string }[];
}

interface MxapiError {
  error?: { message?: string };
}

export class MxapiImageProvider implements ImageProvider {
  async generateImage(
    prompt: string,
    size = '1024x1024',
    referenceImages?: string[],
  ): Promise<GeneratedImage> {
    if (!API_KEY) {
      throw new Error('IMAGE_API_KEY 未配置');
    }

    const body: Record<string, unknown> = { model: MODEL, prompt, size, n: 1 };
    if (referenceImages && referenceImages.length > 0) {
      body.reference_images = referenceImages;
    }

    const res = await fetch(`${BASE_URL}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`MXAPI 图像生成失败 ${res.status}: ${errBody}`);
    }

    const json = (await res.json()) as MxapiSuccess | MxapiError;
    const url = (json as MxapiSuccess).data?.[0]?.url;
    if (!url) {
      throw new Error(`MXAPI 返回无图片: ${JSON.stringify(json)}`);
    }

    // 返回的 URL 约 1 小时过期,立即下载转为本地字节
    const imgRes = await fetch(url);
    if (!imgRes.ok) {
      throw new Error(`下载图片失败 ${imgRes.status}`);
    }
    const data = new Uint8Array(await imgRes.arrayBuffer());
    const contentType = imgRes.headers.get('content-type') ?? 'image/png';
    return { data, contentType, sourceUrl: url };
  }
}

export function getImageProvider(): ImageProvider {
  return new MxapiImageProvider();
}

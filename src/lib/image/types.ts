export interface GeneratedImage {
  data: Uint8Array;
  contentType: string;
  sourceUrl: string;
}

export interface ImageProvider {
  generateImage(prompt: string, size?: string, referenceImages?: string[]): Promise<GeneratedImage>;
}

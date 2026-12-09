export interface GeneratedImage {
  data: Uint8Array;
  contentType: string;
}

export interface ImageProvider {
  generateImage(prompt: string, size?: string): Promise<GeneratedImage>;
}

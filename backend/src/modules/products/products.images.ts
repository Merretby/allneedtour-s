import sharp from 'sharp';

/** Widths the site asks for (card thumbnails up to full product photos). */
export const IMAGE_WIDTHS = [200, 400, 800, 1200] as const;
const DEFAULT_WIDTH = 800;

/** Picks the smallest allowed width that is at least the requested one. */
export function parseImageWidth(raw?: string): number {
  const requested = Number(raw);
  if (!Number.isFinite(requested) || requested <= 0) return DEFAULT_WIDTH;
  return IMAGE_WIDTHS.find((width) => width >= requested) ?? IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1];
}

export interface OptimizedImage {
  buffer: Buffer;
  contentType: string;
}

/**
 * Re-encodes a product photo as WebP, no wider than `width` (never enlarged).
 * Falls back to the original bytes if the image cannot be decoded, so a
 * strange file still shows instead of breaking.
 */
export async function toWebp(
  input: Buffer,
  originalType: string,
  width: number
): Promise<OptimizedImage> {
  try {
    const buffer = await sharp(input, { animated: false, limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 78, effort: 4 })
      .toBuffer();
    return { buffer, contentType: 'image/webp' };
  } catch {
    return { buffer: input, contentType: originalType };
  }
}

/**
 * Small in-memory cache of converted photos, so a warm server does not
 * download and re-encode the same picture for every visitor.
 */
const MAX_ENTRIES = 400;
const MAX_BYTES = 48 * 1024 * 1024;
const cache = new Map<string, OptimizedImage>();
let cachedBytes = 0;

export function getCachedImage(key: string): OptimizedImage | undefined {
  const hit = cache.get(key);
  if (hit) {
    // Move to the end: most recently used.
    cache.delete(key);
    cache.set(key, hit);
  }
  return hit;
}

export function setCachedImage(key: string, image: OptimizedImage): void {
  if (image.buffer.byteLength > MAX_BYTES / 10) return;
  const previous = cache.get(key);
  if (previous) {
    cachedBytes -= previous.buffer.byteLength;
    cache.delete(key);
  }
  cache.set(key, image);
  cachedBytes += image.buffer.byteLength;
  while (cache.size > MAX_ENTRIES || cachedBytes > MAX_BYTES) {
    const oldestKey = cache.keys().next().value as string;
    const oldest = cache.get(oldestKey)!;
    cachedBytes -= oldest.buffer.byteLength;
    cache.delete(oldestKey);
  }
}

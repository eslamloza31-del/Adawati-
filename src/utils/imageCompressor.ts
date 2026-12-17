export type CompressionOutputFormat = 'auto' | 'image/webp' | 'image/jpeg' | 'image/png';

const SUPPORTED_INPUT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export interface CompressedImageResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  mimeType: string;
}

export function isSupportedImageMime(mimeType: string): boolean {
  return SUPPORTED_INPUT_TYPES.has(mimeType);
}

export function computeTargetDimensions(
  naturalWidth: number,
  naturalHeight: number,
  maxWidth: number
): { width: number; height: number } {
  if (!Number.isFinite(naturalWidth) || !Number.isFinite(naturalHeight) || naturalWidth <= 0 || naturalHeight <= 0) {
    return { width: 1, height: 1 };
  }
  const scale = maxWidth > 0 && naturalWidth > maxWidth ? maxWidth / naturalWidth : 1;
  return {
    width: Math.max(1, Math.round(naturalWidth * scale)),
    height: Math.max(1, Math.round(naturalHeight * scale)),
  };
}

export function resolveOutputMime(
  sourceMime: string,
  requested: CompressionOutputFormat
): 'image/webp' | 'image/jpeg' | 'image/png' {
  if (requested !== 'auto') return requested;
  if (sourceMime === 'image/png') return 'image/webp';
  if (sourceMime === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}

export function getOutputExtension(mimeType: string): 'webp' | 'png' | 'jpg' {
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'image/png') return 'png';
  return 'jpg';
}

function encodeCanvasBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  qualityRatio: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, qualityRatio);
  });
}

export async function compressImageElement(
  img: HTMLImageElement,
  sourceMime: string,
  options: { quality: number; maxWidth: number; outputFormat: CompressionOutputFormat }
): Promise<CompressedImageResult | null> {
  const { width, height } = computeTargetDimensions(
    img.naturalWidth,
    img.naturalHeight,
    options.maxWidth
  );
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let mime = resolveOutputMime(sourceMime, options.outputFormat);
  if (mime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);

  const clampedQuality = Math.min(1, Math.max(0.1, options.quality / 100));
  let blob = await encodeCanvasBlob(canvas, mime, clampedQuality);

  // Fallback to JPEG if browser lacks WebP canvas encoder
  if (!blob && mime === 'image/webp') {
    mime = 'image/jpeg';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    blob = await encodeCanvasBlob(canvas, mime, clampedQuality);
  }

  if (!blob) return null;

  return {
    blob,
    url: URL.createObjectURL(blob),
    width,
    height,
    mimeType: mime,
  };
}

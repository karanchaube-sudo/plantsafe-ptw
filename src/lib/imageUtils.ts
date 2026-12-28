import { FIELD_LIMITS } from '@/src/constants/ptw';
import type { PreparedPhoto } from '@/src/types/ptw';

const MAX_DIMENSION = 960;
const INITIAL_QUALITY = 0.72;
const MIN_QUALITY = 0.42;

function estimateDataUrlBytes(dataUrl: string): number {
  const base64Index = dataUrl.indexOf(',');
  if (base64Index === -1) return dataUrl.length;
  const base64Length = dataUrl.length - base64Index - 1;
  return Math.floor((base64Length * 3) / 4);
}

/**
 * Compresses a captured or selected image on an offscreen canvas so it stays
 * crisp for inspection/printing while safely fitting within Firestore bounds.
 */
export async function compressImageFile(file: File): Promise<PreparedPhoto> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPEG, PNG, or WebP).');
  }

  const bitmapUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image format could not be decoded.'));
    image.src = bitmapUrl;
  });

  let { width, height } = img;
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image processing.');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let quality = INITIAL_QUALITY;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  let byteSize = estimateDataUrlBytes(dataUrl);

  // Progressively compress or downscale if image exceeds payload limit
  let attempts = 0;
  while (dataUrl.length > FIELD_LIMITS.evidenceMaxBytes - 2000 && attempts < 6) {
    attempts += 1;
    if (quality > MIN_QUALITY) {
      quality = Math.max(MIN_QUALITY, quality - 0.1);
    } else {
      width = Math.max(320, Math.round(width * 0.78));
      height = Math.max(240, Math.round(height * 0.78));
      canvas.width = width;
      canvas.height = height;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
    }
    dataUrl = canvas.toDataURL('image/jpeg', quality);
    byteSize = estimateDataUrlBytes(dataUrl);
  }

  if (dataUrl.length > FIELD_LIMITS.evidenceMaxBytes) {
    throw new Error('Compressed image is still too large. Please try a closer crop or lower-resolution photo.');
  }

  const cleanName = (file.name || 'evidence.jpg')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 115);

  return {
    dataUrl,
    fileName: cleanName.endsWith('.jpg') || cleanName.endsWith('.jpeg') ? cleanName : `${cleanName}.jpg`,
    sizeBytes: Math.min(byteSize, FIELD_LIMITS.evidenceMaxBytes),
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

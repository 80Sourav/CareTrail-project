import multer from 'multer';
import path from 'node:path';

export const maxFileSize = 10_000_000;
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxFileSize, files: 1, fields: 3, fieldSize: 1024, fieldNestingDepth: 0 },
});

// Only serve a known content type. A filename or browser MIME type alone is insufficient.
export function prescriptionType(filename, bytes) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.pdf' && bytes.subarray(0, 5).toString() === '%PDF-') return 'application/pdf';
  if (ext === '.png' && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png';
  if (['.jpg', '.jpeg'].includes(ext) && bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg';
  if (ext === '.webp' && bytes.subarray(0, 4).toString() === 'RIFF' &&
      bytes.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
  return null;
}

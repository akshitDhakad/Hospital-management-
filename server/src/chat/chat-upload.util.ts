import { Request } from 'express';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';

export const CHAT_UPLOAD_DIR = 'uploads/chat';
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/msword', // .doc
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
];

export function ensureUploadDir(): string {
  const dir = join(process.cwd(), CHAT_UPLOAD_DIR);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function fileFilter(
  _req: Request,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
) {
  if (!file.mimetype || !ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    callback(
      new Error('Invalid file type. Allowed: images (JPEG, PNG, GIF, WebP), PDF, Word documents.'),
      false,
    );
    return;
  }
  callback(null, true);
}

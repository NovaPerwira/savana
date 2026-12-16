import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { extname } from 'node:path';

/**
 * Checks that an uploaded file really is what its extension says, by its first bytes. The extension alone is
 * whatever the client chose. SVG is text, so it is checked for script instead: an SVG that holds script, event handlers
 * or `javascript:` links is refused (design exports and icons never need them).
 */
export function looksLikeItsExtension(path: string, originalName: string): boolean {
  const ext = extname(originalName).toLowerCase();
  const fd = openSync(path, 'r');
  const buffer = Buffer.alloc(4096);
  let read = 0;
  try {
    read = readSync(fd, buffer, 0, buffer.length, 0);
  } finally {
    closeSync(fd);
  }
  const head = buffer.subarray(0, read);
  const at = (offset: number, text: string) => head.subarray(offset, offset + text.length).toString('latin1') === text;

  switch (ext) {
    case '.jpg':
    case '.jpeg':
      return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    case '.png':
      return head[0] === 0x89 && at(1, 'PNG');
    case '.gif':
      return at(0, 'GIF8');
    case '.webp':
      return at(0, 'RIFF') && at(8, 'WEBP');
    case '.pdf':
      return at(0, '%PDF');
    case '.svg': {
      // The whole file: script anywhere in it counts, not just in the first bytes (uploads are capped at a few MB).
      const text = readFileSync(path, 'utf8');
      return /<svg[\s>]/i.test(text) && !/<script|\son\w+\s*=|javascript:/i.test(text);
    }
    default:
      return false;
  }
}

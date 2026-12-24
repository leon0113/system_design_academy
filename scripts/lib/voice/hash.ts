import { createHash } from 'node:crypto';

/** Stable hash of the narration text exactly as it is sent to a provider (after pronunciation mapping). */
export function textHash(text: string): string {
  return createHash('sha256').update(text.normalize('NFC'), 'utf8').digest('hex').slice(0, 16);
}

export function utf8Bytes(text: string): number {
  return Buffer.byteLength(text, 'utf8');
}

/** Character count as providers count it: Unicode code points. */
export function charCount(text: string): number {
  return [...text].length;
}

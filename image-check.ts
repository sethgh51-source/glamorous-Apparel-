// Confirms an uploaded file really is the image type it claims to be, by reading its first bytes.
export function looksLikeImage(bytes: Uint8Array, mime: string): boolean {
  const at = (i: number) => bytes[i] ?? -1;
  const ascii = (start: number, text: string) => [...text].every((ch, i) => at(start + i) === ch.charCodeAt(0));
  switch (mime) {
    case 'image/jpeg': return at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff;
    case 'image/png': return at(0) === 0x89 && ascii(1, 'PNG') && at(4) === 0x0d && at(5) === 0x0a && at(6) === 0x1a && at(7) === 0x0a;
    case 'image/webp': return ascii(0, 'RIFF') && ascii(8, 'WEBP');
    case 'image/avif': return ascii(4, 'ftyp') && (ascii(8, 'avif') || ascii(8, 'avis'));
    default: return false;
  }
}

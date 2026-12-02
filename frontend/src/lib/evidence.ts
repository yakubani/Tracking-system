const SAMPLE_EVIDENCE_TEXT = 'TrustTrail classroom walls milestone evidence demo file v1';
export const SAMPLE_EVIDENCE_HASH =
  '0x38532744127899dbde3269ae777c94dc6db07ec5cc0a8cf374eb77ace5528432';

export function createSampleEvidenceFile(): File {
  return new File([SAMPLE_EVIDENCE_TEXT], 'classroom-milestone-proof.txt', {
    type: 'text/plain',
  });
}

async function sha256(contents: ArrayBuffer | string): Promise<string> {
  const bytes = typeof contents === 'string' ? new TextEncoder().encode(contents) : contents;
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function hashEvidenceFiles(files: File[]): Promise<string> {
  if (files.length === 0) throw new Error('Choose at least one evidence file.');
  const hashes = await Promise.all(files.map(async (file) => sha256(await file.arrayBuffer())));
  return `0x${await sha256(hashes.sort().join(''))}`;
}

export async function hashFile(file: File): Promise<string> {
  return `0x${await sha256(await file.arrayBuffer())}`;
}

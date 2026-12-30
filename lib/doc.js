import { extractText, getDocumentProxy } from 'unpdf';

export async function readFile(file) {
  if ((file.originalname || '').toLowerCase().endsWith('.pdf')) {
    let pdf;
    try {
      pdf = await getDocumentProxy(new Uint8Array(file.buffer));
      const { text } = await extractText(pdf, { mergePages: false });
      return Array.isArray(text) ? text.join('\n\n') : String(text ?? '');
    } catch {
      const err = new Error('Could not read this PDF. It may be corrupted or password-protected.');
      err.status = 400;
      throw err;
    } finally {
      if (pdf && typeof pdf.destroy === 'function') {
        await pdf.destroy().catch(() => {});
      }
    }
  }
  return file.buffer.toString('utf8');
}
export const maskPII = (t) => String(t ?? '')
  .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[EMAIL]')
  .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, '[PAN]')
  .replace(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g, '[ID NUMBER]')
  .replace(/(?<!\d)(\+91[ -]?|0)?[6-9]\d{4}[ -]?\d{5}(?!\d)/g, '[PHONE]');

export function chunk(text, size = 800, overlap = 150) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const safeSize = Math.max(1, size);
  const step = Math.max(1, safeSize - Math.max(0, overlap));
  const out = [];
  for (let i = 0; i < clean.length; i += step) {
    out.push(clean.slice(i, i + safeSize));
    if (i + safeSize >= clean.length) break;
  }
  return out;
}
export function cosine(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || !a.length || a.length !== b.length) return 0;
  let dot = 0, x = 0, y = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2; }
  return dot / (Math.sqrt(x * y) || 1);
}

/**
 * Extracts text from the PDFs in book/ into .cache/books/<book>/<NN>-<chapter>.txt, one file per chapter,
 * using each PDF's outline (bookmarks) for chapter boundaries.
 *
 *   npm run books:extract            extract all books
 *   npm run books:extract -- --list  only print the detected chapters
 *
 * The PDFs and the extracted text are reference material only and are never committed or served.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { getDocumentProxy } from 'unpdf';
import { slugify } from './lib/slug.ts';

const ROOT = resolve(import.meta.dirname, '..');
const BOOK_DIR = join(ROOT, 'book');
const OUT_DIR = join(ROOT, '.cache', 'books');
const listOnly = process.argv.includes('--list');

type PdfDocument = Awaited<ReturnType<typeof getDocumentProxy>>;
type OutlineItem = Awaited<ReturnType<PdfDocument['getOutline']>>[number];

interface Chapter {
  title: string;
  startPage: number; // 0-based
  endPage: number; // exclusive
}

async function destinationPage(pdf: PdfDocument, item: OutlineItem): Promise<number | null> {
  let dest = item.dest;
  if (typeof dest === 'string') dest = await pdf.getDestination(dest);
  if (!Array.isArray(dest) || dest.length === 0) return null;
  const ref = dest[0];
  if (typeof ref === 'number') return ref;
  if (ref && typeof ref === 'object') return pdf.getPageIndex(ref as Parameters<PdfDocument['getPageIndex']>[0]);
  return null;
}

/** Uses top-level outline items; descends one level when the top level only has a few wrappers (e.g. "Part I"). */
async function detectChapters(pdf: PdfDocument): Promise<Chapter[]> {
  const outline = (await pdf.getOutline()) ?? [];
  const flat: { title: string; page: number }[] = [];
  for (const item of outline) {
    const page = await destinationPage(pdf, item);
    const isPart = /^part\s+[ivx\d]+/i.test(item.title.trim());
    if (isPart && item.items.length > 0) {
      if (page !== null) flat.push({ title: item.title.trim(), page });
      for (const child of item.items) {
        const childPage = await destinationPage(pdf, child);
        if (childPage !== null) flat.push({ title: child.title.trim(), page: childPage });
      }
    } else if (page !== null) {
      flat.push({ title: item.title.trim(), page });
    }
  }
  if (flat.length === 0) return [{ title: 'full-text', startPage: 0, endPage: pdf.numPages }];
  flat.sort((a, b) => a.page - b.page);
  return flat.map((entry, index) => ({
    title: entry.title,
    startPage: entry.page,
    endPage: Math.max(entry.page + 1, flat[index + 1]?.page ?? pdf.numPages),
  }));
}

async function pageText(pdf: PdfDocument, pageIndex: number): Promise<string> {
  const page = await pdf.getPage(pageIndex + 1);
  const content = await page.getTextContent();
  let text = '';
  for (const item of content.items) {
    if (!('str' in item)) continue;
    text += item.str;
    text += item.hasEOL ? '\n' : ' ';
  }
  return text.replace(/[ \t]+\n/g, '\n').replace(/[ \t]{2,}/g, ' ');
}

async function extractBook(file: string): Promise<void> {
  const data = new Uint8Array(readFileSync(join(BOOK_DIR, file)));
  const pdf = await getDocumentProxy(data);
  const metadata = await pdf.getMetadata().catch(() => null);
  const info = (metadata?.info ?? {}) as { Title?: string };
  const bookSlug = slugify(basename(file, '.pdf'));
  const chapters = await detectChapters(pdf);
  console.log(`\n${file}\n  title: ${info.Title ?? 'unknown'} | pages: ${pdf.numPages} | chapters: ${chapters.length}`);

  const outDir = join(OUT_DIR, bookSlug);
  if (!listOnly) mkdirSync(outDir, { recursive: true });
  const index: { file: string; title: string; pages: string; chars: number }[] = [];
  let emptyPages = 0;

  for (const [i, chapter] of chapters.entries()) {
    const name = `${String(i).padStart(2, '0')}-${slugify(chapter.title).slice(0, 60)}.txt`;
    if (listOnly) {
      console.log(`  ${name}  pages ${chapter.startPage + 1}-${chapter.endPage}`);
      continue;
    }
    const parts: string[] = [];
    for (let p = chapter.startPage; p < chapter.endPage; p += 1) {
      const text = await pageText(pdf, p);
      if (text.trim().length < 20) emptyPages += 1;
      parts.push(`[page ${p + 1}]\n${text}`);
    }
    const body = parts.join('\n\n');
    writeFileSync(join(outDir, name), `# ${chapter.title}\n\n${body}\n`);
    index.push({ file: name, title: chapter.title, pages: `${chapter.startPage + 1}-${chapter.endPage}`, chars: body.length });
    console.log(`  ${name}  (${body.length} chars)`);
  }

  if (!listOnly) {
    writeFileSync(join(outDir, 'index.json'), `${JSON.stringify({ source: file, title: info.Title ?? null, pages: pdf.numPages, chapters: index }, null, 2)}\n`);
    const ratio = emptyPages / pdf.numPages;
    console.log(`  pages with almost no text: ${emptyPages} (${Math.round(ratio * 100)}%)`);
    if (ratio > 0.3) console.log('  WARNING: many pages have no text. This PDF may be scanned and need OCR.');
  }
}

async function main(): Promise<void> {
  const files = readdirSync(BOOK_DIR).filter((f) => f.toLowerCase().endsWith('.pdf')).sort();
  if (files.length === 0) throw new Error('No PDF files found in book/');
  for (const file of files) await extractBook(file);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

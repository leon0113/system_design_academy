/** Turns MDX source into plain searchable text. Not a full parser: good enough for search snippets. */
export function mdxToPlainText(source: string): string {
  return source
    .replace(/^import .*$/gm, '')
    .replace(/^export .*$/gm, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{[^{}]*\}/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`>|~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Second-level headings, used as search entries that jump to a section. */
export function mdxHeadings(source: string): string[] {
  return [...source.replace(/```[\s\S]*?```/g, '').matchAll(/^##\s+(.+)$/gm)].map((m) => (m[1] ?? '').trim());
}

/** H2 and H3 heading texts with inline markdown removed: the targets a section link may point at. */
export function mdxSectionHeadings(source: string): string[] {
  return [...source.replace(/```[\s\S]*?```/g, '').matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) =>
    (m[1] ?? '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/[*_`]/g, '').trim(),
  );
}

const HEADING = '## Pending voice';

/** Reads lesson ids listed as "- `lesson-id`" under "## Pending voice" in PROGRESS.md. */
export function parsePending(markdown: string): string[] {
  const start = markdown.indexOf(HEADING);
  if (start === -1) return [];
  const rest = markdown.slice(start + HEADING.length);
  const nextHeading = rest.search(/\n## /);
  const section = nextHeading === -1 ? rest : rest.slice(0, nextHeading);
  const ids: string[] = [];
  for (const match of section.matchAll(/^- `([a-z0-9-]+)`/gm)) {
    if (match[1]) ids.push(match[1]);
  }
  return ids;
}

/** Rewrites the "## Pending voice" section with the given ids (sorted, unique). Adds the section if missing. */
export function writePending(markdown: string, ids: string[]): string {
  const unique = [...new Set(ids)].sort();
  const body = unique.length === 0 ? '- (none)' : unique.map((id) => `- \`${id}\``).join('\n');
  const section = `${HEADING}\n\nLessons whose video works with captions only, until audio is generated (\`npm run voice:pending\`).\n\n${body}\n`;
  const start = markdown.indexOf(HEADING);
  if (start === -1) return `${markdown.trimEnd()}\n\n${section}`;
  const rest = markdown.slice(start + HEADING.length);
  const nextHeading = rest.search(/\n## /);
  const after = nextHeading === -1 ? '' : rest.slice(nextHeading + 1);
  return `${markdown.slice(0, start)}${section}${after ? `\n${after}` : ''}`;
}

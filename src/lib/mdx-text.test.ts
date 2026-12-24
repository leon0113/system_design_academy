import { describe, expect, it } from 'vitest';
import { mdxHeadings, mdxSectionHeadings, mdxToPlainText } from './mdx-text.ts';

describe('mdxToPlainText', () => {
  it('removes imports, components, code and markup', () => {
    const source = "import X from './x';\n\n## আজকের সমস্যা\n\n<Callout kind=\"warn\">**Server** ধীর।</Callout>\n\n```ts\nconst a = 1;\n```\n[Link](/x) শেষ।";
    expect(mdxToPlainText(source)).toBe('আজকের সমস্যা Server ধীর। Link শেষ।');
  });
  it('lists level-2 headings, ignoring code', () => {
    expect(mdxHeadings('## এক\n```md\n## not\n```\n### sub\n## দুই')).toEqual(['এক', 'দুই']);
  });
});

describe('mdxSectionHeadings', () => {
  it('lists H2 and H3 text without markup, skipping code blocks', () => {
    const source = '## এক\n\n### **দুই** <Term name="x">y</Term>\n\n```md\n## not me\n```\n\n#### too deep\n';
    expect(mdxSectionHeadings(source)).toEqual(['এক', 'দুই y']);
  });
});

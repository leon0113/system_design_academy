/**
 * Lazy Shiki highlighter with only the languages this course uses.
 * The JavaScript regex engine avoids shipping the WASM engine.
 */
import type { HighlighterCore } from 'shiki/core';

export const CODE_LANGUAGES = ['ts', 'tsx', 'js', 'json', 'bash', 'sql', 'nginx', 'yaml', 'dockerfile', 'http', 'graphql', 'proto', 'text'] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

let highlighterPromise: Promise<HighlighterCore> | null = null;

function getHighlighter(): Promise<HighlighterCore> {
  highlighterPromise ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ]);
    return createHighlighterCore({
      themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark-dimmed.mjs')],
      langs: [
        import('shiki/langs/typescript.mjs'),
        import('shiki/langs/tsx.mjs'),
        import('shiki/langs/javascript.mjs'),
        import('shiki/langs/json.mjs'),
        import('shiki/langs/bash.mjs'),
        import('shiki/langs/sql.mjs'),
        import('shiki/langs/nginx.mjs'),
        import('shiki/langs/yaml.mjs'),
        import('shiki/langs/dockerfile.mjs'),
        import('shiki/langs/http.mjs'),
        import('shiki/langs/python.mjs'),
        import('shiki/langs/graphql.mjs'),
        import('shiki/langs/proto.mjs'),
      ],
      engine: createJavaScriptRegexEngine(),
    });
  })();
  return highlighterPromise;
}

const ALIASES: Record<string, string> = { ts: 'typescript', js: 'javascript', sh: 'bash', shell: 'bash', py: 'python' };

/** Returns highlighted HTML for trusted course code (never user input). */
export async function highlight(code: string, lang: string): Promise<string> {
  const highlighter = await getHighlighter();
  const resolved = ALIASES[lang] ?? lang;
  const known = highlighter.getLoadedLanguages().includes(resolved);
  return highlighter.codeToHtml(code, {
    lang: known ? resolved : 'text',
    themes: { light: 'github-light', dark: 'github-dark-dimmed' },
    defaultColor: false,
  });
}

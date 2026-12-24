import { useEffect, useState } from 'react';
import { highlight } from '@/lib/highlight';

interface CodeBlockProps {
  code: string;
  lang?: string;
  title?: string;
}

/** Shows plain code immediately, then swaps in Shiki highlighting once it has loaded. */
export function CodeBlock({ code, lang = 'ts', title }: CodeBlockProps) {
  const [html, setHtml] = useState<string | null>(null);
  const trimmed = code.replace(/\n$/, '');

  useEffect(() => {
    let cancelled = false;
    highlight(trimmed, lang)
      .then((result) => {
        if (!cancelled) setHtml(result);
      })
      .catch(() => {
        // Plain code stays visible if highlighting fails.
      });
    return () => {
      cancelled = true;
    };
  }, [trimmed, lang]);

  return (
    <figure className="overflow-hidden rounded-lg border border-line bg-surface-2">
      <figcaption className="flex items-center justify-between border-b border-line px-3 py-1.5 text-xs text-muted">
        <span className="font-mono">{title ?? ''}</span>
        <span className="font-mono uppercase">{lang}</span>
      </figcaption>
      {html ? (
        <div
          className="overflow-x-auto p-3 font-mono text-[0.86rem] leading-relaxed [&_pre]:!bg-transparent"
          // Course code is trusted content written in this repository.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="overflow-x-auto p-3 font-mono text-[0.86rem] leading-relaxed">
          <code>{trimmed}</code>
        </pre>
      )}
    </figure>
  );
}

import type { ReactNode } from 'react';

/**
 * First use of a technical term: the term in English, then its one-line Bangla meaning
 * from GLOSSARY.md in brackets. Keeps wording identical everywhere.
 */
export function Term({ name, children }: { name: string; children: ReactNode }) {
  return (
    <span>
      <dfn className="font-semibold not-italic">{name}</dfn>
      <span className="text-muted"> ({children})</span>
    </span>
  );
}

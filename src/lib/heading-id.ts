import { Children, isValidElement, type ReactNode } from 'react';

/** Plain text of React children, for heading ids. */
export function textOf(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child);
      if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children);
      return '';
    })
    .join('');
}

/** Heading anchor id that keeps Bangla letters: "আজকের সমস্যা" -> "আজকের-সমস্যা". */
export function headingId(text: string): string {
  return text
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

import { isValidElement, type ComponentPropsWithoutRef, type ReactElement } from 'react';
import { Link } from 'react-router';
import { headingId, textOf } from '@/lib/heading-id';
import { CodeBlock } from './CodeBlock';

export function Pre(props: ComponentPropsWithoutRef<'pre'>) {
  const child = props.children;
  if (isValidElement(child)) {
    const codeProps = (child as ReactElement<{ className?: string; children?: string }>).props;
    const lang = /language-(\w+)/.exec(codeProps.className ?? '')?.[1] ?? 'text';
    return <CodeBlock code={String(codeProps.children ?? '')} lang={lang} />;
  }
  return <pre {...props} />;
}

export function H2({ children }: ComponentPropsWithoutRef<'h2'>) {
  return <h2 id={headingId(textOf(children))}>{children}</h2>;
}

export function H3({ children }: ComponentPropsWithoutRef<'h3'>) {
  return <h3 id={headingId(textOf(children))}>{children}</h3>;
}

/** Internal links use the router; external links open in a new tab. */
export function Anchor({ href = '', children, ...rest }: ComponentPropsWithoutRef<'a'>) {
  if (href.startsWith('/')) return <Link to={href}>{children}</Link>;
  if (href.startsWith('#')) return <a href={href} {...rest}>{children}</a>;
  return (
    <a href={href} target="_blank" rel="noreferrer" {...rest}>
      {children}
    </a>
  );
}

/** Markdown tables scroll sideways on narrow screens instead of widening the page. */
export function Table(props: ComponentPropsWithoutRef<'table'>) {
  return (
    <div className="overflow-x-auto" role="region" aria-label="Table, পাশে scroll করা যায়" tabIndex={0}>
      <table {...props} />
    </div>
  );
}

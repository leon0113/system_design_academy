import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function PageTitle({ title, subtitle, eyebrow }: { title: string; subtitle?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="mb-8 max-w-prose">
      {eyebrow && <p className="mb-1 text-sm font-semibold text-muted">{eyebrow}</p>}
      <h1 className="text-3xl leading-tight font-bold sm:text-[2.1rem]">{title}</h1>
      {subtitle && <div className="mt-3 text-lg text-muted">{subtitle}</div>}
    </header>
  );
}

export function LoadingBlock() {
  return <p className="text-muted" role="status">Load হচ্ছে…</p>;
}

export function ErrorBlock() {
  return (
    <p className="text-error" role="alert">
      এই অংশটা load করা গেল না। Internet connection দেখে page reload করো।
    </p>
  );
}

export function NotFoundBlock({ what }: { what: string }) {
  return (
    <div className="max-w-prose">
      <h1 className="text-2xl font-bold">{what} পাওয়া যায়নি</h1>
      <p className="mt-2 text-muted">Link-টা ভুল হতে পারে।</p>
      <Link to="/" className="mt-4 inline-block text-accent underline">Home-এ ফিরে যাও</Link>
    </div>
  );
}

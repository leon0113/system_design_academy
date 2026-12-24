import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function RouteError() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <div className="mx-auto max-w-prose p-8">
      <h1 className="text-2xl font-bold">{notFound ? 'Page পাওয়া যায়নি' : 'কিছু একটা ভুল হয়েছে'}</h1>
      <p className="mt-2 text-muted">{notFound ? 'Link-টা ভুল হতে পারে।' : 'Page reload করে দেখো। সমস্যা থাকলে progress export করে রাখো।'}</p>
      <Link to="/" className="mt-4 inline-block text-accent underline">Home-এ ফিরে যাও</Link>
    </div>
  );
}

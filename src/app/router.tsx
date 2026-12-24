import { lazy, Suspense, type ComponentType, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { Layout } from './Layout';
import { NotFoundBlock } from './pages/common';
import { RouteError } from './RouteError';

/** Route-level code splitting: each page is its own chunk. */
function page<T extends Record<string, ComponentType>>(load: () => Promise<T>, name: keyof T): ReactNode {
  const Component = lazy(async () => ({ default: (await load())[name] as ComponentType }));
  return (
    <Suspense fallback={<p className="text-muted" role="status">Load হচ্ছে…</p>}>
      <Component />
    </Suspense>
  );
}

const devRoutes = import.meta.env.DEV
  ? [{ path: 'dev/components', element: page(() => import('./pages/DevGalleryPage'), 'DevGalleryPage') }]
  : [];

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: page(() => import('./pages/HomePage'), 'HomePage') },
      { path: 'modules/:moduleId', element: page(() => import('./pages/ModulePage'), 'ModulePage') },
      { path: 'lessons/:lessonId', element: page(() => import('./pages/LessonPage'), 'LessonPage') },
      { path: 'problems', element: page(() => import('./pages/ProblemsPages'), 'ProblemsPage') },
      { path: 'problems/:problemId', element: page(() => import('./pages/ProblemsPages'), 'ProblemPage') },
      { path: 'projects', element: page(() => import('./pages/ProblemsPages'), 'ProjectsPage') },
      { path: 'projects/:projectId', element: page(() => import('./pages/ProblemsPages'), 'ProjectPage') },
      { path: 'interview', element: page(() => import('./pages/InterviewPage'), 'InterviewPage') },
      { path: 'glossary', element: page(() => import('./pages/GlossaryPage'), 'GlossaryPage') },
      { path: 'progress', element: page(() => import('./pages/ProgressPage'), 'ProgressPage') },
      ...devRoutes,
      { path: '*', element: <NotFoundBlock what="Page" /> },
    ],
  },
]);

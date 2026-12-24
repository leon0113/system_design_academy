import { RouterProvider } from 'react-router/dom';
import { router } from './router';
import { ThemeController } from './ThemeController';

export function App() {
  return (
    <>
      <ThemeController />
      <RouterProvider router={router} />
    </>
  );
}

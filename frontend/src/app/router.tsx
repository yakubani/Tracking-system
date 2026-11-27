import { createBrowserRouter, RouterProvider } from 'react-router-dom';

function BlankPage() {
  return <main className="page-shell" />;
}

const router = createBrowserRouter([
  { path: '/', element: <BlankPage /> },
  { path: '/explore', element: <BlankPage /> },
  { path: '/projects/:id', element: <BlankPage /> },
  { path: '/impact', element: <BlankPage /> },
  { path: '/ngo', element: <BlankPage /> },
  { path: '/ngo/projects/new', element: <BlankPage /> },
  { path: '/ngo/projects/:id', element: <BlankPage /> },
  { path: '/admin', element: <BlankPage /> },
  { path: '/login', element: <BlankPage /> },
  { path: '/register', element: <BlankPage /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}

import { useEffect } from 'react';
import {
  createBrowserRouter,
  Link,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
} from 'react-router-dom';

import { EmptyState, ErrorBanner } from '../components/EmptyState';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { WrongNetworkBanner } from '../components/WalletButton';
import { useRole, type UserRole } from '../hooks/useRole';
import { AdminDesk } from '../pages/AdminDesk';
import { AdminAccess } from '../pages/AdminAccess';
import { DonorAccount } from '../pages/DonorAccount';
import { DonorImpact } from '../pages/DonorImpact';
import { Explore } from '../pages/Explore';
import { Login } from '../pages/Login';
import { NgoDesk } from '../pages/NgoDesk';
import { NgoProjectManage } from '../pages/NgoProjectManage';
import { NgoProjectNew } from '../pages/NgoProjectNew';
import { ProjectDetail } from '../pages/ProjectDetail';
import { Register } from '../pages/Register';
import { Styleguide } from '../pages/Styleguide';
import { Welcome } from '../pages/Welcome';

function AppLayout() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [location.pathname, location.hash]);

  return (
    <>
      <Navbar />
      <WrongNetworkBanner />
      <Outlet />
      <Footer />
    </>
  );
}

function RequireRole({ allowed }: { allowed: UserRole[] }) {
  const { role, isAuthenticated } = useRole();
  const location = useLocation();
  if (!isAuthenticated || role === 'guest') {
    if (allowed.includes('admin')) return <Navigate to="/admin-access" replace />;
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!allowed.includes(role)) {
    return (
      <main className="page-shell">
        <ErrorBanner
          title="Access restricted"
          message={`Sign in as ${allowed.join(' or ')} to open this page.`}
          action={<Link to="/explore" className="tt-button tt-button--secondary">Back to Explore</Link>}
        />
      </main>
    );
  }
  return <Outlet />;
}

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Welcome /> },
      { path: '/explore', element: <Explore /> },
      { path: '/projects/:id', element: <ProjectDetail /> },
      { path: '/styleguide', element: <Styleguide /> },
      { path: '/account', element: <DonorAccount /> },
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      { path: '/admin-access', element: <AdminAccess /> },
      { element: <RequireRole allowed={['donor']} />, children: [{ path: '/impact', element: <DonorImpact /> }] },
      {
        element: <RequireRole allowed={['ngo']} />,
        children: [
          { path: '/ngo', element: <NgoDesk /> },
          { path: '/ngo/projects/new', element: <NgoProjectNew /> },
          { path: '/ngo/projects/:id', element: <NgoProjectManage /> },
        ],
      },
      { element: <RequireRole allowed={['admin']} />, children: [{ path: '/admin', element: <AdminDesk /> }] },
      {
        path: '*',
        element: (
          <main className="page-shell">
            <EmptyState
              title="Page not found"
              description="Check the web address or go back to Explore."
              action={<Link to="/explore" className="tt-button tt-button--secondary">Open Explore</Link>}
            />
          </main>
        ),
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
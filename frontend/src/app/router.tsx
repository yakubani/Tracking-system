import {
  createBrowserRouter,
  Link,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
} from 'react-router-dom';

import { Button } from '../components/Button';
import { EmptyState, ErrorBanner } from '../components/EmptyState';
import { Navbar } from '../components/Navbar';
import { WrongNetworkBanner } from '../components/WalletButton';
import { useRole, type UserRole } from '../hooks/useRole';
import { Styleguide } from '../pages/Styleguide';

function AppLayout() {
  return (
    <>
      <Navbar />
      <WrongNetworkBanner />
      <Outlet />
    </>
  );
}

interface RequireRoleProps {
  allowed: UserRole[];
}

function RequireRole({ allowed }: RequireRoleProps) {
  const { role } = useRole();
  const location = useLocation();

  if (role === 'guest') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!allowed.includes(role)) {
    return (
      <main className="page-shell">
        <ErrorBanner
          title="Access restricted"
          message={`Sign in as ${allowed.join(' or ')} to open this page.`}
          action={
            <Link to="/" className="tt-button tt-button--secondary">
              Back to Explore
            </Link>
          }
        />
      </main>
    );
  }

  return <Outlet />;
}

function PhasePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <main className="page-shell stack-md">
      <EmptyState
        title={title}
        description={description}
        action={
          <div className="row-wrap" style={{ justifyContent: 'center' }}>
            <Link to="/styleguide" className="tt-button tt-button--primary">
              Open /styleguide
            </Link>
          </div>
        }
      />
    </main>
  );
}

function LoginPlaceholder() {
  const { role, setRole } = useRole();
  return (
    <main className="page-shell stack-md">
      <div className="card stack-md">
        <h1 className="type-page-title">Sign in</h1>
        <p className="type-body">
          Authentication connects in a later phase. Use the role buttons below to preview protected
          routes and Navbar states.
        </p>
        <div className="row-wrap">
          {(['guest', 'donor', 'ngo', 'admin'] as UserRole[]).map((item) => (
            <Button
              key={item}
              variant={role === item ? 'primary' : 'secondary'}
              onClick={() => setRole(item)}
            >
              {item === 'guest' ? 'Signed out' : `Sign in as ${item.toUpperCase()}`}
            </Button>
          ))}
        </div>
      </div>
    </main>
  );
}

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: (
          <PhasePlaceholder
            title="Explore page comes in Phase 8"
            description="The design system, Navbar, WalletButton, and core components are ready in the styleguide."
          />
        ),
      },
      {
        path: '/explore',
        element: <Navigate to="/" replace />,
      },
      {
        path: '/projects/:id',
        element: (
          <PhasePlaceholder
            title="Project page comes in Phase 8"
            description="Public project tracking, Follow the naira, and MilestoneTimeline will appear here."
          />
        ),
      },
      {
        path: '/styleguide',
        element: <Styleguide />,
      },
      {
        path: '/login',
        element: <LoginPlaceholder />,
      },
      {
        path: '/register',
        element: (
          <PhasePlaceholder
            title="Register page"
            description="Account registration will connect when auth flows are built."
          />
        ),
      },
      {
        element: <RequireRole allowed={['donor']} />,
        children: [
          {
            path: '/impact',
            element: (
              <PhasePlaceholder
                title="My impact comes in Phase 9"
                description="Donor dashboard, refund claiming, and notifications will appear here."
              />
            ),
          },
        ],
      },
      {
        element: <RequireRole allowed={['ngo']} />,
        children: [
          {
            path: '/ngo',
            element: (
              <PhasePlaceholder
                title="NGO desk comes in Phase 10"
                description="NGO registration, task cards, withdrawals, and expense book will appear here."
              />
            ),
          },
          {
            path: '/ngo/projects/new',
            element: (
              <PhasePlaceholder
                title="Create project comes in Phase 10"
                description="Project creation and Milestone builder will appear here."
              />
            ),
          },
          {
            path: '/ngo/projects/:id',
            element: (
              <PhasePlaceholder
                title="Manage project comes in Phase 10"
                description="Evidence submission, withdrawals, and expenses for this project will appear here."
              />
            ),
          },
        ],
      },
      {
        element: <RequireRole allowed={['admin']} />,
        children: [
          {
            path: '/admin',
            element: (
              <PhasePlaceholder
                title="Admin desk comes in Phase 11"
                description="NGO verification queue, evidence review, reports, and audit log will appear here."
              />
            ),
          },
        ],
      },
      {
        path: '*',
        element: (
          <main className="page-shell">
            <EmptyState
              title="Page not found"
              description="Check the web address or go back to Explore."
              action={
                <Link to="/" className="tt-button tt-button--secondary">
                  Open Explore
                </Link>
              }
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

import { createContext, createElement, useContext, useState, type ReactNode } from 'react';

export type UserRole = 'guest' | 'donor' | 'ngo' | 'admin';

interface RoleContextValue {
  role: UserRole;
  userId: string | undefined;
  donorAccountCreated: boolean;
  setRole: (role: UserRole) => void;
  signIn: (role: 'donor' | 'ngo', userId?: string) => void;
  signOut: () => void;
  isAuthenticated: boolean;
}

const RoleContext = createContext<RoleContextValue | null>(null);

interface RoleProviderProps {
  children: ReactNode;
  initialRole?: UserRole;
}

export function RoleProvider({ children, initialRole }: RoleProviderProps) {
  const [donorAccountCreated, setDonorAccountCreated] = useState(false);
  const [session, setSession] = useState<{
    role: UserRole;
    userId: string | undefined;
    isAuthenticated: boolean;
  }>(() => ({ role: initialRole ?? 'guest', userId: undefined, isAuthenticated: false }));

  const setRole = (nextRole: UserRole) => {
    setSession((current) =>
      current.isAuthenticated
        ? current
        : { role: nextRole, userId: undefined, isAuthenticated: false },
    );
  };

  return createElement(
    RoleContext.Provider,
    {
      value: {
        ...session,
        donorAccountCreated,
        setRole,
        signIn: (role, userId) => {
          setSession({ role, userId, isAuthenticated: true });
          if (role === 'donor') setDonorAccountCreated(true);
        },
        signOut: () => setSession({ role: 'guest', userId: undefined, isAuthenticated: false }),
      },
    },
    children,
  );
}

/**
 * Returns the active user role and helper to switch roles until auth API integration.
 */
export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    return {
      role: 'guest',
      userId: undefined,
      donorAccountCreated: false,
      setRole: () => undefined,
      signIn: () => undefined,
      signOut: () => undefined,
      isAuthenticated: false,
    };
  }
  return ctx;
}

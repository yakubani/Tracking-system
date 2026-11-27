import { createContext, createElement, useContext, useState, type ReactNode } from 'react';

export type UserRole = 'guest' | 'donor' | 'ngo' | 'admin';

interface RoleContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  isAuthenticated: boolean;
}

const STORAGE_KEY = 'trusttrail_role';

function readInitialRole(): UserRole {
  if (typeof window === 'undefined') {
    return 'guest';
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'guest' || stored === 'donor' || stored === 'ngo' || stored === 'admin') {
    return stored;
  }
  return 'guest';
}

const RoleContext = createContext<RoleContextValue | null>(null);

interface RoleProviderProps {
  children: ReactNode;
  initialRole?: UserRole;
}

export function RoleProvider({ children, initialRole }: RoleProviderProps) {
  const [role, setRoleState] = useState<UserRole>(() => initialRole ?? readInitialRole());

  const setRole = (nextRole: UserRole) => {
    setRoleState(nextRole);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, nextRole);
    }
  };

  return createElement(
    RoleContext.Provider,
    { value: { role, setRole, isAuthenticated: role !== 'guest' } },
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
      setRole: () => undefined,
      isAuthenticated: false,
    };
  }
  return ctx;
}

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type ScreenName =
  | 'splash'
  | 'welcome'
  | 'restore'
  | 'issued'
  | 'home'
  | 'report'
  | 'confirmation'
  | 'reports'
  | 'detail'
  | 'track'
  | 'compensation'
  | 'compDetail'
  | 'payment'
  | 'notifications'
  | 'profile'
  | 'safety'
  | 'about';

export type Tab = 'home' | 'report' | 'reports' | 'profile';

export interface Route {
  name: ScreenName;
  params?: Record<string, string>;
}

interface NavCtx {
  stack: Route[];
  current: Route;
  direction: 'forward' | 'back' | 'none';
  push: (name: ScreenName, params?: Record<string, string>) => void;
  replace: (name: ScreenName, params?: Record<string, string>) => void;
  back: () => void;
  reset: (name: ScreenName, params?: Record<string, string>) => void;
}

const Ctx = createContext<NavCtx | null>(null);

export function NavProvider({ children, start }: { children: ReactNode; start: ScreenName }) {
  const [stack, setStack] = useState<Route[]>([{ name: start }]);
  const [direction, setDirection] = useState<'forward' | 'back' | 'none'>('none');

  const push = useCallback((name: ScreenName, params?: Record<string, string>) => {
    setDirection('forward');
    setStack((s) => [...s, { name, params }]);
  }, []);
  const replace = useCallback((name: ScreenName, params?: Record<string, string>) => {
    setDirection('forward');
    setStack((s) => [...s.slice(0, -1), { name, params }]);
  }, []);
  const back = useCallback(() => {
    setDirection('back');
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  }, []);
  const reset = useCallback((name: ScreenName, params?: Record<string, string>) => {
    setDirection('none');
    setStack([{ name, params }]);
  }, []);

  const value = useMemo(
    () => ({ stack, current: stack[stack.length - 1], direction, push, replace, back, reset }),
    [stack, direction, push, replace, back, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNav() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useNav outside provider');
  return c;
}

export const TAB_ROOTS: Record<Tab, ScreenName> = {
  home: 'home',
  report: 'report',
  reports: 'reports',
  profile: 'profile',
};

export function tabFor(stack: Route[]): Tab | null {
  const root = stack[0]?.name;
  if (root === 'home' || root === 'reports' || root === 'profile') return root;
  return null;
}

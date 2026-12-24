import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ApiError, call, type Session } from '@/lib/api';
import { load, remove, save } from '@/lib/storage';

type Status = 'loading' | 'signedOut' | 'signedIn';
type SessionState = {
  status: Status;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  // Calls the server as the signed-in customer, renewing the session when it runs out
  request: <T>(path: string, options?: { method?: string; body?: unknown }) => Promise<T>;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const session = useRef<Session | null>(null);
  const renewing = useRef<Promise<boolean> | null>(null);

  const keep = useCallback(async (s: Session) => {
    session.current = s;
    await save('session', JSON.stringify(s));
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(async () => {
    session.current = null;
    await remove('session');
    setStatus('signedOut');
  }, []);

  // Several requests at once share one renewal. Losing the internet does not sign anyone out.
  const renew = useCallback(() => {
    renewing.current ??= (async () => {
      const refresh = session.current?.refresh;
      if (!refresh) return false;
      try {
        await keep(await call<Session>('/auth/refresh', { body: { refresh } }));
        return true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return false;
        throw err;
      } finally {
        renewing.current = null;
      }
    })();
    return renewing.current;
  }, [keep]);

  useEffect(() => {
    load('session')
      .then((saved) => {
        session.current = saved ? JSON.parse(saved) : null;
        setStatus(saved ? 'signedIn' : 'signedOut');
      })
      .catch(() => setStatus('signedOut'));
  }, []);

  const request = useCallback<SessionState['request']>(async (path, options = {}) => {
    const lost = async () => { await signOut(); throw new ApiError('Please sign in again.', 401); };
    if (!session.current) return lost();
    if (session.current.expiresAt < Date.now() + 60_000 && !(await renew())) return lost();
    try {
      return await call(path, { ...options, token: session.current.token });
    } catch (err) {
      if (!(err instanceof ApiError) || err.status !== 401) throw err;
      if (!(await renew())) return lost();
      return call(path, { ...options, token: session.current!.token });
    }
  }, [renew, signOut]);

  const signIn = useCallback(async (email: string, password: string) => {
    await keep(await call<Session>('/auth/login', { body: { email, password } }));
  }, [keep]);

  const value = useMemo(() => ({ status, signIn, signOut, request }), [status, signIn, signOut, request]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { apiClient, getData } from '@app/api';
import { Api } from '@app/api-endpoints';

import { AuthContext, type User } from './contexts';

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    apiClient.provide(Api.auth.session, {})
      .then((r) => { if (mounted && r.status === 'success') setUser(r.data); })
      .catch((e) => { console.error('Session check failed:', e); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const result = await apiClient.provide(Api.auth.login, { username, password });
    setUser(getData(result));
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.provide(Api.auth.logout, {});
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

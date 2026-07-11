import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getMe, login as loginRequest, signup as signupRequest, updateMe } from '../api/auth';
import { getToken, removeToken, setToken } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (!getToken()) {
        setBooting(false);
        return;
      }
      try {
        setUser(await getMe());
      } catch {
        removeToken();
      } finally {
        setBooting(false);
      }
    }
    loadUser();
  }, []);

  const value = useMemo(() => ({
    user,
    booting,
    isAuthenticated: Boolean(user),
    async login(payload) {
      const data = await loginRequest(payload);
      setToken(data.access_token);
      setUser(data.user);
      return data.user;
    },
    async signup(payload) {
      const data = await signupRequest(payload);
      setToken(data.access_token);
      setUser(data.user);
      return data.user;
    },
    async saveProfile(payload) {
      const updated = await updateMe(payload);
      setUser(updated);
      return updated;
    },
    logout() {
      removeToken();
      setUser(null);
    }
  }), [user, booting]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

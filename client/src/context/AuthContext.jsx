import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as api from "../services/api";
import {
  clearAuthToken,
  getAuthToken,
  saveAuthToken,
} from "../services/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Token है तो पहले 'loading' — /me का जवाब आने तक पता नहीं चलता
  const [status, setStatus] = useState(() =>
    getAuthToken() ? "loading" : "guest",
  );
  const [user, setUser] = useState(null);

  // App शुरू होते ही token से session restore करो
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    let cancelled = false;

    api
      .fetchMe(token)
      .then((data) => {
        if (cancelled) return;
        if (data?.user) {
          setUser(data.user);
          setStatus("authed");
        } else {
          clearAuthToken();
          setStatus("guest");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        // सिर्फ 401 पर token हटाओ; 429/503/network पर token रहने दो
        if (err.status === 401) clearAuthToken();
        setUser(null);
        setStatus("guest");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuth = useCallback((data) => {
    if (!data?.token || !data?.user) {
      throw new Error("The server did not return a session. Please try again.");
    }
    if (!saveAuthToken(data.token)) {
      throw new Error("Could not save your session in this browser.");
    }
    setUser(data.user);
    setStatus("authed");
    return data.user;
  }, []);

  const login = useCallback(
    async (values) => handleAuth(await api.login(values)),
    [handleAuth],
  );

  const signup = useCallback(
    async (values) => handleAuth(await api.signup(values)),
    [handleAuth],
  );

  const googleLogin = useCallback(
    async (credential) => handleAuth(await api.googleLogin(credential)),
    [handleAuth],
  );

  const logout = useCallback(() => {
    clearAuthToken();
    setUser(null);
    setStatus("guest");
  }, []);

  const value = useMemo(
    () => ({ user, status, login, signup, googleLogin, logout }),
    [user, status, login, signup, googleLogin, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return context;
}

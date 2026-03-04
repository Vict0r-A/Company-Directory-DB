import { createContext, useContext, useMemo, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { login as loginRequest } from '../api';

interface DecodedToken {
  sub: string;
  exp: number;
  scopes?: string[];
}

interface AuthContextShape {
  username: string | null;
  roles: string[];
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (payload: { username: string; password: string }) => Promise<void>;
  setSessionFromToken: (accessToken: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextShape | undefined>(undefined);

const readToken = () => localStorage.getItem('access_token');

const tokenIsValid = (accessToken: string | null) => {
  if (!accessToken) return false;
  try {
    const decodedToken = jwtDecode<DecodedToken>(accessToken);
    return Date.now() < decodedToken.exp * 1000;
  } catch {
    return false;
  }
};

const readPrincipal = () => {
  const accessToken = readToken();
  // Remove expired tokens so the app starts in a clean auth state.
  if (!tokenIsValid(accessToken)) {
    localStorage.removeItem('access_token');
    return { username: null, roles: [] as string[] };
  }
  const decodedToken = jwtDecode<DecodedToken>(accessToken!);
  return {
    username: decodedToken.sub,
    roles: decodedToken.scopes ?? []
  };
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const currentPrincipal = readPrincipal();
  const [username, setUsername] = useState<string | null>(currentPrincipal.username);
  const [roles, setRoles] = useState<string[]>(currentPrincipal.roles);

  const setSessionFromToken = (accessToken: string) => {
    // Store the token and read user details directly from token claims.
    localStorage.setItem('access_token', accessToken);
    const decodedToken = jwtDecode<DecodedToken>(accessToken);
    setUsername(decodedToken.sub);
    setRoles(decodedToken.scopes ?? []);
  };

  const authenticateUser = async (payload: { username: string; password: string }) => {
    const { token: accessToken } = await loginRequest(payload);
    setSessionFromToken(accessToken);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    setUsername(null);
    setRoles([]);
  };

  const value = useMemo(
    () => ({
      username,
      roles,
      isAuthenticated: Boolean(username),
      isAdmin: roles.includes('ROLE_ADMIN'),
      login: authenticateUser,
      setSessionFromToken,
      logout
    }),
    [username, roles]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

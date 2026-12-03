
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';

import {
  login as loginRequest,
  type LoginRequest,
  type LoginResponse,
} from './authService';

interface AuthContextType {
  user: LoginResponse | null;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginResponse | null>(() => {
    const storedUser = localStorage.getItem('stockpilot_auth');

    return storedUser ? JSON.parse(storedUser) : null;
  });

  const login = async (credentials: LoginRequest) => {
    const response = await loginRequest(credentials);

    localStorage.setItem('stockpilot_auth', JSON.stringify(response));
    setUser(response);
  };

  const logout = () => {
    localStorage.removeItem('stockpilot_auth');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

import { useEffect, useState, createContext, useContext } from "react";
import { useLocation } from "wouter";
import { useGetMe, setAuthTokenGetter, User } from "@workspace/api-client-react";

// Initialize token getter for customFetch
setAuthTokenGetter(() => localStorage.getItem("safelink_token"));

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("safelink_token"));
  const [, setLocation] = useLocation();

  const { data: user, isLoading: isUserLoading, refetch } = useGetMe({
    query: {
      queryKey: ["getMe", token],
      enabled: !!token,
      retry: false,
    }
  });

  // If token is invalid, clear it
  useEffect(() => {
    if (token && !isUserLoading && !user) {
      // Token exists but user fetch failed, likely invalid token
      logout();
    }
  }, [user, isUserLoading, token]);

  const login = (newToken: string) => {
    localStorage.setItem("safelink_token", newToken);
    setToken(newToken);
    refetch();
  };

  const logout = () => {
    localStorage.removeItem("safelink_token");
    setToken(null);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading: token ? isUserLoading : false,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

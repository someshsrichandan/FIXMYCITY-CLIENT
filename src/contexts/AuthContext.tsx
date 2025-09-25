import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  User,
  login as apiLogin,
  signup as apiSignup,
  LoginData,
  SignupData,
  getToken,
  getUser,
  logout as apiLogout,
  normalizePhone,
  getProfile,
  updateProfile as apiUpdateProfile,
  UpdateProfileInput,
} from "../services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (data: LoginData) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: UpdateProfileInput) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing auth data on mount
    const savedToken = getToken();
    const savedUser = getUser();

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(savedUser);
    }

    setIsLoading(false);
  }, []);

  const login = async (data: LoginData) => {
    try {
      const response = await apiLogin({
        ...data,
        phone: normalizePhone(data.phone),
      });
      const { accessToken, user: userData } = response.data;

      setToken(accessToken);
      setUser({
        ...userData,
        phone: normalizePhone(data.phone),
        email: "",
        isPhoneVerified: false,
      });

      // Store in localStorage
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...userData,
          phone: normalizePhone(data.phone),
          email: "",
          isPhoneVerified: false,
        })
      );
      // Attempt to load full profile (non-fatal if it fails)
      try {
        const full = await getProfile(accessToken);
        setUser({ ...userData, ...full });
        localStorage.setItem("user", JSON.stringify({ ...userData, ...full }));
      } catch (e) {
        // ignore for now
      }
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const signup = async (data: SignupData) => {
    try {
      const normalized = { ...data, phone: normalizePhone(data.phone) };
      await apiSignup(normalized);

      // After signup, user needs to login
      await login({ phone: normalized.phone, password: data.password });
    } catch (error) {
      console.error("Signup error:", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    apiLogout();
  };

  const isAuthenticated = !!user && !!token;

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const full = await getProfile(token);
      setUser((prev) => (prev ? { ...prev, ...full } : full));
      localStorage.setItem(
        "user",
        JSON.stringify({ ...(user || {}), ...full })
      );
    } catch (e) {
      console.error("Failed to refresh profile", e);
    }
  };

  const updateProfile = async (data: UpdateProfileInput) => {
    if (!token) return;
    await apiUpdateProfile(token, data);
    await refreshProfile();
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    signup,
    logout,
    isAuthenticated,
    isLoading,
    refreshProfile,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

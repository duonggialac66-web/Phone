"use client";

import { createContext, useContext, ReactNode, useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { User } from "@workspace/api-client-react";

interface AuthUser extends Partial<User> {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (session?.user) {
      setUser({
        id: parseInt((session.user as any).id, 10),
        name: session.user.name || "",
        email: session.user.email || "",
        isAdmin: (session.user as any).isAdmin || false,
      });
    } else {
      setUser(null);
    }
  }, [session]);

  const logout = async () => {
    await signOut({ redirect: true, callbackUrl: "/" });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: status === "loading",
        isAdmin: !!user?.isAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

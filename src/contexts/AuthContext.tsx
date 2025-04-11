
import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

type User = {
  id: string;
  email: string;
  role: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on load
    checkUserSession();
  }, []);

  async function checkUserSession() {
    setLoading(true);
    try {
      // This is a placeholder for the actual Supabase session check
      // Once Supabase is connected, this will be replaced with proper session retrieval code
      const mockUser = localStorage.getItem('crime-db-user');
      if (mockUser) {
        setUser(JSON.parse(mockUser));
      }
    } catch (error) {
      console.error('Session check error:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function signIn(email: string, password: string) {
    setLoading(true);
    try {
      // This is a placeholder for the actual Supabase authentication
      // Once Supabase is connected, this will be replaced with proper auth code
      
      // For now, create a mock user to demonstrate functionality
      const mockUser = { id: '1', email, role: 'admin' };
      setUser(mockUser);
      localStorage.setItem('crime-db-user', JSON.stringify(mockUser));
      toast.success('Successfully signed in');
    } catch (error: any) {
      toast.error('Failed to sign in: ' + error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function signUp(email: string, password: string) {
    setLoading(true);
    try {
      // This is a placeholder for the actual Supabase authentication
      // Once Supabase is connected, this will be replaced with proper auth code
      
      // For now, create a mock user to demonstrate functionality
      const mockUser = { id: '1', email, role: 'user' };
      setUser(mockUser);
      localStorage.setItem('crime-db-user', JSON.stringify(mockUser));
      toast.success('Account created successfully');
    } catch (error: any) {
      toast.error('Failed to sign up: ' + error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    try {
      // This is a placeholder for the actual Supabase sign out
      // Once Supabase is connected, this will be replaced with proper auth code
      localStorage.removeItem('crime-db-user');
      setUser(null);
      toast.success('Successfully signed out');
    } catch (error: any) {
      toast.error('Failed to sign out: ' + error.message);
      throw error;
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

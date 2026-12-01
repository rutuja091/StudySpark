
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "./supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing login session
  useEffect(() => {
    const getSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!error) {
        setUser(data.session?.user ?? null);
      }

      setLoading(false);
    };

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Signup with Full Name, Mobile, Email and Password
  const signUp = async (name, mobile, email, password) => {
    return await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          mobile_number: mobile.trim(),
        },
      },
    });
  };

  // Login with Email OR Mobile Number
  const signIn = async (identifier, password) => {
    const value = identifier.trim();

    // Mobile Number Login
    if (/^\d{10}$/.test(value)) {
      return await supabase.auth.signInWithPassword({
        phone: `+91${value}`,
        password,
      });
    }

    // Email Login
    return await supabase.auth.signInWithPassword({
      email: value.toLowerCase(),
      password,
    });
  };

  // Google Login
  const signInWithGoogle = async () => {
    return await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
  };

  // Forgot Password
  const resetPassword = async (email) => {
    return await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    );
  };

  // Logout
  const signOut = async () => {
    return await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        resetPassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

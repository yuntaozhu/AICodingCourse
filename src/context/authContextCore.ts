import { createContext, useContext } from "react";
import type { User } from "firebase/auth";
import type { AuthOtpOptions, AuthSessionData } from "@/lib/apiClient";

export interface AuthContextValue {
  firebaseUser: User | null;
  session: AuthSessionData | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshSession: () => Promise<AuthSessionData | null>;
  /** Lazily loads Firebase Auth (login / /app). No-op when already initialized. */
  ensureFirebase: () => Promise<void>;
  claimInitialAdmin: (bootstrapToken?: string) => Promise<void>;
  requestEmailOtp: (
    email: string,
    options?: AuthOtpOptions
  ) => Promise<{
    deliveryMode: "email" | "dev_preview";
    cooldownSeconds: number;
    devPreviewCode?: string;
  }>;
  verifyEmailOtp: (
    email: string,
    code: string,
    options?: AuthOtpOptions
  ) => Promise<{ isNewUser?: boolean }>;
  requestPhoneOtp: (
    phone: string,
    options?: AuthOtpOptions
  ) => Promise<{
    deliveryMode: "sms" | "dev_preview";
    maskedPhone: string;
    cooldownSeconds: number;
    devPreviewCode?: string;
  }>;
  verifyPhoneOtp: (
    phone: string,
    code: string,
    options?: AuthOtpOptions
  ) => Promise<{ isNewUser?: boolean }>;
  registerWithPassword: (payload: {
    username: string;
    password: string;
    displayName?: string;
  }) => Promise<{ isNewUser?: boolean }>;
  loginWithPassword: (payload: {
    username: string;
    password: string;
  }) => Promise<{ isNewUser?: boolean }>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}

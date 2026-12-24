import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { type User } from "firebase/auth";
import {
  claimFirstAdminApi,
  fetchMySession,
  loginWithPasswordApi,
  registerWithPasswordApi,
  requestEmailOtpApi,
  requestPhoneOtpApi,
  verifyEmailOtpApi,
  verifyPhoneOtpApi,
  type AuthSessionData,
} from "@/lib/apiClient";
import { getMemoryIdToken, setMemoryIdToken } from "@/lib/authTokenStore";
import {
  ensureFirebaseAuth,
  peekFirebaseAuth,
  probePersistedFirebaseSession,
} from "@/lib/firebase";
import { AuthContext } from "./authContextCore";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [session, setSession] = useState<AuthSessionData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadBackendSession = useCallback(async (user: User | null) => {
    if (!user) {
      setMemoryIdToken(null);
      setSession(null);
      setLoading(false);
      return null;
    }
    try {
      const token = await user.getIdToken();
      setMemoryIdToken(token);
      const data = await fetchMySession();
      setSession(data);
      setAuthError(null);
      return data;
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "账号会话校验失败，请重试登录。");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const unsubscribeRef = useRef<(() => void) | null>(null);
  const subscribeRef = useRef<Promise<void> | null>(null);
  /** Bumped on unmount so stale async subscriptions (StrictMode) are discarded. */
  const generationRef = useRef(0);

  /** Loads the Firebase SDK (once) and starts listening to ID-token changes. */
  const ensureFirebase = useCallback((): Promise<void> => {
    if (!subscribeRef.current) {
      const generation = generationRef.current;
      subscribeRef.current = (async () => {
        const { auth } = await ensureFirebaseAuth();
        const { onIdTokenChanged } = await import("firebase/auth");
        if (generation !== generationRef.current) return;
        unsubscribeRef.current = onIdTokenChanged(auth, (user) => {
          setFirebaseUser(user);
          if (user) {
            void loadBackendSession(user);
          } else if (!getMemoryIdToken()) {
            setSession(null);
            setLoading(false);
          }
        });
      })().catch((err) => {
        subscribeRef.current = null;
        throw err;
      });
    }
    return subscribeRef.current;
  }, [loadBackendSession]);

  useEffect(() => {
    let cancelled = false;
    const existingToken = getMemoryIdToken();
    if (existingToken) {
      void fetchMySession()
        .then((data) => {
          if (cancelled) return;
          setSession(data);
          setAuthError(null);
        })
        .catch(() => {
          if (cancelled) return;
          setMemoryIdToken(null);
          setSession(null);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }

    // Marketing pages must not initialize Firebase. Only load it on /app, or when a
    // persisted Firebase session exists that needs restoring.
    const onWorkspaceRoute =
      typeof window !== "undefined" && window.location.pathname.startsWith("/app");
    if (onWorkspaceRoute) {
      void ensureFirebase().catch(() => {
        if (!cancelled && !existingToken) setLoading(false);
      });
    } else {
      void probePersistedFirebaseSession().then((persisted) => {
        if (cancelled) return;
        if (persisted) {
          void ensureFirebase().catch(() => {
            if (!cancelled) setLoading(false);
          });
        } else if (!existingToken) {
          setLoading(false);
        }
      });
    }

    return () => {
      cancelled = true;
      generationRef.current += 1;
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
      subscribeRef.current = null;
    };
  }, [ensureFirebase]);

  const refreshSession = useCallback(async () => {
    const currentUser = peekFirebaseAuth()?.currentUser;
    if (currentUser) {
      return await loadBackendSession(currentUser);
    }
    if (getMemoryIdToken()) {
      try {
        const data = await fetchMySession();
        setSession(data);
        setAuthError(null);
        return data;
      } catch (err) {
        setMemoryIdToken(null);
        setSession(null);
        setAuthError(err instanceof Error ? err.message : "会话已过期，请重新登录。");
        return null;
      }
    }
    setSession(null);
    return null;
  }, [loadBackendSession]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setLoading(true);
    try {
      const [{ auth, googleAuthProvider }, { signInWithPopup }] = await Promise.all([
        ensureFirebaseAuth(),
        import("firebase/auth"),
      ]);
      await ensureFirebase();
      const cred = await signInWithPopup(auth, googleAuthProvider);
      await loadBackendSession(cred.user);
    } catch (err) {
      setLoading(false);
      const rawMsg = err instanceof Error ? err.message : "登录取消或失败";
      const friendlyMsg = rawMsg.includes("unauthorized-domain")
        ? "当前域名尚未在 Firebase 授权域名列表中添加，请先使用账号密码或邮箱验证码登录。"
        : rawMsg;
      if (!rawMsg.includes("popup-closed-by-user")) {
        setAuthError(friendlyMsg);
      }
      throw err instanceof Error ? err : new Error(friendlyMsg);
    }
  }, [ensureFirebase, loadBackendSession]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setMemoryIdToken(null);
    setSession(null);
    const auth = peekFirebaseAuth();
    if (auth) {
      const { signOut } = await import("firebase/auth");
      await signOut(auth);
    }
  }, []);

  const claimInitialAdmin = useCallback(async (bootstrapToken?: string) => {
    await claimFirstAdminApi(bootstrapToken);
    await refreshSession();
  }, [refreshSession]);

  const requestEmailOtp = useCallback(
    async (
      email: string,
      options?: { mode?: "login" | "register" | "auto"; displayName?: string }
    ) => {
      setAuthError(null);
      try {
        const res = await requestEmailOtpApi(email, options);
        return {
          deliveryMode: res.deliveryMode,
          cooldownSeconds: res.cooldownSeconds,
          devPreviewCode: res.devPreviewCode,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "发送邮箱验证码失败";
        setAuthError(msg);
        throw err;
      }
    },
    []
  );

  const verifyEmailOtp = useCallback(
    async (
      email: string,
      code: string,
      options?: { mode?: "login" | "register" | "auto"; displayName?: string }
    ) => {
      setAuthError(null);
      setLoading(true);
      try {
        const res = await verifyEmailOtpApi(email, code, options);
        setMemoryIdToken(res.token);
        const data = await fetchMySession();
        setSession(data);
        setAuthError(null);
        return { isNewUser: res.isNewUser };
      } catch (err) {
        setMemoryIdToken(null);
        const msg = err instanceof Error ? err.message : "验证码校验失败";
        setAuthError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const requestPhoneOtp = useCallback(
    async (
      phone: string,
      options?: { mode?: "login" | "register" | "auto"; displayName?: string }
    ) => {
      setAuthError(null);
      try {
        const res = await requestPhoneOtpApi(phone, options);
        return {
          deliveryMode: res.deliveryMode,
          maskedPhone: res.maskedPhone,
          cooldownSeconds: res.cooldownSeconds,
          devPreviewCode: res.devPreviewCode,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "发送手机验证码失败";
        setAuthError(msg);
        throw err;
      }
    },
    []
  );

  const verifyPhoneOtp = useCallback(
    async (
      phone: string,
      code: string,
      options?: { mode?: "login" | "register" | "auto"; displayName?: string }
    ) => {
      setAuthError(null);
      setLoading(true);
      try {
        const res = await verifyPhoneOtpApi(phone, code, options);
        setMemoryIdToken(res.token);
        const data = await fetchMySession();
        setSession(data);
        setAuthError(null);
        return { isNewUser: res.isNewUser };
      } catch (err) {
        setMemoryIdToken(null);
        const msg = err instanceof Error ? err.message : "手机验证码校验失败";
        setAuthError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const registerWithPassword = useCallback(
    async (payload: { username: string; password: string; displayName?: string }) => {
      setAuthError(null);
      setLoading(true);
      try {
        const res = await registerWithPasswordApi(payload);
        setMemoryIdToken(res.token);
        const data = await fetchMySession();
        setSession(data);
        setAuthError(null);
        return { isNewUser: res.isNewUser };
      } catch (err) {
        setMemoryIdToken(null);
        const msg = err instanceof Error ? err.message : "账号注册失败";
        setAuthError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const loginWithPassword = useCallback(
    async (payload: { username: string; password: string }) => {
      setAuthError(null);
      setLoading(true);
      try {
        const res = await loginWithPasswordApi(payload);
        setMemoryIdToken(res.token);
        const data = await fetchMySession();
        setSession(data);
        setAuthError(null);
        return { isNewUser: res.isNewUser };
      } catch (err) {
        setMemoryIdToken(null);
        const msg = err instanceof Error ? err.message : "账号登录失败";
        setAuthError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        session,
        loading,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signOutUser,
        refreshSession,
        ensureFirebase,
        claimInitialAdmin,
        requestEmailOtp,
        verifyEmailOtp,
        requestPhoneOtp,
        verifyPhoneOtp,
        registerWithPassword,
        loginWithPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

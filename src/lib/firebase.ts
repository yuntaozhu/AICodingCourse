import type { Auth, GoogleAuthProvider } from "firebase/auth";

/**
 * Firebase is loaded lazily: marketing pages never pay for the SDK.
 * It is initialized only when the user starts a login, enters /app, or when a
 * persisted Firebase session already exists in browser storage.
 */
export interface FirebaseAuthBundle {
  auth: Auth;
  googleAuthProvider: GoogleAuthProvider;
}

let bundle: FirebaseAuthBundle | null = null;
let pending: Promise<FirebaseAuthBundle> | null = null;

/** Synchronous access — null until `ensureFirebaseAuth()` has resolved. */
export function peekFirebaseAuth(): Auth | null {
  return bundle?.auth ?? null;
}

export function ensureFirebaseAuth(): Promise<FirebaseAuthBundle> {
  if (bundle) return Promise.resolve(bundle);
  if (!pending) {
    pending = (async () => {
      const [{ initializeApp, getApps, getApp }, authMod, configMod] = await Promise.all([
        import("firebase/app"),
        import("firebase/auth"),
        import("../../firebase-applet-config.json"),
      ]);
      const config = (configMod as { default?: Record<string, string> }).default ?? configMod;
      const app = getApps().length ? getApp() : initializeApp(config as Record<string, string>);
      const next: FirebaseAuthBundle = {
        auth: authMod.getAuth(app),
        googleAuthProvider: new authMod.GoogleAuthProvider(),
      };
      bundle = next;
      return next;
    })().catch((err) => {
      pending = null;
      throw err;
    });
  }
  return pending;
}

/**
 * Probe for a persisted Firebase session (default IndexedDB persistence, or legacy
 * localStorage) without loading the SDK.
 */
export async function probePersistedFirebaseSession(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith("firebase:authUser:")) return true;
    }
  } catch {
    // storage unavailable
  }
  const factory = indexedDB as IDBFactory & { databases?: () => Promise<{ name?: string }[]> };
  if (typeof factory?.databases !== "function") return false;
  try {
    const list = await factory.databases();
    return list.some((d) => d.name === "firebaseLocalStorageDb");
  } catch {
    return false;
  }
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSkillQuest } from '../context/SkillQuestContext';

export interface PiUser {
  uid: string;
  username: string;
}

interface PiSdk {
  init: (options: { version: string; sandbox?: boolean }) => void;
  authenticate: (
    scopes: string[],
    onIncompletePaymentFound: (payment: unknown) => void
  ) => Promise<{ accessToken: string; user: { uid: string; username?: string } }>;
}

declare global {
  interface Window {
    Pi?: PiSdk;
  }
}

interface PiAuthContextValue {
  user: PiUser | null;
  busy: boolean;
  error: string | null;
  isSandboxMode: boolean;
  signIn: () => Promise<PiUser | null>;
  signOut: () => Promise<void>;
}

const PiAuthContext = createContext<PiAuthContextValue | null>(null);

const PI_SANDBOX_ENABLED = import.meta.env.VITE_PI_SANDBOX !== 'false';
let sdkInitialized = false;
let sdkLoadPromise: Promise<PiSdk> | null = null;

function loadPiSdk(): Promise<PiSdk> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Pi SDK requires a browser environment.'));
  }

  if (window.Pi) {
    if (!sdkInitialized) {
      window.Pi.init({ version: '2.0', sandbox: PI_SANDBOX_ENABLED });
      sdkInitialized = true;
    }
    return Promise.resolve(window.Pi);
  }

  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise<PiSdk>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://sdk.minepi.com/pi-sdk.js"]'
    );

    const finalize = () => {
      if (!window.Pi) {
        sdkLoadPromise = null;
        reject(new Error('Pi SDK unavailable. Open SkillQuest inside Pi Browser or Pi Sandbox.'));
        return;
      }
      if (!sdkInitialized) {
        window.Pi.init({ version: '2.0', sandbox: PI_SANDBOX_ENABLED });
        sdkInitialized = true;
      }
      resolve(window.Pi);
    };

    if (existing) {
      existing.addEventListener('load', finalize, { once: true });
      existing.addEventListener(
        'error',
        () => {
          sdkLoadPromise = null;
          reject(new Error('Could not load Pi SDK script.'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://sdk.minepi.com/pi-sdk.js';
    script.async = true;
    script.onload = finalize;
    script.onerror = () => {
      sdkLoadPromise = null;
      reject(new Error('Could not load Pi SDK script.'));
    };
    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export function PiAuthProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useSkillQuest();
  const [user, setUser] = useState<PiUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const hydratePiSession = async () => {
      try {
        const res = await fetch('/api/pi/session', {
          method: 'GET',
          credentials: 'include',
        });
        if (!res.ok || !active) return;
        const payload = (await res.json()) as { user?: PiUser | null };
        if (active && payload.user?.uid && payload.user?.username) {
          setUser(payload.user);
        }
      } catch {
        // Ignore network errors during initial passive check
      }
    };

    void hydratePiSession();
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (): Promise<PiUser | null> => {
    setBusy(true);
    setError(null);
    try {
      const pi = await loadPiSdk();
      const auth = await pi.authenticate(['username'], () => {});
      const verifyRes = await fetch('/api/pi/verify', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'SkillQuest',
        },
        body: JSON.stringify({ accessToken: auth.accessToken }),
      });

      const body = (await verifyRes.json().catch(() => ({}))) as Partial<PiUser> & {
        error?: string;
      };

      if (!verifyRes.ok || !body.uid || !body.username) {
        throw new Error(body.error || 'Server verification for Pi sign-in failed.');
      }

      const verifiedUser: PiUser = {
        uid: body.uid,
        username: body.username,
      };
      setUser(verifiedUser);
      showToast('Connected with Pi Network', `Signed in as @${verifiedUser.username}.`, 'success');
      return verifiedUser;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Pi sign-in failed. Open SkillQuest inside Pi Browser or Pi Sandbox.';
      setError(message);
      showToast('Pi Sign-In Notice', message, 'info');
      return null;
    } finally {
      setBusy(false);
    }
  }, [showToast]);

  const signOut = useCallback(async () => {
    setBusy(true);
    try {
      await fetch('/api/pi/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Requested-With': 'SkillQuest',
        },
      });
    } catch {
      // Clear local state regardless of transient network failure
    } finally {
      setUser(null);
      setError(null);
      setBusy(false);
      showToast('Signed out of Pi', 'Your Pi Network session has been disconnected.', 'info');
    }
  }, [showToast]);

  const value = useMemo<PiAuthContextValue>(
    () => ({
      user,
      busy,
      error,
      isSandboxMode: PI_SANDBOX_ENABLED,
      signIn,
      signOut,
    }),
    [user, busy, error, signIn, signOut]
  );

  return <PiAuthContext.Provider value={value}>{children}</PiAuthContext.Provider>;
}

export function usePiUser(): PiAuthContextValue {
  const ctx = useContext(PiAuthContext);
  if (!ctx) {
    throw new Error('usePiUser must be used within PiAuthProvider');
  }
  return ctx;
}

export function PiSignInButton() {
  const { user, busy, error, signIn, signOut } = usePiUser();

  return (
    <button
      type="button"
      onClick={() => void (user ? signOut() : signIn())}
      disabled={busy}
      title={error ?? (user ? 'Sign out of Pi' : 'Sign in with Pi')}
      className="sq-glass-btn min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs md:text-sm font-medium text-[#F3F4F6] whitespace-nowrap shrink-0 disabled:opacity-60"
    >
      {busy ? (
        'Connecting…'
      ) : user ? (
        `π @${user.username}`
      ) : (
        <>
          <span className="sm:hidden">π Pi</span>
          <span className="hidden sm:inline">π Sign in with Pi</span>
        </>
      )}
    </button>
  );
}

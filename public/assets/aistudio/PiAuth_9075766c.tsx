import { useState } from "react";
import { verifyPiUser } from "./pi.functions";

declare global {
  interface Window {
    Pi?: {
      init: (o: { version: string; sandbox?: boolean }) => void;
      authenticate: (
        scopes: string[],
        onIncompletePaymentFound: (p: unknown) => void,
      ) => Promise<{ accessToken: string; user: { uid: string; username?: string } }>;
    };
  }
}

const KEY = "skillquest.pi.user";
let initialized = false;

function loadSdk(): Promise<NonNullable<Window["Pi"]>> {
  return new Promise((resolve, reject) => {
    const ready = () => {
      if (!window.Pi) return reject(new Error("Pi SDK unavailable"));
      if (!initialized) {
        window.Pi.init({ version: "2.0", sandbox: import.meta.env.DEV });
        initialized = true;
      }
      resolve(window.Pi);
    };
    if (window.Pi) return ready();
    const s = document.createElement("script");
    s.src = "https://sdk.minepi.com/pi-sdk.js";
    s.onload = ready;
    s.onerror = () => reject(new Error("Could not load Pi SDK"));
    document.head.appendChild(s);
  });
}

export function usePiUser() {
  const [user, setUser] = useState<{ uid: string; username: string } | null>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setBusy(true); setError(null);
    try {
      const Pi = await loadSdk();
      const auth = await Pi.authenticate(["username"], () => {});
      const verified = await verifyPiUser({ data: { accessToken: auth.accessToken } });
      localStorage.setItem(KEY, JSON.stringify(verified));
      setUser(verified);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Pi sign-in failed. Open the app in Pi Browser.");
    } finally { setBusy(false); }
  };
  const signOut = () => { localStorage.removeItem(KEY); setUser(null); };
  return { user, busy, error, signIn, signOut };
}

export function PiSignInButton() {
  const { user, busy, error, signIn, signOut } = usePiUser();
  return (
    <button
      type="button"
      onClick={user ? signOut : signIn}
      disabled={busy}
      title={error ?? (user ? "Sign out of Pi" : "Sign in with Pi")}
      className="sq-glass-btn min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs md:text-sm font-medium whitespace-nowrap shrink-0"
    >
      {busy ? "Connecting…" : user ? `π @${user.username}` : "π Sign in with Pi"}
    </button>
  );
}

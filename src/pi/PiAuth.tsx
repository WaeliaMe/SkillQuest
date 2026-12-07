import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { auth } from '../lib/firebase';
import { translateTriOrMulti } from '../lib/languages';
import {
  addNotificationToFirestore,
  createOrCompletePaymentInFirestore,
} from '../services/firestoreSync';
import { useSkillQuest } from '../context/SkillQuestContext';

export interface PiUser {
  uid: string;
  username: string;
}

export interface PiNotificationItem {
  id: string;
  title: string;
  body: string;
  category: 'pi_reward' | 'streak' | 'system';
  createdAt: string;
  read: boolean;
}

export interface PiRewardedAdResult {
  rewarded: boolean;
  adId?: string;
  reason?: string;
}

export type PiBenefitType =
  | 'supporter_badge'
  | 'streak_shield'
  | 'pro_pass'
  | 'wallet_deposit'
  | 'monthly_subscription';

export interface PiPaymentResult {
  success: boolean;
  paymentId?: string;
  txid?: string;
  error?: string;
}

interface PiAdReadyResponse {
  type: string;
  ready: boolean;
}

interface PiRequestAdResponse {
  type: string;
  result: string;
}

interface PiShowAdResponse {
  type: string;
  result:
    | 'AD_REWARDED'
    | 'AD_CLOSED'
    | 'AD_DISPLAY_ERROR'
    | 'AD_NETWORK_ERROR'
    | 'AD_NOT_AVAILABLE'
    | 'ADS_NOT_SUPPORTED'
    | 'USER_UNAUTHENTICATED';
  adId?: string;
}

interface PiIncompletePayment {
  identifier?: string;
  transaction?: { txid?: string };
}

interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: unknown) => void;
}

interface PiSdk {
  init: (options: { version: string; sandbox?: boolean }) => void;
  authenticate: (
    scopes: string[],
    onIncompletePaymentFound: (payment: PiIncompletePayment) => void
  ) => Promise<{ accessToken: string; user: { uid: string; username?: string } }>;
  createPayment?: (
    paymentData: {
      amount: number;
      memo: string;
      metadata: Record<string, unknown>;
    },
    callbacks: PiPaymentCallbacks
  ) => void;
  Ads?: {
    isAdReady: (adType: 'interstitial' | 'rewarded') => Promise<PiAdReadyResponse>;
    requestAd: (adType: 'interstitial' | 'rewarded') => Promise<PiRequestAdResponse>;
    showAd: (adType: 'interstitial' | 'rewarded') => Promise<PiShowAdResponse>;
  };
  nativeFeaturesList?: () => Promise<string[]>;
}

declare global {
  interface Window {
    Pi?: PiSdk;
    __sqPiSdkInitialized?: boolean;
  }
}

interface PiAuthContextValue {
  user: PiUser | null;
  busy: boolean;
  adBusy: boolean;
  paymentBusy: boolean;
  error: string | null;
  isSandboxMode: boolean;
  piSdkAvailable: boolean;
  piApiConfigured: boolean;
  nativeFeatures: string[];
  adsSupported: boolean;
  piNotifications: PiNotificationItem[];
  signIn: () => Promise<PiUser | null>;
  signOut: () => Promise<void>;
  showRewardedAd: (purpose?: 'repair' | 'mining' | 'wallet_bonus') => Promise<PiRewardedAdResult>;
  startPiPayment: (options: {
    amount: number;
    memo: string;
    benefit: PiBenefitType;
  }) => Promise<PiPaymentResult>;
  markPiNotificationsRead: () => void;
  pushPiNotification: (
    title: string,
    body: string,
    category?: PiNotificationItem['category']
  ) => void;
}

const PiAuthContext = createContext<PiAuthContextValue | null>(null);

function detectSandboxMode(): boolean {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const sandboxParam = params.get('sandbox')?.toLowerCase();
    if (sandboxParam === 'true') return true;
    if (sandboxParam === 'false') return false;

    const referrer = (document.referrer || '').toLowerCase();
    const loc = window.location as Location & { ancestorOrigins?: DOMStringList };
    const ancestors = loc.ancestorOrigins ? Array.from(loc.ancestorOrigins).join(' ').toLowerCase() : '';
    if (
      referrer.includes('sandbox.minepi.com') ||
      ancestors.includes('sandbox.minepi.com') ||
      window.location.hostname.includes('sandbox')
    ) {
      return true;
    }
  }
  return import.meta.env.VITE_PI_SANDBOX !== 'false';
}

const PI_SANDBOX_ENABLED = detectSandboxMode();
const PI_NOTIF_STORAGE_KEY = 'skillquest_pi_notifications_v1';
const PI_OAUTH_STATE_KEY = 'sq_pi_oauth_state_v1';
const PI_OAUTH_RETURN_KEY = 'sq_pi_oauth_return_v1';
const PI_OAUTH_CLIENT_ID = (
  import.meta.env.VITE_PI_OAUTH_CLIENT_ID || 'bA4pH6uV7NrotsZNBbT4FOeXgRAs5M_A5-EQkecF29o'
).trim();
let sdkInitialized = false;
let sdkLoadPromise: Promise<PiSdk> | null = null;

function isPiBrowserOrSandboxHost(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = (navigator.userAgent || '').toLowerCase();
  const referrer = (document.referrer || '').toLowerCase();
  const loc = window.location as Location & { ancestorOrigins?: DOMStringList };
  const ancestors = loc.ancestorOrigins ? Array.from(loc.ancestorOrigins).join(' ').toLowerCase() : '';
  return (
    ua.includes('pibrowser') ||
    referrer.includes('minepi.com') ||
    referrer.includes('pinet.com') ||
    ancestors.includes('minepi.com') ||
    ancestors.includes('pinet.com')
  );
}

function generateOAuthState(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function buildPiOAuthAuthorizeUrl(state: string): string {
  const redirectUri = `${window.location.origin}/signin/callback`;
  const params = new URLSearchParams({
    response_type: 'token',
    client_id: PI_OAUTH_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: 'username',
    state,
  });
  return `https://accounts.pinet.com/oauth/authorize?${params.toString()}`;
}

function ensurePiInitialized(pi: PiSdk): PiSdk {
  if (typeof window !== 'undefined' && window.__sqPiSdkInitialized) {
    sdkInitialized = true;
  }
  if (!sdkInitialized) {
    pi.init({ version: '2.0', sandbox: detectSandboxMode() });
    sdkInitialized = true;
    if (typeof window !== 'undefined') {
      window.__sqPiSdkInitialized = true;
    }
  }
  return pi;
}

function loadPiSdk(): Promise<PiSdk> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Pi SDK requires a browser environment.'));
  }

  if (window.Pi) {
    return Promise.resolve(ensurePiInitialized(window.Pi));
  }

  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise<PiSdk>((resolve, reject) => {
    let settled = false;
    let pollTimer: number | null = null;
    let timeoutTimer: number | null = null;

    const cleanup = () => {
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
    };

    const succeed = (pi: PiSdk) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ensurePiInitialized(pi));
    };

    const fail = (msg: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      sdkLoadPromise = null;
      reject(new Error(msg));
    };

    const finalize = () => {
      if (window.Pi) {
        succeed(window.Pi);
      } else {
        fail('Pi SDK unavailable. Open SkillQuest inside Pi Browser or Pi Sandbox.');
      }
    };

    // Poll briefly in case the preloaded <script defer> finished right before listeners attached
    pollTimer = window.setInterval(() => {
      if (window.Pi) {
        succeed(window.Pi);
      }
    }, 100);

    timeoutTimer = window.setTimeout(() => {
      if (window.Pi) {
        succeed(window.Pi);
      } else {
        fail('Could not load Pi SDK script.');
      }
    }, 8000);

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://sdk.minepi.com/pi-sdk.js"]'
    );

    if (existing) {
      existing.addEventListener('load', finalize, { once: true });
      existing.addEventListener(
        'error',
        () => fail('Could not load Pi SDK script.'),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://sdk.minepi.com/pi-sdk.js';
    script.async = true;
    script.onload = finalize;
    script.onerror = () => fail('Could not load Pi SDK script.');
    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export function PiAuthProvider({ children }: { children: React.ReactNode }) {
  const { preferredLanguage, showToast, linkPiAccountHandle } = useSkillQuest();
  const [user, setUser] = useState<PiUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [piApiConfigured, setPiApiConfigured] = useState<boolean>(false);
  const [nativeFeatures, setNativeFeatures] = useState<string[]>([]);
  const [piSdkAvailable, setPiSdkAvailable] = useState<boolean>(
    () => typeof window !== 'undefined' && Boolean(window.Pi)
  );
  const sdkPaymentsAuthenticatedRef = useRef<boolean>(false);
  const [piNotifications, setPiNotifications] = useState<PiNotificationItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(PI_NOTIF_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
    } catch {
      return [];
    }
  });

  const pushPiNotification = useCallback(
    (title: string, body: string, category: PiNotificationItem['category'] = 'pi_reward') => {
      const item: PiNotificationItem = {
        id: `pi-n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title,
        body,
        category,
        createdAt: new Date().toISOString(),
        read: false,
      };
      setPiNotifications((prev) => {
        const next = [item, ...prev].slice(0, 20);
        try {
          window.localStorage.setItem(PI_NOTIF_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota issues
        }
        return next;
      });

      const fbUid = auth.currentUser?.uid;
      if (fbUid && auth.currentUser?.emailVerified) {
        void addNotificationToFirestore(fbUid, {
          title,
          body,
          category,
          read: false,
        }).catch(() => {});
      }
    },
    []
  );

  const markPiNotificationsRead = useCallback(() => {
    setPiNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      try {
        window.localStorage.setItem(PI_NOTIF_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleIncompletePayment = useCallback(async (payment: PiIncompletePayment) => {
    const paymentId = payment?.identifier;
    const txid = payment?.transaction?.txid;
    if (!paymentId || !txid) return;
    try {
      await fetch('/api/pi/payments/complete', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'SkillQuest',
        },
        body: JSON.stringify({ paymentId, txid }),
      });
    } catch {
      // Passive recovery best-effort
    }
  }, []);

  useEffect(() => {
    let active = true;

    const verifyPiAccessToken = async (accessToken: string): Promise<PiUser> => {
      const verifyRes = await fetch('/api/pi/verify', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'SkillQuest',
        },
        body: JSON.stringify({ accessToken }),
      });

      const body = (await verifyRes.json().catch(() => ({}))) as Partial<PiUser> & {
        error?: string;
      };

      if (!verifyRes.ok || !body.uid || !body.username) {
        throw new Error(
          body.error || `Server verification for Pi sign-in failed (HTTP ${verifyRes.status}).`
        );
      }

      return {
        uid: body.uid,
        username: body.username,
      };
    };

    const handleOAuthCallbackIfPresent = async (): Promise<boolean> => {
      if (typeof window === 'undefined') return false;
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const queryParams = new URLSearchParams(window.location.search);
      const isCallbackPath = window.location.pathname.replace(/\/+$/, '') === '/signin/callback';
      const accessToken = hashParams.get('access_token') || queryParams.get('access_token');
      const oauthError = hashParams.get('error') || queryParams.get('error');
      const oauthErrorDesc =
        hashParams.get('error_description') || queryParams.get('error_description');
      const returnedState = hashParams.get('state') || queryParams.get('state');

      if (!isCallbackPath && !accessToken && !oauthError) {
        return false;
      }

      let returnPath = '/';
      let expectedState: string | null = null;
      try {
        expectedState = window.sessionStorage.getItem(PI_OAUTH_STATE_KEY);
        const savedReturn = window.sessionStorage.getItem(PI_OAUTH_RETURN_KEY);
        if (savedReturn && savedReturn.startsWith('/')) {
          returnPath = savedReturn;
        }
        window.sessionStorage.removeItem(PI_OAUTH_STATE_KEY);
        window.sessionStorage.removeItem(PI_OAUTH_RETURN_KEY);
      } catch {
        // Ignore storage restrictions
      }

      const cleanUrl = () => {
        try {
          window.history.replaceState({}, document.title, returnPath || '/');
        } catch {
          // Ignore history error
        }
      };

      if (oauthError) {
        cleanUrl();
        const message = oauthErrorDesc || `Pi Sign-In cancelled (${oauthError}).`;
        if (active) {
          setError(message);
          showToast('Pi Sign-In', message, 'info');
        }
        return true;
      }

      if (!accessToken) {
        if (isCallbackPath) cleanUrl();
        return false;
      }

      if (expectedState && returnedState !== expectedState) {
        cleanUrl();
        const message = 'Pi Sign-In state mismatch. Please try signing in again.';
        if (active) {
          setError(message);
          showToast('Pi Sign-In', message, 'info');
        }
        return true;
      }

      cleanUrl();
      if (active) setBusy(true);
      try {
        const verifiedUser = await verifyPiAccessToken(accessToken);
        if (!active) return true;
        setUser(verifiedUser);
        linkPiAccountHandle(verifiedUser.username);
        const title = translateTriOrMulti(preferredLanguage, {
          en: 'Connected with Pi Network',
          ar: 'تم الاتصال بشبكة Pi',
          fr: 'Connecté avec Pi Network',
          es: 'Conectado con Pi Network',
          de: 'Mit Pi Network verbunden',
          tr: 'Pi Network ile bağlanıldı',
        });
        showToast(title, `@${verifiedUser.username}`, 'success');
        pushPiNotification(
          title,
          translateTriOrMulti(preferredLanguage, {
            en: `Signed in via Pi Sign-In as @${verifiedUser.username}.`,
            ar: `تم تسجيل الدخول عبر Pi Sign-In بالحساب @${verifiedUser.username}.`,
            fr: `Connecté via Pi Sign-In en tant que @${verifiedUser.username}.`,
            es: `Conectado mediante Pi Sign-In como @${verifiedUser.username}.`,
            de: `Über Pi Sign-In als @${verifiedUser.username} angemeldet.`,
            tr: `Pi Sign-In ile @${verifiedUser.username} olarak giriş yapıldı.`,
          }),
          'system'
        );
      } catch (err) {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Pi Sign-In verification failed.';
          setError(msg);
          showToast('Pi Sign-In', msg, 'info');
        }
      } finally {
        if (active) setBusy(false);
      }
      return true;
    };

    const hydratePiSession = async () => {
      const handledCallback = await handleOAuthCallbackIfPresent();
      if (handledCallback || !active) return;

      try {
        const res = await fetch('/api/pi/status', {
          method: 'GET',
          credentials: 'include',
        });
        if (!res.ok || !active) return;
        const payload = (await res.json()) as {
          user?: PiUser | null;
          piApiConfigured?: boolean;
        };
        if (active) {
          setPiApiConfigured(Boolean(payload.piApiConfigured));
        }
        if (active && payload.user?.uid && payload.user?.username) {
          setUser(payload.user);
          linkPiAccountHandle(payload.user.username);
        }
      } catch {
        // Ignore passive check errors
      }
    };

    void hydratePiSession();
    void loadPiSdk()
      .then(async (pi) => {
        if (!active) return;
        setPiSdkAvailable(true);
        if (typeof pi.nativeFeaturesList === 'function') {
          try {
            const features = await pi.nativeFeaturesList();
            if (active && Array.isArray(features)) {
              setNativeFeatures(features);
            }
          } catch {
            // Native features detection unavailable outside Pi Browser
          }
        }
      })
      .catch(() => {
        if (active) setPiSdkAvailable(false);
      });

    return () => {
      active = false;
    };
  }, [linkPiAccountHandle, preferredLanguage, pushPiNotification, showToast]);

  const startOAuthImplicitSignIn = useCallback((): boolean => {
    if (typeof window === 'undefined' || !PI_OAUTH_CLIENT_ID) return false;
    if (window.self !== window.top) {
      const msg = translateTriOrMulti(preferredLanguage, {
        en: 'Open the direct app URL or Pi Browser to complete Pi Sign-In.',
        ar: 'افتح رابط التطبيق مباشرة أو داخل متصفح Pi لإتمام تسجيل الدخول بـ Pi.',
        fr: 'Ouvrez l’URL directe ou Pi Browser pour terminer Pi Sign-In.',
        es: 'Abre la URL directa o Pi Browser para completar Pi Sign-In.',
        de: 'Öffne die direkte App-URL oder den Pi Browser für Pi Sign-In.',
        tr: 'Pi Sign-In için doğrudan uygulama bağlantısını veya Pi Browser’ı açın.',
      });
      setError(msg);
      showToast('Pi Sign-In', msg, 'info');
      return false;
    }

    const state = generateOAuthState();
    try {
      window.sessionStorage.setItem(PI_OAUTH_STATE_KEY, state);
      const currentRelative = `${window.location.pathname}${window.location.search}`;
      window.sessionStorage.setItem(
        PI_OAUTH_RETURN_KEY,
        currentRelative && currentRelative !== '/signin/callback' ? currentRelative : '/'
      );
    } catch {
      // Proceed even if sessionStorage is restricted
    }

    window.location.assign(buildPiOAuthAuthorizeUrl(state));
    return true;
  }, [preferredLanguage, showToast]);

  const signIn = useCallback(async (): Promise<PiUser | null> => {
    setBusy(true);
    setError(null);
    try {
      if (!isPiBrowserOrSandboxHost()) {
        startOAuthImplicitSignIn();
        return null;
      }

      const pi = await loadPiSdk();
      setPiSdkAvailable(true);

      let authRes;
      try {
        authRes = await pi.authenticate(['username', 'payments'], handleIncompletePayment);
        sdkPaymentsAuthenticatedRef.current = true;
      } catch (scopeErr) {
        const scopeMsg =
          scopeErr instanceof Error ? scopeErr.message.toLowerCase() : String(scopeErr || '').toLowerCase();
        if (scopeMsg.includes('payment') || scopeMsg.includes('scope')) {
          authRes = await pi.authenticate(['username'], handleIncompletePayment);
          sdkPaymentsAuthenticatedRef.current = false;
        } else {
          throw scopeErr;
        }
      }

      const verifyRes = await fetch('/api/pi/verify', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'SkillQuest',
        },
        body: JSON.stringify({ accessToken: authRes.accessToken }),
      });

      const body = (await verifyRes.json().catch(() => ({}))) as Partial<PiUser> & {
        error?: string;
      };

      if (!verifyRes.ok || !body.uid || !body.username) {
        throw new Error(
          body.error || `Server verification for Pi sign-in failed (HTTP ${verifyRes.status}).`
        );
      }

      const verifiedUser: PiUser = {
        uid: body.uid,
        username: body.username,
      };
      setUser(verifiedUser);
      linkPiAccountHandle(verifiedUser.username);

      const title = translateTriOrMulti(preferredLanguage, {
        en: 'Connected with Pi Network',
        ar: 'تم الاتصال بشبكة Pi',
        fr: 'Connecté avec Pi Network',
        es: 'Conectado con Pi Network',
        de: 'Mit Pi Network verbunden',
        tr: 'Pi Network ile bağlanıldı',
      });
      const desc = `@${verifiedUser.username}`;
      showToast(title, desc, 'success');
      pushPiNotification(
        title,
        translateTriOrMulti(preferredLanguage, {
          en: `Signed in via Pi Network as @${verifiedUser.username}.`,
          ar: `تم تسجيل الدخول عبر Pi Network بالحساب @${verifiedUser.username}.`,
          fr: `Connecté via Pi Network en tant que @${verifiedUser.username}.`,
          es: `Conectado mediante Pi Network como @${verifiedUser.username}.`,
          de: `Über Pi Network als @${verifiedUser.username} angemeldet.`,
          tr: `Pi Network ile @${verifiedUser.username} olarak giriş yapıldı.`,
        }),
        'system'
      );
      return verifiedUser;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Pi sign-in failed. Open SkillQuest inside Pi Browser or Pi Sandbox.';
      setError(message);
      showToast('Pi Network', message, 'info');
      return null;
    } finally {
      setBusy(false);
    }
  }, [
    handleIncompletePayment,
    linkPiAccountHandle,
    preferredLanguage,
    pushPiNotification,
    showToast,
    startOAuthImplicitSignIn,
  ]);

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
      // Ignore transient failure
    } finally {
      sdkPaymentsAuthenticatedRef.current = false;
      setUser(null);
      setError(null);
      setBusy(false);
      showToast('Pi Session Ended', 'Your Pi Network session has been disconnected.', 'info');
    }
  }, [showToast]);

  const showRewardedAd = useCallback(
    async (
      purpose: 'repair' | 'mining' | 'wallet_bonus' = 'repair'
    ): Promise<PiRewardedAdResult> => {
      const isMining = purpose === 'mining';
      const isWalletBonus = purpose === 'wallet_bonus';
      setAdBusy(true);
      try {
        const pi = await loadPiSdk();
        if (!pi.Ads || typeof pi.Ads.showAd !== 'function') {
          return {
            rewarded: false,
            reason: translateTriOrMulti(preferredLanguage, {
              en: 'Open SkillQuest inside Pi Browser to complete verification.',
              ar: 'افتح التطبيق داخل متصفح Pi Browser لإتمام هذا الإجراء.',
              fr: 'Ouvrez SkillQuest dans Pi Browser pour valider.',
              es: 'Abre SkillQuest dentro de Pi Browser para validar.',
              de: 'Öffne SkillQuest im Pi Browser, um fortzufahren.',
              tr: 'Doğrulamayı tamamlamak için SkillQuest’i Pi Browser içinde açın.',
            }),
          };
        }

        const readyState = await pi.Ads.isAdReady('rewarded');
        if (!readyState.ready) {
          const reqRes = await pi.Ads.requestAd('rewarded');
          if (reqRes.result !== 'AD_LOADED') {
            return {
              rewarded: false,
              reason: translateTriOrMulti(preferredLanguage, {
                en: 'Reward session is not available right now. Please try again shortly.',
                ar: 'جلسة التحقق غير متاحة حالياً، حاول مرة أخرى بعد قليل.',
                fr: 'Session temporairement indisponible, réessayez dans un instant.',
                es: 'Sesión no disponible ahora mismo. Inténtalo en un momento.',
                de: 'Sitzung derzeit nicht verfügbar. Bitte gleich erneut versuchen.',
                tr: 'Şu anda uygun oturum yok. Lütfen biraz sonra tekrar deneyin.',
              }),
            };
          }
        }

        const showRes = await pi.Ads.showAd('rewarded');
        if (showRes.result !== 'AD_REWARDED') {
          return {
            rewarded: false,
            reason:
              showRes.result === 'AD_CLOSED'
                ? isMining
                  ? translateTriOrMulti(preferredLanguage, {
                      en: 'Complete the full session to claim your daily yield.',
                      ar: 'يرجى إكمال الجلسة لاستلام المكافأة اليومية.',
                      fr: 'Terminez la session complète pour réclamer la récompense.',
                      es: 'Completa la sesión para reclamar tu recompensa diaria.',
                      de: 'Schließe die Sitzung vollständig ab, um die Belohnung zu erhalten.',
                      tr: 'Günlük ödülü almak için oturumu tamamlayın.',
                    })
                  : translateTriOrMulti(preferredLanguage, {
                      en: 'Complete the full session to repair the missed day.',
                      ar: 'يرجى إكمال الجلسة لإصلاح اليوم الفائت.',
                      fr: 'Terminez la session complète pour réparer le jour manqué.',
                      es: 'Completa la sesión para reparar el día perdido.',
                      de: 'Schließe die Sitzung ab, um den Tag zu retten.',
                      tr: 'Kaçırılan günü onarmak için oturumu tamamlayın.',
                    })
                : `Session status: ${showRes.result}`,
          };
        }

        if (showRes.adId) {
          await fetch('/api/pi/ads/verify', {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'X-Requested-With': 'SkillQuest',
            },
            body: JSON.stringify({ adId: showRes.adId }),
          }).catch(() => {});
        }

        pushPiNotification(
          translateTriOrMulti(preferredLanguage, {
            en: isWalletBonus
              ? 'Wallet Bonus Credited'
              : isMining
                ? 'SQT Balance Credited'
                : 'Streak Day Repaired',
            ar: isWalletBonus
              ? 'تمت إضافة مكافأة المحفظة'
              : isMining
                ? 'تم تأكيد مكافأة SQT'
                : 'تم إصلاح اليوم الفائت بنجاح',
            fr: isWalletBonus
              ? 'Bonus Portefeuille crédité'
              : isMining
                ? 'Solde SQT crédité'
                : 'Jour de série réparé',
            es: isWalletBonus
              ? 'Bono de Billetera acreditado'
              : isMining
                ? 'Saldo SQT acreditado'
                : 'Día de racha reparado',
            de: isWalletBonus
              ? 'Wallet-Bonus gutgeschrieben'
              : isMining
                ? 'SQT-Guthaben bestätigt'
                : 'Serientag wiederhergestellt',
            tr: isWalletBonus
              ? 'Cüzdan Bonusu Eklendi'
              : isMining
                ? 'SQT Bakiyesi Onaylandı'
                : 'Seri Günü Onarıldı',
          }),
          isWalletBonus
            ? translateTriOrMulti(preferredLanguage, {
                en: 'Test-Pi bonus credited to your wallet.',
                ar: 'تمت إضافة مكافأة Test-Pi إلى محفظتك.',
                fr: 'Bonus Test-Pi crédité sur votre portefeuille.',
                es: 'Bono Test-Pi acreditado en tu billetera.',
                de: 'Test-Pi-Bonus gutgeschrieben.',
                tr: 'Test-Pi bonusu cüzdanına eklendi.',
              })
            : isMining
              ? translateTriOrMulti(preferredLanguage, {
                  en: 'Your SQT balance has been updated.',
                  ar: 'تم تحديث رصيد SQT في محفظتك.',
                  fr: 'Votre solde SQT a été mis à jour.',
                  es: 'Tu saldo SQT ha sido actualizado.',
                  de: 'Dein SQT-Bestand wurde aktualisiert.',
                  tr: 'SQT bakiyen güncellendi.',
                })
              : translateTriOrMulti(preferredLanguage, {
                  en: 'Your streak day repair has been credited.',
                  ar: 'تم إصلاح اليوم الفائت وإضافة مكافأة السلسلة.',
                  fr: 'Votre jour de série manqué a été réparé.',
                  es: 'Tu día de racha perdido ha sido reparado.',
                  de: 'Dein verpasster Tag wurde wiederhergestellt.',
                  tr: 'Kaçırılan seri günün başarıyla onarıldı.',
                }),
          isMining || isWalletBonus ? 'pi_reward' : 'streak'
        );

        return { rewarded: true, adId: showRes.adId };
    } catch (err) {
      return {
        rewarded: false,
        reason:
          err instanceof Error
            ? err.message
            : 'Unable to verify reward session outside Pi Browser.',
      };
    } finally {
      setAdBusy(false);
    }
  }, [preferredLanguage, pushPiNotification]);

  const startPiPayment = useCallback(
    async ({
      amount,
      memo,
      benefit,
    }: {
      amount: number;
      memo: string;
      benefit: PiBenefitType;
    }): Promise<PiPaymentResult> => {
      setPaymentBusy(true);
      try {
        if (!isPiBrowserOrSandboxHost()) {
          return {
            success: false,
            error: translateTriOrMulti(preferredLanguage, {
              en: 'Open SkillQuest inside Pi Browser or Pi Sandbox to approve Test-Pi payments with your Pi Wallet.',
              ar: 'افتح التطبيق داخل متصفح Pi Browser أو Pi Sandbox لتأكيد الدفع عبر محفظة Pi والبصمة.',
              fr: 'Ouvrez SkillQuest dans Pi Browser ou Pi Sandbox pour valider le paiement Test-Pi.',
              es: 'Abre SkillQuest en Pi Browser o Pi Sandbox para aprobar pagos Test-Pi.',
              de: 'Öffne SkillQuest im Pi Browser oder Pi Sandbox, um Test-Pi-Zahlungen zu bestätigen.',
              tr: 'Test-Pi ödemelerini onaylamak için SkillQuest’i Pi Browser veya Pi Sandbox içinde açın.',
            }),
          };
        }

        const pi = await loadPiSdk();
        if (typeof pi.createPayment !== 'function') {
          return {
            success: false,
            error: translateTriOrMulti(preferredLanguage, {
              en: 'Pi Payments require Pi Browser or Pi Sandbox.',
              ar: 'تتطلب مدفوعات Pi فتح التطبيق في Pi Browser.',
              fr: 'Les paiements Pi nécessitent Pi Browser.',
              es: 'Los pagos Pi requieren Pi Browser.',
              de: 'Pi-Zahlungen erfordern den Pi Browser.',
              tr: 'Pi ödemeleri için Pi Browser gereklidir.',
            }),
          };
        }

        let activeUser = user;
        if (!activeUser || !sdkPaymentsAuthenticatedRef.current) {
          const authRes = await pi.authenticate(['username', 'payments'], handleIncompletePayment);
          sdkPaymentsAuthenticatedRef.current = true;
          if (!activeUser || authRes.accessToken) {
            const verifyRes = await fetch('/api/pi/verify', {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'SkillQuest',
              },
              body: JSON.stringify({ accessToken: authRes.accessToken }),
            });
            const verifiedBody = (await verifyRes.json().catch(() => ({}))) as Partial<PiUser> & {
              error?: string;
            };
            if (!verifyRes.ok || !verifiedBody.uid || !verifiedBody.username) {
              return {
                success: false,
                error:
                  verifiedBody.error ||
                  `Server verification for Pi payment failed (HTTP ${verifyRes.status}).`,
              };
            }
            activeUser = {
              uid: verifiedBody.uid,
              username: verifiedBody.username,
            };
            setUser(activeUser);
            linkPiAccountHandle(activeUser.username);
          }
        }

        if (!activeUser) {
          return { success: false, error: 'Sign in with Pi Network first.' };
        }

        return await new Promise<PiPaymentResult>((resolve) => {
          let settled = false;
          const finish = (res: PiPaymentResult) => {
            if (!settled) {
              settled = true;
              resolve(res);
            }
          };

          pi.createPayment!(
            {
              amount,
              memo,
              metadata: { benefit, uid: activeUser.uid },
            },
            {
              onReadyForServerApproval: async (paymentId) => {
                try {
                  const fbUid = auth.currentUser?.uid;
                  if (fbUid && auth.currentUser?.emailVerified) {
                    void createOrCompletePaymentInFirestore(fbUid, {
                      paymentId,
                      amountPi: amount,
                      memo,
                      status: 'pending',
                      benefit,
                    }).catch(() => {});
                  }
                  const approveRes = await fetch('/api/pi/payments/approve', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                      'Content-Type': 'application/json',
                      'X-Requested-With': 'SkillQuest',
                    },
                    body: JSON.stringify({ paymentId }),
                  });
                  if (!approveRes.ok) {
                    const errBody = (await approveRes.json().catch(() => ({}))) as { error?: string };
                    finish({
                      success: false,
                      paymentId,
                      error:
                        errBody.error ||
                        `Server payment approval failed (HTTP ${approveRes.status}).`,
                    });
                  }
                } catch (approveErr) {
                  finish({
                    success: false,
                    paymentId,
                    error:
                      approveErr instanceof Error
                        ? approveErr.message
                        : 'Server payment approval network error.',
                  });
                }
              },
              onReadyForServerCompletion: async (paymentId, txid) => {
                try {
                  const completeRes = await fetch('/api/pi/payments/complete', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                      'Content-Type': 'application/json',
                      'X-Requested-With': 'SkillQuest',
                    },
                    body: JSON.stringify({ paymentId, txid }),
                  });
                  const fbUid = auth.currentUser?.uid;
                  if (completeRes.ok) {
                    if (fbUid && auth.currentUser?.emailVerified) {
                      void createOrCompletePaymentInFirestore(fbUid, {
                        paymentId,
                        amountPi: amount,
                        memo,
                        status: 'completed',
                        txid,
                        benefit,
                      }).catch(() => {});
                    }
                    pushPiNotification(
                      'Pi Payment Completed',
                      `${memo} (${amount} π)`,
                      'pi_reward'
                    );
                    finish({ success: true, paymentId, txid });
                  } else {
                    const errBody = (await completeRes.json().catch(() => ({}))) as {
                      error?: string;
                    };
                    finish({
                      success: false,
                      paymentId,
                      txid,
                      error:
                        errBody.error ||
                        `Server payment completion failed (HTTP ${completeRes.status}).`,
                    });
                  }
                } catch (completeErr) {
                  finish({
                    success: false,
                    paymentId,
                    txid,
                    error:
                      completeErr instanceof Error
                        ? completeErr.message
                        : 'Server payment completion network error.',
                  });
                }
              },
              onCancel: (paymentId) => {
                const fbUid = auth.currentUser?.uid;
                if (fbUid && auth.currentUser?.emailVerified) {
                  void createOrCompletePaymentInFirestore(fbUid, {
                    paymentId,
                    amountPi: amount,
                    memo,
                    status: 'cancelled',
                    benefit,
                  }).catch(() => {});
                }
                finish({ success: false, paymentId, error: 'Payment was cancelled.' });
              },
              onError: (err) => {
                finish({
                  success: false,
                  error: err?.message || 'Pi payment encountered an error.',
                });
              },
            }
          );
        });
      } catch (err) {
        return {
          success: false,
          error:
            err instanceof Error
              ? err.message
              : 'Pi payment could not be initiated.',
        };
      } finally {
        setPaymentBusy(false);
      }
    },
    [handleIncompletePayment, linkPiAccountHandle, preferredLanguage, pushPiNotification, user]
  );

  const adsSupported = useMemo(
    () =>
      nativeFeatures.includes('ad_network') ||
      (piSdkAvailable && typeof window !== 'undefined' && Boolean(window.Pi?.Ads)),
    [nativeFeatures, piSdkAvailable]
  );

  const value = useMemo<PiAuthContextValue>(
    () => ({
      user,
      busy,
      adBusy,
      paymentBusy,
      error,
      isSandboxMode: PI_SANDBOX_ENABLED,
      piSdkAvailable,
      piApiConfigured,
      nativeFeatures,
      adsSupported,
      piNotifications,
      signIn,
      signOut,
      showRewardedAd,
      startPiPayment,
      markPiNotificationsRead,
      pushPiNotification,
    }),
    [
      user,
      busy,
      adBusy,
      paymentBusy,
      error,
      piSdkAvailable,
      piApiConfigured,
      nativeFeatures,
      adsSupported,
      piNotifications,
      signIn,
      signOut,
      showRewardedAd,
      startPiPayment,
      markPiNotificationsRead,
      pushPiNotification,
    ]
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
  const { preferredLanguage } = useSkillQuest();

  const labelConnect = translateTriOrMulti(preferredLanguage, {
    en: 'Sign in with Pi',
    ar: 'دخول Pi',
    fr: 'Pi Network',
    es: 'Entrar con Pi',
    de: 'Pi-Login',
    tr: 'Pi Giriş',
  });

  return (
    <button
      type="button"
      onClick={() => void (user ? signOut() : signIn())}
      disabled={busy}
      title={error ?? (user ? `π @${user.username}` : labelConnect)}
      className="min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/12 hover:bg-[#F59E0B]/20 text-xs md:text-sm font-semibold text-[#FDE68A] whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
    >
      <span className="font-display font-bold text-[#FBBF24]">π</span>
      {busy ? (
        <span>…</span>
      ) : user ? (
        <span className="font-mono-num">@{user.username}</span>
      ) : (
        <>
          <span className="sm:hidden">Pi</span>
          <span className="hidden sm:inline">{labelConnect}</span>
        </>
      )}
    </button>
  );
}

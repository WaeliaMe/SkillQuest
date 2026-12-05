import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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

export type PiBenefitType = 'supporter_badge' | 'streak_shield' | 'pro_pass';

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
  piNotifications: PiNotificationItem[];
  signIn: () => Promise<PiUser | null>;
  signOut: () => Promise<void>;
  showRewardedAd: (purpose?: 'repair' | 'mining') => Promise<PiRewardedAdResult>;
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

const PI_SANDBOX_ENABLED = import.meta.env.VITE_PI_SANDBOX !== 'false';
const PI_NOTIF_STORAGE_KEY = 'skillquest_pi_notifications_v1';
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
  const { preferredLanguage, showToast, linkPiAccountHandle } = useSkillQuest();
  const [user, setUser] = useState<PiUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [adBusy, setAdBusy] = useState(false);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [piSdkAvailable, setPiSdkAvailable] = useState<boolean>(
    () => typeof window !== 'undefined' && Boolean(window.Pi)
  );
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
          linkPiAccountHandle(payload.user.username);
        }
      } catch {
        // Ignore passive check errors
      }
    };

    void hydratePiSession();
    void loadPiSdk()
      .then(() => {
        if (active) setPiSdkAvailable(true);
      })
      .catch(() => {
        if (active) setPiSdkAvailable(false);
      });

    return () => {
      active = false;
    };
  }, [linkPiAccountHandle]);

  const signIn = useCallback(async (): Promise<PiUser | null> => {
    setBusy(true);
    setError(null);
    try {
      const pi = await loadPiSdk();
      setPiSdkAvailable(true);

      let authRes;
      try {
        authRes = await pi.authenticate(['username', 'payments'], handleIncompletePayment);
      } catch {
        authRes = await pi.authenticate(['username'], handleIncompletePayment);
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
        throw new Error(body.error || 'Server verification for Pi sign-in failed.');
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
  }, [handleIncompletePayment, linkPiAccountHandle, preferredLanguage, pushPiNotification, showToast]);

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
      setUser(null);
      setError(null);
      setBusy(false);
      showToast('Pi Session Ended', 'Your Pi Network session has been disconnected.', 'info');
    }
  }, [showToast]);

  const showRewardedAd = useCallback(
    async (purpose: 'repair' | 'mining' = 'repair'): Promise<PiRewardedAdResult> => {
      const isMining = purpose === 'mining';
      setAdBusy(true);
      try {
        const pi = await loadPiSdk();
        if (!pi.Ads || typeof pi.Ads.showAd !== 'function') {
          return {
            rewarded: false,
            reason: translateTriOrMulti(preferredLanguage, {
              en: 'Pi Ads requires opening SkillQuest inside Pi Browser.',
              ar: 'يتطلب عرض إعلانات Pi فتح التطبيق داخل متصفح Pi Browser.',
              fr: 'Pi Ads nécessite d’ouvrir SkillQuest dans Pi Browser.',
              es: 'Pi Ads requiere abrir SkillQuest dentro de Pi Browser.',
              de: 'Pi Ads erfordert das Öffnen in Pi Browser.',
              tr: 'Pi Ads için uygulamayı Pi Browser içinde açmanız gerekir.',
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
                en: 'No rewarded Pi ad is currently available. Please try again in a moment.',
                ar: 'لا يتوفر إعلان Pi حالياً، حاول مرة أخرى بعد قليل.',
                fr: 'Aucune publicité Pi disponible pour le moment.',
                es: 'No hay anuncios Pi disponibles ahora mismo.',
                de: 'Derzeit ist keine Pi-Anzeige verfügbar.',
                tr: 'Şu anda uygun Pi reklamı yok.',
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
                      en: 'Watch the full Pi ad to claim today’s SQT mining yield.',
                      ar: 'يرجى إكمال مشاهدة إعلان Pi لاستلام عائد تعدين SQT اليومي.',
                      fr: 'Regardez la publicité jusqu’au bout pour réclamer vos SQT minés.',
                      es: 'Mira el anuncio completo para reclamar tu minado diario de SQT.',
                      de: 'Sieh dir die Anzeige vollständig an, um dein tägliches SQT-Mining zu erhalten.',
                      tr: 'Günlük SQT madenciliği ödülünü almak için reklamı sonuna kadar izleyin.',
                    })
                  : translateTriOrMulti(preferredLanguage, {
                      en: 'Watch the full Pi ad to unlock the missed-day repair.',
                      ar: 'يرجى إكمال مشاهدة إعلان Pi لإصلاح اليوم الفائت.',
                      fr: 'Regardez la publicité jusqu’au bout pour réparer le jour manqué.',
                      es: 'Mira el anuncio completo para reparar el día perdido.',
                      de: 'Sieh dir die Anzeige vollständig an, um den Tag zu reparieren.',
                      tr: 'Kaçırılan günü onarmak için reklamı sonuna kadar izleyin.',
                    })
                : `Pi Ad status: ${showRes.result}`,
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
            en: isMining ? 'SQT Daily Mining Rewarded' : 'Pi Ad Reward Unlocked',
            ar: isMining ? 'تم تأكيد مكافأة تعدين SQT' : 'تم تفعيل مكافأة إعلان Pi',
            fr: isMining ? 'Minage SQT récompensé' : 'Récompense Pi Ad débloquée',
            es: isMining ? 'Minado diario SQT recompensado' : 'Recompensa de anuncio Pi desbloqueada',
            de: isMining ? 'Tägliches SQT-Mining bestätigt' : 'Pi-Anzeigenbelohnung freigeschaltet',
            tr: isMining ? 'Günlük SQT Madenciliği Onaylandı' : 'Pi Reklam Ödülü Açıldı',
          }),
          isMining
            ? translateTriOrMulti(preferredLanguage, {
                en: 'Pi Ad verified! Your daily SQT mining yield has been credited.',
                ar: 'تم التحقق من إعلان Pi وإضافة عائد تعدين SQT اليومي إلى رصيدك.',
                fr: 'Publicité Pi vérifiée ! Vos SQT minés du jour ont été crédités.',
                es: 'Anuncio Pi verificado. Tu minado diario de SQT ha sido acreditado.',
                de: 'Pi-Anzeige bestätigt! Dein täglicher SQT-Ertrag wurde gutgeschrieben.',
                tr: 'Pi Reklamı doğrulandı! Günlük SQT kazancın hesabına eklendi.',
              })
            : translateTriOrMulti(preferredLanguage, {
                en: 'Your streak day repair has been credited.',
                ar: 'تم إصلاح اليوم الفائت وإضافة مكافأة السلسلة.',
                fr: 'Votre jour de série manqué a été réparé.',
                es: 'Tu día de racha perdido ha sido reparado.',
                de: 'Dein verpasster Tag wurde wiederhergestellt.',
                tr: 'Kaçırılan seri günün başarıyla onarıldı.',
              }),
          isMining ? 'pi_reward' : 'streak'
        );

        return { rewarded: true, adId: showRes.adId };
    } catch (err) {
      return {
        rewarded: false,
        reason:
          err instanceof Error
            ? err.message
            : 'Unable to load Pi Rewarded Ad outside Pi Browser.',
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
        const activeUser = user ?? (await signIn());
        if (!activeUser) {
          return { success: false, error: 'Sign in with Pi Network first.' };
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
                    error: errBody.error || 'Server payment approval failed.',
                  });
                }
              },
              onReadyForServerCompletion: async (paymentId, txid) => {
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
                    error: errBody.error || 'Server payment completion failed.',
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
      } finally {
        setPaymentBusy(false);
      }
    },
    [preferredLanguage, pushPiNotification, signIn, user]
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

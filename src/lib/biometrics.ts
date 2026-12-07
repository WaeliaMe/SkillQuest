const BIOMETRIC_CRED_ID_KEY = 'sq_biometric_cred_id_v1';
const BIOMETRIC_ENABLED_KEY = 'sq_biometric_enabled_v1';

function toBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomChallenge(length = 32): Uint8Array {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytes;
}

export async function isDeviceBiometricAvailable(): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !window.isSecureContext ||
    typeof window.PublicKeyCredential === 'undefined' ||
    typeof navigator === 'undefined' ||
    !navigator.credentials?.create ||
    !navigator.credentials?.get
  ) {
    return false;
  }
  try {
    if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return true;
  } catch {
    return false;
  }
}

export function getStoredBiometricCredentialId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(BIOMETRIC_CRED_ID_KEY);
  } catch {
    return null;
  }
}

export function isDeviceBiometricEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.localStorage.getItem(BIOMETRIC_ENABLED_KEY) === 'true' &&
      Boolean(window.localStorage.getItem(BIOMETRIC_CRED_ID_KEY))
    );
  } catch {
    return false;
  }
}

export function disableDeviceBiometric(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BIOMETRIC_ENABLED_KEY, 'false');
  } catch {
    // Ignore storage errors
  }
}

export async function registerDeviceBiometric(accountLabel: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  const available = await isDeviceBiometricAvailable();
  if (!available) {
    return {
      ok: false,
      error: 'Device biometric authentication is not available in this browser context.',
    };
  }

  try {
    const cleanLabel = (accountLabel || 'pioneer').trim().slice(0, 64);
    const userId = new TextEncoder().encode(`sq:${cleanLabel}`).slice(0, 32);
    const challenge = randomChallenge(32);

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge: challenge as unknown as BufferSource,
        rp: {
          name: 'SkillQuest',
          id: window.location.hostname,
        },
        user: {
          id: userId as unknown as BufferSource,
          name: cleanLabel,
          displayName: cleanLabel,
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60_000,
        attestation: 'none',
      },
    })) as PublicKeyCredential | null;

    if (!credential?.rawId) {
      return { ok: false, error: 'Biometric setup was cancelled.' };
    }

    const credId = toBase64Url(credential.rawId);
    window.localStorage.setItem(BIOMETRIC_CRED_ID_KEY, credId);
    window.localStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true');
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to activate biometric lock.',
    };
  }
}

export async function verifyDeviceBiometric(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const credId = getStoredBiometricCredentialId();
  if (!credId) {
    return { ok: false, error: 'No biometric credential registered on this device yet.' };
  }
  const available = await isDeviceBiometricAvailable();
  if (!available) {
    return {
      ok: false,
      error: 'Device biometric verification is unavailable in this browser context.',
    };
  }

  try {
    const challenge = randomChallenge(32);
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge: challenge as unknown as BufferSource,
        rpId: window.location.hostname,
        allowCredentials: [
          {
            id: fromBase64Url(credId) as unknown as BufferSource,
            type: 'public-key',
            transports: ['internal'],
          },
        ],
        userVerification: 'required',
        timeout: 60_000,
      },
    });

    if (!assertion) {
      return { ok: false, error: 'Biometric verification was cancelled.' };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Biometric verification failed.',
    };
  }
}

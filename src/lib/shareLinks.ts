/**
 * Canonical Pi Browser (.pinet.) URL helpers for sharing learner profiles,
 * portfolios, and quest deliverables directly inside Pi Browser.
 */

export const PINET_APP_ORIGIN = 'https://skillquest.pinet.com';

export function sanitizePiNetHandle(handle: string | undefined | null): string {
  const cleaned = String(handle ?? 'learner')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9._-]/g, '');
  return cleaned || 'learner';
}

export function buildPiNetProfileUrl(handle: string | undefined | null): string {
  return `${PINET_APP_ORIGIN}/u/${encodeURIComponent(sanitizePiNetHandle(handle))}`;
}

export function buildPiNetDeliverableUrl(
  handle: string | undefined | null,
  questId: string
): string {
  const safeQuest = encodeURIComponent(String(questId || 'quest').trim());
  return `${buildPiNetProfileUrl(handle)}/${safeQuest}`;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand for embedded Pi Browser iframes
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

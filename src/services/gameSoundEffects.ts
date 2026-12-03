// Synthesized Web Audio game sound effects (zero external audio dependencies)
let sfxCtx: AudioContext | null = null;

function getSfxContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sfxCtx || sfxCtx.state === 'closed') {
    sfxCtx = new Ctor();
  }
  if (sfxCtx.state === 'suspended') {
    void sfxCtx.resume().catch(() => undefined);
  }
  return sfxCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  peakGain = 0.14
): void {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/** Triumphant upward arcade arpeggio when ranking or leveling up */
export function playLevelUpFanfare(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    // C5 -> E5 -> G5 -> C6 + warm shimmer chord
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(ctx, n, idx * 0.085, idx === 3 ? 0.45 : 0.16, 'triangle', 0.16);
      playTone(ctx, n * 0.5, idx * 0.085, idx === 3 ? 0.45 : 0.14, 'sine', 0.08);
    });
    playTone(ctx, 1318.51, 0.34, 0.38, 'sine', 0.1);
  } catch {
    // Ignore audio context blocks
  }
}

/** Crisp two-note coin/XP chime when earning rewards or completing lessons */
export function playRewardChime(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    playTone(ctx, 659.25, 0, 0.11, 'sine', 0.13);
    playTone(ctx, 987.77, 0.08, 0.24, 'triangle', 0.15);
  } catch {
    // Ignore
  }
}

/** Bright check-in chime for daily streak claims */
export function playCheckInSound(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    playTone(ctx, 587.33, 0, 0.1, 'triangle', 0.12);
    playTone(ctx, 739.99, 0.08, 0.11, 'triangle', 0.13);
    playTone(ctx, 1174.66, 0.16, 0.28, 'sine', 0.14);
  } catch {
    // Ignore
  }
}

/** Restorative shield chime after watching a Pi rewarded ad to repair a missed day */
export function playStreakRepairSound(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    playTone(ctx, 440, 0, 0.1, 'sine', 0.12);
    playTone(ctx, 554.37, 0.075, 0.1, 'sine', 0.13);
    playTone(ctx, 659.25, 0.15, 0.12, 'triangle', 0.14);
    playTone(ctx, 880, 0.23, 0.3, 'triangle', 0.15);
  } catch {
    // Ignore
  }
}

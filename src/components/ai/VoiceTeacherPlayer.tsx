import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  extractSpokenWordPlan,
  fetchGeminiTtsObjectUrl,
  formatAudioClock,
  GeminiVoiceName,
  getSpeechLocale,
  isBrowserSpeechSupported,
  listBrowserVoicesForLanguage,
  pickBrowserVoiceForLanguage,
  prefetchGeminiTtsObjectUrl,
  prepareSpeechSentences,
  resolveSentenceIndexByProgress,
  resolveWordIndexByCharIndex,
  resolveWordIndexByProgress,
  unlockAudioPlayback,
  VOICE_PERSONAS,
  VoicePlaybackStatus,
  VoiceProviderMode,
  VoiceSpeed,
} from '../../services/voiceTeacherService';
import type { LearningLanguage } from '../../types/skillquest';

interface VoiceTeacherPlayerProps {
  text: string;
  prefetchText?: string;
  language?: LearningLanguage;
  autoPlay?: boolean;
  autoPlayNonce?: number;
  compact?: boolean;
  dockMode?: boolean;
  rightActions?: React.ReactNode;
  hideTranscriptBox?: boolean;
  showWaveform?: boolean;
  captionsOpen?: boolean;
  onToggleCaptions?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  jumpToWordRequest?: { wordIndex: number; nonce: number } | null;
  onActiveWordChange?: (wordIndex: number) => void;
  onActiveSentenceChange?: (sentenceIndex: number, sentences: string[]) => void;
  onProgressChange?: (ratio: number) => void;
  onPlaybackFinished?: () => void;
  onPlaybackStatusChange?: (status: VoicePlaybackStatus) => void;
}

const SPEED_OPTIONS: VoiceSpeed[] = [0.85, 1, 1.15, 1.3];
const WAVEFORM_BARS = [
  0.28, 0.45, 0.72, 0.52, 0.94, 0.68, 1.0, 0.82, 0.56, 0.96, 0.74, 0.48, 0.88, 0.64,
  0.92, 0.54, 0.78, 0.42, 0.62, 0.34,
];

export function VoiceTeacherPlayer({
  text,
  prefetchText,
  language = 'en',
  autoPlay = false,
  autoPlayNonce = 0,
  compact = false,
  dockMode = false,
  rightActions,
  hideTranscriptBox = false,
  showWaveform = true,
  captionsOpen = false,
  onToggleCaptions,
  isFullscreen = false,
  onToggleFullscreen,
  jumpToWordRequest = null,
  onActiveWordChange,
  onActiveSentenceChange,
  onProgressChange,
  onPlaybackFinished,
  onPlaybackStatusChange,
}: VoiceTeacherPlayerProps) {
  const sentences = useMemo(() => prepareSpeechSentences(text), [text]);
  const wordPlan = useMemo(() => extractSpokenWordPlan(text), [text]);
  const browserSupported = isBrowserSpeechSupported();

  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>(() =>
    listBrowserVoicesForLanguage(language)
  );
  const [selectedBrowserVoiceUri, setSelectedBrowserVoiceUri] = useState<string>('');
  const [selectedGeminiVoice, setSelectedGeminiVoice] = useState<GeminiVoiceName>('Kore');

  // Always default to Gemini HD Neural Voice so voice plays crisply and reliably
  const [provider, setProvider] = useState<VoiceProviderMode>('gemini_lite');
  const [status, setStatus] = useState<VoicePlaybackStatus>('idle');
  const [speed, setSpeed] = useState<VoiceSpeed>(1);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number>(-1);
  const [progressRatio, setProgressRatio] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackRunIdRef = useRef(0);
  const statusRef = useRef<VoicePlaybackStatus>('idle');
  const browserWordOffsetRef = useRef(0);
  const fallbackTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const boundarySeenRef = useRef(false);
  const lastAutoPlayedKeyRef = useRef<string | null>(null);

  const effectiveVolume = isMuted ? 0 : volume;

  const estimatedDurationSec = useMemo(() => {
    const wordsPerSec = 2.6 * speed;
    return Math.max(3, Math.round(wordPlan.words.length / wordsPerSec));
  }, [speed, wordPlan.words.length]);

  useEffect(() => {
    if (!browserSupported) return;
    const syncVoices = () => {
      const list = listBrowserVoicesForLanguage(language);
      setBrowserVoices(list);
      setSelectedBrowserVoiceUri((prev) => {
        if (prev && list.some((v) => v.voiceURI === prev)) return prev;
        const picked = pickBrowserVoiceForLanguage(language);
        return picked?.voiceURI ?? '';
      });
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, [browserSupported, language]);

  const setStatusSynced = useCallback(
    (next: VoicePlaybackStatus) => {
      statusRef.current = next;
      setStatus(next);
      onPlaybackStatusChange?.(next);
    },
    [onPlaybackStatusChange]
  );

  const clearTimers = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const updateWordHighlight = useCallback(
    (wordIdx: number) => {
      onActiveWordChange?.(wordIdx);
      if (wordPlan.words.length > 0 && wordIdx >= 0) {
        const ratio = Math.min(1, (wordIdx + 1) / Math.max(1, wordPlan.words.length));
        setProgressRatio(ratio);
        onProgressChange?.(ratio);
        if (sentences.length > 0) {
          const sIdx = resolveSentenceIndexByProgress(
            sentences,
            wordIdx / Math.max(1, wordPlan.words.length)
          );
          setActiveSentenceIdx(sIdx);
          onActiveSentenceChange?.(sIdx, sentences);
        }
      } else if (wordIdx < 0) {
        setActiveSentenceIdx(-1);
        onActiveSentenceChange?.(-1, sentences);
      }
    },
    [
      onActiveSentenceChange,
      onActiveWordChange,
      onProgressChange,
      sentences,
      wordPlan.words.length,
    ]
  );

  const stopImmediately = useCallback(() => {
    playbackRunIdRef.current += 1;
    clearTimers();
    setStatusSynced('idle');
    setErrorMsg(null);
    setProgressRatio(0);
    setCurrentTimeSec(0);
    onProgressChange?.(0);
    updateWordHighlight(-1);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel quirk
      }
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [clearTimers, onProgressChange, setStatusSynced, updateWordHighlight]);

  useEffect(() => {
    return () => {
      stopImmediately();
    };
  }, [stopImmediately, text]);

  useEffect(() => {
    if (!browserSupported && provider === 'browser') {
      setProvider('gemini_lite');
    }
  }, [browserSupported, provider]);

  // Unlock browser AudioContext smoothly on first pointer/keyboard gesture
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleGesture = () => {
      unlockAudioPlayback();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = effectiveVolume;
    }
  }, [effectiveVolume]);

  const speakBrowserFromWord = useCallback(
    (
      startWordIndex: number,
      rate: VoiceSpeed,
      runId: number,
      voiceUriOverride?: string,
      volOverride?: number
    ) => {
      if (!isBrowserSpeechSupported() || wordPlan.words.length === 0) {
        setStatusSynced('error');
        setErrorMsg(
          language === 'ar'
            ? 'الصوت الفوري غير متاح هنا. جرّب صوت Gemini HD.'
            : language === 'fr'
              ? 'La synthèse vocale du navigateur est indisponible ici. Essayez Gemini HD.'
              : 'Browser speech synthesis is unavailable here. Try Gemini HD voice.'
        );
        return;
      }

      clearTimers();
      window.speechSynthesis.cancel();

      const clampedIdx = Math.max(0, Math.min(wordPlan.words.length - 1, startWordIndex));
      const sliceOffset = wordPlan.words[clampedIdx]?.charStart ?? 0;
      const textToSpeak = wordPlan.speakableText.slice(sliceOffset).trim();
      if (!textToSpeak) {
        stopImmediately();
        return;
      }

      const sliceWordList = wordPlan.words.slice(clampedIdx).map((w) => ({
        ...w,
        charStart: w.charStart - sliceOffset,
        charEnd: w.charEnd - sliceOffset,
      }));

      browserWordOffsetRef.current = clampedIdx;
      boundarySeenRef.current = false;

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = getSpeechLocale(language);
      const voice = pickBrowserVoiceForLanguage(
        language,
        voiceUriOverride ?? selectedBrowserVoiceUri
      );
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.pitch = 1;
      utterance.volume = typeof volOverride === 'number' ? volOverride : effectiveVolume;

      const totalApproxSec = Math.max(2, wordPlan.words.length / (2.6 * rate));
      setDurationSec(totalApproxSec);
      const baseElapsedSec = (clampedIdx / Math.max(1, wordPlan.words.length)) * totalApproxSec;
      const startedAt = Date.now();
      const sliceDurationMs = Math.max(900, (sliceWordList.length / (2.6 * rate)) * 1000);

      utterance.onstart = () => {
        if (playbackRunIdRef.current !== runId) return;
        setStatusSynced('playing');
        updateWordHighlight(clampedIdx);
        setCurrentTimeSec(baseElapsedSec);

        fallbackTimerRef.current = window.setInterval(() => {
          if (playbackRunIdRef.current !== runId || statusRef.current !== 'playing') return;
          const elapsedMs = Date.now() - startedAt;
          setCurrentTimeSec(Math.min(totalApproxSec, baseElapsedSec + elapsedMs / 1000));
          if (boundarySeenRef.current || elapsedMs < 200) return;
          const ratio = Math.min(0.999, elapsedMs / sliceDurationMs);
          const nextIdx = resolveWordIndexByProgress(sliceWordList, ratio);
          if (nextIdx >= 0) {
            browserWordOffsetRef.current = nextIdx;
            updateWordHighlight(nextIdx);
          }
        }, 120);
      };

      utterance.onboundary = (ev) => {
        if (playbackRunIdRef.current !== runId) return;
        if (typeof ev.charIndex !== 'number') return;
        boundarySeenRef.current = true;
        const resolved = resolveWordIndexByCharIndex(sliceWordList, ev.charIndex);
        if (resolved >= 0) {
          browserWordOffsetRef.current = resolved;
          updateWordHighlight(resolved);
          setCurrentTimeSec(
            (resolved / Math.max(1, wordPlan.words.length)) * totalApproxSec
          );
        }
      };

      utterance.onend = () => {
        if (playbackRunIdRef.current !== runId) return;
        if (statusRef.current === 'paused') return;
        clearTimers();
        setStatusSynced('idle');
        setProgressRatio(0);
        setCurrentTimeSec(0);
        onProgressChange?.(1);
        onPlaybackFinished?.();
        updateWordHighlight(-1);
      };

      utterance.onerror = (ev) => {
        if (playbackRunIdRef.current !== runId) return;
        if (ev.error === 'canceled' || ev.error === 'interrupted') return;
        clearTimers();
        if (ev.error === 'not-allowed') {
          setStatusSynced('blocked');
          return;
        }
        setStatusSynced('error');
        setErrorMsg(
          language === 'ar'
            ? 'تعذّر تشغيل صوت المتصفح. جرّب صوت Gemini HD.'
            : language === 'fr'
              ? 'Voix du navigateur interrompue. Relancez ou passez à Gemini HD.'
              : 'Browser voice interrupted. Press Replay or switch to Gemini HD.'
        );
        updateWordHighlight(-1);
      };

      setStatusSynced('playing');
      window.speechSynthesis.speak(utterance);
    },
    [
      clearTimers,
      effectiveVolume,
      language,
      onPlaybackFinished,
      onProgressChange,
      selectedBrowserVoiceUri,
      setStatusSynced,
      stopImmediately,
      updateWordHighlight,
      wordPlan.speakableText,
      wordPlan.words,
    ]
  );

  const playGeminiAudio = useCallback(
    async (
      runId: number,
      restart: boolean,
      seekRatio?: number,
      voiceOverride?: GeminiVoiceName
    ) => {
      setErrorMsg(null);
      if (
        audioRef.current &&
        !restart &&
        audioRef.current.src &&
        (statusRef.current === 'paused' || statusRef.current === 'blocked')
      ) {
        audioRef.current.playbackRate = speed;
        audioRef.current.volume = effectiveVolume;
        if (typeof seekRatio === 'number' && audioRef.current.duration) {
          audioRef.current.currentTime = seekRatio * audioRef.current.duration;
        }
        try {
          await audioRef.current.play();
          setStatusSynced('playing');
        } catch {
          setStatusSynced('blocked');
        }
        return;
      }

      setStatusSynced('loading');

      try {
        unlockAudioPlayback();
        const activeTier = provider === 'gemini_studio' ? 'studio' : 'lite';
        const objectUrl = await fetchGeminiTtsObjectUrl(
          text,
          language,
          voiceOverride ?? selectedGeminiVoice,
          activeTier
        );
        if (playbackRunIdRef.current !== runId) return;

        // Warm up next scene audio silently in background
        if (prefetchText && prefetchText.trim() && prefetchText !== text) {
          prefetchGeminiTtsObjectUrl(
            prefetchText,
            language,
            voiceOverride ?? selectedGeminiVoice,
            activeTier
          );
        }

        if (audioRef.current) {
          audioRef.current.pause();
        }
        clearTimers();

        const audio = new Audio(objectUrl);
        audio.playbackRate = speed;
        audio.volume = effectiveVolume;
        audioRef.current = audio;

        const syncFrame = () => {
          if (playbackRunIdRef.current !== runId || statusRef.current !== 'playing') return;
          const duration = audio.duration || estimatedDurationSec;
          const current = audio.currentTime || 0;
          const ratio = Math.min(0.9999, current / Math.max(0.1, duration));
          setDurationSec(duration);
          setCurrentTimeSec(current);
          setProgressRatio(ratio);
          onProgressChange?.(ratio);
          const wordIdx = resolveWordIndexByProgress(wordPlan.words, ratio);
          updateWordHighlight(wordIdx);
          rafRef.current = window.requestAnimationFrame(syncFrame);
        };

        audio.onloadedmetadata = () => {
          if (audio.duration && Number.isFinite(audio.duration)) {
            setDurationSec(audio.duration);
          }
          if (typeof seekRatio === 'number' && audio.duration) {
            audio.currentTime = seekRatio * audio.duration;
          }
        };

        audio.onplay = () => {
          if (playbackRunIdRef.current !== runId) return;
          setStatusSynced('playing');
          rafRef.current = window.requestAnimationFrame(syncFrame);
        };

        audio.onended = () => {
          if (playbackRunIdRef.current !== runId) return;
          clearTimers();
          setStatusSynced('idle');
          setProgressRatio(0);
          setCurrentTimeSec(0);
          onProgressChange?.(1);
          onPlaybackFinished?.();
          updateWordHighlight(-1);
        };

        audio.onerror = () => {
          if (playbackRunIdRef.current !== runId) return;
          clearTimers();
          setStatusSynced('error');
          setErrorMsg(
            language === 'ar'
              ? 'تعذّر تشغيل الصوت.'
              : language === 'fr'
                ? 'Impossible de lire l’audio généré.'
                : 'Unable to play generated audio.'
          );
          updateWordHighlight(-1);
        };

        await audio.play();
        const initialWordIdx =
          typeof seekRatio === 'number'
            ? resolveWordIndexByProgress(wordPlan.words, seekRatio)
            : 0;
        updateWordHighlight(Math.max(0, initialWordIdx));
      } catch (err: unknown) {
        if (playbackRunIdRef.current !== runId) return;
        const name = err instanceof Error ? err.name : '';
        const message = err instanceof Error ? err.message : 'Gemini voice unavailable.';
        if (name === 'NotAllowedError' || message.toLowerCase().includes('notallowed')) {
          setStatusSynced('blocked');
          return;
        }
        // Seamless automatic fallback to browser speech synthesis so lessons stay audible
        if (isBrowserSpeechSupported() && wordPlan.words.length > 0) {
          setErrorMsg(
            language === 'ar'
              ? 'تم التبديل تلقائياً إلى صوت الجهاز لاستمرار الشرح.'
              : language === 'fr'
                ? 'Basculement automatique vers la voix du navigateur.'
                : 'Switched automatically to device voice.'
          );
          speakBrowserFromWord(0, speed, runId);
          return;
        }
        setStatusSynced('error');
        setErrorMsg(message);
      }
    },
    [
      clearTimers,
      effectiveVolume,
      estimatedDurationSec,
      language,
      onPlaybackFinished,
      onProgressChange,
      selectedGeminiVoice,
      setStatusSynced,
      speakBrowserFromWord,
      speed,
      text,
      updateWordHighlight,
      wordPlan.words,
    ]
  );

  // Auto-play on new explanation or scene transition
  useEffect(() => {
    if (!autoPlay || wordPlan.words.length === 0) return;
    const key = `${text}::${language}::${provider}::${autoPlayNonce}`;
    if (lastAutoPlayedKeyRef.current === key) return;
    lastAutoPlayedKeyRef.current = key;

    const runId = playbackRunIdRef.current + 1;
    playbackRunIdRef.current = runId;

    const startId = window.setTimeout(() => {
      if (playbackRunIdRef.current !== runId) return;
      if (provider === 'browser') {
        speakBrowserFromWord(0, speed, runId);
      } else {
        void playGeminiAudio(runId, true);
      }
    }, 90);

    return () => {
      window.clearTimeout(startId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, autoPlayNonce, text, language]);

  // If initial autoplay was blocked by browser policy, unlock immediately on next tap
  useEffect(() => {
    if (status !== 'blocked' || typeof window === 'undefined') return;
    const resumeOnUnlock = () => {
      unlockAudioPlayback();
      if (statusRef.current === 'blocked' && audioRef.current) {
        void audioRef.current
          .play()
          .then(() => setStatusSynced('playing'))
          .catch(() => undefined);
      }
    };
    window.addEventListener('pointerdown', resumeOnUnlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', resumeOnUnlock);
    };
  }, [setStatusSynced, status]);

  // Word click seek from SyncedSubtitleBar / MentorRichContent
  useEffect(() => {
    if (!jumpToWordRequest || wordPlan.words.length === 0) return;
    const targetIdx = Math.max(0, Math.min(wordPlan.words.length - 1, jumpToWordRequest.wordIndex));
    playbackRunIdRef.current += 1;
    const runId = playbackRunIdRef.current;

    if (provider === 'browser') {
      speakBrowserFromWord(targetIdx, speed, runId);
    } else {
      const ratio = targetIdx / Math.max(1, wordPlan.words.length);
      void playGeminiAudio(runId, !audioRef.current, ratio);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpToWordRequest?.nonce]);

  const handlePlayOrPause = async () => {
    setErrorMsg(null);
    unlockAudioPlayback();

    if (status === 'playing') {
      if (provider === 'browser' && browserSupported) {
        window.speechSynthesis.pause();
        setStatusSynced('paused');
      } else if (audioRef.current) {
        audioRef.current.pause();
        clearTimers();
        setStatusSynced('paused');
      }
      return;
    }

    if (status === 'paused' || status === 'blocked') {
      if (provider === 'browser' && browserSupported && status === 'paused') {
        setStatusSynced('playing');
        window.speechSynthesis.resume();
        return;
      }
      if (provider !== 'browser' && audioRef.current) {
        const runId = playbackRunIdRef.current;
        await playGeminiAudio(runId, false);
        return;
      }
    }

    playbackRunIdRef.current += 1;
    const runId = playbackRunIdRef.current;
    if (!hideTranscriptBox) {
      setShowTranscript(true);
    }

    if (provider === 'browser') {
      speakBrowserFromWord(0, speed, runId);
    } else {
      await playGeminiAudio(runId, true);
    }
  };

  const handleReplay = async () => {
    stopImmediately();
    playbackRunIdRef.current += 1;
    const runId = playbackRunIdRef.current;
    if (!hideTranscriptBox) {
      setShowTranscript(true);
    }

    if (provider === 'browser') {
      speakBrowserFromWord(0, speed, runId);
    } else {
      await playGeminiAudio(runId, true);
    }
  };

  const handleScrub = (ratio: number) => {
    const clamped = Math.max(0, Math.min(0.99, ratio));
    const targetWord = Math.min(
      wordPlan.words.length - 1,
      Math.floor(clamped * wordPlan.words.length)
    );
    setProgressRatio(clamped);
    onProgressChange?.(clamped);
    playbackRunIdRef.current += 1;
    const runId = playbackRunIdRef.current;

    if (provider === 'browser') {
      speakBrowserFromWord(Math.max(0, targetWord), speed, runId);
    } else {
      void playGeminiAudio(runId, !audioRef.current, clamped);
    }
  };

  const handleSpeedChange = (nextSpeed: VoiceSpeed) => {
    setSpeed(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
    if (provider === 'browser' && status === 'playing') {
      playbackRunIdRef.current += 1;
      const runId = playbackRunIdRef.current;
      speakBrowserFromWord(Math.max(0, browserWordOffsetRef.current), nextSpeed, runId);
    }
  };

  const handleVolumeSlider = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolume(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
    if (provider === 'browser' && status === 'playing') {
      playbackRunIdRef.current += 1;
      const runId = playbackRunIdRef.current;
      speakBrowserFromWord(
        Math.max(0, browserWordOffsetRef.current),
        speed,
        runId,
        undefined,
        clamped
      );
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    const nextVol = nextMuted ? 0 : volume;
    if (audioRef.current) {
      audioRef.current.volume = nextVol;
    }
    if (provider === 'browser' && status === 'playing') {
      playbackRunIdRef.current += 1;
      const runId = playbackRunIdRef.current;
      speakBrowserFromWord(
        Math.max(0, browserWordOffsetRef.current),
        speed,
        runId,
        undefined,
        nextVol
      );
    }
  };

  const handleBrowserVoiceChange = (voiceUri: string) => {
    setSelectedBrowserVoiceUri(voiceUri);
    if (provider === 'browser' && status === 'playing') {
      playbackRunIdRef.current += 1;
      const runId = playbackRunIdRef.current;
      speakBrowserFromWord(
        Math.max(0, browserWordOffsetRef.current),
        speed,
        runId,
        voiceUri
      );
    }
  };

  const handleGeminiVoiceChange = (voiceName: GeminiVoiceName) => {
    setSelectedGeminiVoice(voiceName);
    if (provider !== 'browser' && (status === 'playing' || status === 'paused')) {
      playbackRunIdRef.current += 1;
      const runId = playbackRunIdRef.current;
      void playGeminiAudio(runId, true, progressRatio, voiceName);
    }
  };

  const handleSentenceJump = (idx: number) => {
    setErrorMsg(null);
    const ratio = idx / Math.max(1, sentences.length);
    const targetWord = Math.floor(ratio * wordPlan.words.length);
    playbackRunIdRef.current += 1;
    const runId = playbackRunIdRef.current;

    if (provider === 'browser') {
      speakBrowserFromWord(targetWord, speed, runId);
    } else {
      void playGeminiAudio(runId, !audioRef.current, ratio);
    }
  };

  if (wordPlan.words.length === 0) return null;

  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const displayedTotal = durationSec > 0 ? durationSec : estimatedDurationSec;

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(speed);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    handleSpeedChange(next);
  };

  return (
    <div
      className={
        dockMode
          ? 'rounded-[22px] border border-[#8B5CF6]/45 bg-gradient-to-r from-[#0B1026]/96 via-[#0E1330]/96 to-[#0B1026]/96 px-3 sm:px-4 py-2.5 shadow-[0_18px_42px_-16px_rgba(139,92,246,0.58)] backdrop-blur-md space-y-2'
          : 'rounded-2xl border border-[#8B5CF6]/40 bg-[#0A0F24]/95 px-3.5 py-2.5 space-y-2 shadow-[0_14px_34px_-14px_rgba(139,92,246,0.55)]'
      }
    >
      <div
        className={
          dockMode
            ? 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5'
            : 'flex flex-wrap items-center gap-2 sm:gap-2.5'
        }
      >
        {/* Audio Controls Cluster */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 flex-1 min-w-0">
          {/* 1. Primary Play / Pause / Resume */}
          <button
            type="button"
            disabled={status === 'loading'}
            onClick={() => void handlePlayOrPause()}
            aria-label={status === 'playing' ? 'Pause voice teaching' : 'Play voice teaching'}
            className="h-11 min-w-[44px] px-3 rounded-full sq-btn-primary text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0 shadow-[0_0_20px_-4px_rgba(139,92,246,0.75)]"
          >
            {status === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : status === 'playing' ? (
              <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            )}
            {(status === 'blocked' || status === 'loading' || (!compact && !dockMode)) && (
              <span className="hidden sm:inline">
                {status === 'loading'
                  ? isAr
                    ? 'تجهيز...'
                    : isFr
                      ? 'Préparation...'
                      : 'Preparing...'
                  : status === 'blocked'
                    ? isAr
                      ? 'اضغط للصوت'
                      : isFr
                        ? 'Activer'
                        : 'Tap Voice'
                    : status === 'playing'
                      ? isAr
                        ? 'إيقاف'
                        : isFr
                          ? 'Pause'
                          : 'Pause'
                      : status === 'paused'
                        ? isAr
                          ? 'متابعة'
                          : isFr
                            ? 'Reprendre'
                            : 'Resume'
                        : isAr
                          ? 'تشغيل'
                          : isFr
                            ? 'Lire'
                            : 'Play'}
              </span>
            )}
          </button>

          {/* 2. Elapsed / Total Time Readout */}
          <span className="font-mono-num text-[11px] sm:text-xs text-[#E5E7EB] whitespace-nowrap shrink-0 tabular-nums">
            {formatAudioClock(currentTimeSec)} / {formatAudioClock(displayedTotal)}
          </span>

          {/* 3. Scrubbable Timeline */}
          <div className="flex-1 min-w-[78px] flex items-center">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progressRatio * 100)}
              aria-label="Audio playback progress"
              onChange={(e) => handleScrub(Number(e.target.value) / 100)}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[#1E2646] accent-[#A855F7]"
            />
          </div>

          {/* 4. Crisp Vector SVG Audio Waveform */}
          {showWaveform && (
            <svg
              aria-hidden="true"
              width="98"
              height="26"
              viewBox="0 0 98 26"
              className="hidden xl:block shrink-0"
            >
              {WAVEFORM_BARS.map((amp, i) => {
                const scale = status === 'playing' ? amp : status === 'loading' ? 0.48 : 0.28;
                const h = Math.max(4, Math.round(scale * 22));
                const y = (26 - h) / 2;
                const x = 2 + i * 4.8;
                const fill =
                  status === 'playing'
                    ? i % 3 === 0
                      ? '#E879F9'
                      : i % 2 === 0
                        ? '#38BDF8'
                        : '#A855F7'
                    : '#4C567A';
                return (
                  <rect
                    key={i}
                    x={x}
                    y={y}
                    width="2.6"
                    height={h}
                    rx="1.3"
                    fill={fill}
                    className={status === 'playing' ? 'transition-all duration-150 animate-pulse' : 'transition-all duration-150'}
                    style={status === 'playing' ? { animationDelay: `${(i % 6) * 90}ms` } : undefined}
                  />
                );
              })}
            </svg>
          )}

          {/* 5. Speed Control (compact cycle pill in dockMode, segmented group otherwise) */}
          {dockMode ? (
            <button
              type="button"
              onClick={cycleSpeed}
              aria-label="Speaking speed"
              title={isAr ? 'تغيير سرعة الصوت' : isFr ? 'Vitesse de lecture' : 'Playback speed'}
              className="min-h-[38px] px-2.5 py-1 rounded-full border border-[#8B5CF6]/40 bg-[#121936] hover:border-[#B6F36A]/65 font-mono-num text-[11px] font-bold text-[#DDD6FE] hover:text-[#B6F36A] whitespace-nowrap shrink-0 transition-colors tabular-nums"
            >
              {speed}x
            </button>
          ) : (
            <div
              role="group"
              aria-label="Speaking speed"
              className="inline-flex items-center rounded-xl border border-white/10 bg-[#0D1328] p-0.5 shrink-0"
            >
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSpeedChange(opt)}
                  className={`px-1.5 py-1 rounded-lg font-mono-num text-[10px] font-semibold transition-colors whitespace-nowrap ${
                    speed === opt
                      ? 'bg-[#B6F36A] text-[#0B0F1E]'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {opt}x
                </button>
              ))}
            </div>
          )}

          {/* 6. Volume Mute + Compact Slider */}
          {!compact && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0D1328] px-2.5 py-1 min-h-[38px] shrink-0">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted || volume === 0 ? 'Unmute teacher voice' : 'Mute teacher voice'}
                className="text-[#C4B5FD] hover:text-[#B6F36A] transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-rose-300" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round((isMuted ? 0 : volume) * 100)}
                aria-label="Teacher voice volume"
                onChange={(e) => handleVolumeSlider(Number(e.target.value) / 100)}
                className="hidden sm:block w-12 h-1 rounded-full appearance-none cursor-pointer bg-[#1E2646] accent-[#B6F36A]"
              />
            </div>
          )}

          {/* 7. Multi-Tier Voice Engine + Voice Persona (accessible on mobile & desktop) */}
          {!compact && (
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <select
                aria-label={isAr ? 'محرك الصوت' : isFr ? 'Moteur vocal' : 'Voice Engine'}
                value={provider}
                onChange={(e) => {
                  const nextMode = e.target.value as VoiceProviderMode;
                  stopImmediately();
                  setProvider(nextMode);
                  window.setTimeout(() => {
                    playbackRunIdRef.current += 1;
                    const runId = playbackRunIdRef.current;
                    if (nextMode === 'browser') {
                      speakBrowserFromWord(0, speed, runId);
                    } else {
                      void playGeminiAudio(runId, true);
                    }
                  }, 60);
                }}
                className="min-h-[34px] px-2 py-1 rounded-full border border-[#8B5CF6]/40 bg-[#121933] text-[10px] font-semibold text-[#DDD6FE] focus:outline-none focus:border-[#B6F36A]"
              >
                <option value="gemini_lite">
                  {isAr ? 'AI سريع' : isFr ? 'IA HD' : 'AI HD'}
                </option>
                <option value="gemini_studio">
                  {isAr ? 'AI تعبيري' : isFr ? 'IA Studio' : 'AI Studio'}
                </option>
                {browserSupported && (
                  <option value="browser">
                    {isAr ? 'النظام' : isFr ? 'Système' : 'System'}
                  </option>
                )}
              </select>

              {provider === 'browser' && browserVoices.length > 0 && (
                <select
                  aria-label={isAr ? 'اختيار الصوت' : isFr ? 'Choisir la voix' : 'Select voice'}
                  value={selectedBrowserVoiceUri}
                  onChange={(e) => handleBrowserVoiceChange(e.target.value)}
                  className="max-w-[104px] min-h-[34px] px-2 py-1 rounded-full border border-white/10 bg-[#0D1328] text-[10px] text-[#DDD6FE] focus:outline-none focus:border-[#8B5CF6]"
                >
                  {browserVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name.replace(/Microsoft |Google /g, '').slice(0, 18)}
                    </option>
                  ))}
                </select>
              )}

              {provider !== 'browser' && (
                <select
                  aria-label={isAr ? 'شخصية الصوت' : isFr ? 'Voix IA' : 'Select AI voice persona'}
                  value={selectedGeminiVoice}
                  onChange={(e) => handleGeminiVoiceChange(e.target.value as GeminiVoiceName)}
                  className="min-h-[34px] px-2 py-1 rounded-full border border-[#B6F36A]/35 bg-[#0D1328] text-[10px] font-semibold text-[#B6F36A] focus:outline-none focus:border-[#B6F36A]"
                >
                  {VOICE_PERSONAS.map((vp) => (
                    <option key={vp.id} value={vp.id}>
                      {isAr ? vp.nameAr : isFr ? vp.nameFr : vp.nameEn}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* 8. Replay, Stop, CC & Fullscreen */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleReplay()}
              aria-label="Replay explanation"
              title={isAr ? 'إعادة من البداية' : isFr ? 'Rejouer depuis le début' : 'Replay'}
              className="min-h-[38px] min-w-[38px] px-2 py-1 rounded-full border border-white/10 bg-[#121933] hover:border-[#8B5CF6]/60 text-[#D1D5DB] hover:text-[#F3F4F6] inline-flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {(status === 'playing' || status === 'paused' || status === 'loading') && (
              <button
                type="button"
                onClick={stopImmediately}
                aria-label="Stop voice immediately"
                title={isAr ? 'إيقاف الصوت' : isFr ? 'Arrêter la voix' : 'Stop'}
                className="min-h-[38px] min-w-[38px] px-2 py-1 rounded-full border border-rose-400/40 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 inline-flex items-center justify-center transition-colors"
              >
                <Square className="w-3 h-3 fill-current" aria-hidden="true" />
              </button>
            )}

            {onToggleCaptions && (
              <button
                type="button"
                onClick={onToggleCaptions}
                aria-expanded={captionsOpen}
                title={
                  isAr
                    ? 'الترجمة والنص الكامل'
                    : isFr
                      ? 'Sous-titres et script'
                      : 'Captions & script'
                }
                className={`min-h-[38px] px-2.5 py-1 rounded-full border text-[11px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                  captionsOpen
                    ? 'border-[#B6F36A]/60 bg-[#B6F36A]/15 text-[#B6F36A]'
                    : 'border-white/10 bg-[#121933] text-[#DDD6FE] hover:border-[#8B5CF6]/60'
                }`}
              >
                <Captions className="w-3.5 h-3.5" aria-hidden="true" />
                <span>CC</span>
              </button>
            )}

            {onToggleFullscreen && !dockMode && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen classroom' : 'Fullscreen classroom'}
                title={isAr ? 'ملء الشاشة' : isFr ? 'Plein écran' : 'Fullscreen'}
                className={`min-h-[38px] min-w-[38px] px-2 py-1 rounded-full border inline-flex items-center justify-center transition-colors ${
                  isFullscreen
                    ? 'border-[#B6F36A]/60 bg-[#B6F36A]/15 text-[#B6F36A]'
                    : 'border-white/10 bg-[#121933] text-[#DDD6FE] hover:border-[#8B5CF6]/60'
                }`}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            )}

            {!hideTranscriptBox && (
              <button
                type="button"
                onClick={() => setShowTranscript((prev) => !prev)}
                className="text-[10px] text-[#9CA3AF] hover:text-[#B6F36A] px-1.5 py-0.5"
              >
                {showTranscript ? 'Hide Sync' : 'Sync'}
              </button>
            )}
          </div>
        </div>

        {/* Integrated Action Dock Slot (Ask Teacher, Example, Simpler, Illustrate, Test Me, Prev, Next) */}
        {rightActions && (
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-1.5 sm:gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/10 shrink-0">
            {rightActions}
          </div>
        )}
      </div>

      {/* Legacy Compact Transcript Strip (used outside LessonTheater) */}
      {!hideTranscriptBox && (showTranscript || activeSentenceIdx >= 0) && (
        <div
          aria-live="polite"
          className="rounded-lg border border-white/10 bg-[#0B1022] p-2.5 text-xs leading-relaxed text-[#9CA3AF] space-y-1"
        >
          <div className="leading-relaxed">
            {sentences.map((sentence, idx) => {
              const isSpeaking = idx === activeSentenceIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSentenceJump(idx)}
                  className={`inline text-left transition-colors duration-150 rounded px-1 py-0.5 mr-1 hover:text-[#F3F4F6] ${
                    isSpeaking
                      ? 'bg-[#8B5CF6]/35 text-[#F3F4F6] ring-1 ring-[#B6F36A]/70 font-medium'
                      : activeSentenceIdx > idx
                        ? 'text-[#D1D5DB]'
                        : 'text-[#9CA3AF]'
                  }`}
                >
                  {sentence}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {errorMsg && <p className="text-[11px] text-amber-300 leading-snug">{errorMsg}</p>}
    </div>
  );
}

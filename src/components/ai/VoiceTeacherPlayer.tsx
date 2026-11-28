import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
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
  isBrowserSpeechSupported,
  listBrowserVoicesForLanguage,
  pickBrowserVoiceForLanguage,
  prepareSpeechSentences,
  resolveSentenceIndexByProgress,
  resolveWordIndexByCharIndex,
  resolveWordIndexByProgress,
  VoicePlaybackStatus,
  VoiceProviderMode,
  VoiceSpeed,
} from '../../services/voiceTeacherService';
import type { LearningLanguage } from '../../types/skillquest';

interface VoiceTeacherPlayerProps {
  text: string;
  language?: LearningLanguage;
  autoPlay?: boolean;
  autoPlayNonce?: number;
  compact?: boolean;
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
const GEMINI_VOICES: GeminiVoiceName[] = ['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir'];
const WAVEFORM_BARS = [
  0.35, 0.68, 0.44, 0.92, 0.72, 1.0, 0.56, 0.86, 0.62, 0.96, 0.48, 0.78, 0.88, 0.52,
  0.74, 0.42, 0.64, 0.82, 0.5, 0.34,
];

export function VoiceTeacherPlayer({
  text,
  language = 'en',
  autoPlay = false,
  autoPlayNonce = 0,
  compact = false,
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

  const [provider, setProvider] = useState<VoiceProviderMode>(() => {
    if (!browserSupported) return 'gemini';
    if (language === 'ar' && !pickBrowserVoiceForLanguage('ar')) {
      return 'gemini';
    }
    return 'browser';
  });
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
    if (!browserSupported) {
      setProvider('gemini');
      return;
    }
    if (language === 'ar' && !pickBrowserVoiceForLanguage('ar')) {
      setProvider('gemini');
    }
  }, [browserSupported, language]);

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
      utterance.lang = language === 'ar' ? 'ar-SA' : 'en-US';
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
        const objectUrl = await fetchGeminiTtsObjectUrl(
          text,
          language,
          voiceOverride ?? selectedGeminiVoice
        );
        if (playbackRunIdRef.current !== runId) return;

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
            language === 'ar' ? 'تعذّر تشغيل الصوت.' : 'Unable to play generated audio.'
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
      speed,
      text,
      updateWordHighlight,
      wordPlan.words,
    ]
  );

  // Auto-play on new explanation
  useEffect(() => {
    if (!autoPlay || wordPlan.words.length === 0) return;
    const key = `${text}::${language}::${autoPlayNonce}`;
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
    }, 120);

    return () => {
      window.clearTimeout(startId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, autoPlayNonce, text, language]);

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
      if (provider === 'gemini' && audioRef.current) {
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
    if (provider === 'gemini' && (status === 'playing' || status === 'paused')) {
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
  const displayedTotal = durationSec > 0 ? durationSec : estimatedDurationSec;

  return (
    <div className="rounded-2xl border border-[#8B5CF6]/40 bg-[#0A0F24]/95 px-3.5 py-2.5 space-y-2 shadow-[0_14px_34px_-14px_rgba(139,92,246,0.55)]">
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        {/* 1. Primary Play / Pause / Resume / Tap Voice */}
        <button
          type="button"
          disabled={status === 'loading'}
          onClick={() => void handlePlayOrPause()}
          aria-label={status === 'playing' ? 'Pause voice teaching' : 'Play voice teaching'}
          className="h-10 min-w-[40px] px-3 rounded-full sq-btn-primary text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {status === 'loading' ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : status === 'playing' ? (
            <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
          )}
          {(status === 'blocked' || status === 'loading' || !compact) && (
            <span className="hidden sm:inline">
              {status === 'loading'
                ? isAr
                  ? 'تجهيز...'
                  : 'Preparing...'
                : status === 'blocked'
                  ? isAr
                    ? 'اضغط للصوت'
                    : 'Tap Voice'
                  : status === 'playing'
                    ? isAr
                      ? 'إيقاف'
                      : 'Pause'
                    : status === 'paused'
                      ? isAr
                        ? 'متابعة'
                        : 'Resume'
                      : isAr
                        ? 'تشغيل'
                        : 'Play'}
            </span>
          )}
        </button>

        {/* 2. Elapsed / Total Time Readout */}
        <span className="font-mono-num text-[11px] text-[#D1D5DB] whitespace-nowrap shrink-0">
          {formatAudioClock(currentTimeSec)} / {formatAudioClock(displayedTotal)}
        </span>

        {/* 3. Scrubbable Timeline */}
        <div className="flex-1 min-w-[80px] flex items-center">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progressRatio * 100)}
            aria-label="Audio playback progress"
            onChange={(e) => handleScrub(Number(e.target.value) / 100)}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[#1E2646] accent-[#8B5CF6]"
          />
        </div>

        {/* 4. Live Animated Audio Waveform */}
        {showWaveform && (
          <div
            aria-hidden="true"
            className="hidden xl:flex items-center gap-[2.5px] h-7 px-1 shrink-0"
          >
            {WAVEFORM_BARS.map((amp, i) => {
              const barColor =
                status === 'playing'
                  ? i % 3 === 0
                    ? '#B6F36A'
                    : i % 2 === 0
                      ? '#38BDF8'
                      : '#A78BFA'
                  : '#4C567A';
              const dynamicScale =
                status === 'playing' ? amp : status === 'loading' ? 0.45 : 0.22;
              return (
                <span
                  key={i}
                  style={{
                    height: `${Math.max(4, Math.round(dynamicScale * 24))}px`,
                    backgroundColor: barColor,
                    animationDelay: `${(i % 6) * 100}ms`,
                  }}
                  className={`w-[2.5px] rounded-full transition-all duration-150 ${
                    status === 'playing' ? 'animate-pulse' : ''
                  }`}
                />
              );
            })}
          </div>
        )}

        {/* 5. Speed Selector */}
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

        {/* 6. Volume Mute + Compact Slider */}
        {!compact && (
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0D1328] px-2 py-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted || volume === 0 ? 'Unmute teacher voice' : 'Mute teacher voice'}
              className="text-[#C4B5FD] hover:text-[#B6F36A] transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((isMuted ? 0 : volume) * 100)}
              aria-label="Teacher voice volume"
              onChange={(e) => handleVolumeSlider(Number(e.target.value) / 100)}
              className="w-12 sm:w-14 h-1 rounded-full appearance-none cursor-pointer bg-[#1E2646] accent-[#B6F36A]"
            />
          </div>
        )}

        {/* 7. Voice Engine Switch + Specific Voice Selector */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              stopImmediately();
              setProvider((prev) =>
                prev === 'browser' ? 'gemini' : browserSupported ? 'browser' : 'gemini'
              );
            }}
            title="Switch between Instant Browser Voice and Gemini HD Neural Voice"
            className="min-h-[32px] px-2.5 py-1 rounded-xl border border-[#8B5CF6]/35 bg-[#121933] hover:border-[#B6F36A]/50 text-[10px] font-mono-num text-[#DDD6FE] inline-flex items-center gap-1 whitespace-nowrap"
          >
            {provider === 'gemini' ? (
              <AudioLines className="w-3 h-3 text-[#B6F36A]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3 h-3 text-[#C4B5FD]" aria-hidden="true" />
            )}
            <span>{provider === 'gemini' ? 'Gemini HD' : 'Instant'}</span>
          </button>

          {!compact && provider === 'browser' && browserVoices.length > 0 && (
            <select
              aria-label={isAr ? 'اختيار الصوت' : 'Select voice'}
              value={selectedBrowserVoiceUri}
              onChange={(e) => handleBrowserVoiceChange(e.target.value)}
              className="max-w-[115px] min-h-[32px] px-2 py-1 rounded-xl border border-white/10 bg-[#0D1328] text-[10px] text-[#DDD6FE] focus:outline-none focus:border-[#8B5CF6]"
            >
              {browserVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name.replace(/Microsoft |Google /g, '').slice(0, 22)}
                </option>
              ))}
            </select>
          )}

          {!compact && provider === 'gemini' && (
            <select
              aria-label={isAr ? 'صوت Gemini' : 'Select Gemini voice'}
              value={selectedGeminiVoice}
              onChange={(e) => handleGeminiVoiceChange(e.target.value as GeminiVoiceName)}
              className="min-h-[32px] px-2 py-1 rounded-xl border border-white/10 bg-[#0D1328] text-[10px] text-[#B6F36A] focus:outline-none focus:border-[#8B5CF6]"
            >
              {GEMINI_VOICES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* 8. Replay, Stop, CC & Fullscreen Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void handleReplay()}
            aria-label="Replay explanation"
            title={isAr ? 'إعادة من البداية' : 'Replay'}
            className="min-h-[32px] min-w-[32px] px-2 py-1 rounded-xl border border-white/10 bg-[#121933] hover:border-[#8B5CF6]/60 text-[#D1D5DB] hover:text-[#F3F4F6] inline-flex items-center justify-center transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {(status === 'playing' || status === 'paused' || status === 'loading') && (
            <button
              type="button"
              onClick={stopImmediately}
              aria-label="Stop voice immediately"
              title={isAr ? 'إيقاف الصوت' : 'Stop'}
              className="min-h-[32px] min-w-[32px] px-2 py-1 rounded-xl border border-rose-400/40 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 inline-flex items-center justify-center transition-colors"
            >
              <Square className="w-3 h-3 fill-current" aria-hidden="true" />
            </button>
          )}

          {onToggleCaptions && (
            <button
              type="button"
              onClick={onToggleCaptions}
              aria-expanded={captionsOpen}
              title={isAr ? 'النص الكامل للشرح' : 'Toggle full script'}
              className={`min-h-[32px] px-2 py-1 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                captionsOpen
                  ? 'border-[#B6F36A]/60 bg-[#B6F36A]/15 text-[#B6F36A]'
                  : 'border-white/10 bg-[#121933] text-[#DDD6FE] hover:border-[#8B5CF6]/60'
              }`}
            >
              <Captions className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CC</span>
            </button>
          )}

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen classroom' : 'Fullscreen classroom'}
              title={isAr ? 'ملء الشاشة' : 'Fullscreen'}
              className={`min-h-[32px] min-w-[32px] px-2 py-1 rounded-xl border inline-flex items-center justify-center transition-colors ${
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

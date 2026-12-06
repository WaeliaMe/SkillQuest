import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  getAdditionalUserInfo,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from '@firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export interface UserProfileRecord {
  id: string;
  email: string | null;
  display_name: string;
  handle: string;
  headline: string;
  bio: string;
  avatar_url: string | null;
  xp: number;
  streak_days: number;
  weekly_goal_xp: number;
  weekly_earned_xp: number;
  created_at: string;
  updated_at: string;
}

export interface AuthActionResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
  isNewUser?: boolean;
}

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
}

export interface ProfileUpdateInput {
  display_name?: string;
  handle?: string;
  headline?: string;
  bio?: string;
  avatar_url?: string | null;
}

interface AuthContextValue {
  isConfigured: boolean;
  isGoogleConfigured: boolean;
  loading: boolean;
  user: User | null;
  googleUser: FirebaseUser | null;
  session: Session | null;
  profileRecord: UserProfileRecord | null;
  isAuthenticated: boolean;
  isPasswordRecovery: boolean;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (input: SignUpInput) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<UserProfileRecord | null>;
  updateProfile: (updates: ProfileUpdateInput) => Promise<{ data: UserProfileRecord | null; error: string | null }>;
  clearPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeHandle(raw: string, fallbackId: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '')
    .replace(/^[._-]+|[._-]+$/g, '');
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 32);
  }
  return `learner-${fallbackId.replace(/-/g, '').slice(0, 6)}`;
}

function isSafeAvatarUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function buildFallbackDisplayName(user: User): string {
  const metaName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.display_name === 'string'
        ? user.user_metadata.display_name.trim()
        : '';
  if (metaName) return metaName.slice(0, 80);
  const prefix = (user.email ?? 'learner').split('@')[0]?.trim();
  return prefix ? prefix.slice(0, 80) : 'SkillQuest Learner';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState<boolean>(true);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [profileRecord, setProfileRecord] = useState<UserProfileRecord | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);

  const fetchOrCreateProfile = useCallback(async (authUser: User): Promise<UserProfileRecord | null> => {
    if (!supabase) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select(
        'id, email, display_name, handle, headline, bio, avatar_url, xp, streak_days, weekly_goal_xp, weekly_earned_xp, created_at, updated_at'
      )
      .eq('id', authUser.id)
      .maybeSingle();

    if (!error && data) {
      return data as UserProfileRecord;
    }

    const emailPrefix = (authUser.email ?? 'learner').split('@')[0] ?? 'learner';
    const defaultHandle = `${sanitizeHandle(emailPrefix, authUser.id)}-${authUser.id
      .replace(/-/g, '')
      .slice(0, 6)}`;

    const { data: inserted, error: insertError } = await supabase
      .from('profiles')
      .upsert(
        {
          id: authUser.id,
          email: authUser.email ?? null,
          display_name: buildFallbackDisplayName(authUser),
          handle: defaultHandle,
        },
        { onConflict: 'id' }
      )
      .select(
        'id, email, display_name, handle, headline, bio, avatar_url, xp, streak_days, weekly_goal_xp, weekly_earned_xp, created_at, updated_at'
      )
      .maybeSingle();

    if (insertError) {
      return null;
    }
    return (inserted as UserProfileRecord) ?? null;
  }, []);

  // Listen to Firebase Google Auth state
  useEffect(() => {
    let settled = false;
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setGoogleUser(fbUser);
      if (!settled) {
        settled = true;
        if (!isSupabaseConfigured) {
          setLoading(false);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Listen to optional Supabase Auth state
  useEffect(() => {
    const client = supabase;
    if (!client || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const initializeSession = async () => {
      try {
        const { data, error } = await client.auth.getSession();
        if (!mounted) return;

        if (error || !data.session) {
          setSession(null);
          setUser(null);
          setProfileRecord(null);
          setLoading(false);
          return;
        }

        setSession(data.session);
        setUser(data.session.user);
        const loadedProfile = await fetchOrCreateProfile(data.session.user);
        if (!mounted) return;
        setProfileRecord(loadedProfile);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void initializeSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        void fetchOrCreateProfile(nextSession.user).then((loadedProfile) => {
          if (mounted) {
            setProfileRecord(loadedProfile);
          }
        });
      } else {
        setProfileRecord(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchOrCreateProfile]);

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const additionalInfo = getAdditionalUserInfo(result);
      setGoogleUser(result.user);
      return { error: null, isNewUser: Boolean(additionalInfo?.isNewUser) };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return { error: 'Google sign-in popup was closed before finishing.' };
      }
      if (code === 'auth/popup-blocked') {
        return { error: 'Please allow popups in your browser to sign in with Google.' };
      }
      if (code === 'auth/unauthorized-domain') {
        return { error: 'This domain is not authorized for Google Sign-In in Firebase Console yet.' };
      }
      const message = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      return { error: message };
    }
  }, []);

  const signInWithEmail = useCallback(
    async (rawEmail: string, password: string): Promise<AuthActionResult> => {
      if (!supabase || !isSupabaseConfigured) {
        return { error: 'Email sign-in is not configured. Use Pi Network or Google Sign-In.' };
      }
      const email = rawEmail.trim().toLowerCase();
      if (!EMAIL_PATTERN.test(email)) {
        return { error: 'Please enter a valid email address.' };
      }
      if (!password) {
        return { error: 'Please enter your password.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return { error: error.message };
      }

      if (data.user) {
        setSession(data.session);
        setUser(data.user);
        const loaded = await fetchOrCreateProfile(data.user);
        setProfileRecord(loaded);
      }

      return { error: null };
    },
    [fetchOrCreateProfile]
  );

  const signUpWithEmail = useCallback(
    async ({ email: rawEmail, password, fullName }: SignUpInput): Promise<AuthActionResult> => {
      if (!supabase || !isSupabaseConfigured) {
        return { error: 'Email sign-up is not configured. Use Pi Network or Google Sign-In.' };
      }
      const email = rawEmail.trim().toLowerCase();
      const trimmedName = fullName.trim();

      if (!trimmedName || trimmedName.length < 2) {
        return { error: 'Please enter your full name (at least 2 characters).' };
      }
      if (!EMAIL_PATTERN.test(email)) {
        return { error: 'Please enter a valid email address.' };
      }
      if (password.length < 6) {
        return { error: 'Password must be at least 6 characters.' };
      }

      const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            full_name: trimmedName.slice(0, 80),
          },
        },
      });

      if (error) {
        return { error: error.message };
      }

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return { error: 'An account with this email already exists. Please sign in instead.' };
      }

      const needsEmailConfirmation = Boolean(data.user && !data.session);
      if (data.session && data.user) {
        setSession(data.session);
        setUser(data.user);
        const loaded = await fetchOrCreateProfile(data.user);
        setProfileRecord(loaded);
      }

      return { error: null, needsEmailConfirmation };
    },
    [fetchOrCreateProfile]
  );

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    let firstError: string | null = null;
    try {
      await firebaseSignOut(auth);
      setGoogleUser(null);
    } catch (err) {
      firstError = err instanceof Error ? err.message : 'Unable to sign out of Google.';
    }
    if (supabase && isSupabaseConfigured) {
      const { error } = await supabase.auth.signOut();
      if (error && !firstError) {
        firstError = error.message;
      }
    }
    setSession(null);
    setUser(null);
    setProfileRecord(null);
    setIsPasswordRecovery(false);
    return { error: firstError };
  }, []);

  const resetPassword = useCallback(async (rawEmail: string): Promise<AuthActionResult> => {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Email password reset is not configured.' };
    }
    const email = rawEmail.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(email)) {
      return { error: 'Please enter a valid email address.' };
    }

    const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });

    if (error) {
      return { error: error.message };
    }
    return { error: null };
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Password update is not configured.' };
    }
    if (newPassword.length < 6) {
      return { error: 'New password must be at least 6 characters.' };
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { error: error.message };
    }
    setIsPasswordRecovery(false);
    return { error: null };
  }, []);

  const refreshProfile = useCallback(async (): Promise<UserProfileRecord | null> => {
    if (!user) return null;
    const loaded = await fetchOrCreateProfile(user);
    setProfileRecord(loaded);
    return loaded;
  }, [fetchOrCreateProfile, user]);

  const updateProfile = useCallback(
    async (
      updates: ProfileUpdateInput
    ): Promise<{ data: UserProfileRecord | null; error: string | null }> => {
      if (!supabase || !isSupabaseConfigured || !user) {
        return { data: null, error: 'You must be signed in with email to update Supabase profile.' };
      }

      const payload: Record<string, string | null> = {};

      if (typeof updates.display_name === 'string') {
        const cleanName = updates.display_name.trim();
        if (cleanName.length < 2) {
          return { data: null, error: 'Display name must be at least 2 characters.' };
        }
        payload.display_name = cleanName.slice(0, 80);
      }

      if (typeof updates.handle === 'string') {
        const cleanHandle = sanitizeHandle(updates.handle, user.id);
        if (cleanHandle.length < 2) {
          return { data: null, error: 'Handle must be at least 2 characters.' };
        }
        payload.handle = cleanHandle;
      }

      if (typeof updates.headline === 'string') {
        payload.headline = updates.headline.trim().slice(0, 120) || 'SkillQuest Learner';
      }

      if (typeof updates.bio === 'string') {
        payload.bio = updates.bio.trim().slice(0, 500);
      }

      if (updates.avatar_url !== undefined) {
        const trimmedUrl = typeof updates.avatar_url === 'string' ? updates.avatar_url.trim() : '';
        if (!trimmedUrl) {
          payload.avatar_url = null;
        } else if (!isSafeAvatarUrl(trimmedUrl)) {
          return { data: null, error: 'Avatar URL must begin with https:// or http://.' };
        } else {
          payload.avatar_url = trimmedUrl;
        }
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', user.id)
        .select(
          'id, email, display_name, handle, headline, bio, avatar_url, xp, streak_days, weekly_goal_xp, weekly_earned_xp, created_at, updated_at'
        )
        .single();

      if (error) {
        if (error.code === '23505') {
          return { data: null, error: 'That handle is already taken. Please choose another.' };
        }
        return { data: null, error: error.message };
      }

      const updatedRecord = data as UserProfileRecord;
      setProfileRecord(updatedRecord);
      return { data: updatedRecord, error: null };
    },
    [user]
  );

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isConfigured: isSupabaseConfigured,
      isGoogleConfigured: true,
      loading,
      user,
      googleUser,
      session,
      profileRecord,
      isAuthenticated: Boolean(session?.user || googleUser),
      isPasswordRecovery,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
      updateProfile,
      clearPasswordRecovery,
    }),
    [
      loading,
      user,
      googleUser,
      session,
      profileRecord,
      isPasswordRecovery,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
      updateProfile,
      clearPasswordRecovery,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

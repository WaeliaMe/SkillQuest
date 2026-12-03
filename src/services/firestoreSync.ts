import {
  auth,
  collection,
  db,
  doc,
  getDocFromServer,
  getDocs,
  handleFirestoreError,
  limit,
  onSnapshot,
  OperationType,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from '../lib/firebase';
import { normalizeLearningLanguage } from '../lib/languages';
import type { LearnerProfile, SkillCategoryId } from '../types/skillquest';

export interface FirestoreNotificationDoc {
  id: string;
  userId: string;
  title: string;
  body: string;
  category: 'pi_reward' | 'streak' | 'level_up' | 'system';
  read: boolean;
  createdAt?: unknown;
}

export interface FirestoreCheckInDoc {
  id: string;
  userId: string;
  dateKey: string;
  dayLabel: string;
  status: 'claimed' | 'repaired';
  xpEarned: number;
  adId?: string;
}

export interface FirestorePaymentDoc {
  id: string;
  userId: string;
  paymentId: string;
  amountPi: number;
  memo: string;
  status: 'pending' | 'completed' | 'cancelled';
  txid?: string;
  benefit: 'supporter_badge' | 'streak_shield' | 'pro_pass';
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export async function ensureFirestoreUserProfile(
  uid: string,
  profile: LearnerProfile,
  extra?: {
    email?: string | null;
    piUsername?: string | null;
    authProvider?: 'google' | 'pi' | 'hybrid';
  }
): Promise<LearnerProfile | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return null;
  }

  const userPath = `users/${uid}`;
  const docRef = doc(db, 'users', uid);

  try {
    const snap = await getDocFromServer(docRef);
    if (snap.exists()) {
      const data = snap.data() as Record<string, unknown>;
      return {
        ...profile,
        displayName:
          typeof data.displayName === 'string' && data.displayName.trim()
            ? data.displayName
            : profile.displayName,
        handle:
          typeof data.handle === 'string' && data.handle.trim()
            ? data.handle
            : profile.handle,
        headline: typeof data.headline === 'string' ? data.headline : profile.headline,
        bio: typeof data.bio === 'string' ? data.bio : profile.bio,
        avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : profile.avatarUrl,
        preferredLanguage: normalizeLearningLanguage(data.preferredLanguage),
        selectedCategoryId:
          typeof data.selectedCategoryId === 'string' && data.selectedCategoryId
            ? (data.selectedCategoryId as SkillCategoryId)
            : profile.selectedCategoryId,
        onboardingCompleted: Boolean(data.onboardingCompleted),
        xp: typeof data.xp === 'number' ? data.xp : profile.xp,
        streakDays: typeof data.streakDays === 'number' ? data.streakDays : profile.streakDays,
        repairedDaysCount:
          typeof data.repairedDaysCount === 'number' ? data.repairedDaysCount : profile.repairedDaysCount ?? 0,
        lastDailyClaimDate:
          typeof data.lastDailyClaimDate === 'string'
            ? data.lastDailyClaimDate
            : profile.lastDailyClaimDate,
        weeklyGoalXp:
          typeof data.weeklyGoalXp === 'number' ? data.weeklyGoalXp : profile.weeklyGoalXp,
        weeklyEarnedXp:
          typeof data.weeklyEarnedXp === 'number' ? data.weeklyEarnedXp : profile.weeklyEarnedXp,
        enrolledPathIds: Array.isArray(data.enrolledPathIds)
          ? (data.enrolledPathIds as string[]).slice(0, 60)
          : profile.enrolledPathIds,
        completedQuestIds: Array.isArray(data.completedQuestIds)
          ? (data.completedQuestIds as string[]).slice(0, 200)
          : profile.completedQuestIds,
        completedLessonIds: Array.isArray(data.completedLessonIds)
          ? (data.completedLessonIds as string[]).slice(0, 500)
          : profile.completedLessonIds,
        unlockedAchievementIds: Array.isArray(data.unlockedAchievementIds)
          ? (data.unlockedAchievementIds as string[]).slice(0, 100)
          : profile.unlockedAchievementIds,
        claimedRewardMilestones: Array.isArray(data.claimedRewardMilestones)
          ? (data.claimedRewardMilestones as number[]).slice(0, 40)
          : profile.claimedRewardMilestones,
        weeklyDays: Array.isArray(data.weeklyDays)
          ? (data.weeklyDays as LearnerProfile['weeklyDays']).slice(0, 7)
          : profile.weeklyDays,
        skillsProgress: Array.isArray(data.skillsProgress)
          ? (data.skillsProgress as LearnerProfile['skillsProgress']).slice(0, 40)
          : profile.skillsProgress,
      };
    }

    const payload = buildFirestoreUserPayload(uid, profile, extra, true);
    await setDoc(docRef, payload);
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

function buildFirestoreUserPayload(
  uid: string,
  profile: LearnerProfile,
  extra?: {
    email?: string | null;
    piUsername?: string | null;
    authProvider?: 'google' | 'pi' | 'hybrid';
  },
  isCreate = false
): Record<string, unknown> {
  const email = (extra?.email ?? auth.currentUser?.email ?? '').slice(0, 200);
  const displayName = (profile.displayName || auth.currentUser?.displayName || 'SkillQuest Learner')
    .trim()
    .slice(0, 100);
  const handle = (profile.handle || 'learner').trim().slice(0, 64);

  const base: Record<string, unknown> = {
    uid,
    email,
    displayName,
    handle,
    headline: (profile.headline || 'SkillQuest Learner').slice(0, 160),
    bio: (profile.bio || '').slice(0, 600),
    avatarUrl: (profile.avatarUrl || auth.currentUser?.photoURL || '').slice(0, 512),
    authProvider: extra?.authProvider ?? (extra?.piUsername ? 'hybrid' : 'google'),
    piUsername: (extra?.piUsername || '').slice(0, 64),
    preferredLanguage: normalizeLearningLanguage(profile.preferredLanguage),
    selectedCategoryId: (profile.selectedCategoryId || '').slice(0, 64),
    onboardingCompleted: Boolean(profile.onboardingCompleted),
    xp: Math.max(0, Math.min(10000000, Math.round(profile.xp))),
    streakDays: Math.max(0, Math.min(10000, Math.round(profile.streakDays))),
    repairedDaysCount: Math.max(0, Math.min(10000, Math.round(profile.repairedDaysCount ?? 0))),
    lastDailyClaimDate: (profile.lastDailyClaimDate || '').slice(0, 20),
    weeklyGoalXp: Math.max(0, Math.min(100000, Math.round(profile.weeklyGoalXp))),
    weeklyEarnedXp: Math.max(0, Math.min(1000000, Math.round(profile.weeklyEarnedXp))),
    enrolledPathIds: (profile.enrolledPathIds ?? []).slice(0, 60),
    completedQuestIds: (profile.completedQuestIds ?? []).slice(0, 200),
    completedLessonIds: (profile.completedLessonIds ?? []).slice(0, 500),
    unlockedAchievementIds: (profile.unlockedAchievementIds ?? []).slice(0, 100),
    claimedRewardMilestones: (profile.claimedRewardMilestones ?? []).slice(0, 40),
    weeklyDays: (profile.weeklyDays ?? []).slice(0, 7),
    skillsProgress: (profile.skillsProgress ?? []).slice(0, 40),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    base.createdAt = serverTimestamp();
  }
  return base;
}

export async function syncLearnerProfileToFirestore(
  uid: string,
  profile: LearnerProfile,
  extra?: {
    email?: string | null;
    piUsername?: string | null;
    authProvider?: 'google' | 'pi' | 'hybrid';
  }
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const userPath = `users/${uid}`;
  const docRef = doc(db, 'users', uid);

  try {
    const updateFields = buildFirestoreUserPayload(uid, profile, extra, false);
    delete updateFields.uid;
    delete updateFields.email;
    await updateDoc(docRef, updateFields);
  } catch (error) {
    // If doc doesn't exist yet, create cleanly
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('not-found') || msg.toLowerCase().includes('no document')) {
      try {
        await setDoc(docRef, buildFirestoreUserPayload(uid, profile, extra, true));
        return;
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, userPath);
      }
    }
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function recordCheckInToFirestore(
  uid: string,
  entry: Omit<FirestoreCheckInDoc, 'id' | 'userId'>
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const docId = sanitizeId(`${entry.dateKey}_${entry.status}_${Date.now()}`);
  const path = `users/${uid}/checkins/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'checkins', docId), {
      userId: uid,
      dateKey: entry.dateKey,
      dayLabel: entry.dayLabel.slice(0, 24),
      status: entry.status,
      xpEarned: Math.max(0, Math.min(10000, Math.round(entry.xpEarned))),
      adId: (entry.adId || '').slice(0, 128),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createOrCompletePaymentInFirestore(
  uid: string,
  payment: Omit<FirestorePaymentDoc, 'id' | 'userId'>
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const cleanPayId = sanitizeId(payment.paymentId);
  const path = `users/${uid}/payments/${cleanPayId}`;
  const docRef = doc(db, 'users', uid, 'payments', cleanPayId);
  try {
    if (payment.status !== 'pending') {
      try {
        await updateDoc(docRef, {
          status: payment.status,
          txid: (payment.txid || '').slice(0, 160),
          updatedAt: serverTimestamp(),
        });
        return;
      } catch {
        // Fall back to initial create if pending record was not created yet
      }
    }
    await setDoc(docRef, {
      userId: uid,
      paymentId: cleanPayId,
      amountPi: payment.amountPi,
      memo: payment.memo.slice(0, 240),
      status: payment.status,
      txid: (payment.txid || '').slice(0, 160),
      benefit: payment.benefit,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addNotificationToFirestore(
  uid: string,
  notif: Omit<FirestoreNotificationDoc, 'id' | 'userId' | 'createdAt'>
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const docId = sanitizeId(`notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
  const path = `users/${uid}/notifications/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notifications', docId), {
      userId: uid,
      title: notif.title.slice(0, 140),
      body: notif.body.slice(0, 400),
      category: notif.category,
      read: notif.read,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markNotificationReadInFirestore(
  uid: string,
  notifId: string
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const path = `users/${uid}/notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'notifications', notifId), {
      read: true,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserNotifications(
  uid: string,
  onData: (items: FirestoreNotificationDoc[]) => void
): () => void {
  const path = `users/${uid}/notifications`;
  const q = query(
    collection(db, 'users', uid, 'notifications'),
    orderBy('createdAt', 'desc'),
    limit(15)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: FirestoreNotificationDoc[] = snap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          userId: String(raw.userId ?? uid),
          title: String(raw.title ?? ''),
          body: String(raw.body ?? ''),
          category: (raw.category as FirestoreNotificationDoc['category']) ?? 'system',
          read: Boolean(raw.read),
          createdAt: raw.createdAt,
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function listRecentCheckIns(uid: string): Promise<FirestoreCheckInDoc[]> {
  const path = `users/${uid}/checkins`;
  try {
    const q = query(
      collection(db, 'users', uid, 'checkins'),
      orderBy('createdAt', 'desc'),
      limit(14)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        userId: String(raw.userId ?? uid),
        dateKey: String(raw.dateKey ?? ''),
        dayLabel: String(raw.dayLabel ?? ''),
        status: raw.status === 'repaired' ? 'repaired' : 'claimed',
        xpEarned: Number(raw.xpEarned ?? 0),
        adId: typeof raw.adId === 'string' ? raw.adId : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

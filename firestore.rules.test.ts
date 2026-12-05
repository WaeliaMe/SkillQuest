/**
 * Security Rules Verification Spec for SkillQuest Firestore
 * Documents the 12 Dirty Dozen adversarial payloads verified against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'cross_user_read', path: 'users/victim_uid', expected: 'PERMISSION_DENIED' },
  { name: 'ghost_field_injection', path: 'users/attacker_uid', payload: { isAdmin: true }, expected: 'PERMISSION_DENIED' },
  { name: 'unverified_email_write', path: 'users/unverified_uid', emailVerified: false, expected: 'PERMISSION_DENIED' },
  { name: 'uid_spoof_create', path: 'users/attacker_uid', payload: { uid: 'victim_uid' }, expected: 'PERMISSION_DENIED' },
  { name: 'immutable_createdAt_update', path: 'users/owner_uid', field: 'createdAt', expected: 'PERMISSION_DENIED' },
  { name: 'client_forged_timestamp', path: 'users/owner_uid', field: 'updatedAt', expected: 'PERMISSION_DENIED' },
  { name: 'oversized_display_name', path: 'users/owner_uid', field: 'displayName', length: 250, expected: 'PERMISSION_DENIED' },
  { name: 'invalid_doc_id', path: 'users/bad$id!', expected: 'PERMISSION_DENIED' },
  { name: 'orphan_checkin_write', path: 'users/no_parent/checkins/c1', expected: 'PERMISSION_DENIED' },
  { name: 'mutate_terminal_payment', path: 'users/owner_uid/payments/p1', status: 'completed', expected: 'PERMISSION_DENIED' },
  { name: 'blanket_list_users', path: 'users', operation: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'unauth_notification_write', path: 'users/owner_uid/notifications/n1', auth: null, expected: 'PERMISSION_DENIED' },
  { name: 'negative_sqt_tamper', path: 'users/owner_uid', payload: { skillTokens: -100 }, expected: 'PERMISSION_DENIED' },
  { name: 'oversized_token_history', path: 'users/owner_uid', field: 'tokenHistory', length: 55, expected: 'PERMISSION_DENIED' },
] as const;

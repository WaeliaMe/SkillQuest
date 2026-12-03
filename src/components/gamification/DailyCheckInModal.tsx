import React, { useState } from 'react';
import {
  Bell,
  Check,
  Coins,
  Flame,
  Gift,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useSkillQuest } from '../../context/SkillQuestContext';
import { getUiCopy, translateDay } from '../../lib/i18n';
import { translateTriOrMulti } from '../../lib/languages';
import { type PiBenefitType, usePiUser } from '../../pi/PiAuth';
import { AssetIcon } from '../ui/AssetKitPrimitives';

interface DailyCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DailyCheckInModal({ isOpen, onClose }: DailyCheckInModalProps) {
  const {
    profile,
    hasClaimedDailyToday,
    claimDailyReward,
    repairMissedDay,
    preferredLanguage,
    showToast,
  } = useSkillQuest();
  const {
    user: piUser,
    adBusy,
    paymentBusy,
    piNotifications,
    showRewardedAd,
    startPiPayment,
    signIn: piSignIn,
  } = usePiUser();

  const [repairingIdx, setRepairingIdx] = useState<number | null>(null);
  const [payingBenefit, setPayingBenefit] = useState<PiBenefitType | null>(null);
  const [noticeText, setNoticeText] = useState<string | null>(null);

  if (!isOpen) return null;

  const isRtl = preferredLanguage === 'ar';
  const copy = getUiCopy(preferredLanguage);
  const weeklyDays = profile.weeklyDays;
  const firstIncompleteIdx = weeklyDays.findIndex((d) => !d.completed);
  const todayIndex = firstIncompleteIdx >= 0 ? firstIncompleteIdx : weeklyDays.length - 1;
  const dailyBonusXp = profile.streakDays >= 6 ? 75 : 35;

  // Missed days are incomplete days appearing before an already-completed later day, or before todayIndex
  const highestCompletedIdx = weeklyDays.reduce(
    (acc, d, idx) => (d.completed ? idx : acc),
    -1
  );

  const handleWatchAdAndRepair = async (dayIndex: number) => {
    setNoticeText(null);
    setRepairingIdx(dayIndex);
    try {
      const adResult = await showRewardedAd();
      if (!adResult.rewarded) {
        setNoticeText(
          adResult.reason ||
            translateTriOrMulti(preferredLanguage, {
              en: 'Pi Rewarded Ad could not finish. Open SkillQuest in Pi Browser to watch ads and repair missed days.',
              ar: 'تعذر إكمال إعلان Pi. افتح التطبيق داخل متصفح Pi Browser لمشاهدة الإعلان وترقيع اليوم الفائت.',
              fr: 'La publicité Pi n’a pas pu être complétée. Ouvrez l’app dans Pi Browser.',
              es: 'No se pudo completar el anuncio de Pi. Abre la app en Pi Browser.',
              de: 'Pi-Anzeige konnte nicht beendet werden. Öffne die App im Pi Browser.',
              tr: 'Pi reklamı tamamlanamadı. Uygulamayı Pi Browser içinde açın.',
            })
        );
        return;
      }
      repairMissedDay(dayIndex, adResult.adId);
    } finally {
      setRepairingIdx(null);
    }
  };

  const handlePiPayment = async (benefit: PiBenefitType, amount: number, memo: string) => {
    setNoticeText(null);
    setPayingBenefit(benefit);
    try {
      const result = await startPiPayment({ amount, memo, benefit });
      if (!result.success) {
        setNoticeText(
          result.error ||
            translateTriOrMulti(preferredLanguage, {
              en: 'Pi payment did not complete.',
              ar: 'لم تكتمل عملية الدفع عبر Pi.',
              fr: 'Le paiement Pi n’a pas abouti.',
              es: 'El pago con Pi no se completó.',
              de: 'Pi-Zahlung wurde nicht abgeschlossen.',
              tr: 'Pi ödemesi tamamlanmadı.',
            })
        );
        return;
      }
      showToast(
        translateTriOrMulti(preferredLanguage, {
          en: 'Pi Payment Verified',
          ar: 'تم تأكيد الدفع عبر Pi',
          fr: 'Paiement Pi vérifié',
          es: 'Pago Pi verificado',
          de: 'Pi-Zahlung bestätigt',
          tr: 'Pi Ödemesi Onaylandı',
        }),
        memo,
        'success'
      );
    } finally {
      setPayingBenefit(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-checkin-modal-title"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl sq-card-gold rounded-3xl p-5 sm:p-8 space-y-6 relative my-auto max-h-[92vh] overflow-y-auto shadow-[0_24px_80px_-15px_rgba(0,0,0,0.95)]">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl border border-[#F59E0B]/45 bg-gradient-to-br from-[#F59E0B]/25 to-[#8B5CF6]/20 flex items-center justify-center shrink-0">
              <AssetIcon name="streak-flame" size="lg" glow="gold" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2
                  id="daily-checkin-modal-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]"
                >
                  {translateTriOrMulti(preferredLanguage, {
                    en: 'Daily Check-In & Streak Hub',
                    ar: 'مركز التسجيل اليومي والسلسلة',
                    fr: 'Centre de Présence Quotidienne',
                    es: 'Centro de Registro Diario',
                    de: 'Täglicher Check-in & Serie',
                    tr: 'Günlük Giriş ve Seri Merkezi',
                  })}
                </h2>
                <span className="px-3 py-1 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/45 text-xs font-mono-num font-bold text-[#FDE68A] inline-flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span>
                    {profile.streakDays}
                    {translateTriOrMulti(preferredLanguage, {
                      en: 'd',
                      ar: 'ي',
                      fr: 'j',
                      es: 'd',
                      de: 'T',
                      tr: 'g',
                    })}
                  </span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1">
                {translateTriOrMulti(preferredLanguage, {
                  en: 'Claim daily XP bonuses, watch a Pi Rewarded Ad to repair missed days, and manage Pi perks.',
                  ar: 'احصل على مكافأة الحضور اليومي، وشاهد إعلان Pi لترقيع أي يوم فائت، وتابع إشعارات Pi.',
                  fr: 'Réclamez votre bonus quotidien et réparez un jour manqué via une pub Pi.',
                  es: 'Reclama bonos diarios y repara días perdidos viendo un anuncio de Pi.',
                  de: 'Sichere tägliche Boni und repariere verpasste Tage mit einer Pi-Anzeige.',
                  tr: 'Günlük XP bonuslarını al ve kaçırılan günleri Pi reklamı izleyerek onar.',
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Daily Check-In"
            className="self-end sm:self-auto min-w-[42px] min-h-[42px] rounded-xl border border-white/15 bg-white/5 flex items-center justify-center text-[#D1D5DB] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {noticeText && (
          <div className="rounded-2xl border border-[#F59E0B]/45 bg-[#F59E0B]/12 px-4 py-3 text-xs sm:text-sm text-[#FEF3C7]">
            {noticeText}
          </div>
        )}

        {/* Primary Action Banner */}
        <div className="rounded-2xl border border-[#B6F36A]/35 bg-gradient-to-r from-[#111936] via-[#171B3E] to-[#12262D] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B6F36A]">
              {translateTriOrMulti(preferredLanguage, {
                en: "Today's Check-In Bonus",
                ar: 'مكافأة التسجيل لليوم',
                fr: 'Bonus du jour',
                es: 'Bono de hoy',
                de: 'Heutiger Bonus',
                tr: 'Bugünkü Giriş Ödülü',
              })}
            </p>
            <p className="text-lg sm:text-xl font-display font-bold text-[#F8FAFC] tabular-nums">
              +{dailyBonusXp} {copy.common.xp} ·{' '}
              {profile.streakDays >= 6
                ? copy.checkIn.chestReady
                : translateTriOrMulti(preferredLanguage, {
                    en: 'Keep your streak alive',
                    ar: 'حافظ على استمرارية سلسلتك اليومية',
                    fr: 'Gardez votre série active',
                    es: 'Mantén viva tu racha diaria',
                    de: 'Halte deine Lernserie aktiv',
                    tr: 'Günlük serini canlı tut',
                  })}
            </p>
          </div>

          <button
            type="button"
            onClick={claimDailyReward}
            disabled={hasClaimedDailyToday}
            className={`min-h-[48px] px-6 py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2.5 transition-all shrink-0 ${
              hasClaimedDailyToday
                ? 'bg-[#B6F36A]/18 text-[#B6F36A] border border-[#B6F36A]/45 cursor-default'
                : 'sq-btn-lime'
            }`}
          >
            {hasClaimedDailyToday ? (
              <>
                <Check className="w-5 h-5" />
                <span>
                  {translateTriOrMulti(preferredLanguage, {
                    en: 'Checked In Today',
                    ar: 'تم التسجيل اليوم',
                    fr: 'Validé aujourd’hui',
                    es: 'Registrado hoy',
                    de: 'Heute eingecheckt',
                    tr: 'Bugün Alındı',
                  })}
                </span>
              </>
            ) : (
              <>
                <Gift className="w-5 h-5" />
                <span>
                  {translateTriOrMulti(preferredLanguage, {
                    en: `Check In Now (+${dailyBonusXp} XP)`,
                    ar: `سجّل حضورك الآن (+${dailyBonusXp} XP)`,
                    fr: `Valider (+${dailyBonusXp} XP)`,
                    es: `Registrar hoy (+${dailyBonusXp} XP)`,
                    de: `Jetzt einchecken (+${dailyBonusXp} XP)`,
                    tr: `Şimdi Al (+${dailyBonusXp} XP)`,
                  })}
                </span>
              </>
            )}
          </button>
        </div>

        {/* 7-Day Large Interactive Calendar with Missed-Day Pi Ad Repair */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
              {translateTriOrMulti(preferredLanguage, {
                en: 'Weekly Attendance & Missed-Day Repair',
                ar: 'سجل الأسبوع وإصلاح الأيام الفائتة',
                fr: 'Présence hebdomadaire & réparation',
                es: 'Asistencia semanal y reparación',
                de: 'Wochenübersicht & Tagesreparatur',
                tr: 'Haftalık Katılım ve Gün Onarımı',
              })}
            </h3>
            <span className="text-xs text-[#9CA3AF]">
              {translateTriOrMulti(preferredLanguage, {
                en: `Repaired days: ${profile.repairedDaysCount ?? 0}`,
                ar: `أيام تم إصلاحها: ${profile.repairedDaysCount ?? 0}`,
                fr: `Jours réparés : ${profile.repairedDaysCount ?? 0}`,
                es: `Días reparados: ${profile.repairedDaysCount ?? 0}`,
                de: `Reparierte Tage: ${profile.repairedDaysCount ?? 0}`,
                tr: `Onarılan gün: ${profile.repairedDaysCount ?? 0}`,
              })}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {weeklyDays.map((d, idx) => {
              const isMissed = !d.completed && (idx < highestCompletedIdx || idx < todayIndex);
              const isTodayTarget = !d.completed && !isMissed && idx === todayIndex;
              const isRepairingThis = repairingIdx === idx;

              return (
                <div
                  key={d.day}
                  className={`rounded-2xl border p-3.5 flex flex-col items-center justify-between gap-2.5 text-center transition-all min-h-[152px] ${
                    d.completed
                      ? 'border-[#B6F36A]/55 bg-gradient-to-b from-[#B6F36A]/18 to-[#0D1429] text-[#F8FAFC]'
                      : isMissed
                        ? 'border-amber-400/55 bg-gradient-to-b from-amber-500/15 to-[#0D1326] text-[#FEF3C7]'
                        : isTodayTarget
                          ? 'border-[#8B5CF6]/70 bg-[#8B5CF6]/18 text-[#F8FAFC]'
                          : 'border-white/10 bg-[#0B1122] text-[#9CA3AF]'
                  }`}
                >
                  <p className="font-display text-sm font-bold">{translateDay(d.day, preferredLanguage)}</p>

                  {d.completed ? (
                    <div className="w-10 h-10 rounded-full bg-[#B6F36A]/20 border border-[#B6F36A]/65 flex items-center justify-center text-[#B6F36A]">
                      <Check className="w-5 h-5 stroke-[2.5]" />
                    </div>
                  ) : isMissed ? (
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-300">
                      <Wrench className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/50 flex items-center justify-center text-[#C4B5FD]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}

                  {d.completed ? (
                    <span className="text-[11px] font-mono-num text-[#B6F36A] tabular-nums">
                      {d.minutes}{isRtl ? 'د' : 'm'} · {copy.checkIn.done}
                    </span>
                  ) : isMissed ? (
                    <button
                      type="button"
                      disabled={adBusy || isRepairingThis}
                      onClick={() => void handleWatchAdAndRepair(idx)}
                      className="w-full py-1.5 px-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/60 text-[11px] font-bold text-[#FEF3C7] inline-flex items-center justify-center gap-1 transition-colors disabled:opacity-60"
                    >
                      {isRepairingThis ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Play className="w-3 h-3 fill-current" />
                      )}
                      <span>
                        {translateTriOrMulti(preferredLanguage, {
                          en: 'Repair (Pi Ad)',
                          ar: 'ترقيع (إعلان Pi)',
                          fr: 'Réparer (Pub Pi)',
                          es: 'Reparar (Ad Pi)',
                          de: 'Reparieren (Pi)',
                          tr: 'Onar (Pi Reklam)',
                        })}
                      </span>
                    </button>
                  ) : isTodayTarget ? (
                    <span className="text-[11px] font-semibold text-[#C4B5FD]">
                      {translateTriOrMulti(preferredLanguage, {
                        en: 'Today',
                        ar: 'اليوم',
                        fr: "Aujourd'hui",
                        es: 'Hoy',
                        de: 'Heute',
                        tr: 'Bugün',
                      })}
                    </span>
                  ) : (
                    <span className="text-[11px] opacity-60">
                      {idx === 6 ? '+75 XP' : `${copy.checkIn.dayPrefix} ${idx + 1}`}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pi Network Ecosystem Panel: Pi Payments & Pi Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-white/10">
          {/* Pi SDK Payments */}
          <div className="rounded-2xl border border-[#F59E0B]/30 bg-[#0B1024] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#FBBF24]" />
                <h4 className="font-display text-sm font-bold text-[#F8FAFC]">
                  {translateTriOrMulti(preferredLanguage, {
                    en: 'Pi Network Boosts & Payments',
                    ar: 'مدفوعات ومزايا Pi Network',
                    fr: 'Paiements & Bonus Pi Network',
                    es: 'Pagos y Mejoras Pi Network',
                    de: 'Pi Network Zahlungen & Boni',
                    tr: 'Pi Network Ödemeleri ve Güçlendirmeler',
                  })}
                </h4>
              </div>
              {!piUser && (
                <button
                  type="button"
                  onClick={() => void piSignIn()}
                  className="text-[11px] font-semibold text-[#FBBF24] hover:underline"
                >
                  {translateTriOrMulti(preferredLanguage, {
                    en: 'Connect Pi',
                    ar: 'ربط Pi',
                    fr: 'Connecter Pi',
                    es: 'Conectar Pi',
                    de: 'Pi verbinden',
                    tr: 'Pi Bağla',
                  })}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={paymentBusy}
                onClick={() =>
                  void handlePiPayment('streak_shield', 0.5, 'SkillQuest 7-Day Streak Shield')
                }
                className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 hover:bg-[#F59E0B]/20 p-3 text-start transition-colors disabled:opacity-60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FDE68A]">
                    <ShieldCheck className="w-4 h-4 text-[#FBBF24]" />
                    <span>{copy.checkIn.streakShield}</span>
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[#FBBF24]">
                    {payingBenefit === 'streak_shield' ? '…' : '0.5 π'}
                  </span>
                </div>
                <p className="text-[11px] text-[#CBD5E1] mt-1">
                  {translateTriOrMulti(preferredLanguage, {
                    en: 'Protect active streak via Pi SDK payment',
                    ar: 'احمِ سلسلتك النشطة عبر دفع شبكة Pi',
                    fr: 'Protégez votre série via paiement Pi',
                    es: 'Protege tu racha con pago Pi',
                    de: 'Schütze deine Serie via Pi-Zahlung',
                    tr: 'Aktif serini Pi ödemesiyle koru',
                  })}
                </p>
              </button>

              <button
                type="button"
                disabled={paymentBusy}
                onClick={() =>
                  void handlePiPayment('supporter_badge', 1, 'SkillQuest Pioneer Supporter Pass')
                }
                className="rounded-xl border border-[#8B5CF6]/40 bg-[#8B5CF6]/12 hover:bg-[#8B5CF6]/22 p-3 text-start transition-colors disabled:opacity-60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DDD6FE]">
                    <Sparkles className="w-4 h-4 text-[#B6F36A]" />
                    <span>{copy.checkIn.pioneerPass}</span>
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[#B6F36A]">
                    {payingBenefit === 'supporter_badge' ? '…' : '1.0 π'}
                  </span>
                </div>
                <p className="text-[11px] text-[#CBD5E1] mt-1">
                  {translateTriOrMulti(preferredLanguage, {
                    en: 'Unlock Supporter badge via Pi Network',
                    ar: 'افتح وسام الداعم الرائد عبر شبكة Pi',
                    fr: 'Débloquez le badge Pionnier via Pi',
                    es: 'Desbloquea insignia Pionero vía Pi',
                    de: 'Pionier-Abzeichen via Pi freischalten',
                    tr: 'Pi Network ile Destekçi rozetini aç',
                  })}
                </p>
              </button>
            </div>
          </div>

          {/* Pi & Cloud Notifications */}
          <div className="rounded-2xl border border-white/10 bg-[#0B1024] p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#38BDF8]" />
              <h4 className="font-display text-sm font-bold text-[#F8FAFC]">
                {translateTriOrMulti(preferredLanguage, {
                  en: 'Pi Notifications & Activity',
                  ar: 'إشعارات Pi والنشاطات',
                  fr: 'Notifications Pi',
                  es: 'Notificaciones Pi',
                  de: 'Pi-Benachrichtigungen',
                  tr: 'Pi Bildirimleri',
                })}
              </h4>
            </div>
            {piNotifications.length === 0 ? (
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                {translateTriOrMulti(preferredLanguage, {
                  en: 'Pi rewards, ad repairs, and payment confirmations appear here automatically.',
                  ar: 'ستظهر هنا تنبيهات مكافآت Pi وإعلانات الترقيع والمدفوعات تلقائياً.',
                  fr: 'Les récompenses Pi et confirmations apparaîtront ici.',
                  es: 'Las recompensas y avisos de Pi aparecerán aquí.',
                  de: 'Pi-Belohnungen und Hinweise erscheinen hier.',
                  tr: 'Pi ödülleri ve reklam bildirimleri burada görünür.',
                })}
              </p>
            ) : (
              <div className="space-y-1.5 max-h-28 overflow-y-auto pe-1">
                {piNotifications.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#F3F4F6] truncate">{item.title}</p>
                      <p className="text-[11px] text-[#9CA3AF] truncate">{item.body}</p>
                    </div>
                    <span className="text-[10px] font-mono-num text-[#B6F36A] shrink-0">
                      π
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

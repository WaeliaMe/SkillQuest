import React from 'react';
import { SkillCategoryId } from '../../types/skillquest';
import {
  AssetIcon,
  getCategoryAssetName,
  MountainBackdrop,
  PlatformStage,
} from './AssetKitPrimitives';

/**
 * Hero illustration panel backed by extracted 3D alpine peaks and 3D SkillQuest platform.
 */
export function FuturisticHeroIllustration() {
  return (
    <div className="relative h-full min-h-[320px] md:min-h-[410px] rounded-3xl overflow-hidden sq-kit-card flex items-center justify-center p-6 select-none">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_55%_48%,rgba(139,92,246,0.38)_0%,rgba(91,33,182,0.18)_42%,rgba(11,15,30,0.95)_85%)]"
      />
      <MountainBackdrop className="h-44 sm:h-52" opacity={0.65} />

      <div className="relative z-10 flex flex-col items-center gap-4">
        <PlatformStage asset="sq-emblem-3d" size="lg" glow="purple" />
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-full border border-[#B6F36A]/45 bg-[#111827]/90 backdrop-blur-md shadow-lg inline-flex items-center gap-1.5">
            <AssetIcon name="target-growth" size="xs" glow="lime" />
            <span className="font-mono-num text-xs font-bold text-[#B6F36A] tabular-nums">
              +250 XP
            </span>
          </div>
          <div className="px-3 py-1.5 rounded-full border border-[#8B5CF6]/45 bg-[#151C32]/90 backdrop-blur-md shadow-lg inline-flex items-center gap-1.5">
            <AssetIcon name="learn-books" size="xs" glow="purple" />
            <span className="font-mono-num text-xs font-semibold text-[#DDD6FE]">
              Verified Skills
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface QuestBannerIllustrationProps {
  categoryId?: SkillCategoryId;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
}

/**
 * Quest Details header stage featuring extracted 3D alpine peaks, glowing purple
 * circular pedestal, and category 3D centerpiece illustration.
 */
export function QuestBannerIllustration({
  categoryId,
  label,
}: QuestBannerIllustrationProps) {
  const assetName = categoryId ? getCategoryAssetName(categoryId) : 'target-growth';

  return (
    <div className="relative h-44 md:h-52 w-full rounded-2xl overflow-hidden border border-[#8B5CF6]/40 bg-[#0B0F20] flex items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.42)_0%,rgba(13,18,36,0.96)_76%)]"
      />
      <MountainBackdrop className="h-32 md:h-36" opacity={0.72} />

      <div className="relative z-10 flex flex-col items-center">
        <PlatformStage asset={assetName} size="md" glow="purple" />
        <span className="-mt-1 px-3 py-0.5 rounded-full border border-[#B6F36A]/45 bg-[#0D1326]/90 font-mono-num text-[11px] font-semibold text-[#B6F36A] tracking-wide shadow-[0_0_16px_-4px_rgba(182,243,106,0.5)]">
          {label}
        </span>
      </div>
    </div>
  );
}

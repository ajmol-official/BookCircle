import React from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Award01Icon,
  CheckmarkCircle02Icon,
  ShieldCheckIcon,
  BookOpen01Icon,
  StarIcon,
  ArrowRight01Icon,
} from '@hugeicons/core-free-icons';
import { BaseModal } from '../common/BaseModal';
import { MODAL_FOOTER_PRIMARY_BTN_CLASS } from '../common/modalStyles';
import type { AchievementPillarId, ReaderAchievementSlot } from '../../utils/readerAchievements';

interface ReaderMilestonesModalProps {
  isOpen: boolean;
  onClose: () => void;
  readerName: string;
  isOwnProfile: boolean;
  slots: ReaderAchievementSlot[];
  highlightedPillar?: AchievementPillarId;
  onOpenReliabilityModal: () => void;
}

const PILLAR_ICONS: Record<AchievementPillarId, typeof ShieldCheckIcon> = {
  reliability: ShieldCheckIcon,
  sharing: Award01Icon,
  reading: BookOpen01Icon,
  reviews: StarIcon,
};

/**
 * Clean 640px modal showing the reader's 4 priority recognition pillars.
 * Own profile includes progress toward the next tier; public views highlight earned standing only.
 */
export const ReaderMilestonesModal: React.FC<ReaderMilestonesModalProps> = ({
  isOpen,
  onClose,
  readerName,
  isOwnProfile,
  slots,
  highlightedPillar,
  onOpenReliabilityModal,
}) => {
  const firstName = readerName.split(' ')[0] || 'Reader';
  const earnedCount = slots.filter((s) => s.earned).length;

  const eyebrow = (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand bg-brand/10 px-2.5 py-0.5 rounded-full">
      Community Recognition · {earnedCount}/{slots.length} Earned
    </span>
  );

  const header = (
    <div>
      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-slate-900">
        {isOwnProfile ? 'Your Reading & Sharing Milestones' : `${firstName}’s Community Standing`}
      </h3>
      <p className="text-xs sm:text-sm text-slate-500 mt-1">
        {isOwnProfile
          ? 'Four priority pillars recognize real book sharing, punctual returns, reading records, and helpful reviews.'
          : `Verified reading habits, sharing activity, and neighbor trust signals for ${readerName}.`}
      </p>
    </div>
  );

  const footer = (
    <div className="w-full flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenReliabilityModal();
        }}
        className="text-xs sm:text-sm font-medium text-brand hover:text-brand-dark inline-flex items-center gap-1.5 cursor-pointer transition"
      >
        <HugeiconsIcon icon={ShieldCheckIcon} size={16} />
        <span>5-Tier Return System</span>
        <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
      </button>

      <button
        type="button"
        onClick={onClose}
        className={MODAL_FOOTER_PRIMARY_BTN_CLASS}
      >
        Done
      </button>
    </div>
  );

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      ariaLabel={isOwnProfile ? 'Reading and Sharing Milestones' : `${readerName} Milestones`}
      headerEyebrow={eyebrow}
      header={header}
      footer={footer}
      bodyClassName="pt-2 pb-4 space-y-3"
    >
      {slots.map((slot) => {
        const Icon = PILLAR_ICONS[slot.id];
        const isHighlighted = highlightedPillar === slot.id;
        const pct =
          slot.progressTarget > 0
            ? Math.min(100, Math.round((slot.progressCurrent / slot.progressTarget) * 100))
            : 0;

        return (
          <div
            key={slot.id}
            className={`p-4 rounded-xl border transition ${
              isHighlighted
                ? 'border-brand/40 bg-brand/[0.03]'
                : slot.earned
                ? 'border-slate-200 bg-white'
                : 'border-slate-200/80 bg-slate-50/70'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    slot.earned ? 'bg-brand/10 text-brand' : 'bg-slate-200/70 text-slate-400'
                  }`}
                >
                  <HugeiconsIcon icon={Icon} size={18} strokeWidth={1.6} />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${slot.dotClass}`} />
                    <h4 className="text-sm font-semibold text-slate-800">{slot.title}</h4>
                    <span className="text-[11px] font-medium text-slate-400">
                      · {slot.pillarLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{slot.description}</p>
                </div>
              </div>

              <div className="flex flex-col items-end flex-shrink-0 gap-1">
                {slot.earned ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} size={12} />
                    <span>Earned</span>
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                    Not yet
                  </span>
                )}
                <span className="text-xs font-medium text-slate-600">{slot.subtitle}</span>
              </div>
            </div>

            {isOwnProfile && slot.tier < slot.maxTier && (
              <div className="mt-3 pt-2.5 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1.5">
                  <span>{slot.nextHint}</span>
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {Math.min(slot.progressCurrent, slot.progressTarget)}/{slot.progressTarget}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </BaseModal>
  );
};

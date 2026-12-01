import React, { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Location01Icon } from '@hugeicons/core-free-icons';
import { cleanAvatarUrl, getUserInitials } from '../../utils/avatarUtils';
import { formatDistanceLabel } from '../../utils/distanceUtils';

interface OwnerSummaryStripProps {
  verb: string;
  ownerName: string;
  ownerAvatar?: string;
  ownerDistance?: string;
  ownerTrust?: string;
  variant?: 'borrow' | 'gift';
  onOwnerClick?: () => void;
}

/**
 * Compact owner attribution footer shown inside the pinned book summary card.
 */
export const OwnerSummaryStrip: React.FC<OwnerSummaryStripProps> = ({
  verb,
  ownerName,
  ownerAvatar,
  ownerDistance,
  ownerTrust,
  variant = 'borrow',
  onOwnerClick,
}) => {
  const sanitizedAvatar = cleanAvatarUrl(ownerAvatar);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const showImage = Boolean(sanitizedAvatar && failedAvatarUrl !== sanitizedAvatar);
  const isGift = variant === 'gift';

  return (
    <div
      className={`mt-2.5 pt-2 border-t flex items-center justify-between gap-2 text-xs ${
        isGift ? 'border-emerald-200/70' : 'border-slate-200/80'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {showImage ? (
          <img
            src={sanitizedAvatar}
            alt={ownerName}
            onError={() => setFailedAvatarUrl(sanitizedAvatar)}
            className={`w-5 h-5 rounded-full object-cover flex-shrink-0 ring-1 ${
              isGift ? 'ring-emerald-200' : 'ring-slate-200'
            }`}
          />
        ) : (
          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 ${
              isGift ? 'bg-emerald-600/15 text-emerald-800' : 'bg-brand/15 text-brand'
            }`}
            aria-hidden="true"
          >
            {getUserInitials(ownerName)}
          </div>
        )}

        <p className="text-[11px] sm:text-xs text-slate-600 truncate">
          <span>{verb} </span>
          {onOwnerClick ? (
            <button
              type="button"
              onClick={onOwnerClick}
              title={`View ${ownerName}'s profile & shelf`}
              className={`font-semibold text-slate-900 underline-offset-2 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-1 rounded ${
                isGift
                  ? 'hover:text-emerald-700 focus-visible:ring-emerald-600/40'
                  : 'hover:text-brand focus-visible:ring-brand/40'
              }`}
            >
              {ownerName}
            </button>
          ) : (
            <span className="font-semibold text-slate-900">{ownerName}</span>
          )}
        </p>
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        {ownerTrust && (
          <span
            className={`hidden sm:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded ${
              isGift ? 'bg-emerald-100/80 text-emerald-800' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {ownerTrust}
          </span>
        )}
        <span className="inline-flex sm:hidden items-center gap-1 text-[11px] font-medium text-slate-500">
          <HugeiconsIcon
            icon={Location01Icon}
            size={12}
            className={isGift ? 'text-emerald-600' : 'text-slate-400'}
          />
          <span>{formatDistanceLabel(ownerDistance)}</span>
        </span>
      </div>
    </div>
  );
};

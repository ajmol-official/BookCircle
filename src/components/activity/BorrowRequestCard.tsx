import React, { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Calendar01Icon,
  Location01Icon,
  CheckmarkCircle02Icon,
  Cancel01Icon,
  BookOpen01Icon,
  GiftIcon,
  StarIcon,
  AlertCircleIcon,
  Comment01Icon
} from '@hugeicons/core-free-icons';
import type { ExchangeTransaction } from '../../types';

export interface BorrowRequestCardProps {
  request: ExchangeTransaction;
  onAcceptMeetup: (request: ExchangeTransaction) => void;
  onDecline: (request: ExchangeTransaction) => void;
  onSuggestDifferentTime: (request: ExchangeTransaction) => void;
  onMessage?: (borrowerName: string, bookTitle: string) => void;
  onSelectRequester?: (borrowerName: string, borrowerId?: string) => void;
  onSelectBook?: (bookTitle: string, bookId?: string) => void;
  isAlreadyOnLoan?: boolean;
}

/**
 * Format schedule display into Figma-style pipe format:
 * e.g. "Saturday | 11:00 AM | 23 Apr 2026"
 */
function formatMeetupSchedule(dateStr?: string, timeStr?: string): string {
  const time = timeStr || '11:00 AM';
  const rawDate = (dateStr || 'Upcoming').trim();

  // If rawDate already contains 3 pipe segments, return as-is
  if (rawDate.split('|').length === 3) {
    return rawDate;
  }

  // Handle relative keywords: "Tomorrow", "Today"
  if (rawDate.toLowerCase() === 'tomorrow') {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
    const formattedDate = d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    return `${weekday} | ${time} | ${formattedDate}`;
  }

  if (rawDate.toLowerCase() === 'today') {
    const d = new Date();
    const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
    const formattedDate = d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    return `${weekday} | ${time} | ${formattedDate}`;
  }

  // Attempt parsing as a real date (e.g. ISO format or "23 Apr 2026")
  const parsed = new Date(rawDate);
  if (!isNaN(parsed.getTime())) {
    const weekday = parsed.toLocaleDateString('en-US', { weekday: 'long' });
    const formattedDate = parsed.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    return `${weekday} | ${time} | ${formattedDate}`;
  }

  // If it's a weekday name (e.g. "Saturday", "Sunday")
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const matchedDay = weekdays.find((w) => w.toLowerCase() === rawDate.toLowerCase());
  if (matchedDay) {
    const now = new Date();
    const currentDayIdx = now.getDay();
    const targetDayIdx = weekdays.indexOf(matchedDay);
    let diff = targetDayIdx - currentDayIdx;
    if (diff <= 0) diff += 7;
    now.setDate(now.getDate() + diff);
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    return `${matchedDay} | ${time} | ${formattedDate}`;
  }

  // Fallback
  return `${rawDate} | ${time}`;
}

export const BorrowRequestCard: React.FC<BorrowRequestCardProps> = ({
  request,
  onAcceptMeetup,
  onDecline,
  onSuggestDifferentTime,
  onMessage,
  onSelectRequester,
  onSelectBook,
  isAlreadyOnLoan = false
}) => {
  const [avatarError, setAvatarError] = useState(false);
  const [coverError, setCoverError] = useState(false);

  const isGiftClaim = request.exchangeType === 'gift';
  const scheduleFormatted = formatMeetupSchedule(request.meetupDate, request.meetupTime);

  // Trust rating helper (defaults to 4.6 if not provided)
  const trustRating = request.borrowerTrust && request.borrowerTrust.match(/\d+(\.\d+)?/)?.[0] || '4.6';
  const trustBadgeText = request.borrowerTrust?.split('·')?.[0]?.trim() || 'Reliable Neighbor';

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-2xs hover:shadow-card transition-all flex flex-col justify-between group">
      <div>
        {/* ─── Top Header: Requester Identity & Action Controls ─── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Requester Identity */}
          <div
            onClick={() => onSelectRequester?.(request.borrowerName, request.borrowerId)}
            className={`flex items-center gap-3.5 ${
              onSelectRequester ? 'cursor-pointer group/requester' : ''
            }`}
            title={`View ${request.borrowerName}'s profile`}
          >
            {request.borrowerAvatar && !avatarError ? (
              <img
                src={request.borrowerAvatar}
                alt={request.borrowerName}
                onError={() => setAvatarError(true)}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-100 group-hover/requester:ring-brand/40 transition-all flex-shrink-0"
                loading="lazy"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-brand/10 border-2 border-brand/20 text-brand font-bold text-sm flex items-center justify-center flex-shrink-0 select-none shadow-xs">
                {request.borrowerName.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="font-serif text-lg font-bold text-slate-900 group-hover/requester:text-brand transition-colors truncate leading-tight">
                {request.borrowerName}
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-0.5">
                <span>{trustBadgeText}</span>
                <HugeiconsIcon
                  icon={StarIcon}
                  size={13}
                  className="text-amber-500 fill-amber-500 flex-shrink-0"
                />
                <span className="font-semibold text-slate-700">{trustRating}</span>
              </div>
            </div>
          </div>

          {/* Top Action Controls: Decline, Accept Meetup, Message */}
          <div className="flex items-center justify-end gap-2.5 sm:gap-3 w-full sm:w-auto pt-2 sm:pt-0">
            {/* Decline Button */}
            <button
              type="button"
              onClick={() => onDecline(request)}
              className="flex-1 sm:flex-initial h-10 px-4 sm:px-5 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
              title="Decline this request"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={15} />
              <span>Decline</span>
            </button>

            {/* Accept Meetup Button / Copy On Loan Status */}
            {isAlreadyOnLoan ? (
              <div
                className="flex-1 sm:flex-initial h-10 px-3.5 sm:px-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-not-allowed select-none"
                title="Your copy of this title is currently on loan. Once returned, you can accept new requests."
              >
                <HugeiconsIcon icon={AlertCircleIcon} size={15} className="text-amber-600 flex-shrink-0" />
                <span>Copy On Loan</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onAcceptMeetup(request)}
                className="flex-1 sm:flex-initial h-10 px-4 sm:px-5 rounded-xl bg-brand hover:bg-brand-dark active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                title="Accept meetup and schedule book handover"
              >
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
                <span>Accept Meetup</span>
              </button>
            )}

            {/* Quick Message Button (Talk before accepting or declining) */}
            {onMessage && (
              <button
                type="button"
                onClick={() => onMessage(request.borrowerName, request.bookTitle)}
                className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-brand transition flex items-center justify-center flex-shrink-0 active:scale-95 cursor-pointer"
                title={`Message ${request.borrowerName} before deciding`}
                aria-label={`Message ${request.borrowerName}`}
              >
                <HugeiconsIcon icon={Comment01Icon} size={18} />
              </button>
            )}
          </div>
        </div>

        {/* ─── Informational Notice If Book Is Currently On Loan ─── */}
        {isAlreadyOnLoan && (
          <div className="flex items-center gap-2 bg-amber-50/90 border border-amber-200/80 rounded-xl px-3.5 py-2 my-2.5 text-xs text-amber-800">
            <HugeiconsIcon icon={AlertCircleIcon} size={15} className="text-amber-600 flex-shrink-0" />
            <span>
              Your copy of this title is currently out on loan. Once the current exchange is marked as returned, you can accept new requests.
            </span>
          </div>
        )}

        {/* ─── Middle Section: Requested Book Inset Box ─── */}
        <div
          onClick={() => onSelectBook?.(request.bookTitle, request.bookId)}
          className={`bg-[#F8FAFC] rounded-2xl p-3.5 sm:p-4 border border-slate-100 flex items-center gap-3.5 sm:gap-4 my-3.5 ${
            onSelectBook ? 'cursor-pointer group/book hover:bg-slate-100/70' : ''
          } transition`}
          title={`View details for “${request.bookTitle}”`}
        >
          {request.bookCover && !coverError ? (
            <img
              src={request.bookCover}
              alt={request.bookTitle}
              onError={() => setCoverError(true)}
              className="w-12 h-16 sm:w-13 sm:h-18 rounded-lg object-cover shadow-2xs flex-shrink-0 border border-slate-200/80 group-hover/book:scale-102 transition"
              loading="lazy"
            />
          ) : (
            <div className="w-12 h-16 sm:w-13 sm:h-18 rounded-lg bg-gradient-to-br from-brand/10 to-amber-500/10 border border-slate-200 shadow-2xs flex flex-col items-center justify-center p-1 text-center flex-shrink-0">
              <HugeiconsIcon icon={BookOpen01Icon} size={18} className="text-brand/70 mb-0.5" />
              <span className="text-[10px] font-bold text-slate-700 line-clamp-1">
                {request.bookTitle?.slice(0, 8) || 'Book'}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-0.5">
              Requested Book
            </p>
            <h4 className="font-serif text-base sm:text-lg font-semibold text-slate-900 group-hover/book:text-brand transition-colors truncate">
              {request.bookTitle}
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 truncate">
              by {request.bookAuthor}
            </p>
          </div>
        </div>

        {/* ─── Personal Note / Message from Requester (Italic prose) ─── */}
        {(() => {
          const displayMessage =
            request.message && request.message.trim().length > 0
              ? request.message.trim()
              : request.exchangeType === 'gift'
              ? `Hi ${request.ownerName || 'there'}, thank you so much for offering this book as a community gift!`
              : `Hi ${request.ownerName || 'there'}, I'd love to borrow this book. Looking forward to meeting you and exchanging books!`;

          return (
            <p className="italic text-xs sm:text-sm text-slate-600 leading-relaxed px-0.5 my-3.5">
              “{displayMessage}”
            </p>
          );
        })()}
      </div>

      {/* ─── Bottom Shelf: Metadata Summary & Contextual Schedule Counter-Proposal ─── */}
      <div className="pt-3.5 mt-1 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-y-2.5 gap-x-5 sm:gap-x-8 min-w-0">
          {/* Request Type */}
          {isGiftClaim ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 flex-shrink-0">
              <HugeiconsIcon icon={GiftIcon} size={15} />
              <span>Free claim</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-brand flex-shrink-0">
              <HugeiconsIcon icon={BookOpen01Icon} size={15} />
              <span>Wants to Borrow</span>
            </span>
          )}

          {/* Schedule */}
          <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium flex-shrink-0">
            <HugeiconsIcon icon={Calendar01Icon} size={15} className="text-slate-400 flex-shrink-0" />
            <span>{scheduleFormatted}</span>
          </span>

          {/* Location Spot */}
          <span
            className="inline-flex items-center gap-1.5 text-slate-600 font-medium truncate max-w-[320px]"
            title={request.meetupSpot}
          >
            <HugeiconsIcon icon={Location01Icon} size={15} className="text-slate-400 flex-shrink-0" />
            <span className="truncate">{request.meetupSpot || 'Neighborhood meetup spot'}</span>
          </span>
        </div>

        {/* Suggest Different Time Action */}
        <button
          type="button"
          onClick={() => onSuggestDifferentTime(request)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-brand/40 bg-slate-50/70 hover:bg-brand/5 text-brand text-xs font-semibold transition active:scale-95 flex-shrink-0 self-start md:self-auto cursor-pointer"
          title="Propose a different date, time, or location"
        >
          <HugeiconsIcon icon={Calendar01Icon} size={14} className="flex-shrink-0" />
          <span>Suggest Different Time</span>
        </button>
      </div>
    </div>
  );
};

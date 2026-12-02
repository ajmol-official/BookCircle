import React, { useRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  CheckmarkCircle02Icon,
  CircleIcon,
  Clock01Icon,
  Location01Icon,
  StarIcon,
} from '@hugeicons/core-free-icons';
import type { Book } from '../../types';
import type { HandoverDateOption, PublicMeetupSpot } from '../../utils/dateUtils';
import { cleanAvatarUrl, getUserInitials } from '../../utils/avatarUtils';
import { formatDistanceLabel } from '../../utils/distanceUtils';
import { OwnerSummaryStrip } from './OwnerSummaryStrip';

export type ExchangeVariant = 'borrow' | 'gift';

const VARIANT_THEME = {
  borrow: {
    cardBg: 'bg-cream border-slate-200/80',
    badgeClass: 'bg-brand/10 text-brand',
    badgeText: '30-day loan',
    verb: 'Borrowing from',
    stepPill: 'bg-brand/10 text-brand border border-brand/20',
    optionHover:
      'hover:border-brand hover:bg-white focus-visible:ring-brand/40',
    optionDayHover: 'group-hover:text-brand/75',
    optionMainHover: 'group-hover:text-brand',
    optionSelected: 'border-brand bg-brand text-white shadow-sm',
    locSelectedCard: 'border-brand bg-brand/5',
    locHoverCard: 'hover:border-brand focus-visible:ring-brand/40',
    locIconSelected: 'bg-brand text-white',
    locIconHover: 'group-hover:bg-brand/10 group-hover:text-brand',
    locCheckSelected: 'text-brand',
    locCircleHover: 'group-hover:text-brand/60',
    inputFocus:
      'focus-within:border-brand focus-within:ring-1 focus-within:ring-brand',
    textareaFocus: 'focus:border-brand focus:ring-1 focus:ring-brand',
    termsValue: '30-day loan period',
    termsClass: 'text-brand',
    pickTimeIcon: 'text-brand',
  },
  gift: {
    cardBg: 'bg-[#E4F2EE] border-emerald-200/80',
    badgeClass: 'bg-emerald-600/10 text-emerald-700',
    badgeText: 'Keep Forever',
    verb: 'Claiming from',
    stepPill: 'bg-emerald-600/10 text-emerald-700 border border-emerald-600/20',
    optionHover:
      'hover:border-emerald-600 hover:bg-white focus-visible:ring-emerald-500/40',
    optionDayHover: 'group-hover:text-emerald-700/80',
    optionMainHover: 'group-hover:text-emerald-700',
    optionSelected: 'border-emerald-600 bg-emerald-600 text-white shadow-sm',
    locSelectedCard: 'border-emerald-600 bg-[#E4F2EE]/65',
    locHoverCard: 'hover:border-emerald-600 focus-visible:ring-emerald-500/40',
    locIconSelected: 'bg-emerald-600 text-white',
    locIconHover: 'group-hover:bg-emerald-50 group-hover:text-emerald-700',
    locCheckSelected: 'text-emerald-600',
    locCircleHover: 'group-hover:text-emerald-600/60',
    inputFocus:
      'focus-within:border-emerald-600 focus-within:ring-1 focus-within:ring-emerald-600',
    textareaFocus: 'focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600',
    termsValue: 'Free to keep permanently',
    termsClass: 'text-[#02804D]',
    pickTimeIcon: 'text-emerald-600',
  },
} as const;

interface ExchangeSummaryHeaderProps {
  book: Book;
  ownerName: string;
  ownerAvatar?: string;
  ownerDistance?: string;
  ownerTrust?: string;
  variant: ExchangeVariant;
  onSelectOwner?: () => void;
}

/**
 * Shared pinned Book & Owner summary card displayed across all 3 steps of Borrow and Claim modals.
 */
export const ExchangeSummaryHeader: React.FC<ExchangeSummaryHeaderProps> = ({
  book,
  ownerName,
  ownerAvatar,
  ownerDistance,
  ownerTrust,
  variant,
  onSelectOwner,
}) => {
  const theme = VARIANT_THEME[variant];

  return (
    <div className={`p-3.5 rounded-xl border ${theme.cardBg}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-11 h-15 object-cover rounded-md shadow-sm flex-shrink-0"
            />
          ) : (
            <div className="w-11 h-15 rounded-md bg-brand text-white flex items-center justify-center p-1 text-center font-serif text-[10px] font-semibold leading-tight flex-shrink-0">
              {book.title}
            </div>
          )}
          <div className="min-w-0">
            <h4 className="font-serif text-sm sm:text-base font-semibold text-slate-800 truncate">
              {book.title}
            </h4>
            <p className="text-xs text-slate-500 font-medium truncate">
              by {book.author}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-amber-500 mt-0.5">
              <HugeiconsIcon
                icon={StarIcon}
                size={13}
                className="fill-amber-400 text-amber-500"
              />
              <span className="font-bold text-slate-700">{book.rating}</span>
              <span className="text-slate-500 text-[11px]">
                ({book.reviewsCount} reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="hidden sm:block text-right flex-shrink-0">
          <span
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${theme.badgeClass}`}
          >
            {theme.badgeText}
          </span>
          <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
            {formatDistanceLabel(ownerDistance || book.distance)}
          </p>
        </div>
      </div>

      <OwnerSummaryStrip
        verb={theme.verb}
        ownerName={ownerName}
        ownerAvatar={ownerAvatar}
        ownerDistance={ownerDistance || book.distance}
        ownerTrust={ownerTrust}
        variant={variant}
        onOwnerClick={onSelectOwner}
      />
    </div>
  );
};

interface StepHeadingProps {
  title: string;
  subtitle: string;
  stepNumber: 1 | 2 | 3;
  variant: ExchangeVariant;
}

const StepHeading: React.FC<StepHeadingProps> = ({
  title,
  subtitle,
  stepNumber,
  variant,
}) => {
  const theme = VARIANT_THEME[variant];
  return (
    <div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <h3 className="font-serif text-lg sm:text-xl font-semibold text-slate-800">
          {title}
        </h3>
        <span
          className={`px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide ${theme.stepPill}`}
          aria-label={`Step ${stepNumber} of 3`}
        >
          {stepNumber}/3
        </span>
      </div>
      <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
    </div>
  );
};

interface MeetupDateTimeStepProps {
  variant: ExchangeVariant;
  ownerName: string;
  dates: HandoverDateOption[];
  selectedDate: string;
  onSelectDate: (val: string) => void;
  timeSlots: string[];
  selectedTime: string;
  isCustomTime: boolean;
  customFormattedTime: string;
  onSelectPresetTime: (time: string) => void;
  onOpenCustomTime: () => void;
}

/**
 * Step 1/3: Time & Date selection (unselected by default, Default/Hover/Selected states).
 */
export const MeetupDateTimeStep: React.FC<MeetupDateTimeStepProps> = ({
  variant,
  ownerName,
  dates,
  selectedDate,
  onSelectDate,
  timeSlots,
  selectedTime,
  isCustomTime,
  customFormattedTime,
  onSelectPresetTime,
  onOpenCustomTime,
}) => {
  const theme = VARIANT_THEME[variant];

  return (
    <div className="space-y-5 animate-in fade-in">
      <StepHeading
        title="Set the meetup"
        subtitle={`Coordinate a safe, convenient public place with ${ownerName}.`}
        stepNumber={1}
        variant={variant}
      />

      {/* Select Date (7 days, unselected initially) */}
      <div>
        <div className="flex items-baseline gap-1.5 flex-wrap mb-2.5">
          <label className="text-sm font-medium text-slate-700">
            Select Date
          </label>
          <span className="text-[11px] text-slate-400">
            (Date should be within next 7 days)
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Select meetup date"
          className="grid grid-cols-4 sm:grid-cols-7 gap-2"
        >
          {dates.map((d) => {
            const val = d.val;
            const isSelected = selectedDate === val;
            return (
              <button
                key={val}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectDate(val)}
                className={`group px-1.5 py-2 rounded-lg border text-center transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                  isSelected
                    ? theme.optionSelected
                    : `border-slate-300 bg-white text-slate-700 ${theme.optionHover}`
                }`}
              >
                <p
                  className={`text-[10px] sm:text-[11px] font-medium transition-colors ${
                    isSelected
                      ? 'text-white/85'
                      : `text-slate-400 ${theme.optionDayHover}`
                  }`}
                >
                  {d.day}
                </p>
                <p
                  className={`text-xs sm:text-[13px] font-semibold mt-0.5 transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'text-white'
                      : `text-slate-700 ${theme.optionMainHover}`
                  }`}
                >
                  {d.date}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Select Time (unselected initially) */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2.5">
          Select Time
        </label>

        <div
          role="radiogroup"
          aria-label="Select meetup time"
          className="flex flex-nowrap items-center gap-2 overflow-x-auto sm:grid sm:grid-cols-5 pb-0.5 sm:pb-0"
        >
          <button
            type="button"
            role="radio"
            aria-checked={isCustomTime}
            aria-label={
              isCustomTime && customFormattedTime
                ? `Picked time ${customFormattedTime}, click to change`
                : 'Pick Time'
            }
            onClick={onOpenCustomTime}
            className={`group flex-shrink-0 min-w-[92px] sm:min-w-0 min-h-[38px] px-2 py-2 rounded-lg border text-xs font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
              isCustomTime
                ? theme.optionSelected
                : `border-slate-300 bg-white text-slate-700 ${theme.optionHover}`
            }`}
          >
            <HugeiconsIcon
              icon={Clock01Icon}
              size={16}
              strokeWidth={1.5}
              className={
                isCustomTime ? 'text-white' : `${theme.pickTimeIcon} ${theme.optionMainHover}`
              }
            />
            <span
              className={
                isCustomTime ? 'text-white' : `transition-colors ${theme.optionMainHover}`
              }
            >
              {isCustomTime && customFormattedTime ? customFormattedTime : 'Pick Time'}
            </span>
          </button>

          {timeSlots.map((t) => {
            const isSelected = !isCustomTime && selectedTime === t;
            return (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectPresetTime(t)}
                className={`group flex-shrink-0 min-w-[92px] sm:min-w-0 min-h-[38px] px-2 py-2 rounded-lg border text-xs font-semibold transition flex items-center justify-center whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                  isSelected
                    ? theme.optionSelected
                    : `border-slate-300 bg-white text-slate-700 ${theme.optionHover}`
                }`}
              >
                <span
                  className={
                    isSelected ? 'text-white' : `transition-colors ${theme.optionMainHover}`
                  }
                >
                  {t}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface MeetupLocationStepProps {
  variant: ExchangeVariant;
  ownerName: string;
  spots: PublicMeetupSpot[];
  spotSource?: 'owner' | 'viewer' | 'none';
  selectedSpot: string;
  customSpot: string;
  isCustomFocused: boolean;
  onSelectSpot: (spotName: string) => void;
  onChangeCustomSpot: (val: string) => void;
  onCustomFocusChange: (focused: boolean) => void;
}

/**
 * Step 2/3: Dedicated Location selection (unselected by default, Default/Hover/Selected states).
 */
export const MeetupLocationStep: React.FC<MeetupLocationStepProps> = ({
  variant,
  ownerName,
  spots,
  spotSource = 'owner',
  selectedSpot,
  customSpot,
  isCustomFocused,
  onSelectSpot,
  onChangeCustomSpot,
  onCustomFocusChange,
}) => {
  const theme = VARIANT_THEME[variant];
  const customInputRef = useRef<HTMLInputElement>(null);
  const hasCustomText = Boolean(customSpot.trim());
  const isCustomActive = hasCustomText || (isCustomFocused && !selectedSpot);

  return (
    <div className="space-y-5 animate-in fade-in">
      <StepHeading
        title="Set the meetup"
        subtitle={`Coordinate a safe, convenient public place with ${ownerName}.`}
        stepNumber={2}
        variant={variant}
      />

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Proposed Location
        </label>

        {spotSource === 'viewer' && spots.length > 0 && (
          <p className="text-[11px] text-slate-500 mb-2.5">
            {ownerName} hasn&apos;t set meetup spots yet — pick from your saved spots or enter one below.
          </p>
        )}

        {spots.length === 0 && (
          <div className="mb-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
            {ownerName} hasn&apos;t set preferred meetup spots yet. Type a safe public cafe, library, or landmark below.
          </div>
        )}

        <div role="radiogroup" aria-label="Proposed meetup locations" className="space-y-2.5">
          {spots.map((spot) => {
            const isSelected = selectedSpot === spot.name && !hasCustomText;
            return (
              <button
                key={spot.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectSpot(spot.name)}
                className={`group w-full p-3.5 rounded-xl border text-left transition flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                  isSelected
                    ? theme.locSelectedCard
                    : `border-slate-300 bg-white ${theme.locHoverCard}`
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0 transition-colors ${
                      isSelected
                        ? theme.locIconSelected
                        : `bg-slate-100 text-slate-500 ${theme.locIconHover}`
                    }`}
                  >
                    <HugeiconsIcon icon={Location01Icon} size={18} />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`font-serif text-sm sm:text-base font-semibold truncate transition-colors ${
                        isSelected
                          ? 'text-slate-900'
                          : `text-slate-800 ${theme.optionMainHover}`
                      }`}
                    >
                      {spot.name}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                      {spot.distanceText}
                    </p>
                  </div>
                </div>

                <div className="flex-shrink-0">
                  {isSelected ? (
                    <HugeiconsIcon
                      icon={CheckmarkCircle02Icon}
                      size={20}
                      className={theme.locCheckSelected}
                    />
                  ) : (
                    <HugeiconsIcon
                      icon={CircleIcon}
                      size={20}
                      className={`text-slate-300 transition-colors ${theme.locCircleHover}`}
                    />
                  )}
                </div>
              </button>
            );
          })}

          {/* Custom Location Input Card */}
          <div
            onClick={() => customInputRef.current?.focus()}
            className={`p-3.5 rounded-xl border transition flex items-center justify-between gap-3 cursor-text ${
              isCustomActive
                ? theme.locSelectedCard
                : `border-slate-300 bg-white ${theme.locHoverCard}`
            } ${theme.inputFocus}`}
          >
            <input
              ref={customInputRef}
              type="text"
              value={customSpot}
              onFocus={() => onCustomFocusChange(true)}
              onBlur={() => onCustomFocusChange(false)}
              onChange={(e) => onChangeCustomSpot(e.target.value)}
              placeholder="Or type a custom meetup location..."
              aria-label="Custom meetup location"
              className="w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
            <div className="flex-shrink-0">
              {hasCustomText ? (
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={20}
                  className={theme.locCheckSelected}
                />
              ) : (
                <HugeiconsIcon icon={CircleIcon} size={20} className="text-slate-300" />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MeetupConfirmStepProps {
  variant: ExchangeVariant;
  ownerName: string;
  ownerAvatar?: string;
  selectedDate: string;
  effectiveTime: string;
  effectiveSpot: string;
  note: string;
  defaultNote?: string;
  notePlaceholder: string;
  noteLabel: string;
  noteInputId: string;
  onNoteChange: (val: string) => void;
}

/**
 * Step 3/3: Review summary card & editable note before final submission.
 */
export const MeetupConfirmStep: React.FC<MeetupConfirmStepProps> = ({
  variant,
  ownerName,
  ownerAvatar,
  selectedDate,
  effectiveTime,
  effectiveSpot,
  note,
  defaultNote,
  notePlaceholder,
  noteLabel,
  noteInputId,
  onNoteChange,
}) => {
  const theme = VARIANT_THEME[variant];
  const sanitizedAvatar = cleanAvatarUrl(ownerAvatar);
  const roleLabel = variant === 'gift' ? 'Donor' : 'Lender';
  const termsLabel = variant === 'gift' ? 'Gift Terms' : 'Borrow Terms';
  const isDefaultNote = Boolean(defaultNote && note.trim() === defaultNote.trim());

  return (
    <div className="space-y-4 animate-in fade-in">
      <StepHeading
        title="Review & confirm request"
        subtitle={`Double check your meetup details before sending to ${ownerName}.`}
        stepNumber={3}
        variant={variant}
      />

      <div className="rounded-xl bg-slate-50 border border-slate-200/80 divide-y divide-slate-200/80 px-4 sm:px-5 text-xs sm:text-sm">
        <div className="py-2 flex items-center justify-between gap-4">
          <span className="text-slate-500 font-medium">{roleLabel}</span>
          <div className="flex items-center gap-2 font-medium text-slate-800 min-w-0">
            {sanitizedAvatar ? (
              <img
                src={sanitizedAvatar}
                alt={ownerName}
                className="w-6 h-6 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div
                className="w-6 h-6 rounded-full bg-brand/15 text-brand flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                aria-hidden="true"
              >
                {getUserInitials(ownerName)}
              </div>
            )}
            <span className="truncate">{ownerName}</span>
          </div>
        </div>

        <div className="py-2 flex items-center justify-between gap-4">
          <span className="text-slate-500 font-medium">Date &amp; Time</span>
          <span className="font-medium text-slate-800 text-right">
            {effectiveTime} · {selectedDate}
          </span>
        </div>

        <div className="py-2 flex items-center justify-between gap-4">
          <span className="text-slate-500 font-medium">Meetup Location</span>
          <span className="font-medium text-slate-800 text-right max-w-xs truncate">
            {effectiveSpot}
          </span>
        </div>

        <div className="py-2 flex items-center justify-between gap-4">
          <span className="text-slate-500 font-medium">{termsLabel}</span>
          <span className={`font-medium text-right text-xs sm:text-sm ${theme.termsClass}`}>
            {theme.termsValue}
          </span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor={noteInputId}
            className="text-sm font-medium text-slate-700"
          >
            {noteLabel}
          </label>
          <span className="text-[11px] text-slate-400 font-medium">Editable</span>
        </div>
        <textarea
          id={noteInputId}
          rows={3}
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder={notePlaceholder}
          className={`block w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none placeholder:italic placeholder:text-slate-400 resize-none transition leading-snug ${
            isDefaultNote ? 'italic text-slate-500' : 'not-italic text-slate-800'
          } ${theme.textareaFocus}`}
        />
      </div>
    </div>
  );
};

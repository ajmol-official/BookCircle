import React, { useState, useEffect, useMemo } from 'react';
import {
  getUpcomingHandoverDates,
  resolveProposedMeetupSpots,
  formatTime24To12,
} from '../../utils/dateUtils';
import { resolveCardLocation } from '../../utils/distanceUtils';
import { useAuth } from '../../context/AuthContext';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  ArrowRight02Icon,
  CheckmarkCircle02Icon,
  Location01Icon,
  SentIcon,
} from '@hugeicons/core-free-icons';
import type { Book, Reader } from '../../types';
import { BaseModal } from '../common/BaseModal';
import {
  MODAL_FOOTER_EMERALD_BTN_CLASS,
  MODAL_FOOTER_SECONDARY_BTN_CLASS,
} from '../common/modalStyles';
import { CustomTimePopup } from './CustomTimePopup';
import {
  ExchangeSummaryHeader,
  MeetupConfirmStep,
  MeetupDateTimeStep,
  MeetupLocationStep,
} from './ExchangeFlowSteps';

export interface OwnerOption {
  id: string;
  name: string;
  avatar: string;
  distance: string;
  memberSince: string;
  lendsCount: number;
  trust: string;
  note?: string;
}

export interface ClaimGiftDetails {
  book: Book;
  owner: OwnerOption;
  date: string;
  time: string;
  spot: string;
  note: string;
}

export interface ClaimGiftModalProps {
  isOpen: boolean;
  book: Book | null;
  initialOwnerName?: string;
  targetOwnerName?: string;
  targetOwnerId?: string;
  readers?: Reader[];
  onClose: () => void;
  onSelectOwner?: (ownerName: string) => void;
  onClaimSubmitted?: (details: ClaimGiftDetails) => void;
}

const TIME_SLOTS = ['10:00 AM', '11:30 AM', '2:00 PM', '5:30 PM'];

const getDefaultClaimNote = (ownerName?: string) =>
  `Thank you so much${ownerName ? `, ${ownerName},` : ''} for offering this book as a community gift! I will read and cherish it, and pass the kindness forward.`;

export const ClaimGiftModal: React.FC<ClaimGiftModalProps> = ({
  isOpen,
  book,
  initialOwnerName,
  targetOwnerName,
  targetOwnerId,
  readers,
  onClose,
  onSelectOwner,
  onClaimSubmitted,
}) => {
  const { currentUser } = useAuth();
  const activeTargetName = initialOwnerName || targetOwnerName;
  const activeTargetId = targetOwnerId || book?.ownerId || 'owner-target';

  const selectedOwner: OwnerOption = useMemo(() => {
    const resolvedLoc = resolveCardLocation({
      ownerId: activeTargetId,
      ownerName: activeTargetName || book?.ownerName,
      handoverLocations: book?.ownerHandoverLocations,
      currentUser,
    });
    return {
      id: activeTargetId,
      name: activeTargetName || book?.ownerName || 'Neighbor',
      avatar: book?.ownerAvatar || '',
      distance: resolvedLoc.isOwnerUnset ? 'Community Copy' : resolvedLoc.label,
      memberSince: '2024',
      lendsCount: 0,
      trust: book?.ownerTrust || 'Verified Neighbor',
    };
  }, [activeTargetId, activeTargetName, book, currentUser]);

  // Flow steps: 1 = Time & Date, 2 = Location, 3 = Confirm (Owner Selection removed)
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const dates = useMemo(() => getUpcomingHandoverDates(), []);
  const { spots, source: spotSource } = useMemo(
    () =>
      resolveProposedMeetupSpots({
        ownerId: activeTargetId,
        ownerName: selectedOwner.name,
        readers,
        currentUserId: currentUser?.id,
        currentUserName: currentUser?.displayName,
        currentUserHandoverLocations: currentUser?.preferredHandoverLocations,
      }),
    [activeTargetId, selectedOwner.name, readers, currentUser]
  );

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [isCustomTimePopupOpen, setIsCustomTimePopupOpen] = useState(false);
  const [customTimeRaw, setCustomTimeRaw] = useState('16:00');

  const [selectedSpot, setSelectedSpot] = useState('');
  const [customSpot, setCustomSpot] = useState('');
  const [isCustomSpotFocused, setIsCustomSpotFocused] = useState(false);

  const [claimNote, setClaimNote] = useState(() =>
    getDefaultClaimNote(selectedOwner.name)
  );
  const [isSuccess, setIsSuccess] = useState(false);

  // Reset all selections when opening for a book/donor (nothing preselected for Date, Time, or Location)
  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setIsSuccess(false);
    setSelectedDate('');
    setSelectedTime('');
    setIsCustomTime(false);
    setIsCustomTimePopupOpen(false);
    setCustomTimeRaw('16:00');
    setSelectedSpot('');
    setCustomSpot('');
    setIsCustomSpotFocused(false);
    setClaimNote(getDefaultClaimNote(selectedOwner.name));
  }, [isOpen, book?.id, selectedOwner.name]);

  if (!isOpen || !book) return null;

  const customFormattedTime = customTimeRaw ? formatTime24To12(customTimeRaw) : '';
  const effectiveTime = isCustomTime ? customFormattedTime : selectedTime;
  const effectiveSpot = customSpot.trim() || selectedSpot;

  const isStep1Valid = Boolean(selectedDate && effectiveTime);
  const isStep2Valid = Boolean(effectiveSpot);

  const handleFinalSubmit = () => {
    setIsSuccess(true);
    setTimeout(() => {
      const effectiveNote = claimNote.trim() || getDefaultClaimNote(selectedOwner.name);
      const resolvedOwner: OwnerOption = {
        ...selectedOwner,
        id:
          selectedOwner.id && selectedOwner.id !== 'owner-target'
            ? selectedOwner.id
            : book.ownerId || selectedOwner.id,
      };
      onClaimSubmitted?.({
        book,
        owner: resolvedOwner,
        date: selectedDate,
        time: effectiveTime,
        spot: effectiveSpot,
        note: effectiveNote,
      });
      setIsSuccess(false);
      setStep(1);
      onClose();
    }, 2000);
  };

  const eyebrowContent = (
    <div className="flex items-center gap-1.5 text-base font-semibold text-slate-600 min-w-0 pr-6">
      <HugeiconsIcon icon={Location01Icon} size={17} className="text-slate-500 flex-shrink-0" />
      <span className="truncate">{selectedOwner.distance}</span>
    </div>
  );

  const handleOwnerProfileClick = onSelectOwner
    ? () => {
        onClose();
        onSelectOwner(selectedOwner.name);
      }
    : undefined;

  const headerContent = (
    <ExchangeSummaryHeader
      book={book}
      ownerName={selectedOwner.name}
      ownerAvatar={selectedOwner.avatar}
      ownerDistance={selectedOwner.distance}
      ownerTrust={selectedOwner.trust}
      variant="gift"
      onSelectOwner={handleOwnerProfileClick}
    />
  );

  const footerContent = !isSuccess ? (
    <>
      {step === 1 && (
        <>
          <button
            type="button"
            onClick={onClose}
            className={MODAL_FOOTER_SECONDARY_BTN_CLASS}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!isStep1Valid}
            onClick={() => setStep(2)}
            className={MODAL_FOOTER_EMERALD_BTN_CLASS}
          >
            <span>Continue to Location</span>
            <HugeiconsIcon icon={ArrowRight02Icon} size={16} />
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <button
            type="button"
            onClick={() => setStep(1)}
            className={MODAL_FOOTER_SECONDARY_BTN_CLASS}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
            <span>Back</span>
          </button>

          <button
            type="button"
            disabled={!isStep2Valid}
            onClick={() => setStep(3)}
            className={MODAL_FOOTER_EMERALD_BTN_CLASS}
          >
            <span>Continue to Review</span>
            <HugeiconsIcon icon={ArrowRight02Icon} size={16} />
          </button>
        </>
      )}

      {step === 3 && (
        <>
          <button
            type="button"
            onClick={() => setStep(2)}
            className={MODAL_FOOTER_SECONDARY_BTN_CLASS}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
            <span>Back to edit</span>
          </button>

          <button
            type="button"
            onClick={handleFinalSubmit}
            className={MODAL_FOOTER_EMERALD_BTN_CLASS}
          >
            <HugeiconsIcon icon={SentIcon} size={16} />
            <span>Confirm &amp; Send Request</span>
          </button>
        </>
      )}
    </>
  ) : undefined;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      borderClassName="border-emerald-100"
      ariaLabel="Claim Free Community Gift"
      closeAriaLabel="Close"
      closeOnEscape={!isCustomTimePopupOpen}
      closeOnBackdropClick={false}
      headerEyebrow={eyebrowContent}
      header={headerContent}
      footer={footerContent}
    >
      {step === 1 && (
        <MeetupDateTimeStep
          variant="gift"
          ownerName={selectedOwner.name}
          dates={dates}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          timeSlots={TIME_SLOTS}
          selectedTime={selectedTime}
          isCustomTime={isCustomTime}
          customFormattedTime={customFormattedTime}
          onSelectPresetTime={(t) => {
            setSelectedTime(t);
            setIsCustomTime(false);
          }}
          onOpenCustomTime={() => setIsCustomTimePopupOpen(true)}
        />
      )}

      {step === 2 && (
        <MeetupLocationStep
          variant="gift"
          ownerName={selectedOwner.name}
          spots={spots}
          spotSource={spotSource}
          selectedSpot={selectedSpot}
          customSpot={customSpot}
          isCustomFocused={isCustomSpotFocused}
          onSelectSpot={(spotName) => {
            setSelectedSpot(spotName);
            setCustomSpot('');
          }}
          onChangeCustomSpot={(val) => {
            setCustomSpot(val);
            if (val.trim()) setSelectedSpot('');
          }}
          onCustomFocusChange={(focused) => {
            setIsCustomSpotFocused(focused);
            if (focused) setSelectedSpot('');
          }}
        />
      )}

      {step === 3 && (
        <>
          {isSuccess ? (
            <div className="py-10 text-center animate-in fade-in">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center mb-3">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={30} />
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-slate-800">
                Free Gift Claimed Successfully!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-md mx-auto">
                {selectedOwner.name} has been notified of your claim for{' '}
                <span className="font-semibold text-slate-800">“{book.title}”</span>.
              </p>
              <div className="mt-4 p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 max-w-md mx-auto text-xs text-emerald-950 text-left">
                <p className="font-semibold text-emerald-900 mb-1 flex items-center gap-1.5">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} className="text-emerald-700" />
                  <span>Meetup Scheduled</span>
                </p>
                <p>
                  Meet at <strong>{effectiveSpot}</strong> on{' '}
                  <strong>
                    {selectedDate} at {effectiveTime}
                  </strong>{' '}
                  to collect your book.
                </p>
                <p className="mt-2 text-emerald-800 text-[11px] font-medium border-t border-emerald-200/80 pt-1.5">
                  Permanent Community Gift — once collected, this book is yours to keep forever. No return needed!
                </p>
              </div>
            </div>
          ) : (
            <MeetupConfirmStep
              variant="gift"
              ownerName={selectedOwner.name}
              ownerAvatar={selectedOwner.avatar}
              selectedDate={selectedDate}
              effectiveTime={effectiveTime}
              effectiveSpot={effectiveSpot}
              note={claimNote}
              defaultNote={getDefaultClaimNote(selectedOwner.name)}
              noteLabel={`Your Thank-You Message to ${selectedOwner.name}`}
              notePlaceholder={`Write a thank-you note to ${selectedOwner.name}...`}
              noteInputId="claim-note-textarea"
              onNoteChange={setClaimNote}
            />
          )}
        </>
      )}

      {isCustomTimePopupOpen && (
        <CustomTimePopup
          initialTime={customTimeRaw}
          inputId="claim-custom-time"
          variant="gift"
          onApply={(rawTime) => {
            setCustomTimeRaw(rawTime);
            setIsCustomTime(true);
            setSelectedTime('');
            setIsCustomTimePopupOpen(false);
          }}
          onClose={() => setIsCustomTimePopupOpen(false)}
        />
      )}
    </BaseModal>
  );
};

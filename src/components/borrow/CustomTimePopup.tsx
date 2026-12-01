import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Clock01Icon } from '@hugeicons/core-free-icons';
import { formatTime24To12 } from '../../utils/dateUtils';

interface CustomTimePopupProps {
  initialTime: string;
  inputId: string;
  variant?: 'borrow' | 'gift';
  onApply: (rawTime: string) => void;
  onClose: () => void;
}

/**
 * Isolated overlay dialog for picking a custom meetup time without expanding the parent modal.
 */
export const CustomTimePopup: React.FC<CustomTimePopupProps> = ({
  initialTime,
  inputId,
  variant = 'borrow',
  onApply,
  onClose,
}) => {
  const [draftTime, setDraftTime] = useState(initialTime || '16:00');
  const formattedPreview = draftTime ? formatTime24To12(draftTime) : '';
  const isGift = variant === 'gift';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draftTime) return;
    onApply(draftTime);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${inputId}-title`}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-xs bg-white rounded-2xl shadow-2xl border p-4 sm:p-5 animate-in zoom-in-95 duration-150 ${
          isGift ? 'border-emerald-200' : 'border-slate-200'
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isGift ? 'bg-emerald-50 text-emerald-700' : 'bg-brand/10 text-brand'
              }`}
            >
              <HugeiconsIcon icon={Clock01Icon} size={16} />
            </div>
            <div>
              <h4
                id={`${inputId}-title`}
                className="font-serif text-base font-semibold text-slate-900 leading-tight"
              >
                Custom Meetup Time
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Pick any convenient time.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom time picker"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor={inputId}
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Meeting Time
              </label>
              {formattedPreview && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                    isGift
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-brand/10 text-brand border border-brand/20'
                  }`}
                >
                  {formattedPreview}
                </span>
              )}
            </div>
            <input
              id={inputId}
              type="time"
              autoFocus
              value={draftTime}
              onChange={(e) => setDraftTime(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:ring-1 shadow-xs ${
                isGift
                  ? 'focus:border-emerald-600 focus:ring-emerald-600'
                  : 'focus:border-brand focus:ring-brand'
              }`}
              required
            />
            {!draftTime && (
              <p className="text-[11px] text-amber-600 mt-1.5 font-medium">
                Please specify a valid meeting time.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!draftTime}
              className={`px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed ${
                isGift
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-brand hover:bg-brand/95'
              }`}
            >
              Set Time
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

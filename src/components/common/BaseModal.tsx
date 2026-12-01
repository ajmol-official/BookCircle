import React, { useEffect } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import {
  MODAL_BACKDROP_CLASS,
  MODAL_CARD_BASE_CLASS,
  MODAL_CLOSE_BTN_CLASS,
  MODAL_PADDING_X,
  MODAL_SIZE_CLASS,
  type ModalSize,
} from './modalStyles';

interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  size?: ModalSize;
  borderClassName?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  closeAriaLabel?: string;
  closeOnEscape?: boolean;
  closeOnBackdropClick?: boolean;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  bodyClassName?: string;
  children: React.ReactNode;
}

/**
 * Standard 3-zone BookCircle modal shell (pinned header, scrollable body, pinned footer).
 */
export const BaseModal: React.FC<BaseModalProps> = ({
  isOpen,
  onClose,
  size = 'md',
  borderClassName = 'border-surface-border',
  ariaLabel,
  ariaLabelledBy,
  closeAriaLabel = 'Close modal',
  closeOnEscape = true,
  closeOnBackdropClick = true,
  header,
  footer,
  bodyClassName = 'pt-3 pb-4 space-y-5',
  children,
}) => {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeOnEscape, onClose]);

  if (!isOpen) return null;

  const padX = MODAL_PADDING_X[size];

  return (
    <div
      className={MODAL_BACKDROP_CLASS}
      onClick={closeOnBackdropClick ? onClose : undefined}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={`${MODAL_CARD_BASE_CLASS} ${MODAL_SIZE_CLASS[size]} ${borderClassName} flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned Header */}
        <div className={`flex-shrink-0 ${padX} pt-5 pb-3 bg-white relative`}>
          <button
            type="button"
            onClick={onClose}
            className={`absolute top-3.5 right-3.5 z-10 ${MODAL_CLOSE_BTN_CLASS}`}
            aria-label={closeAriaLabel}
          >
            <HugeiconsIcon icon={Cancel01Icon} size={18} />
          </button>
          {header}
        </div>

        {/* Scrollable Body */}
        <div className={`flex-1 overflow-y-auto ${padX} overscroll-contain ${bodyClassName}`}>
          {children}
        </div>

        {/* Pinned Footer */}
        {footer && (
          <div
            className={`flex-shrink-0 ${padX} py-3.5 bg-surface-subtle/90 backdrop-blur border-t border-surface-border/70 flex items-center justify-between gap-3`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

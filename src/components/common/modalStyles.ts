/**
 * Shared BookCircle modal tokens & button presets.
 * See docs/modal-design-standard.md for the full design guideline.
 */

export type ModalSize = 'sm' | 'md' | 'lg';

export const MODAL_BACKDROP_CLASS =
  'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200';

export const MODAL_CARD_BASE_CLASS =
  'relative w-full bg-white rounded-2xl shadow-2xl border animate-in zoom-in-95 duration-200 max-h-[92vh] sm:max-h-[88vh]';

export const MODAL_SIZE_CLASS: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-[640px]',
  lg: 'max-w-[640px]',
};

export const MODAL_PADDING_X: Record<ModalSize, string> = {
  sm: 'px-4 sm:px-5',
  md: 'px-5 sm:px-12',
  lg: 'px-5 sm:px-12',
};

export const MODAL_CLOSE_BTN_CLASS =
  'p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-ink-muted hover:text-ink-primary hover:bg-surface-subtle transition cursor-pointer';

export const MODAL_FOOTER_SECONDARY_BTN_CLASS =
  'min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl border border-surface-border bg-white hover:bg-surface-subtle hover:border-slate-300 text-ink-secondary text-xs sm:text-sm font-semibold transition active:scale-[0.98] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer';

export const MODAL_FOOTER_PRIMARY_BTN_CLASS =
  'min-h-[44px] px-5 sm:px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-sm transition active:scale-[0.98] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer';

export const MODAL_FOOTER_EMERALD_BTN_CLASS =
  'min-h-[44px] px-5 sm:px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-sm transition active:scale-[0.98] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer';

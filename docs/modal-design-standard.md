# BookCircle Modal Design & Architecture Standard

All modal dialogs in BookCircle should share one consistent visual language, accessibility contract, and responsive spacing rhythm defined in [`modalStyles.ts`](../src/components/common/modalStyles.ts) and [`BaseModal.tsx`](../src/components/common/BaseModal.tsx).

---

## 1. Shell & Scroll Architecture

- **Preferred 3-Zone Flex Shell (Wizards & Multi-Step Flows):**
  1. **Pinned Header** (`flex-shrink-0`): Eyebrow/step info, summary header, and top-right close button (`×`).
  2. **Independently Scrollable Body** (`flex-1 overflow-y-auto overscroll-contain`): Form fields, cards, and options.
  3. **Pinned Footer** (`flex-shrink-0`): Primary and secondary actions anchored cleanly at the bottom (`bg-white border-t border-surface-border/60`).
- **Backdrop & Surface:**
  - Backdrop: `fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-sm`
  - Dialog card: `bg-white rounded-2xl shadow-2xl border border-surface-border max-h-[92vh] sm:max-h-[88vh]` (`16px` border radius globally)

---

## 2. Size Tiers & Responsive Padding

Primary workflow and creation modals standardize on **`max-w-[640px]`** with **`48px` horizontal** and **`40px` vertical** desktop padding (and compact touch-friendly mobile padding):

| Size Tier | Max Width | Horizontal Padding (`X`) | Vertical Padding (`Y`) | Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **`sm`** | `max-w-sm` (`384px`) / `max-w-xs` (`320px`) | `px-4 sm:px-5` (`16px` / `20px`) | `py-4 sm:py-5` (`16px` / `20px`) | Quick inputs, confirmations (`CustomTimePopup`) |
| **`md`** | `max-w-[640px]` | `px-5 sm:px-12` (`20px` mobile / **`48px`** desktop) | Header `pt-5 sm:pt-10`, Footer `pt-4 pb-5 sm:pb-10` (**`40px`** top & bottom on desktop) | Transactional wizards (`BorrowWizardModal`, `ClaimGiftModal`, `ReturnWizardModal`, `AuthModal`) |
| **`lg`** | `max-w-[640px]` | `px-5 sm:px-12` (`20px` mobile / **`48px`** desktop) | `py-6 sm:py-10` (`24px` mobile / **`40px`** desktop) | Rich multi-field forms (`AddBookModal`, `EditBookModal`, `WriterDashboardModal`) |

### Border Radius Scale (4-Tier Concentric Standard)
- **Modal Shell:** `16px` (`rounded-2xl`) — enforced globally on all modal containers.
- **Cards, Panels & Dropdowns:** `12px` (`rounded-xl`) — summary cards, selection cards (`Copy Type`, `Availability`, `Proposed Location`), dropzones, and autocomplete menus.
- **Interactive Controls (`40–44px`):** `8px` (`rounded-lg`) — all text inputs, selects, textareas, option chips (`Date`, `Time`, `Genre`, `Condition`), and footer action buttons (`MODAL_FOOTER_*_BTN_CLASS`).
- **Nested Elements Inside Controls/Cards:** `6px` (`rounded-md`) — inline `Auto Fill` trigger, small cover thumbnails, and inner icon tiles.

### Vertical Rhythm Guidelines
- **Header-to-Body Gap (`md` summary-card modals):** Keep combined `pb-3` (`12px`) + body `pt-3` (`12px`) = **`24px`** (avoid hairline dividers directly beneath already-bordered summary cards).
- **Footer:** `pt-4 pb-5 sm:pb-10` with `gap-3` between left secondary action and right primary CTA.

---

## 3. Header & Progress Indicators

- **2-step branching forms** (`AddBookModal`): Pill badge (`General Book · Step 1 of 2`) + `font-serif text-2xl font-semibold text-ink-primary` heading + concise muted subtitle.
- **3-step transactional flows** (`BorrowWizardModal`, `ClaimGiftModal`): Compact eyebrow (`Borrow Request` / `Free Community Gift`) + `×` close button, pinned summary card, and inline **`1/3`**, **`2/3`**, **`3/3`** fraction pill next to the section heading.
- **Close Button:** Always `min-w-[44px] min-h-[44px]` touch target (`MODAL_CLOSE_BTN_CLASS`) in the top-right corner with explicit `aria-label`.

---

## 4. Standardized Footer Actions

All footer controls use **`min-h-[44px]`** touch targets (`modalStyles.ts`):
- **Secondary (`Cancel` / `Back`):** `MODAL_FOOTER_SECONDARY_BTN_CLASS` — bordered white surface (`border-surface-border bg-white text-ink-secondary hover:bg-surface-subtle`), left-aligned.
- **Primary (`Continue` / `Confirm`):** `MODAL_FOOTER_PRIMARY_BTN_CLASS` — solid `bg-brand hover:bg-brand-dark text-white`, right-aligned.
- **Donation / Gift Primary:** `MODAL_FOOTER_EMERALD_BTN_CLASS` — solid `bg-emerald-600 hover:bg-emerald-700 text-white`, right-aligned.

---

## 5. Accessibility & Layering Rules

- Set `role="dialog"`, `aria-modal="true"`, and `aria-label` or `aria-labelledby`.
- Lock background page scroll via `useBodyScrollLock(isOpen)`.
- Support `Escape` key dismissal (nested overlays such as `CustomTimePopup` must call `e.stopImmediatePropagation()` so `Escape` only closes the topmost layer).
- Render nested overlays via `createPortal(..., document.body)` at `z-[70]` so parent `overflow-hidden` or transform animations never clip them.

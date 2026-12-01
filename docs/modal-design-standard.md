# BookCircle Modal Design & Architecture Standard

All modal dialogs in BookCircle should share one consistent visual language, accessibility contract, and responsive spacing rhythm defined in [`modalStyles.ts`](../src/components/common/modalStyles.ts) and [`BaseModal.tsx`](../src/components/common/BaseModal.tsx).

---

## 1. Shell & Scroll Architecture

- **Preferred 3-Zone Flex Shell (Wizards & Multi-Step Flows):**
  1. **Pinned Header** (`flex-shrink-0`): Step indicator, title/summary, and top-right close button (`×`).
  2. **Independently Scrollable Body** (`flex-1 overflow-y-auto overscroll-contain`): Form fields, cards, and options.
  3. **Pinned Footer** (`flex-shrink-0`): Primary and secondary actions anchored at the bottom (`bg-surface-subtle/90 border-t border-surface-border`).
- **Backdrop & Surface:**
  - Backdrop: `fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-sm`
  - Dialog card: `bg-white rounded-3xl shadow-2xl border border-surface-border max-h-[92vh] sm:max-h-[88vh]`

---

## 2. Size Tiers & Responsive Padding

Spacing scales by modal width so small dialogs aren't crushed and medium wizards stay vertically compact:

| Size Tier | Max Width | Horizontal Padding | Use Cases |
| :--- | :--- | :--- | :--- |
| **`sm`** | `max-w-sm` (`384px`) / `max-w-xs` (`320px`) | `px-4 sm:px-5` (`16px` / `20px`) | Quick inputs, confirmations (`CustomTimePopup`) |
| **`md`** | `max-w-xl` (`576px`) | `px-6 sm:px-7` (`24px` / `28px`) | Transactional wizards (`BorrowWizardModal`, `ClaimGiftModal`, `ReturnWizardModal`, `AuthModal`) |
| **`lg`** | `max-w-[704px]` | `px-6 sm:px-8` (`24px` / `32px`) | Rich multi-field forms (`AddBookModal`, `EditBookModal`, `WriterDashboardModal`) |

### Vertical Rhythm Guidelines
- **Header:** `pt-5` (or `pt-6 sm:pt-7` for single-scroll `lg` forms) and `pb-3` (`12px`) before scrollable body.
- **Header-to-Body Gap (`md` summary-card modals):** Keep combined `pb-3` (`12px`) + body `pt-3` (`12px`) = **`24px`** (avoid hairline dividers directly beneath already-bordered summary cards).
- **Footer:** `py-3.5` (`14px`) with `gap-3` between left secondary action and right primary CTA.

---

## 3. Header & Progress Indicators

- **2-step branching forms** (`AddBookModal`): Pill badge (`General Book · Step 1 of 2`) + `font-serif text-2xl font-semibold text-ink-primary` heading + concise muted subtitle.
- **3+ step transactional flows** (`BorrowWizardModal`, `ClaimGiftModal`): Numbered `1 — 2 — 3` progress stepper paired with a pinned summary card.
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

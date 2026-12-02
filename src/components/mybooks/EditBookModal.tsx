import React, { useState, useEffect } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Cancel01Icon,
  BookOpen01Icon,
  TickDouble02Icon,
  BookOpen02Icon,
  Bookmark02Icon,
} from '@hugeicons/core-free-icons';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import type { Book, BookCategory, UserReadingStatusValue } from '../../types';

const READING_STATUS_CHOICES: {
  value: UserReadingStatusValue | null;
  label: string;
  icon: typeof TickDouble02Icon | null;
}[] = [
  { value: 'read', label: 'Read', icon: TickDouble02Icon },
  { value: 'reading', label: 'Reading', icon: BookOpen02Icon },
  { value: 'want_to_read', label: 'Not Read', icon: Bookmark02Icon },
  { value: null, label: 'Not Set', icon: null },
];

interface EditBookModalProps {
  isOpen: boolean;
  book: Book | null;
  readingStatus?: UserReadingStatusValue | null;
  isLockedInLoan?: boolean;
  onClose: () => void;
  onSave: (updatedBook: {
    id: string;
    title: string;
    author: string;
    category: BookCategory;
    condition: 'Like New' | 'Very Good' | 'Good' | 'Fair';
    description?: string;
    readingStatus: UserReadingStatusValue | null;
  }) => void;
}

export const EditBookModal: React.FC<EditBookModalProps> = ({
  isOpen,
  book,
  readingStatus = null,
  isLockedInLoan = false,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<BookCategory>('General');
  const [condition, setCondition] = useState<'Like New' | 'Very Good' | 'Good' | 'Fair'>('Very Good');
  const [description, setDescription] = useState('');
  const [selectedReadingStatus, setSelectedReadingStatus] = useState<UserReadingStatusValue | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (book) {
      setTitle(book.title);
      setAuthor(book.author);
      setCategory(book.category || 'General');
      setCondition(book.condition || 'Very Good');
      setDescription(book.description || '');
      setSelectedReadingStatus(readingStatus ?? book.readingStatus ?? null);
      setError(null);
    }
  }, [book, readingStatus]);

  // Safely lock body scroll
  useBodyScrollLock(isOpen);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !book) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a book title.');
      return;
    }
    if (!author.trim()) {
      setError('Please provide the author name.');
      return;
    }
    setError(null);

    onSave({
      id: book.id,
      title: title.trim(),
      author: author.trim(),
      category,
      condition,
      description: description.trim(),
      readingStatus: selectedReadingStatus,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-book-title"
        className="relative w-full max-w-lg bg-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition"
          aria-label="Close"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={18} />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-brand/10 text-brand flex items-center justify-center flex-shrink-0">
            <HugeiconsIcon icon={BookOpen01Icon} size={20} />
          </div>
          <div>
            <h3 id="edit-book-title" className="font-serif text-xl sm:text-2xl font-semibold text-slate-900">
              Edit Book Information
            </h3>
            <p className="text-xs text-slate-500">
              Update details and personal reading status for your shelf listing.
            </p>
          </div>
        </div>

        {isLockedInLoan && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-xs text-amber-900 leading-relaxed">
            Listing details are locked during an active exchange or request, but you can still update your personal <strong>Reading Status</strong> below.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Book Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              disabled={isLockedInLoan}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-brand disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Author <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              disabled={isLockedInLoan}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-brand disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Category
              </label>
              <select
                disabled={isLockedInLoan}
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-brand bg-white disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                <option value="General">General</option>
                <option value="Fiction">Fiction</option>
                <option value="Non-fiction">Non-fiction</option>
                <option value="Science">Science</option>
                <option value="History">History</option>
                <option value="Poetry">Poetry</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Condition
              </label>
              <select
                disabled={isLockedInLoan}
                value={condition}
                onChange={(e) => setCondition(e.target.value as 'Like New' | 'Very Good' | 'Good' | 'Fair')}
                className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-brand bg-white disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                <option value="Like New">Like New</option>
                <option value="Very Good">Very Good</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Reading Status
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {READING_STATUS_CHOICES.map((choice) => {
                const isSelected = selectedReadingStatus === choice.value;
                const Icon = choice.icon;
                return (
                  <button
                    key={choice.label}
                    type="button"
                    onClick={() => setSelectedReadingStatus(choice.value)}
                    className={`py-2 px-2.5 rounded-lg border text-xs font-medium transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-brand/10 border-brand text-brand font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    {Icon && <HugeiconsIcon icon={Icon} size={13} className="flex-shrink-0" />}
                    <span>{choice.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Description or Reading Note (Optional)
            </label>
            <textarea
              rows={3}
              disabled={isLockedInLoan}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Pristine paperback edition with clean pages."
              className="w-full text-xs p-3 rounded-lg border border-slate-200 focus:outline-none focus:border-brand disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold shadow-xs transition active:scale-95"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

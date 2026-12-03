import React, { useState, useEffect, useRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Location01Icon,
  Tick01Icon,
  Loading03Icon,
  AlertCircleIcon,
} from '@hugeicons/core-free-icons';
import {
  searchPlaceSuggestionsWithStatus,
  type PlaceSuggestion,
} from '../../services/geocodingService';

interface LocationAutocompleteInputProps {
  id?: string;
  value: string;
  hasCoordinates?: boolean;
  isCustomAccepted?: boolean;
  onChangeText: (nextText: string) => void;
  onSelectSuggestion: (suggestion: { name: string; lat: number; lng: number }) => void;
  onAcceptCustomText?: (customName: string) => void;
  onSearchStatusChange?: (status: { hadNetworkError: boolean }) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  ariaLabel?: string;
}

/**
 * Reusable place autocomplete input powered by Photon + OpenStreetMap Nominatim fallback.
 * Surfaces verified suggestions with coordinates and an explicit "Use anyway" fallback when maps miss local/Bangla names.
 */
export const LocationAutocompleteInput: React.FC<LocationAutocompleteInputProps> = ({
  id,
  value,
  hasCoordinates = false,
  isCustomAccepted = false,
  onChangeText,
  onSelectSuggestion,
  onAcceptCustomText,
  onSearchStatusChange,
  placeholder = 'Search neighborhood, park, library, or landmark...',
  className = '',
  autoFocus = false,
  ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [hadNetworkError, setHadNetworkError] = useState(false);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [justSelectedText, setJustSelectedText] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const onSearchStatusChangeRef = useRef(onSearchStatusChange);

  useEffect(() => {
    onSearchStatusChangeRef.current = onSearchStatusChange;
  }, [onSearchStatusChange]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Debounced geocoding lookup (Photon + Nominatim fallback)
  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed.length < 2 || (justSelectedText !== null && trimmed === justSelectedText)) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await searchPlaceSuggestionsWithStatus(trimmed, controller.signal);
        setSuggestions(res.suggestions);
        setHadNetworkError(res.hadNetworkError);
        setHasSearched(true);
        onSearchStatusChangeRef.current?.({ hadNetworkError: res.hadNetworkError });
        setActiveIndex(-1);
        setIsOpen(res.suggestions.length > 0 || res.hadNetworkError);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setSuggestions([]);
          setHadNetworkError(true);
          setHasSearched(true);
          onSearchStatusChangeRef.current?.({ hadNetworkError: true });
          setIsOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
      setIsLoading(false);
    };
  }, [value, justSelectedText]);

  const handlePick = (item: PlaceSuggestion) => {
    setJustSelectedText(item.displayName);
    setSuggestions([]);
    setHasSearched(false);
    setHadNetworkError(false);
    setIsOpen(false);
    setActiveIndex(-1);
    onSearchStatusChange?.({ hadNetworkError: false });
    onSelectSuggestion({
      name: item.displayName,
      lat: item.lat,
      lng: item.lng,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      handlePick(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const handleAcceptCustom = () => {
    const clean = value.trim();
    if (!clean) return;
    setJustSelectedText(clean);
    setSuggestions([]);
    setHasSearched(false);
    setHadNetworkError(false);
    setIsOpen(false);
    setActiveIndex(-1);
    onAcceptCustomText?.(clean);
  };

  const showOfflineDropdown =
    isOpen &&
    !isLoading &&
    hasSearched &&
    !hasCoordinates &&
    !isCustomAccepted &&
    hadNetworkError &&
    suggestions.length === 0 &&
    value.trim().length >= 2;

  const showInlineUnmatchedHint =
    !isLoading &&
    hasSearched &&
    !hasCoordinates &&
    !isCustomAccepted &&
    !hadNetworkError &&
    (!isOpen || suggestions.length === 0) &&
    value.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <HugeiconsIcon
          icon={Location01Icon}
          size={16}
          className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
            hasCoordinates ? 'text-emerald-600' : 'text-slate-400'
          }`}
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen && (suggestions.length > 0 || showOfflineDropdown)}
          aria-autocomplete="list"
          aria-label={ariaLabel}
          autoFocus={autoFocus}
          value={value}
          onFocus={() => {
            if (suggestions.length > 0 || showOfflineDropdown) setIsOpen(true);
          }}
          onChange={(e) => {
            const nextVal = e.target.value;
            setJustSelectedText(null);
            setHasSearched(false);
            setHadNetworkError(false);
            onSearchStatusChange?.({ hadNetworkError: false });
            if (nextVal.trim().length < 2) {
              setSuggestions([]);
              setIsOpen(false);
            }
            onChangeText(nextVal);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`pl-9 pr-20 ${className}`}
        />

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
          {isLoading ? (
            <HugeiconsIcon icon={Loading03Icon} size={15} className="text-brand animate-spin" />
          ) : hasCoordinates ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[10px] font-semibold">
              <HugeiconsIcon icon={Tick01Icon} size={11} />
              <span>Verified</span>
            </span>
          ) : isCustomAccepted ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-semibold">
              <span>Custom</span>
            </span>
          ) : null}
        </div>
      </div>

      {/* Autocomplete Suggestions Popover */}
      {isOpen && suggestions.length > 0 && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl z-40 max-h-60 overflow-y-auto py-1 divide-y divide-slate-100"
        >
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isHighlighted}
                onMouseDown={(e) => {
                  // Prevent input blur before selection completes
                  e.preventDefault();
                  handlePick(item);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full px-3.5 py-2.5 text-left flex items-start gap-2.5 transition cursor-pointer ${
                  isHighlighted ? 'bg-brand/8 text-slate-900' : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <HugeiconsIcon
                  icon={Location01Icon}
                  size={15}
                  className={`mt-0.5 flex-shrink-0 ${isHighlighted ? 'text-brand' : 'text-slate-400'}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                    {item.displayName}
                  </p>
                  {item.subtitle && (
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Offline Notice if map lookup fails */}
      {showOfflineDropdown && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl z-40 px-3.5 py-3 text-xs flex items-start gap-2.5">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={16}
            className="text-amber-600 flex-shrink-0 mt-0.5"
          />
          <div>
            <p className="font-semibold text-slate-800">Map lookup temporarily unavailable</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5 leading-snug">
              You can still save your spot right now, or retry in a moment.
            </p>
          </div>
        </div>
      )}

      {/* Single consistent inline banner whenever no map match is pinned */}
      {showInlineUnmatchedHint && onAcceptCustomText && (
        <div className="mt-2 px-3.5 py-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-medium">
          <span className="text-amber-800 leading-relaxed">
            Not pinned on map — neighbors won&apos;t see distance (km). Pick a map match or save anyway.
          </span>
          <button
            type="button"
            onClick={handleAcceptCustom}
            className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-white hover:bg-amber-100/80 border border-amber-300 text-amber-900 text-xs font-medium whitespace-nowrap transition cursor-pointer flex-shrink-0"
          >
            Use anyway
          </button>
        </div>
      )}
    </div>
  );
};

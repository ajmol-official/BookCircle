import React, { useState, useRef, useEffect, useMemo } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Cancel01Icon,
  BookOpen01Icon,
  GiftIcon,
  Bookmark02Icon,
  GraduationCapIcon,
  CheckmarkCircle02Icon,
  Search01Icon,
  Upload01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowDown01Icon,
  Image01Icon,
  Delete02Icon,
  SparklesIcon,
  Location01Icon
} from '@hugeicons/core-free-icons';
import { canonicalCatalogBooks } from '../../data/canonicalCatalog';
import {
  authorMatchesSearch,
  getAuthorByName,
  normalizeAuthorText,
} from '../../data/authors';
import { dbService, resolveBookCatalogId } from '../../services/dbService';
import { requestBookAssist, type BookAssistSuggestion } from '../../services/bookAssistService';
import { compressImageFile } from '../../utils/imageUtils';
import {
  resolveViewerHandoverLocations,
  saveHandoverLocationsToSettingsStorage,
} from '../../utils/distanceUtils';
import { LocationAutocompleteInput } from '../common/LocationAutocompleteInput';
import { useAuth } from '../../context/AuthContext';
import { useWriter } from '../../context/WriterContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import {
  MODAL_BACKDROP_CLASS,
  MODAL_CARD_BASE_CLASS,
  MODAL_CLOSE_BTN_CLASS,
  MODAL_FOOTER_EMERALD_BTN_CLASS as FOOTER_DONATION_BTN_CLASS,
  MODAL_FOOTER_PRIMARY_BTN_CLASS as FOOTER_PRIMARY_BTN_CLASS,
  MODAL_FOOTER_SECONDARY_BTN_CLASS as FOOTER_SECONDARY_BTN_CLASS,
  MODAL_PADDING_X,
  MODAL_SIZE_CLASS,
} from '../common/modalStyles';
import type {
  BookClassification,
  GeneralBookType,
  AcademicEducationLevel,
  CollegeAcademicGroup,
  AcademicMetadata,
  UserReadingStatusValue,
  HandoverLocation
} from '../../types';

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBook?: {
    title?: string;
    author?: string;
    catalogId?: string;
    coverImage?: string;
    category?: 'General' | 'Fiction' | 'Non-fiction' | 'Science' | 'History' | 'Poetry';
  } | null;
  onBookAdded?: (bookData: {
    title: string;
    author: string;
    authorId?: string;
    catalogId: string;
    condition: string;
    availability: 'lending' | 'donation' | 'personal';
    coverImage: string;
    bookType?: 'Original Copy' | 'Translated Copy';
    category?: 'General' | 'Fiction' | 'Non-fiction' | 'Science' | 'History' | 'Poetry';
    bookClassification?: BookClassification;
    generalType?: GeneralBookType;
    translator?: string;
    translationLanguage?: string;
    edition?: string;
    educationLevel?: AcademicEducationLevel;
    academicMetadata?: AcademicMetadata;
    description?: string;
  }) => void;
}

const CONDITION_OPTIONS = [
  { id: 'Like New', label: 'Like New', desc: 'Read once, clean' },
  { id: 'Very Good', label: 'Very Good', desc: 'Minor wear' },
  { id: 'Good', label: 'Good', desc: 'Loved & readable' },
  { id: 'Fair', label: 'Fair', desc: 'Older copy' }
] as const;

const AVAILABILITY_OPTIONS = [
  {
    id: 'personal' as const,
    label: 'Personal Bookshelf',
    desc: 'Visible on your profile · hidden from search & nearby',
    icon: Bookmark02Icon
  },
  {
    id: 'lending' as const,
    label: 'For Lending',
    desc: 'Keep ownership, lend out for 30 days',
    icon: BookOpen01Icon
  },
  {
    id: 'donation' as const,
    label: 'For Donation',
    desc: 'Free gift to keep for loving readers',
    icon: GiftIcon
  }
] as const;

const CATEGORY_OPTIONS = [
  'Fiction',
  'Non-fiction',
  'Science',
  'History',
  'Poetry',
] as const;

type SelectableCategory = (typeof CATEGORY_OPTIONS)[number];

const normalizeSelectableCategory = (cat?: string): '' | SelectableCategory =>
  CATEGORY_OPTIONS.includes(cat as SelectableCategory) ? (cat as SelectableCategory) : '';

const isPlaceholderCoverUrl = (url?: string): boolean => {
  if (!url) return true;
  return url.includes('images.unsplash.com');
};

const COMMON_LANGUAGES = [
  'Bengali',
  'English',
  'Spanish',
  'French',
  'German',
  'Japanese',
  'Arabic',
  'Hindi',
  'Russian',
  'Portuguese',
  'Italian',
  'Chinese'
];

interface CatalogMatchItem {
  id: string;
  title: string;
  author: string;
  category: 'General' | 'Fiction' | 'Non-fiction' | 'Science' | 'History' | 'Poetry';
  coverImage: string;
  source: 'canonical' | 'community';
  classification: 'general' | 'academic';
  generalType?: 'original' | 'translated';
  translator?: string;
  translationLanguage?: string;
  educationLevel?: string;
  subject?: string;
}

export const AddBookModal: React.FC<AddBookModalProps> = ({ isOpen, onClose, initialBook, onBookAdded }) => {
  const { currentUser, updateProfile } = useAuth();
  const { allAuthors } = useWriter();

  // Navigation / Step state
  const [classification, setClassification] = useState<BookClassification | null>(null);
  const [generalStep, setGeneralStep] = useState<1 | 2>(1);
  const [academicStep, setAcademicStep] = useState<1 | 2>(1);

  // General Book State
  const [generalType, setGeneralType] = useState<GeneralBookType>('original');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [translator, setTranslator] = useState('');
  const [translationLanguage, setTranslationLanguage] = useState('');
  const [category, setCategory] = useState<'' | SelectableCategory>('');
  const [edition, setEdition] = useState('');
  const [condition, setCondition] = useState<string>('');
  const [availability, setAvailability] = useState<'lending' | 'donation' | 'personal'>('personal');
  const [coverUrl, setCoverUrl] = useState('');
  const [isCustomUploaded, setIsCustomUploaded] = useState(false);
  const [matchedCatalogId, setMatchedCatalogId] = useState<string | null>(null);

  // Academic Book State (Streamlined 2-Step)
  const [educationLevel, setEducationLevel] = useState<AcademicEducationLevel>('University');
  const [academicSubject, setAcademicSubject] = useState('');
  const [schoolGrade, setSchoolGrade] = useState('');
  const [collegeGroup, setCollegeGroup] = useState<CollegeAcademicGroup>('Science');
  const [universityDepartment, setUniversityDepartment] = useState('');
  const [professionalField, setProfessionalField] = useState('');

  // Catalog Matching & Autocomplete State
  const [isTitleFocused, setIsTitleFocused] = useState(false);
  const [communityMatches, setCommunityMatches] = useState<CatalogMatchItem[]>([]);
  const [activeCatalogIndex, setActiveCatalogIndex] = useState(-1);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<HTMLDivElement>(null);
  const catalogListRef = useRef<HTMLDivElement>(null);
  const smartFillBtnRef = useRef<HTMLButtonElement>(null);

  // Bilingual Author Selection & Autocomplete State
  const [selectedAuthorId, setSelectedAuthorId] = useState<string | null>(null);
  const [isAuthorFocused, setIsAuthorFocused] = useState(false);
  const [activeAuthorIndex, setActiveAuthorIndex] = useState(-1);
  const authorInputRef = useRef<HTMLInputElement>(null);
  const authorAutocompleteRef = useRef<HTMLDivElement>(null);
  const authorListRef = useRef<HTMLDivElement>(null);

  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Post-submission modals
  const [showReadingStatusPrompt, setShowReadingStatusPrompt] = useState(false);
  const [submittedBookInfo, setSubmittedBookInfo] = useState<{ title: string; catalogId: string } | null>(null);
  const [readingStatusError, setReadingStatusError] = useState<string | null>(null);
  const [showAcademicThankYou, setShowAcademicThankYou] = useState(false);

  // Inline Meetup Location (required for Lending & Donation when owner hasn't set any yet)
  const [inlineSpotName, setInlineSpotName] = useState('');
  const [inlineSpotInstructions, setInlineSpotInstructions] = useState('');
  const [inlineSpotCoords, setInlineSpotCoords] = useState<{ lat: number; lng: number } | undefined>(undefined);
  const [inlineCustomAccepted, setInlineCustomAccepted] = useState(false);
  const [inlineNetworkError, setInlineNetworkError] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);

  // Feedback & Validation Errors
  const [formError, setFormError] = useState<string | null>(null);

  // Explicit Gemini Smart Fill State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<BookAssistSuggestion | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  useBodyScrollLock(isOpen);

  // Layered Escape key handler (closes active dropdown/popover before closing modal)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;

      if (aiSuggestion || aiNotice) {
        e.preventDefault();
        setAiSuggestion(null);
        setAiNotice(null);
        titleInputRef.current?.focus();
        return;
      }

      if (isTitleFocused) {
        e.preventDefault();
        setIsTitleFocused(false);
        setActiveCatalogIndex(-1);
        return;
      }

      if (isAuthorFocused) {
        e.preventDefault();
        setIsAuthorFocused(false);
        setActiveAuthorIndex(-1);
        return;
      }

      handleModalClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, aiSuggestion, aiNotice, isTitleFocused, isAuthorFocused]);

  // Click outside autocomplete / smart-fill dropdown handler
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (autocompleteRef.current && !autocompleteRef.current.contains(target)) {
        setIsTitleFocused(false);
        setActiveCatalogIndex(-1);
        setAiSuggestion(null);
        setAiNotice(null);
      }
      if (authorAutocompleteRef.current && !authorAutocompleteRef.current.contains(target)) {
        setIsAuthorFocused(false);
        setActiveAuthorIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Pre-fill form when initialBook is provided
  useEffect(() => {
    if (isOpen && initialBook) {
      setClassification('general');
      setGeneralStep(1);
      if (initialBook.title) setTitle(initialBook.title);
      if (initialBook.author) {
        const matchedInitAuthor = getAuthorByName(initialBook.author, allAuthors);
        setAuthor(matchedInitAuthor ? matchedInitAuthor.name : initialBook.author);
        setSelectedAuthorId(matchedInitAuthor?.id || null);
      }
      if (initialBook.coverImage && !isPlaceholderCoverUrl(initialBook.coverImage)) {
        setCoverUrl(initialBook.coverImage);
      } else {
        setCoverUrl('');
      }
      if (initialBook.category) setCategory(normalizeSelectableCategory(initialBook.category));
      if (initialBook.catalogId) {
        setMatchedCatalogId(initialBook.catalogId);
      }
    }
  }, [isOpen, initialBook]);

  // Reset form when modal closes
  const resetFormState = () => {
    setClassification(null);
    setGeneralStep(1);
    setAcademicStep(1);
    setGeneralType('original');
    setTitle('');
    setAuthor('');
    setSelectedAuthorId(null);
    setIsTitleFocused(false);
    setActiveCatalogIndex(-1);
    setIsAuthorFocused(false);
    setActiveAuthorIndex(-1);
    setTranslator('');
    setTranslationLanguage('');
    setCategory('');
    setEdition('');
    setCondition('');
    setAvailability('personal');
    setCoverUrl('');
    setIsCustomUploaded(false);
    setMatchedCatalogId(null);
    setEducationLevel('University');
    setAcademicSubject('');
    setSchoolGrade('');
    setCollegeGroup('Science');
    setUniversityDepartment('');
    setProfessionalField('');
    setCommunityMatches([]);
    setInlineSpotName('');
    setInlineSpotInstructions('');
    setInlineSpotCoords(undefined);
    setInlineCustomAccepted(false);
    setInlineNetworkError(false);
    setIsSavingLocation(false);
    setFormError(null);
    setIsAiLoading(false);
    setAiSuggestion(null);
    setAiNotice(null);
    setShowReadingStatusPrompt(false);
    setSubmittedBookInfo(null);
    setReadingStatusError(null);
    setShowAcademicThankYou(false);
  };

  const handleModalClose = () => {
    resetFormState();
    onClose();
  };

  // Debounced search for community books in live DB
  useEffect(() => {
    if (!title.trim() || title.trim().length < 2) {
      setCommunityMatches([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const results = await dbService.searchCommunityBooks(title.trim());
        const mapped: CatalogMatchItem[] = results.map((b) => ({
          id: resolveBookCatalogId(b),
          title: b.title,
          author: b.author,
          category: b.category,
          coverImage: b.coverImage,
          source: 'community',
          classification: b.bookClassification || 'general',
          generalType: b.generalType || 'original',
          translator: b.translator,
          translationLanguage: b.translationLanguage,
          educationLevel: b.educationLevel,
          subject: b.academicMetadata?.universityDepartment || b.academicMetadata?.schoolSubject || b.academicMetadata?.collegeSubject || b.academicMetadata?.professionalSubject,
        }));
        setCommunityMatches(mapped);
      } catch (err) {
        setCommunityMatches([]);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [title]);

  // Combined, Deduplicated Catalog Matches (Canonical + Community)
  const catalogSuggestions = useMemo(() => {
    if (!title.trim() || title.trim().length < 2) return [];
    const query = title.trim().toLowerCase();

    // 1. Search Canonical Works
    const canonicalResults: CatalogMatchItem[] = canonicalCatalogBooks
      .filter((b) => b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query))
      .map((b) => ({
        id: b.id,
        title: b.title,
        author: b.author,
        category: b.category,
        coverImage: b.coverImage,
        source: 'canonical',
        classification: 'general',
        generalType: 'original',
      }));

    // 2. Merge and Deduplicate (prioritizing real community DB records over static canonical placeholders)
    const mergedMap = new Map<string, CatalogMatchItem>();

    for (const item of communityMatches) {
      const dedupKey = item.classification === 'academic'
        ? `academic-${item.title.toLowerCase()}-${item.educationLevel || ''}-${item.subject || ''}`
        : item.generalType === 'translated'
        ? `translated-${item.title.toLowerCase()}-${(item.translator || '').toLowerCase()}-${(item.translationLanguage || '').toLowerCase()}`
        : `general-orig-${item.id || item.title.toLowerCase()}`;

      if (!mergedMap.has(dedupKey) || (!isPlaceholderCoverUrl(item.coverImage) && isPlaceholderCoverUrl(mergedMap.get(dedupKey)?.coverImage))) {
        mergedMap.set(dedupKey, item);
      }
    }

    for (const item of canonicalResults) {
      const dedupKey = `general-orig-${item.id}`;
      if (!mergedMap.has(dedupKey)) {
        mergedMap.set(dedupKey, item);
      }
    }

    const allMatches = Array.from(mergedMap.values());

    if (classification === 'general') {
      if (generalType === 'original') {
        return allMatches.filter((m) => m.classification === 'general' && m.generalType !== 'translated').slice(0, 6);
      } else {
        return allMatches.filter((m) => m.classification === 'general').slice(0, 6);
      }
    } else if (classification === 'academic') {
      return allMatches.filter((m) => m.classification === 'academic').slice(0, 6);
    }

    return allMatches.slice(0, 6);
  }, [title, communityMatches, classification, generalType]);

  // Bilingual author search suggestions (matches English universal name or native script e.g. Bangla)
  const authorSuggestions = useMemo(() => {
    const clean = author.trim();
    if (clean.length < 2) return [];
    return allAuthors.filter((a) => authorMatchesSearch(a, clean)).slice(0, 5);
  }, [author, allAuthors]);

  const linkedAuthor = useMemo(() => {
    if (selectedAuthorId) {
      return allAuthors.find((a) => a.id === selectedAuthorId) || getAuthorByName(author, allAuthors);
    }
    if (!author.trim()) return undefined;
    return getAuthorByName(author, allAuthors);
  }, [selectedAuthorId, author, allAuthors]);

  const handleSelectAuthorSuggestion = (selectedId: string, selectedName: string) => {
    setAuthor(selectedName);
    setSelectedAuthorId(selectedId);
    setIsAuthorFocused(false);
    setActiveAuthorIndex(-1);
    setFormError(null);
  };

  // Keep highlighted combobox option scrolled into view
  useEffect(() => {
    if (activeCatalogIndex < 0 || !catalogListRef.current) return;
    const el = catalogListRef.current.querySelector<HTMLElement>(
      `[data-option-index="${activeCatalogIndex}"]`
    );
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeCatalogIndex]);

  useEffect(() => {
    if (activeAuthorIndex < 0 || !authorListRef.current) return;
    const el = authorListRef.current.querySelector<HTMLElement>(
      `[data-option-index="${activeAuthorIndex}"]`
    );
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeAuthorIndex]);

  // Handle selecting a catalog suggestion
  const handleSelectCatalogMatch = (match: CatalogMatchItem) => {
    const matchedDirAuthor = getAuthorByName(match.author, allAuthors);
    setTitle(match.title);
    setAuthor(matchedDirAuthor ? matchedDirAuthor.name : match.author);
    setSelectedAuthorId(matchedDirAuthor?.id || null);
    setCategory(normalizeSelectableCategory(match.category));
    if (match.source === 'community' && match.coverImage && !isPlaceholderCoverUrl(match.coverImage)) {
      setCoverUrl(match.coverImage);
    } else {
      setCoverUrl('');
    }
    setIsCustomUploaded(false);
    setMatchedCatalogId(match.id);

    if (classification === 'general' && generalType === 'translated') {
      if (match.translator) setTranslator(match.translator);
      if (match.translationLanguage) setTranslationLanguage(match.translationLanguage);
    } else if (classification === 'academic') {
      if (match.educationLevel && ['School', 'College', 'University', 'Professional'].includes(match.educationLevel)) {
        setEducationLevel(match.educationLevel as AcademicEducationLevel);
      }
      if (match.subject) {
        setAcademicSubject(match.subject);
      }
    }

    setIsTitleFocused(false);
    setActiveCatalogIndex(-1);
    setAiSuggestion(null);
    setAiNotice(null);
    setFormError(null);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const hasOpenList = isTitleFocused && catalogSuggestions.length > 0;

    if (e.key === 'ArrowDown') {
      if (catalogSuggestions.length === 0) return;
      e.preventDefault();
      setIsTitleFocused(true);
      setActiveCatalogIndex((prev) => (prev < catalogSuggestions.length - 1 ? prev + 1 : 0));
      return;
    }

    if (e.key === 'ArrowUp') {
      if (!hasOpenList) return;
      e.preventDefault();
      setActiveCatalogIndex((prev) => (prev > 0 ? prev - 1 : catalogSuggestions.length - 1));
      return;
    }

    if (e.key === 'Escape') {
      if (aiSuggestion || aiNotice || isTitleFocused) {
        e.preventDefault();
        e.stopPropagation();
        setIsTitleFocused(false);
        setActiveCatalogIndex(-1);
        setAiSuggestion(null);
        setAiNotice(null);
      }
      return;
    }

    if (e.key === 'Enter') {
      // Never submit Step 1 directly from Title input
      e.preventDefault();

      // 1. User highlighted a suggestion via Arrow keys -> select it with zero API cost
      if (hasOpenList && activeCatalogIndex >= 0 && catalogSuggestions[activeCatalogIndex]) {
        handleSelectCatalogMatch(catalogSuggestions[activeCatalogIndex]);
        return;
      }

      // 2. Otherwise dismiss suggestion list and guide user to Auto Fill (without auto-firing API)
      setIsTitleFocused(false);
      setActiveCatalogIndex(-1);

      if (!matchedCatalogId && title.trim().length >= 3 && !isAiLoading && smartFillBtnRef.current) {
        smartFillBtnRef.current.focus();
      } else {
        authorInputRef.current?.focus();
      }
    }
  };

  const handleAuthorKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const hasOpenList = isAuthorFocused && authorSuggestions.length > 0;

    if (e.key === 'ArrowDown') {
      if (authorSuggestions.length === 0) return;
      e.preventDefault();
      setIsAuthorFocused(true);
      setActiveAuthorIndex((prev) => (prev < authorSuggestions.length - 1 ? prev + 1 : 0));
      return;
    }

    if (e.key === 'ArrowUp') {
      if (!hasOpenList) return;
      e.preventDefault();
      setActiveAuthorIndex((prev) => (prev > 0 ? prev - 1 : authorSuggestions.length - 1));
      return;
    }

    if (e.key === 'Escape' && isAuthorFocused) {
      e.preventDefault();
      e.stopPropagation();
      setIsAuthorFocused(false);
      setActiveAuthorIndex(-1);
      return;
    }

    if (e.key === 'Enter' && hasOpenList && activeAuthorIndex >= 0 && authorSuggestions[activeAuthorIndex]) {
      e.preventDefault();
      const chosen = authorSuggestions[activeAuthorIndex];
      handleSelectAuthorSuggestion(chosen.id, chosen.name);
    }
  };

  const handleClearCatalogMatch = () => {
    setMatchedCatalogId(null);
  };

  const handleRequestSmartFill = async () => {
    const cleanTitle = title.trim();
    if (cleanTitle.length < 3 || isAiLoading) return;

    setIsTitleFocused(false);
    setAiNotice(null);
    setAiSuggestion(null);

    // Zero-cost local exact catalog match shortcut before hitting Gemini
    const exactLocalMatch = catalogSuggestions.find(
      (item) => normalizeAuthorText(item.title) === normalizeAuthorText(cleanTitle),
    );
    const localMatchCategory = exactLocalMatch
      ? normalizeSelectableCategory(exactLocalMatch.category)
      : '';
    if (exactLocalMatch && (classification !== 'general' || localMatchCategory)) {
      const matchedDirAuthor = getAuthorByName(exactLocalMatch.author, allAuthors);
      setAiSuggestion({
        correctedTitle: exactLocalMatch.title,
        suggestedAuthor: matchedDirAuthor ? matchedDirAuthor.name : exactLocalMatch.author,
        suggestedAuthorNative: matchedDirAuthor?.nativeName || '',
        suggestedAuthorLanguage: matchedDirAuthor?.nativeLanguage || '',
        suggestedCategory: localMatchCategory,
        suggestedSubject: exactLocalMatch.subject || '',
        confidence: 'high',
        note: 'Found an exact match in BookCircle catalog.',
      });
      return;
    }

    setIsAiLoading(true);
    try {
      const suggestion = await requestBookAssist({
        title: cleanTitle,
        author: author.trim() || undefined,
        classification: classification || 'general',
        generalType: classification === 'general' ? generalType : undefined,
        educationLevel: classification === 'academic' ? educationLevel : undefined,
      });

      const normalizedSuggestedCategory = normalizeSelectableCategory(suggestion.suggestedCategory);
      const hasUsefulSuggestion =
        normalizeAuthorText(suggestion.correctedTitle) !== normalizeAuthorText(cleanTitle) ||
        Boolean(
          suggestion.suggestedAuthor &&
            normalizeAuthorText(suggestion.suggestedAuthor) !== normalizeAuthorText(author),
        ) ||
        (classification === 'general' &&
          Boolean(normalizedSuggestedCategory) &&
          normalizedSuggestedCategory !== category) ||
        (classification === 'academic' && Boolean(suggestion.suggestedSubject));

      if (!hasUsefulSuggestion && suggestion.confidence === 'low') {
        setAiNotice(
          suggestion.note || "Couldn't confidently identify this title — feel free to fill details manually.",
        );
      } else {
        setAiSuggestion({
          ...suggestion,
          suggestedCategory: normalizedSuggestedCategory,
        });
      }
    } catch (err: unknown) {
      if (exactLocalMatch) {
        const matchedDirAuthor = getAuthorByName(exactLocalMatch.author, allAuthors);
        setAiSuggestion({
          correctedTitle: exactLocalMatch.title,
          suggestedAuthor: matchedDirAuthor ? matchedDirAuthor.name : exactLocalMatch.author,
          suggestedAuthorNative: matchedDirAuthor?.nativeName || '',
          suggestedAuthorLanguage: matchedDirAuthor?.nativeLanguage || '',
          suggestedCategory: '',
          suggestedSubject: exactLocalMatch.subject || '',
          confidence: 'medium',
          note: 'Found a match in BookCircle catalog — select genre below.',
        });
        return;
      }
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not check title right now. You can enter the details manually.';
      setAiNotice(msg);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleApplySmartFill = () => {
    if (!aiSuggestion) return;
    if (aiSuggestion.correctedTitle) {
      setTitle(aiSuggestion.correctedTitle);
    }
    const candidateAuthor = aiSuggestion.suggestedAuthor || aiSuggestion.suggestedAuthorNative;
    if (candidateAuthor) {
      const matchedDirAuthor =
        getAuthorByName(aiSuggestion.suggestedAuthor, allAuthors) ||
        (aiSuggestion.suggestedAuthorNative
          ? getAuthorByName(aiSuggestion.suggestedAuthorNative, allAuthors)
          : undefined);
      setAuthor(matchedDirAuthor ? matchedDirAuthor.name : candidateAuthor);
      setSelectedAuthorId(matchedDirAuthor?.id || null);
    }
    if (classification === 'general') {
      const normalizedSuggestedCategory = normalizeSelectableCategory(aiSuggestion.suggestedCategory);
      if (normalizedSuggestedCategory) {
        setCategory(normalizedSuggestedCategory);
      }
    } else if (classification === 'academic' && aiSuggestion.suggestedSubject && !academicSubject.trim()) {
      setAcademicSubject(aiSuggestion.suggestedSubject);
    }
    setAiSuggestion(null);
    setAiNotice(null);
    setFormError(null);
  };

  // Image Upload Handling
  const processImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, or WEBP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Image file size must be under 10MB.');
      return;
    }

    try {
      const compressed = await compressImageFile(file, 520, 0.78);
      setCoverUrl(compressed);
      setIsCustomUploaded(true);
      setFormError(null);
    } catch {
      alert('Could not process this image file. Please try another PNG, JPG, or WEBP.');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  // General Step 1 Validation
  const handleGeneralStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a book title.');
      return;
    }
    if (generalType === 'original') {
      if (!author.trim()) {
        setFormError('Please enter the author name.');
        return;
      }
    } else {
      if (!author.trim()) {
        setFormError('Please enter the original author name.');
        return;
      }
      if (!translator.trim()) {
        setFormError('Please enter the translator name.');
        return;
      }
      if (!translationLanguage.trim()) {
        setFormError('Please specify the Translation Language.');
        return;
      }
    }
    if (!category) {
      setFormError('Please select a genre / category.');
      return;
    }
    setFormError(null);
    setGeneralStep(2);
  };

  // Academic Step 1 Validation (Streamlined: Title, Author, Subject & Curricular Field)
  const handleAcademicStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter the textbook title.');
      return;
    }
    if (!author.trim()) {
      setFormError('Please enter the author or editor name.');
      return;
    }
    if (!academicSubject.trim()) {
      setFormError('Please enter the subject (e.g. Physics, Calculus, General Science).');
      return;
    }
    if (educationLevel === 'School' && !schoolGrade.trim()) {
      setFormError('Please enter the Class / Grade for this school textbook.');
      return;
    }
    if (educationLevel === 'University' && !universityDepartment.trim()) {
      setFormError('Please enter the Department & Course.');
      return;
    }
    if (educationLevel === 'Professional' && !professionalField.trim()) {
      setFormError('Please enter the Professional Field / Track.');
      return;
    }
    setFormError(null);
    setAcademicStep(2); // Advances directly to Step 2: Copy Condition & Donation
  };

  const savedHandoverSpots = resolveViewerHandoverLocations(currentUser);

  // Final Submission Handler
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingLocation) return;

    if (!condition) {
      setFormError('Please select the physical condition of your book.');
      return;
    }

    const finalCover = coverUrl.trim();
    if (!finalCover) {
      setFormError('Please upload a cover image for your book.');
      return;
    }

    const requiresMeetupSpot = classification === 'academic' || availability !== 'personal';
    if (requiresMeetupSpot && savedHandoverSpots.length === 0) {
      if (!inlineSpotName.trim()) {
        setFormError('Please set a public meetup area or landmark for Lending or Donation books.');
        return;
      }
      if (!inlineSpotCoords && !inlineCustomAccepted && !inlineNetworkError) {
        setInlineCustomAccepted(true);
        setFormError('Not found in map search (no auto-distance). Check spelling or click submit again to save anyway.');
        return;
      }

      const firstSpot: HandoverLocation = {
        id: `loc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: inlineSpotName.trim(),
        instructions: inlineSpotInstructions.trim() || undefined,
        ...(inlineSpotCoords ? { lat: inlineSpotCoords.lat, lng: inlineSpotCoords.lng } : {}),
      };

      setIsSavingLocation(true);
      try {
        const nextSpots = [firstSpot];
        saveHandoverLocationsToSettingsStorage(nextSpots);
        if (currentUser && updateProfile) {
          await updateProfile({ preferredHandoverLocations: nextSpots });
        }
      } catch (err) {
        console.warn('Could not sync new meetup spot to profile:', err);
      } finally {
        setIsSavingLocation(false);
      }
    }

    setFormError(null);
    const cleanTitleStr = title.trim();
    const asciiGeneratedId = cleanTitleStr
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const finalCatalogId =
      matchedCatalogId ||
      asciiGeneratedId ||
      resolveBookCatalogId({ id: `work-${Date.now().toString(36)}`, title: cleanTitleStr });

    const matchedAuthorForSave =
      (selectedAuthorId && allAuthors.find((a) => a.id === selectedAuthorId)) ||
      getAuthorByName(author, allAuthors);
    const canonicalAuthorName = matchedAuthorForSave ? matchedAuthorForSave.name : author.trim();
    const resolvedAuthorId = matchedAuthorForSave?.id || undefined;

    if (classification === 'general') {
      if (!category) {
        setGeneralStep(1);
        setFormError('Please select a genre / category.');
        return;
      }
      const bookPayload = {
        title: cleanTitleStr,
        author: canonicalAuthorName,
        authorId: resolvedAuthorId,
        catalogId: finalCatalogId,
        condition,
        availability,
        coverImage: finalCover,
        bookType: generalType === 'original' ? ('Original Copy' as const) : ('Translated Copy' as const),
        category,
        bookClassification: 'general' as const,
        generalType,
        translator: generalType === 'translated' ? translator.trim() : undefined,
        translationLanguage: generalType === 'translated' ? translationLanguage.trim() : undefined,
        edition: generalType === 'original' && edition.trim() ? edition.trim() : undefined,
        description: generalType === 'translated'
          ? `Translated by ${translator.trim()} into ${translationLanguage.trim()}.`
          : edition.trim() ? `Edition: ${edition.trim()}.` : '',
      };

      onBookAdded?.(bookPayload);

      // Trigger the lightweight post-submission reading status follow-up
      setSubmittedBookInfo({ title: title.trim(), catalogId: finalCatalogId });
      setShowReadingStatusPrompt(true);

    } else {
      // Build structured payload for Academic Book (Donation only)
      const academicMeta: AcademicMetadata = {};
      let descSummary = `[ACADEMIC: ${educationLevel}]`;

      if (educationLevel === 'School') {
        academicMeta.schoolGrade = schoolGrade.trim();
        academicMeta.schoolSubject = academicSubject.trim();
        descSummary += ` Class/Grade: ${schoolGrade.trim()} | Subject: ${academicSubject.trim()}.`;
      } else if (educationLevel === 'College') {
        academicMeta.collegeGroup = collegeGroup;
        academicMeta.collegeSubject = academicSubject.trim();
        descSummary += ` Group: ${collegeGroup} | Subject: ${academicSubject.trim()}.`;
      } else if (educationLevel === 'University') {
        academicMeta.universityDepartment = universityDepartment.trim();
        descSummary += ` Dept/Course: ${universityDepartment.trim()} | Subject: ${academicSubject.trim()}.`;
      } else if (educationLevel === 'Professional') {
        academicMeta.professionalField = professionalField.trim();
        academicMeta.professionalSubject = academicSubject.trim();
        descSummary += ` Field: ${professionalField.trim()} | Subject: ${academicSubject.trim()}.`;
      }

      if (edition.trim()) descSummary += ` Edition: ${edition.trim()}.`;

      const bookPayload = {
        title: cleanTitleStr,
        author: canonicalAuthorName,
        authorId: resolvedAuthorId,
        catalogId: finalCatalogId,
        condition,
        availability: 'donation' as const, // STRICTLY FOR DONATION
        coverImage: finalCover,
        category: 'Non-fiction' as const,
        bookClassification: 'academic' as const,
        educationLevel,
        academicMetadata: academicMeta,
        edition: edition.trim() || undefined,
        description: descSummary,
      };

      onBookAdded?.(bookPayload);

      // Show the dedicated Academic Donation Thank-You Modal
      setShowAcademicThankYou(true);
    }
  };

  // Reading status choice handler (General Books Only)
  const handleReadingStatusSelect = async (status: UserReadingStatusValue) => {
    setReadingStatusError(null);
    if (submittedBookInfo) {
      try {
        await dbService.upsertReadingStatus(
          currentUser?.id || 'demo-user',
          submittedBookInfo.catalogId,
          status
        );
      } catch (err: any) {
        setReadingStatusError(
          err?.message || 'Could not save reading status to the database.'
        );
        return;
      }
    }
    handleModalClose();
  };

  if (!isOpen) return null;

  const renderSmartFillTrigger = () => {
    if (matchedCatalogId) return null;
    const hasMinLength = title.trim().length >= 3;
    const canTrigger = hasMinLength && !isAiLoading;
    return (
      <button
        ref={smartFillBtnRef}
        type="button"
        onClick={handleRequestSmartFill}
        disabled={!canTrigger}
        aria-label="Auto Fill book details from title"
        title={
          !hasMinLength
            ? 'Type at least 3 characters of the title to use Auto Fill'
            : 'Press Enter or Tab to Auto Fill author, category, and spelling'
        }
        className={`absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-1 ${
          isAiLoading
            ? 'bg-brand/85 text-white shadow-xs cursor-wait'
            : hasMinLength
            ? 'bg-brand hover:bg-brand-dark text-white shadow-xs active:scale-[0.97] cursor-pointer'
            : 'bg-white border border-slate-200/90 text-ink-muted opacity-80 cursor-not-allowed'
        }`}
      >
        <HugeiconsIcon icon={SparklesIcon} size={12} />
        <span>{isAiLoading ? 'Finding...' : 'Auto Fill'}</span>
      </button>
    );
  };

  const renderSmartFillFeedback = () => {
    if (aiNotice) {
      return (
        <div
          role="status"
          className="absolute z-40 left-0 right-0 mt-1.5 p-3 rounded-xl bg-surface-card border border-surface-border shadow-2xl flex items-center justify-between gap-3 text-xs text-ink-secondary animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-lg bg-brand-50 text-brand flex items-center justify-center flex-shrink-0">
              <HugeiconsIcon icon={SparklesIcon} size={13} />
            </span>
            <span className="leading-snug">{aiNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setAiNotice(null)}
            className="px-2.5 py-1 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-subtle font-semibold flex-shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      );
    }

    if (!aiSuggestion) return null;

    const titleChanged =
      aiSuggestion.correctedTitle.trim().toLowerCase() !== title.trim().toLowerCase();

    return (
      <div className="absolute z-40 left-0 right-0 mt-1.5 bg-surface-card rounded-xl border border-brand-200 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
        <div className="px-3.5 py-2.5 bg-brand-50/90 border-b border-brand-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand">
            <HugeiconsIcon icon={SparklesIcon} size={13} />
            <span>Suggested Book Details</span>
          </div>
          <span className="text-[11px] font-medium text-ink-muted truncate">
            {aiSuggestion.note}
          </span>
        </div>

        <div className="p-3.5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-surface-subtle rounded-xl p-3 border border-surface-border">
            <div className="sm:col-span-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                Title
              </span>
              <p className="font-serif text-sm font-semibold text-ink-primary mt-0.5">
                {titleChanged && (
                  <span className="font-sans text-xs line-through text-ink-muted font-normal mr-2">
                    {title.trim()}
                  </span>
                )}
                {aiSuggestion.correctedTitle}
              </p>
            </div>

            {(aiSuggestion.suggestedAuthor || aiSuggestion.suggestedAuthorNative) && (
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                  {classification === 'academic' ? 'Author / Editor' : 'Author'}
                </span>
                <p className="font-semibold text-ink-primary truncate mt-0.5">
                  {aiSuggestion.suggestedAuthor || aiSuggestion.suggestedAuthorNative}
                  {aiSuggestion.suggestedAuthor && aiSuggestion.suggestedAuthorNative && (
                    <span className="text-ink-muted font-normal ml-1.5">
                      ({aiSuggestion.suggestedAuthorNative})
                    </span>
                  )}
                </p>
              </div>
            )}

            {classification === 'general' ? (
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                  Category
                </span>
                {aiSuggestion.suggestedCategory ? (
                  <p className="font-semibold text-ink-primary mt-0.5">
                    {aiSuggestion.suggestedCategory}
                  </p>
                ) : (
                  <p className="font-normal text-ink-muted italic mt-0.5">
                    Select genre below
                  </p>
                )}
              </div>
            ) : (
              aiSuggestion.suggestedSubject && (
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                    Subject
                  </span>
                  <p className="font-semibold text-ink-primary truncate mt-0.5">
                    {aiSuggestion.suggestedSubject}
                  </p>
                </div>
              )
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAiSuggestion(null)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-ink-secondary hover:bg-surface-subtle transition cursor-pointer"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={handleApplySmartFill}
              className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold shadow-sm transition active:scale-[0.98] cursor-pointer"
            >
              Apply Details
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderTitleAutocompleteField = (
    fieldLabel: string,
    placeholder: string,
    suggestionsHeading: string,
    isAcademicTrack: boolean,
  ) => {
    const showDropdown = isTitleFocused && catalogSuggestions.length > 0;
    const listboxId = isAcademicTrack ? 'academic-title-listbox' : 'general-title-listbox';

    return (
      <div ref={autocompleteRef} className="relative">
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-ink-secondary">
            {fieldLabel} <span className="text-red-500">*</span>
          </label>
          {matchedCatalogId && (
            <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={13} />
              <span>Matched to Catalog</span>
              <button
                type="button"
                onClick={handleClearCatalogMatch}
                className="text-ink-muted hover:text-red-500 ml-1 underline cursor-pointer"
              >
                Clear
              </button>
            </span>
          )}
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-muted">
            <HugeiconsIcon icon={Search01Icon} size={16} />
          </div>
          <input
            ref={titleInputRef}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={showDropdown ? listboxId : undefined}
            aria-activedescendant={
              showDropdown && activeCatalogIndex >= 0
                ? `${listboxId}-option-${activeCatalogIndex}`
                : undefined
            }
            required
            value={title}
            onChange={(e) => {
              const nextVal = e.target.value;
              setTitle(nextVal);
              setIsTitleFocused(true);
              setActiveCatalogIndex(-1);
              if (matchedCatalogId) setMatchedCatalogId(null);
              if (aiSuggestion) setAiSuggestion(null);
              if (aiNotice) setAiNotice(null);
              if (formError) setFormError(null);
            }}
            onFocus={() => setIsTitleFocused(true)}
            onKeyDown={handleTitleKeyDown}
            placeholder={placeholder}
            className={`w-full pl-9 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm ${
              matchedCatalogId ? 'pr-4' : 'pr-[108px]'
            }`}
          />
          {renderSmartFillTrigger()}
        </div>

        {/* Autocomplete Suggestions Dropdown (WAI-ARIA Listbox — excluded from Tab order) */}
        {showDropdown && (
          <div
            ref={catalogListRef}
            id={listboxId}
            role="listbox"
            aria-label={suggestionsHeading}
            className="absolute z-30 left-0 right-0 mt-1.5 bg-surface-card rounded-xl border border-surface-border shadow-2xl max-h-56 overflow-y-auto divide-y divide-surface-border"
          >
            <div className="p-2.5 bg-surface-subtle text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center justify-between">
              <span>{suggestionsHeading}</span>
              <span>Use ↑↓ &amp; Enter · {catalogSuggestions.length} found</span>
            </div>
            {catalogSuggestions.map((item, idx) => {
              const isHighlighted = idx === activeCatalogIndex;
              return (
                <button
                  key={`${item.source}-${item.id}`}
                  id={`${listboxId}-option-${idx}`}
                  data-option-index={idx}
                  role="option"
                  aria-selected={isHighlighted}
                  tabIndex={-1}
                  type="button"
                  onMouseEnter={() => setActiveCatalogIndex(idx)}
                  onClick={() => handleSelectCatalogMatch(item)}
                  className={`w-full p-2.5 text-left flex items-center gap-3 transition cursor-pointer ${
                    isHighlighted
                      ? 'bg-brand/10 ring-1 ring-inset ring-brand/40'
                      : 'hover:bg-brand/5'
                  }`}
                >
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-8 h-11 object-cover rounded shadow-sm flex-shrink-0 border border-surface-border"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-xs sm:text-sm font-semibold text-ink-primary truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-ink-muted truncate">
                      by {item.author}
                      {!isAcademicTrack && item.translator && ` · Translated by ${item.translator}`}
                      {isAcademicTrack && item.educationLevel && ` · ${item.educationLevel}`}
                    </p>
                  </div>
                  {isHighlighted ? (
                    <span className="text-[10px] bg-brand text-white px-2 py-0.5 rounded-md font-semibold flex-shrink-0">
                      Enter ↵
                    </span>
                  ) : (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                        isAcademicTrack
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-brand/10 text-brand'
                      }`}
                    >
                      {isAcademicTrack
                        ? 'Academic'
                        : item.source === 'canonical'
                        ? 'Canonical'
                        : 'Community'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {renderSmartFillFeedback()}
      </div>
    );
  };

  const renderAuthorAutocompleteField = (label: string, placeholder: string) => {
    const showDropdown = isAuthorFocused && authorSuggestions.length > 0;
    const listboxId = 'author-combobox-listbox';

    return (
      <div ref={authorAutocompleteRef} className="relative">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label className="text-sm font-medium text-ink-secondary">
            {label} <span className="text-red-500">*</span>
          </label>
          {linkedAuthor && (
            <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 truncate max-w-[65%]">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={13} className="flex-shrink-0" />
              <span className="truncate">
                {linkedAuthor.nativeName
                  ? `${linkedAuthor.name} · ${linkedAuthor.nativeName}`
                  : 'Linked Author'}
              </span>
            </span>
          )}
        </div>
        <input
          ref={authorInputRef}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? listboxId : undefined}
          aria-activedescendant={
            showDropdown && activeAuthorIndex >= 0
              ? `${listboxId}-option-${activeAuthorIndex}`
              : undefined
          }
          required
          value={author}
          onChange={(e) => {
            setAuthor(e.target.value);
            setSelectedAuthorId(null);
            setIsAuthorFocused(true);
            setActiveAuthorIndex(-1);
            if (formError) setFormError(null);
          }}
          onFocus={() => setIsAuthorFocused(true)}
          onKeyDown={handleAuthorKeyDown}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
        />

        {showDropdown && (
          <div
            ref={authorListRef}
            id={listboxId}
            role="listbox"
            aria-label="Matching Writers"
            className="absolute z-30 left-0 right-0 mt-1.5 bg-surface-card rounded-xl border border-surface-border shadow-2xl max-h-52 overflow-y-auto divide-y divide-surface-border"
          >
            <div className="px-3 py-2 bg-surface-subtle text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center justify-between">
              <span>MATCHING WRITERS (ENGLISH / BANGLA)</span>
              <span>{authorSuggestions.length} found</span>
            </div>
            {authorSuggestions.map((item, idx) => {
              const isHighlighted = idx === activeAuthorIndex;
              return (
                <button
                  key={item.id}
                  id={`${listboxId}-option-${idx}`}
                  data-option-index={idx}
                  role="option"
                  aria-selected={isHighlighted}
                  tabIndex={-1}
                  type="button"
                  onMouseEnter={() => setActiveAuthorIndex(idx)}
                  onClick={() => handleSelectAuthorSuggestion(item.id, item.name)}
                  className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                    isHighlighted
                      ? 'bg-brand/10 ring-1 ring-inset ring-brand/40'
                      : 'hover:bg-brand/5'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-xs sm:text-sm font-semibold text-ink-primary truncate">
                      {item.name}
                      {item.nativeName && (
                        <span className="font-sans text-xs font-medium text-ink-secondary ml-1.5">
                          · {item.nativeName}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-ink-muted truncate">
                      {item.countryFlag && <span className="mr-1">{item.countryFlag}</span>}
                      {item.profession || item.nationality || 'Author'}
                      {item.notableWorks && item.notableWorks.length > 0
                        ? ` · ${item.notableWorks.slice(0, 2).join(', ')}`
                        : ''}
                    </p>
                  </div>
                  {isHighlighted ? (
                    <span className="text-[10px] bg-brand text-white px-2 py-0.5 rounded-md font-semibold flex-shrink-0">
                      Enter ↵
                    </span>
                  ) : (
                    item.isVerified && (
                      <span className="text-[10px] bg-brand/10 text-brand px-2 py-0.5 rounded-full font-semibold flex-shrink-0">
                        Verified
                      </span>
                    )
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderConditionField = (selectId: string) => (
    <div>
      <label
        htmlFor={selectId}
        className="block text-sm font-medium text-ink-secondary mb-1.5"
      >
        Book Condition <span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <select
          id={selectId}
          required
          value={condition}
          onChange={(e) => {
            setCondition(e.target.value);
            if (formError) setFormError(null);
          }}
          className={`w-full appearance-none px-3.5 pr-10 py-2.5 min-h-[44px] bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm cursor-pointer ${
            condition ? 'text-ink-primary font-medium' : 'text-ink-muted'
          }`}
        >
          <option value="" disabled>
            Select book condition
          </option>
          {CONDITION_OPTIONS.map((c) => (
            <option key={c.id} value={c.id} className="text-ink-primary">
              {c.label} — {c.desc}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-ink-muted">
          <HugeiconsIcon icon={ArrowDown01Icon} size={16} />
        </div>
      </div>
    </div>
  );

  const renderCoverUploadField = (emptyPromptText: string) => (
    <div>
      <div className="flex items-center justify-between mb-1.5 min-h-[20px]">
        <label className="text-sm font-medium text-ink-secondary">
          Upload Cover Image <span className="text-red-500">*</span>
        </label>
        {coverUrl && (
          <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 leading-none">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} />
            Cover photo ready
          </span>
        )}
      </div>

      {coverUrl ? (
        <div className="px-3.5 py-3 min-h-[112px] sm:h-[112px] bg-surface-subtle rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <img
            src={coverUrl}
            alt="Book cover preview"
            className="w-16 h-20 object-cover rounded-md shadow-sm border border-surface-border flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-ink-primary truncate">
              {isCustomUploaded ? 'Custom Photo Uploaded' : 'Cover Loaded from Previous Record'}
            </p>
            <p className="text-xs text-ink-muted mt-0.5 truncate">
              {isCustomUploaded
                ? 'Uploaded from your device'
                : 'Using existing catalog cover — replace anytime'}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-brand hover:text-brand-dark bg-brand/10 hover:bg-brand/15 px-3 py-1.5 rounded-md transition flex items-center gap-1.5 cursor-pointer"
              >
                <HugeiconsIcon icon={Upload01Icon} size={13} />
                <span>Replace Photo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCoverUrl('');
                  setIsCustomUploaded(false);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="text-xs font-medium text-red-500 hover:text-red-700 px-2 py-1 flex items-center gap-1 transition cursor-pointer"
              >
                <HugeiconsIcon icon={Delete02Icon} size={13} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`px-3.5 py-3 min-h-[112px] sm:h-[112px] bg-surface-subtle rounded-xl border-2 border-dashed transition-colors cursor-pointer flex items-center gap-4 ${
            isDragging
              ? 'border-brand bg-brand/5'
              : 'border-surface-border hover:border-brand/60 hover:bg-surface-card'
          }`}
        >
          <div className="w-16 h-20 rounded-md bg-brand/5 border border-dashed border-brand/30 text-brand flex flex-col items-center justify-center flex-shrink-0">
            <HugeiconsIcon icon={Image01Icon} size={22} />
            <span className="text-[9px] font-semibold mt-1 text-brand uppercase tracking-wider">Cover</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-ink-primary">
              {emptyPromptText}
            </p>
            <p className="text-[11px] text-ink-muted mt-0.5 leading-normal">
              Click to browse or drag &amp; drop (PNG, JPG, WEBP up to 5MB)
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const renderMeetupLocationField = () => {
    if (savedHandoverSpots.length > 0) {
      const primary = savedHandoverSpots[0];
      return (
        <div className="px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-surface-border flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <HugeiconsIcon icon={Location01Icon} size={15} className="text-brand flex-shrink-0" />
            <span className="text-ink-muted flex-shrink-0">Meetup spot:</span>
            <span className="font-semibold text-ink-primary truncate">{primary.name}</span>
          </div>
          <span className="text-[11px] text-ink-muted flex-shrink-0">From Settings</span>
        </div>
      );
    }

    return (
      <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2.5">
        <div>
          <label
            htmlFor="add-book-inline-meetup"
            className="text-xs sm:text-sm font-semibold text-slate-800 flex items-center gap-1.5"
          >
            <HugeiconsIcon icon={Location01Icon} size={15} className="text-amber-700" />
            <span>
              Primary Meetup Location <span className="text-red-500">*</span>
            </span>
          </label>
          <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
            Required for Lending &amp; Donation so readers know a safe public spot to meet. Saved to your Settings for future books too.
          </p>
        </div>

        <LocationAutocompleteInput
          id="add-book-inline-meetup"
          value={inlineSpotName}
          hasCoordinates={Boolean(inlineSpotCoords)}
          isCustomAccepted={inlineCustomAccepted}
          onChangeText={(nextText) => {
            setInlineSpotName(nextText);
            setInlineSpotCoords(undefined);
            setInlineCustomAccepted(false);
            if (formError) setFormError(null);
          }}
          onSelectSuggestion={({ name, lat, lng }) => {
            setInlineSpotName(name);
            setInlineSpotCoords({ lat, lng });
            setInlineCustomAccepted(false);
            if (formError) setFormError(null);
          }}
          onAcceptCustomText={(customName) => {
            setInlineSpotName(customName);
            setInlineSpotCoords(undefined);
            setInlineCustomAccepted(true);
            if (formError) setFormError(null);
          }}
          onSearchStatusChange={({ hadNetworkError }) => setInlineNetworkError(hadNetworkError)}
          placeholder="Search neighborhood, park, library, or landmark..."
          className="w-full py-2 bg-white rounded-lg border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />

        <input
          type="text"
          value={inlineSpotInstructions}
          onChange={(e) => setInlineSpotInstructions(e.target.value)}
          placeholder="Specific spot & hours (e.g. Cafe counter beside Gate 2 · Weekdays 5pm - 7pm)"
          className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
      </div>
    );
  };

  return (
    <div className={MODAL_BACKDROP_CLASS}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-book-dialog-title"
        className={`${MODAL_CARD_BASE_CLASS} ${MODAL_SIZE_CLASS.lg} border-surface-border ${MODAL_PADDING_X.lg} py-6 sm:py-10 overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hidden File Input for Image Upload */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/png,image/jpeg,image/webp,image/jpg"
          className="hidden"
          onChange={handleFileInputChange}
        />

        {/* Close Button */}
        <button
          onClick={handleModalClose}
          className={`absolute top-4 right-4 sm:top-8 sm:right-10 z-10 ${MODAL_CLOSE_BTN_CLASS}`}
          aria-label="Close modal"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={20} />
        </button>

        {/* ─────────────────────────────────────────────────────────────
            ACADEMIC DONATION CONFIRMATION MODAL (ACADEMIC BOOKS ONLY)
        ───────────────────────────────────────────────────────────── */}
        {showAcademicThankYou ? (
          <div className="py-6 animate-in fade-in text-center w-full max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-3 border border-emerald-200 shadow-sm">
              <HugeiconsIcon icon={GiftIcon} size={28} />
            </div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-0.5 rounded-full border border-emerald-200">
              Academic Donation Listed!
            </span>
            <h3 className="font-serif text-2xl font-semibold text-ink-primary mt-3">
              Nice Work! Your contribution will be remembered!
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted mt-2 leading-relaxed">
              Your textbook is now listed for donation to students and readers in your circle.
            </p>
            <div className="mt-8 pt-4 border-t border-surface-border flex justify-center">
              <button
                type="button"
                onClick={handleModalClose}
                className={`w-full sm:w-auto sm:min-w-[140px] ${FOOTER_PRIMARY_BTN_CLASS}`}
              >
                Done
              </button>
            </div>
          </div>
        ) : showReadingStatusPrompt ? (
          /* ─────────────────────────────────────────────────────────────
              POST-SUBMISSION READING STATUS POPUP (GENERAL BOOKS ONLY)
          ───────────────────────────────────────────────────────────── */
          <div className="py-4 sm:py-6 animate-in fade-in text-center w-full max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 mx-auto flex items-center justify-center mb-3 shadow-sm">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={28} />
            </div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-0.5 rounded-full border border-emerald-200">
              Book Added Successfully!
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary mt-2.5">
              Have you read this book already?
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed max-w-md mx-auto">
              Help organize your reading library and showcase your literary taste.
            </p>

            {readingStatusError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium text-left">
                {readingStatusError}
              </div>
            )}

            <div className="mt-6 space-y-3 text-left">
              {[
                {
                  status: 'read' as UserReadingStatusValue,
                  label: "Yes, I've read it.",
                  desc: 'Finished reading this book',
                  icon: CheckmarkCircle02Icon,
                  boxClass: 'bg-emerald-50 text-emerald-600 border border-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white',
                  activeText: 'group-hover:text-emerald-700',
                },
                {
                  status: 'reading' as UserReadingStatusValue,
                  label: "I'm currently reading it.",
                  desc: 'In progress on your nightstand',
                  icon: BookOpen01Icon,
                  boxClass: 'bg-brand/10 text-brand border border-brand/20 group-hover:bg-brand group-hover:text-white',
                  activeText: 'group-hover:text-brand',
                },
                {
                  status: 'want_to_read' as UserReadingStatusValue,
                  label: "No, I haven't read it yet.",
                  desc: 'Saved for later on your wishlist',
                  icon: Bookmark02Icon,
                  boxClass: 'bg-amber-50 text-amber-700 border border-amber-200/80 group-hover:bg-amber-600 group-hover:text-white',
                  activeText: 'group-hover:text-amber-800',
                },
              ].map((item) => (
                <button
                  key={item.status}
                  type="button"
                  onClick={() => handleReadingStatusSelect(item.status)}
                  className="w-full p-3.5 sm:p-4 rounded-2xl border border-surface-border bg-surface-subtle hover:bg-white hover:border-brand/40 hover:shadow-md transition-all flex items-center justify-between cursor-pointer group active:scale-[0.99] touch-target-44"
                >
                  <div className="flex items-center gap-3.5 sm:gap-4 text-left min-w-0">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors shadow-xs ${item.boxClass}`}>
                      <HugeiconsIcon icon={item.icon} size={22} />
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <p className={`text-sm sm:text-base font-semibold text-ink-primary transition-colors leading-snug truncate ${item.activeText}`}>
                        {item.label}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5 leading-normal">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-ink-muted group-hover:text-brand group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-2">
                    <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-surface-border">
              <button
                type="button"
                onClick={handleModalClose}
                className="text-xs text-ink-muted hover:text-ink-primary font-medium hover:underline cursor-pointer"
              >
                Skip for now
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* ─────────────────────────────────────────────────────────────
                SCREEN 0: ENTRY POINT SELECTION (GENERAL VS ACADEMIC)
            ───────────────────────────────────────────────────────────── */}
            {classification === null ? (
              <div className="py-2">
                <div className="mb-6">
                  <h3 id="add-book-dialog-title" className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary">
                    Add a Book to BookCircle
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-ink-secondary">
                    Select which type of book you would like to list in your community circle.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Option 1: General Book */}
                  <button
                    type="button"
                    onClick={() => {
                      setClassification('general');
                      setGeneralStep(1);
                    }}
                    className="p-6 rounded-2xl border-2 border-surface-border hover:border-brand bg-surface-subtle hover:bg-white hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer active:scale-[0.98]"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                        <HugeiconsIcon icon={BookOpen01Icon} size={26} />
                      </div>
                      <h4 className="font-serif text-xl font-semibold text-ink-primary group-hover:text-brand transition-colors">
                        General Book
                      </h4>
                      <p className="text-xs text-ink-muted mt-2 leading-relaxed">
                        Novels, literature, poetry, science, history, memoirs, and general leisure reading.
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-brand">
                      <span>Add General Book</span>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                    </div>
                  </button>

                  {/* Option 2: Academic Book */}
                  <button
                    type="button"
                    onClick={() => {
                      setClassification('academic');
                      setAcademicStep(1);
                      setAvailability('donation'); // Enforce donation policy
                    }}
                    className="p-6 rounded-2xl border-2 border-surface-border hover:border-amber-400 bg-surface-subtle hover:bg-white hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer active:scale-[0.98]"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                        <HugeiconsIcon icon={GraduationCapIcon} size={26} />
                      </div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif text-xl font-semibold text-ink-primary group-hover:text-amber-800 transition-colors">
                          Academic Book
                        </h4>
                        <span className="text-[10px] font-bold bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200">
                          Donation
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted mt-2 leading-relaxed">
                        School, college, university textbooks, and professional curriculum course materials.
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                      <span>Donate Academic Book</span>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                    </div>
                  </button>
                </div>

                <p className="text-xs text-ink-muted mt-5 text-center sm:text-left">
                  Note: Academic books are only for donation now.
                </p>
              </div>
            ) : classification === 'general' ? (
              /* ─────────────────────────────────────────────────────────────
                  PATH 1: GENERAL BOOK MULTI-STEP FLOW (2 STEPS)
              ───────────────────────────────────────────────────────────── */
              <div>
                {/* Header & Step Indicator */}
                <div className="pb-3.5 border-b border-surface-border mb-4 pr-10">
                  <div className="flex items-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand bg-brand/10 px-2.5 py-0.5 rounded-full">
                      General Book · Step {generalStep} of 2
                    </span>
                  </div>
                  <h3 id="add-book-dialog-title" className="font-serif text-2xl font-semibold text-ink-primary mt-2">
                    {generalStep === 1 ? 'Book Information' : 'Copy Information & Condition'}
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {generalStep === 1
                      ? 'Search existing title or enter author and category.'
                      : 'Specify your copy’s physical condition, availability, and cover image.'}
                  </p>
                </div>

                {formError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                    {formError}
                  </div>
                )}

                {/* GENERAL STEP 1: BOOK INFORMATION */}
                {generalStep === 1 && (
                  <form onSubmit={handleGeneralStep1Continue} className="space-y-4">
                    {/* Copy Type Selection: Original vs Translated */}
                    <div>
                      <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                        Copy Type
                      </label>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {[
                          { id: 'original' as GeneralBookType, label: 'Original Copy', desc: 'Authored in original language' },
                          { id: 'translated' as GeneralBookType, label: 'Translated Copy', desc: 'Translated from another language' },
                        ].map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setGeneralType(item.id);
                              if (item.id === 'translated') setEdition('');
                              setFormError(null);
                            }}
                            className={`p-3 rounded-xl border text-left transition cursor-pointer touch-target-44 ${
                              generalType === item.id
                                ? 'bg-brand text-white border-brand shadow-sm'
                                : 'bg-surface-subtle hover:bg-surface-card text-ink-secondary border-surface-border'
                            }`}
                          >
                            <p className="font-semibold text-xs sm:text-sm">{item.label}</p>
                            <p className={`text-[11px] mt-0.5 ${generalType === item.id ? 'text-white/80' : 'text-ink-muted'}`}>
                              {item.desc}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Book Title Input with Keyboard Combobox & Auto Fill */}
                    {renderTitleAutocompleteField(
                      'Book Title',
                      'Type title (e.g. The God of Small Things, হিমু...)',
                      'MATCHING BOOKCIRCLE CATALOG TITLES',
                      false
                    )}

                    {/* Author Fields Based on Copy Type */}
                    {generalType === 'original' ? (
                      /* Original Copy: Bilingual Author Name Selector */
                      renderAuthorAutocompleteField(
                        'Author Name',
                        'Author Name (e.g. Humayun Ahmed or হুমায়ূন আহমেদ)'
                      )
                    ) : (
                      /* Translated Copy: Original Author in a single line, Translator + Translation Language in a single line */
                      <div className="space-y-4">
                        {renderAuthorAutocompleteField(
                          'Original Author',
                          'Original Author (e.g. Leo Tolstoy, হুমায়ূন আহমেদ)'
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                              Translator <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={translator}
                              onChange={(e) => setTranslator(e.target.value)}
                              placeholder="Translator (e.g. Constance Garnett)"
                              className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                              Translation Language <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                required
                                value={translationLanguage}
                                onChange={(e) => setTranslationLanguage(e.target.value)}
                                placeholder="Translation Language (e.g. Bengali, Spanish, English)"
                                list="languages-list"
                                className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
                              />
                              <datalist id="languages-list">
                                {COMMON_LANGUAGES.map((lang) => (
                                  <option key={lang} value={lang} />
                                ))}
                              </datalist>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Genre / Category Selector */}
                    <div>
                      <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                        Genre / Category <span className="text-red-500">*</span>
                      </label>
                      <div
                        role="radiogroup"
                        aria-label="Genre or category"
                        className="flex flex-wrap sm:grid sm:grid-cols-5 gap-2"
                      >
                        {CATEGORY_OPTIONS.map((cat) => {
                          const isSelected = category === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => {
                                setCategory(cat);
                                if (formError) setFormError(null);
                              }}
                              className={`group flex-1 sm:flex-none min-w-[92px] sm:min-w-0 h-10 max-h-[40px] px-2.5 rounded-lg border text-xs font-semibold transition flex items-center justify-center whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                                isSelected
                                  ? 'border-brand bg-brand text-white shadow-sm focus-visible:ring-brand/40'
                                  : 'border-slate-300 bg-white text-slate-700 hover:border-brand hover:bg-white focus-visible:ring-brand/40'
                              }`}
                            >
                              <span
                                className={
                                  isSelected
                                    ? 'text-white'
                                    : 'transition-colors group-hover:text-brand'
                                }
                              >
                                {cat}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Optional Edition Field (Only for Original Copy) */}
                    {generalType === 'original' && (
                      <div>
                        <label className="text-sm font-medium text-ink-secondary mb-1.5 flex items-center justify-between">
                          <span>Edition</span>
                          <span className="text-[11px] text-ink-muted normal-case font-normal">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          value={edition}
                          onChange={(e) => setEdition(e.target.value)}
                          placeholder="e.g. 1st Edition, Illustrated Edition, Deluxe Paperback"
                          className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
                        />
                      </div>
                    )}

                    {/* Step 1 Actions */}
                    <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setClassification(null)}
                        className={FOOTER_SECONDARY_BTN_CLASS}
                      >
                        <HugeiconsIcon icon={ArrowLeft01Icon} size={15} />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        className={FOOTER_PRIMARY_BTN_CLASS}
                      >
                        <span>Continue to Copy Info</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                      </button>
                    </div>
                  </form>
                )}

                {/* GENERAL STEP 2: COPY INFORMATION */}
                {generalStep === 2 && (
                  <form onSubmit={handleFinalSubmit} className="space-y-4">
                    {/* Book Condition (Dropdown) */}
                    {renderConditionField('general-book-condition')}

                    {/* Availability (Required) */}
                    <div>
                      <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                        Availability <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        {AVAILABILITY_OPTIONS.map((a) => {
                          const IconComp = a.icon;
                          const isSelected = availability === a.id;
                          return (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => setAvailability(a.id)}
                              className={`p-3.5 rounded-xl border text-left transition cursor-pointer touch-target-44 flex sm:flex-col items-center sm:items-start gap-2.5 ${
                                isSelected
                                  ? 'bg-brand text-white border-brand shadow-sm font-semibold'
                                  : 'bg-surface-subtle hover:bg-surface-card text-ink-secondary border-surface-border'
                              }`}
                            >
                              <HugeiconsIcon icon={IconComp} size={20} className={isSelected ? 'text-white' : 'text-brand'} />
                              <div>
                                <p className="font-semibold text-xs sm:text-sm">{a.label}</p>
                                <p className={`text-[11px] mt-0.5 leading-snug ${isSelected ? 'text-white/80' : 'text-ink-muted'}`}>
                                  {a.desc}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Upload Book Cover (Required) */}
                    {renderCoverUploadField('Upload a photo of your book cover')}

                    {/* Meetup Location (Required for public Lending / Donation listings) */}
                    {availability !== 'personal' && renderMeetupLocationField()}

                    {/* Step 2 Actions */}
                    <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setGeneralStep(1)}
                        className={FOOTER_SECONDARY_BTN_CLASS}
                      >
                        <HugeiconsIcon icon={ArrowLeft01Icon} size={15} />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingLocation}
                        className={FOOTER_PRIMARY_BTN_CLASS}
                      >
                        <HugeiconsIcon
                          icon={availability === 'personal' ? Bookmark02Icon : BookOpen01Icon}
                          size={16}
                        />
                        <span>
                          {availability === 'personal'
                            ? 'Add to Personal Bookshelf'
                            : 'List Book to Circle'}
                        </span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : classification === 'academic' ? (
              /* ─────────────────────────────────────────────────────────────
                  PATH 2: ACADEMIC BOOK FLOW (STREAMLINED 2-STEP, DONATION ONLY)
              ───────────────────────────────────────────────────────────── */
              <div>
                {/* Header & Step Indicator */}
                <div className="pb-3.5 border-b border-surface-border mb-4 pr-10">
                  <div className="flex items-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                      Academic Donation · Step {academicStep} of 2
                    </span>
                  </div>
                  <h3 id="add-book-dialog-title" className="font-serif text-2xl font-semibold text-ink-primary mt-2">
                    {academicStep === 1
                      ? 'Academic Book & Education Level'
                      : 'Copy Condition & Donation'}
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {academicStep === 1
                      ? 'Specify education tier, book title, author, and curricular information.'
                      : 'Review donation policy, set physical condition and book cover.'}
                  </p>
                </div>

                {formError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                    {formError}
                  </div>
                )}

                {/* ACADEMIC STEP 1: TEXTBOOK & CURRICULAR INFO */}
                {academicStep === 1 && (
                  <form onSubmit={handleAcademicStep1Continue} className="space-y-4">
                    {/* Education Level (Required) */}
                    <div>
                      <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                        Education Level <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        {(['School', 'College', 'University', 'Professional'] as AcademicEducationLevel[]).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => {
                              setEducationLevel(level);
                              setFormError(null);
                            }}
                            className={`min-h-[44px] py-2 px-2.5 rounded-lg border text-center transition font-semibold cursor-pointer touch-target-44 ${
                              educationLevel === level
                                ? 'bg-brand text-white border-brand shadow-sm'
                                : 'bg-surface-subtle hover:bg-surface-card text-ink-secondary border-surface-border'
                            }`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Book Title with Keyboard Combobox & Auto Fill */}
                    {renderTitleAutocompleteField(
                      'Textbook Title',
                      'Textbook title (e.g. Higher Secondary Physics, Thomas Calculus...)',
                      'MATCHING ACADEMIC TEXTBOOKS',
                      true
                    )}

                    {/* Author / Editor Name */}
                    {renderAuthorAutocompleteField(
                      'Author(s) or Editor',
                      'Author or Editor (e.g. Muhammed Zafar Iqbal, Halliday & Resnick)'
                    )}

                    {/* Subject Field */}
                    <div>
                      <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={academicSubject}
                        onChange={(e) => setAcademicSubject(e.target.value)}
                        placeholder="e.g. General Science, Mathematics, Physics, Chemistry, Economics"
                        className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
                      />
                    </div>

                    {/* Smart Adaptive Curricular Field */}
                    <div>
                      {educationLevel === 'School' && (
                        <div>
                          <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                            Class / Grade <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={schoolGrade}
                            onChange={(e) => setSchoolGrade(e.target.value)}
                            placeholder="e.g. Class 9, Class 10, Grade 11, O Level, Year 8"
                            className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
                          />
                        </div>
                      )}

                      {educationLevel === 'College' && (
                        <div>
                          <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                            College Group / Stream <span className="text-red-500">*</span>
                          </label>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            {(['Science', 'Business Studies', 'Humanities'] as CollegeAcademicGroup[]).map((group) => (
                              <button
                                key={group}
                                type="button"
                                onClick={() => setCollegeGroup(group)}
                                className={`min-h-[42px] py-2 px-2 rounded-lg border text-center transition font-semibold cursor-pointer touch-target-44 ${
                                  collegeGroup === group
                                    ? 'bg-brand text-white border-brand shadow-sm'
                                    : 'bg-surface-subtle hover:bg-surface-card text-ink-secondary border-surface-border'
                                }`}
                              >
                                {group}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {educationLevel === 'University' && (
                        <div>
                          <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                            Department & Course <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={universityDepartment}
                            onChange={(e) => setUniversityDepartment(e.target.value)}
                            placeholder="e.g. Computer Science (CSE 101), Law, BBA, Economics"
                            className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
                          />
                        </div>
                      )}

                      {educationLevel === 'Professional' && (
                        <div>
                          <label className="block text-sm font-medium text-ink-secondary mb-1.5">
                            Professional Field / Track <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={professionalField}
                            onChange={(e) => setProfessionalField(e.target.value)}
                            placeholder="e.g. Chartered Accountancy (CA), Medical / USMLE, ACCA, Bar, PMP"
                            className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
                          />
                        </div>
                      )}
                    </div>

                    {/* Edition (Optional) */}
                    <div>
                      <label className="text-sm font-medium text-ink-secondary mb-1.5 flex items-center justify-between">
                        <span>Edition</span>
                        <span className="text-[11px] text-ink-muted normal-case font-normal">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        value={edition}
                        onChange={(e) => setEdition(e.target.value)}
                        placeholder="e.g. 10th Edition, Global Edition, 2023 Revision"
                        className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-lg border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-sm"
                      />
                    </div>

                    {/* Step 1 Actions */}
                    <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setClassification(null)}
                        className={FOOTER_SECONDARY_BTN_CLASS}
                      >
                        <HugeiconsIcon icon={ArrowLeft01Icon} size={15} />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        className={FOOTER_PRIMARY_BTN_CLASS}
                      >
                        <span>Continue to Copy Info</span>
                        <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                      </button>
                    </div>
                  </form>
                )}

                {/* ACADEMIC STEP 2: COPY INFORMATION & DONATION LOCK */}
                {academicStep === 2 && (
                  <form onSubmit={handleFinalSubmit} className="space-y-4">
                    {/* Fixed Availability Banner (Policy Enforced) */}
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-left">
                      <div className="flex items-center gap-2 text-emerald-800 font-bold">
                        <HugeiconsIcon icon={GiftIcon} size={18} />
                        <span>Availability: Fixed to For Donation</span>
                      </div>
                      <p className="text-ink-secondary mt-1 text-[11px] leading-relaxed">
                        Academic coursebooks and textbooks on BookCircle are donation-only to support student education and equitable community learning. Lending and Personal Bookshelf are not offered for academic books.
                      </p>
                    </div>

                    {/* Book Condition (Dropdown) */}
                    {renderConditionField('academic-book-condition')}

                    {/* Upload Book Cover (Required) */}
                    {renderCoverUploadField('Upload a photo of textbook cover')}

                    {/* Meetup Location (Required for Academic Donations) */}
                    {renderMeetupLocationField()}

                    {/* Step 2 Actions */}
                    <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setAcademicStep(1)}
                        className={FOOTER_SECONDARY_BTN_CLASS}
                      >
                        <HugeiconsIcon icon={ArrowLeft01Icon} size={15} />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingLocation}
                        className={FOOTER_DONATION_BTN_CLASS}
                      >
                        <HugeiconsIcon icon={GiftIcon} size={16} />
                        <span>Donate Academic Book</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddBookModal;

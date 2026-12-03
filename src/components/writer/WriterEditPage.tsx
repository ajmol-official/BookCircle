import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Award01Icon,
  BookOpen01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  Globe02Icon,
  PlusSignIcon,
  Share01Icon,
  ShieldCheckIcon,
  SparklesIcon,
  Tick01Icon,
  Upload01Icon,
  UserCircle02Icon,
} from '@hugeicons/core-free-icons';
import { useAuth } from '../../context/AuthContext';
import { useWriter } from '../../context/WriterContext';
import { getCatalogWorksForAuthor } from '../../data/canonicalCatalog';
import { cleanAvatarUrl } from '../../utils/avatarUtils';
import { compressImageFile } from '../../utils/imageUtils';
import type { Book, BookCategory, CatalogWork } from '../../types';

interface WriterEditPageProps {
  booksList?: Book[];
}

interface SectionCardHeaderProps {
  headingId: string;
  title: string;
  subtitle: string;
  icon: typeof SparklesIcon;
  iconBoxClass: string;
  rightSlot?: React.ReactNode;
}

const SectionCardHeader: React.FC<SectionCardHeaderProps> = ({
  headingId,
  title,
  subtitle,
  icon,
  iconBoxClass,
  rightSlot,
}) => (
  <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
    <div className="flex items-start gap-3 min-w-0">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${iconBoxClass}`}>
        <HugeiconsIcon icon={icon} size={18} />
      </div>
      <div className="min-w-0">
        <h2 id={headingId} className="font-serif text-lg sm:text-xl font-semibold text-slate-900 leading-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          {subtitle}
        </p>
      </div>
    </div>
    {rightSlot && <div className="flex-shrink-0 mt-0.5">{rightSlot}</div>}
  </div>
);

export const WriterEditPage: React.FC<WriterEditPageProps> = ({ booksList = [] }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    activeWriterProfile,
    updateWriterProfile,
    suggestBookWork,
    experienceMode,
    setExperienceMode,
    openWriterOnboarding,
  } = useWriter();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Writer identity & biography fields
  const [name, setName] = useState('');
  const [penName, setPenName] = useState('');
  const [profession, setProfession] = useState('');
  const [photo, setPhoto] = useState('');
  const [nationality, setNationality] = useState('');
  const [born, setBorn] = useState('');
  const [bio, setBio] = useState('');
  const [achievements, setAchievements] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [twitter, setTwitter] = useState('');
  const [instagram, setInstagram] = useState('');

  // Suggest published work form state
  const [isSuggestingWork, setIsSuggestingWork] = useState(false);
  const [suggestTitle, setSuggestTitle] = useState('');
  const [suggestYear, setSuggestYear] = useState('');
  const [suggestCategory, setSuggestCategory] = useState<BookCategory>('General');
  const [suggestSynopsis, setSuggestSynopsis] = useState('');
  const [suggestCover, setSuggestCover] = useState('');
  const [suggestPublisherUrl, setSuggestPublisherUrl] = useState('');

  // UI feedback states
  const [activeNav, setActiveNav] = useState<'identity' | 'online' | 'bibliography' | 'verification' | 'readers'>('identity');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fallbackReaderPhoto = cleanAvatarUrl(currentUser?.avatar);

  // Hydrate fields whenever activeWriterProfile resolves or changes
  useEffect(() => {
    if (!activeWriterProfile) return;
    setName(activeWriterProfile.name || '');
    setPenName(activeWriterProfile.penName || '');
    setProfession(activeWriterProfile.profession || '');
    setPhoto(cleanAvatarUrl(activeWriterProfile.photo) || cleanAvatarUrl(currentUser?.avatar));
    setNationality(activeWriterProfile.nationality || '');
    setBorn(activeWriterProfile.born || '');
    setBio(activeWriterProfile.bio || '');
    setAchievements((activeWriterProfile.literaryAchievements || []).join('\n'));
    setWebsiteUrl(activeWriterProfile.websiteUrl || '');
    setTwitter(activeWriterProfile.socialLinks?.twitter || '');
    setInstagram(activeWriterProfile.socialLinks?.instagram || '');
  }, [activeWriterProfile, currentUser?.avatar]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  const catalogWorks = useMemo<CatalogWork[]>(() => {
    if (!activeWriterProfile) return [];
    return getCatalogWorksForAuthor(activeWriterProfile.name, booksList);
  }, [activeWriterProfile, booksList]);

  const totalCirculatingCopies = useMemo(() => {
    return catalogWorks.reduce((acc, w) => acc + w.totalCopies, 0);
  }, [catalogWorks]);

  const initials = useMemo(() => {
    const source = name || activeWriterProfile?.name || currentUser?.displayName || 'A';
    const parts = source.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    return source.slice(0, 2).toUpperCase();
  }, [name, activeWriterProfile?.name, currentUser?.displayName]);

  const scrollToSection = (sectionId: string, navKey: typeof activeNav) => {
    setActiveNav(navKey);
    const el = document.getElementById(sectionId);
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 100;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Image size should be less than 10MB.');
      return;
    }

    setUploadError(null);
    try {
      const compressed = await compressImageFile(file, 400, 0.85);
      setPhoto(compressed);
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to process image file.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWriterProfile || isSaving) return;

    setIsSaving(true);
    try {
      const achievementsList = achievements
        .split('\n')
        .map((a) => a.trim())
        .filter(Boolean);

      await updateWriterProfile({
        name: name.trim() || activeWriterProfile.name,
        penName: penName.trim() || undefined,
        profession: profession.trim() || undefined,
        photo: photo.trim() || undefined,
        nationality: nationality.trim() || undefined,
        born: born.trim() || undefined,
        bio: bio.trim() || undefined,
        literaryAchievements: achievementsList.length > 0 ? achievementsList : undefined,
        websiteUrl: websiteUrl.trim() || undefined,
        socialLinks: {
          twitter: twitter.trim() || undefined,
          instagram: instagram.trim() || undefined,
        },
      });
      showToast('Author profile updated successfully!');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSuggestWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestTitle.trim()) return;

    await suggestBookWork({
      type: 'add_work',
      title: suggestTitle.trim(),
      publishedYear: suggestYear.trim() || undefined,
      category: suggestCategory,
      synopsis: suggestSynopsis.trim() || undefined,
      coverImage: suggestCover.trim() || undefined,
      publisherUrl: suggestPublisherUrl.trim() || undefined,
    });

    setSuggestTitle('');
    setSuggestYear('');
    setSuggestSynopsis('');
    setSuggestCover('');
    setSuggestPublisherUrl('');
    setIsSuggestingWork(false);
    showToast('Published title submitted to your editorial catalog!');
  };

  const handleShareProfile = () => {
    if (!activeWriterProfile) return;
    const profileUrl = `${window.location.origin}/author/${activeWriterProfile.slug || activeWriterProfile.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(profileUrl);
    }
    showToast('Author profile link copied to clipboard!');
  };

  // Fallback if signed-in user does not have a writer profile yet
  if (!activeWriterProfile) {
    return (
      <div className="pt-6 sm:pt-10 pb-24 max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-6 sm:p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-50 text-brand flex items-center justify-center mx-auto">
            <HugeiconsIcon icon={SparklesIcon} size={26} />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900">
            No Author Profile Found
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Create or claim your official author profile first to customize your author details, published bibliography, and verification status.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition"
            >
              Back to Profile
            </button>
            <button
              type="button"
              onClick={() => openWriterOnboarding()}
              className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-semibold shadow-xs transition"
            >
              Create Author Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-4 sm:pt-8 pb-24 animate-in fade-in duration-200">
      {/* Floating Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-slate-900/95 backdrop-blur-md text-white text-xs sm:text-sm font-medium shadow-2xl border border-slate-700/80 flex items-center gap-2.5 max-w-md text-center"
          >
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} className="text-emerald-400 flex-shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Breadcrumb */}
      <div className="mb-4 sm:mb-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="hover:text-brand font-medium transition-colors"
          >
            Home
          </button>
          <span className="text-slate-300">/</span>
          <button
            type="button"
            onClick={() => navigate(`/author/${encodeURIComponent(activeWriterProfile.slug || activeWriterProfile.id)}`)}
            className="hover:text-brand font-medium transition-colors"
          >
            Author Profile
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-slate-800 font-semibold">Edit Profile</span>
        </nav>
      </div>

      {/* Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
              Edit Author Profile
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand/10 text-brand text-xs font-semibold">
              <HugeiconsIcon icon={SparklesIcon} size={13} />
              <span>Author Studio</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your official author details, published bibliography, and verification status.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/author/${encodeURIComponent(activeWriterProfile.slug || activeWriterProfile.id)}`)}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-brand/40 hover:text-brand text-slate-700 text-xs sm:text-sm font-semibold transition shadow-2xs"
          >
            View Public Profile
          </button>
          <button
            type="button"
            onClick={handleShareProfile}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:border-brand/40 hover:text-brand text-slate-600 transition shadow-2xs"
            title="Share official author profile"
            aria-label="Share author profile"
          >
            <HugeiconsIcon icon={Share01Icon} size={18} />
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Sidebar */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card overflow-hidden">
            {/* Writer Summary */}
            <div className="p-5 sm:p-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                {photo ? (
                  <img
                    src={photo}
                    alt={name || activeWriterProfile.name}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-brand/10 shadow-xs flex-shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand via-[#4F46E5] to-[#7C3AED] text-white font-serif font-bold text-lg flex items-center justify-center shadow-xs flex-shrink-0">
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="font-serif font-semibold text-slate-800 truncate text-base">
                    {name || activeWriterProfile.name}
                  </h2>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {profession || 'Author & Writer'}
                  </p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                      <HugeiconsIcon icon={ShieldCheckIcon} size={12} />
                      <span>{activeWriterProfile.isVerified ? 'Verified Author' : 'Unverified Author'}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section Quick Navigation */}
            <nav aria-label="Author profile sections" className="p-3">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('writer-identity', 'identity')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                    activeNav === 'identity'
                      ? 'bg-purple-50/80 text-brand'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
                      <HugeiconsIcon icon={UserCircle02Icon} size={15} />
                    </div>
                    <span>Identity &amp; Bio</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('writer-online', 'online')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                    activeNav === 'online'
                      ? 'bg-purple-50/80 text-brand'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-purple-100 text-brand flex items-center justify-center">
                      <HugeiconsIcon icon={Globe02Icon} size={15} />
                    </div>
                    <span>Online Presence</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('writer-bibliography', 'bibliography')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                    activeNav === 'bibliography'
                      ? 'bg-purple-50/80 text-brand'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                      <HugeiconsIcon icon={BookOpen01Icon} size={15} />
                    </div>
                    <span>Bibliography</span>
                  </div>
                  <span className="text-[11px] font-mono font-medium text-slate-400">
                    {catalogWorks.length} works
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('writer-verification', 'verification')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                    activeNav === 'verification'
                      ? 'bg-purple-50/80 text-brand'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <HugeiconsIcon icon={ShieldCheckIcon} size={15} />
                    </div>
                    <span>Verification</span>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-600">
                    {activeWriterProfile.isVerified ? 'Verified' : 'Pending'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('writer-readers', 'readers')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition text-left ${
                    activeNav === 'readers'
                      ? 'bg-purple-50/80 text-brand'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                      <HugeiconsIcon icon={Award01Icon} size={15} />
                    </div>
                    <span>Readers &amp; Reach</span>
                  </div>
                </button>
              </div>
            </nav>
          </div>

          {/* Experience Mode Toggle Card */}
          <div className="bg-gradient-to-br from-purple-50/80 via-[#FDF8F2] to-amber-50/60 rounded-3xl p-5 sm:p-6 border border-brand/15 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={SparklesIcon} size={16} className="text-brand" />
              <span className="text-xs font-semibold text-slate-800">
                Active Mode: {experienceMode === 'writer' ? 'Author' : 'Reader'}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Switch between your official Author profile and neighborhood Reader shelf anytime.
            </p>
            <button
              type="button"
              onClick={() => {
                const nextMode = experienceMode === 'writer' ? 'reader' : 'writer';
                setExperienceMode(nextMode);
                if (nextMode === 'reader') navigate('/profile');
              }}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white hover:border-brand/40 hover:text-brand text-xs font-semibold text-slate-700 transition"
            >
              {experienceMode === 'writer' ? 'Switch to Reader Mode' : 'Switch to Author Mode'}
            </button>
          </div>
        </aside>

        {/* Right Main Content Column */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* CARD 1: IDENTITY & BIOGRAPHY */}
            <section id="writer-identity" aria-labelledby="heading-writer-identity">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-5 sm:p-6">
                <SectionCardHeader
                  headingId="heading-writer-identity"
                  title="Identity & Biography"
                  subtitle="Update your author portrait, literary designation, biography, and awards."
                  icon={UserCircle02Icon}
                  iconBoxClass="bg-brand/10 text-brand"
                />

                <div className="pt-4 space-y-4">
                  {/* Author Portrait Photo */}
                  <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <label className="block text-sm font-medium text-slate-700">
                        Author Portrait
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:border-brand hover:text-brand transition shadow-2xs"
                        >
                          <HugeiconsIcon icon={Upload01Icon} size={13} />
                          <span>Upload Photo</span>
                        </button>
                        {fallbackReaderPhoto && photo !== fallbackReaderPhoto && (
                          <button
                            type="button"
                            onClick={() => setPhoto(fallbackReaderPhoto)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:border-brand hover:text-brand transition shadow-2xs"
                          >
                            <span>Use Reader Photo</span>
                          </button>
                        )}
                        {photo && (
                          <button
                            type="button"
                            onClick={() => setPhoto('')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition shadow-2xs"
                          >
                            <HugeiconsIcon icon={Delete02Icon} size={13} />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />

                    {uploadError && (
                      <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-200">
                        {uploadError}
                      </p>
                    )}

                    <div className="flex items-center gap-4">
                      {photo ? (
                        <img
                          src={photo}
                          alt={name || activeWriterProfile.name}
                          className="w-16 h-20 rounded-xl object-cover ring-2 ring-slate-200 shadow-xs flex-shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-20 rounded-xl bg-gradient-to-br from-brand via-[#4F46E5] to-[#7C3AED] text-white font-serif font-bold text-lg flex items-center justify-center shadow-xs flex-shrink-0">
                          {initials}
                        </div>
                      )}
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Shown on your public author card. Upload a portrait photo or reuse your BookCircle profile picture (PNG, JPG, or WebP up to 10MB).
                      </p>
                    </div>
                  </div>

                  {/* Name & Pen Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="writer-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Author Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="writer-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                      />
                    </div>
                    <div>
                      <label htmlFor="writer-pen-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Pen Name / Pseudonym
                      </label>
                      <input
                        id="writer-pen-name"
                        type="text"
                        value={penName}
                        onChange={(e) => setPenName(e.target.value)}
                        placeholder="Optional"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                      />
                    </div>
                  </div>

                  {/* Profession, Nationality & Birth Year */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="writer-profession" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Profession / Headline
                      </label>
                      <input
                        id="writer-profession"
                        type="text"
                        value={profession}
                        onChange={(e) => setProfession(e.target.value)}
                        placeholder="e.g. Novelist & Essayist"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                      />
                    </div>
                    <div>
                      <label htmlFor="writer-nationality" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Nationality
                      </label>
                      <input
                        id="writer-nationality"
                        type="text"
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        placeholder="e.g. Bangladeshi"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                      />
                    </div>
                    <div>
                      <label htmlFor="writer-born" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Birth Year
                      </label>
                      <input
                        id="writer-born"
                        type="text"
                        value={born}
                        onChange={(e) => setBorn(e.target.value)}
                        placeholder="e.g. 1978"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                      />
                    </div>
                  </div>

                  {/* Biographical Narrative */}
                  <div>
                    <label htmlFor="writer-bio" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Author Biography
                    </label>
                    <textarea
                      id="writer-bio"
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Share your literary background, notable accomplishments, and themes..."
                      className="block w-full p-3.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand resize-none transition"
                    />
                  </div>

                  {/* Literary Achievements & Awards */}
                  <div>
                    <label htmlFor="writer-awards" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Awards &amp; Fellowships
                    </label>
                    <textarea
                      id="writer-awards"
                      rows={2}
                      value={achievements}
                      onChange={(e) => setAchievements(e.target.value)}
                      placeholder="One per line (e.g. Man Booker Prize Shortlist)"
                      className="block w-full p-3.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand resize-none transition"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* CARD 2: ONLINE PRESENCE */}
            <section id="writer-online" aria-labelledby="heading-writer-online">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-5 sm:p-6">
                <SectionCardHeader
                  headingId="heading-writer-online"
                  title="Online Presence & Socials"
                  subtitle="Connect readers to your official website and verified social profiles."
                  icon={Globe02Icon}
                  iconBoxClass="bg-purple-100 text-brand"
                />

                <div className="pt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="writer-website" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Official Website
                      </label>
                      <input
                        id="writer-website"
                        type="url"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                      />
                    </div>
                    <div>
                      <label htmlFor="writer-twitter" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Twitter / X
                      </label>
                      <input
                        id="writer-twitter"
                        type="text"
                        value={twitter}
                        onChange={(e) => setTwitter(e.target.value)}
                        placeholder="@handle"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                      />
                    </div>
                    <div>
                      <label htmlFor="writer-instagram" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Instagram
                      </label>
                      <input
                        id="writer-instagram"
                        type="text"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        placeholder="@handle"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/author/${encodeURIComponent(activeWriterProfile.slug || activeWriterProfile.id)}`)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-semibold shadow-xs transition active:scale-[0.98] inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <HugeiconsIcon icon={Tick01Icon} size={16} />
                      <span>{isSaving ? 'Saving...' : 'Save Author Profile'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </form>

          {/* CARD 3: PUBLISHED BIBLIOGRAPHY */}
          <section id="writer-bibliography" aria-labelledby="heading-writer-bibliography">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-5 sm:p-6">
              <SectionCardHeader
                headingId="heading-writer-bibliography"
                title="Published Bibliography"
                subtitle="View your catalogued works and suggest new published titles for the directory."
                icon={BookOpen01Icon}
                iconBoxClass="bg-amber-100 text-amber-700"
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setIsSuggestingWork((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand/10 text-brand hover:bg-brand/15 text-xs font-semibold transition"
                  >
                    <HugeiconsIcon icon={PlusSignIcon} size={14} />
                    <span>Add Title</span>
                  </button>
                }
              />

              <div className="pt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100">
                    <p className="text-[11px] font-semibold text-brand uppercase tracking-wider">
                      Official Published Works
                    </p>
                    <p className="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                      {catalogWorks.length}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Catalogued titles under your name
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                    <p className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
                      Community Copies Nearby
                    </p>
                    <p className="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                      {totalCirculatingCopies}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Physical books shared across shelves
                    </p>
                  </div>
                </div>

                {isSuggestingWork && (
                  <form onSubmit={handleSuggestWork} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                      <h3 className="font-serif text-sm font-semibold text-slate-900">
                        Suggest a Published Title
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsSuggestingWork(false)}
                        className="text-xs text-slate-500 hover:text-slate-700"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Book Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={suggestTitle}
                          onChange={(e) => setSuggestTitle(e.target.value)}
                          placeholder="e.g. The Overstory"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-brand"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Publication Year
                        </label>
                        <input
                          type="text"
                          value={suggestYear}
                          onChange={(e) => setSuggestYear(e.target.value)}
                          placeholder="e.g. 2018"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-brand"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Category / Genre
                        </label>
                        <select
                          value={suggestCategory}
                          onChange={(e) => setSuggestCategory(e.target.value as BookCategory)}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-brand"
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
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Publisher / Catalog Link
                        </label>
                        <input
                          type="url"
                          value={suggestPublisherUrl}
                          onChange={(e) => setSuggestPublisherUrl(e.target.value)}
                          placeholder="https://publisher.com/book"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-brand"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Short Synopsis
                      </label>
                      <textarea
                        rows={2}
                        value={suggestSynopsis}
                        onChange={(e) => setSuggestSynopsis(e.target.value)}
                        placeholder="Brief overview of the book..."
                        className="block w-full p-2.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-brand resize-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsSuggestingWork(false)}
                        className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800 font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold hover:bg-brand-dark transition shadow-xs"
                      >
                        Submit Title
                      </button>
                    </div>
                  </form>
                )}

                {catalogWorks.length > 0 ? (
                  <div className="space-y-2.5">
                    {catalogWorks.map((work) => (
                      <div
                        key={work.id}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={
                              work.coverImage ||
                              'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=150'
                            }
                            alt={work.title}
                            className="w-11 h-14 rounded-md object-cover shadow-xs flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="font-serif text-sm font-semibold text-slate-900 truncate">
                              {work.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {work.category} {work.publishedYear ? `· ${work.publishedYear}` : ''}
                            </p>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 flex-shrink-0">
                          {work.totalCopies} {work.totalCopies === 1 ? 'copy' : 'copies'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 text-center space-y-1">
                    <p className="text-xs font-semibold text-slate-700">No published titles added yet</p>
                    <p className="text-[11px] text-slate-500">
                      Use "Add Title" above to list your published books in BookCircle.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* CARD 4: IDENTITY VERIFICATION & DOCUMENT UPLOAD */}
          <section id="writer-verification" aria-labelledby="heading-writer-verification">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-5 sm:p-6">
              <SectionCardHeader
                headingId="heading-writer-verification"
                title="Author Verification"
                subtitle="Submit a valid ID or official publishing proof to verify your author badge."
                icon={ShieldCheckIcon}
                iconBoxClass="bg-emerald-100 text-emerald-700"
                rightSlot={
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60">
                    {activeWriterProfile.isVerified ? 'Verified Badge Active' : 'Pending Document'}
                  </span>
                }
              />

              <div className="pt-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-800">
                    Legal Document Verification (Coming Soon)
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Authors will be able to upload a government ID or publisher verification document directly from this section to verify identity safely.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* CARD 5: READERS & CIRCULATION */}
          <section id="writer-readers" aria-labelledby="heading-writer-readers">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card p-5 sm:p-6">
              <SectionCardHeader
                headingId="heading-writer-readers"
                title="Readers & Circulation"
                subtitle="Track community followers and share your public author page."
                icon={Award01Icon}
                iconBoxClass="bg-slate-100 text-slate-600"
              />

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100">
                  <p className="text-[11px] font-semibold text-brand uppercase tracking-wider">
                    Community Followers
                  </p>
                  <p className="font-serif text-3xl font-bold text-slate-900 mt-1">
                    {activeWriterProfile.followersCount || 1}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Readers following your author updates
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100">
                  <p className="text-[11px] font-semibold text-amber-800 uppercase tracking-wider">
                    Copies Circulating
                  </p>
                  <p className="font-serif text-3xl font-bold text-slate-900 mt-1">
                    {totalCirculatingCopies}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Neighborhood shelf copies circulating
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

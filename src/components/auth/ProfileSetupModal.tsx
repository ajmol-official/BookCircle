import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  UserCircle02Icon,
  CheckmarkCircle02Icon,
  ShieldCheckIcon
} from '@hugeicons/core-free-icons';
import { useAuth } from '../../context/AuthContext';
import { modalBackdropVariants, modalContentVariants } from '../../animations/motionVariants';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { cleanAvatarUrl } from '../../utils/avatarUtils';
import { LocationAutocompleteInput } from '../common/LocationAutocompleteInput';
import { saveHandoverLocationsToSettingsStorage } from '../../utils/distanceUtils';
import type { HandoverLocation } from '../../types';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
];

export const ProfileSetupModal: React.FC = () => {
  const { isProfileSetupOpen, setIsProfileSetupOpen, currentUser, updateProfile } = useAuth();
  useBodyScrollLock(isProfileSetupOpen);

  const [displayName, setDisplayName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(cleanAvatarUrl(currentUser?.avatar));
  const [location, setLocation] = useState('');
  const [spotCoords, setSpotCoords] = useState<{ lat: number; lng: number } | undefined>(undefined);
  const [spotCustomAccepted, setSpotCustomAccepted] = useState(false);
  const [spotNetworkError, setSpotNetworkError] = useState(false);
  const [bio, setBio] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setSelectedAvatar(cleanAvatarUrl(currentUser.avatar));
      const existingSpot = currentUser.preferredHandoverLocations?.[0];
      setLocation(existingSpot?.name || '');
      setSpotCoords(
        existingSpot && typeof existingSpot.lat === 'number' && typeof existingSpot.lng === 'number'
          ? { lat: existingSpot.lat, lng: existingSpot.lng }
          : undefined
      );
      setBio(currentUser.bio || '');
    }
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setErrorMessage('Please enter a display name so neighbors recognize you.');
      return;
    }

    const trimmedSpot = location.trim();
    if (trimmedSpot && !spotCoords && !spotCustomAccepted && !spotNetworkError) {
      setSpotCustomAccepted(true);
      setErrorMessage('Not found in map search (no auto-distance). Check spelling or click "Save & Get Started" again to confirm.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      let nextHandoverLocations = currentUser?.preferredHandoverLocations;

      if (trimmedSpot) {
        const existingFirst = currentUser?.preferredHandoverLocations?.[0];
        const primarySpot: HandoverLocation = {
          id: existingFirst?.id || `loc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: trimmedSpot,
          instructions: existingFirst?.instructions,
          ...(spotCoords ? { lat: spotCoords.lat, lng: spotCoords.lng } : {}),
        };
        const secondary = currentUser?.preferredHandoverLocations?.slice(1) || [];
        nextHandoverLocations = [primarySpot, ...secondary].slice(0, 2);
        saveHandoverLocationsToSettingsStorage(nextHandoverLocations);
      }

      await updateProfile({
        displayName: displayName.trim(),
        avatar: selectedAvatar,
        location: trimmedSpot || currentUser?.location || 'Local Community Reader',
        bio: bio.trim(),
        ...(nextHandoverLocations !== undefined
          ? { preferredHandoverLocations: nextHandoverLocations }
          : {}),
        isProfileComplete: true,
      });
      setIsProfileSetupOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = async () => {
    setIsSubmitting(true);
    try {
      await updateProfile({
        displayName: displayName.trim() || currentUser?.displayName || 'Book Lover',
        isProfileComplete: true,
      });
      setIsProfileSetupOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isProfileSetupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={handleSkip}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Dialog Container */}
          <motion.div
            variants={modalContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-lg bg-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-slate-200/90 max-h-[90vh] overflow-y-auto z-10"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
        {/* Header */}
        <div className="text-center mb-6">
          <span className="text-[11px] font-bold tracking-wider uppercase text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200/60">
            Welcome New Reader
          </span>
          <h3 className="font-serif text-2xl font-semibold text-slate-900 mt-1">
            Complete Your Reader Profile
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Introduce yourself to neighbors who are sharing and borrowing books.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Choose an Avatar (Optional)
            </label>
            <div className="flex items-center gap-3">
              {selectedAvatar ? (
                <img
                  src={selectedAvatar}
                  alt="Selected avatar"
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover ring-4 ring-brand/20 shadow-md flex-shrink-0"
                />
              ) : (
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand/10 border-2 border-brand/30 text-brand font-serif font-bold text-xl flex items-center justify-center shadow-md flex-shrink-0">
                  {displayName ? displayName.charAt(0).toUpperCase() : 'BC'}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAvatar('')}
                  className={`w-9 h-9 rounded-full font-serif font-bold text-xs flex items-center justify-center border-2 transition ${
                    !selectedAvatar
                      ? 'border-brand bg-brand/15 text-brand ring-2 ring-brand/20 scale-105'
                      : 'border-slate-200 bg-slate-100 text-slate-600 opacity-70 hover:opacity-100'
                  }`}
                  title="Use default initials badge"
                >
                  {displayName ? displayName.charAt(0).toUpperCase() : 'BC'}
                </button>
                {PRESET_AVATARS.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedAvatar(url)}
                    className={`w-9 h-9 rounded-full overflow-hidden border-2 transition ${
                      selectedAvatar === url
                        ? 'border-brand ring-2 ring-brand/20 scale-105'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="Preset avatar" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Display Name (Required) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Display Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <HugeiconsIcon
                icon={UserCircle02Icon}
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                required
                placeholder="e.g. Maya Lin"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full py-2.5 pl-10 pr-3.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Visible to other community readers.</p>
          </div>

          {/* Primary Meetup Spot (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Primary Meetup Location (Optional)
            </label>
            <LocationAutocompleteInput
              value={location}
              hasCoordinates={Boolean(spotCoords)}
              isCustomAccepted={spotCustomAccepted}
              onChangeText={(nextText) => {
                setLocation(nextText);
                setSpotCoords(undefined);
                setSpotCustomAccepted(false);
              }}
              onSelectSuggestion={({ name, lat, lng }) => {
                setLocation(name);
                setSpotCoords({ lat, lng });
                setSpotCustomAccepted(false);
              }}
              onAcceptCustomText={(customName) => {
                setLocation(customName);
                setSpotCoords(undefined);
                setSpotCustomAccepted(true);
              }}
              onSearchStatusChange={({ hadNetworkError }) => setSpotNetworkError(hadNetworkError)}
              placeholder="e.g. Zia Park, Central Library, Parkview"
              className="w-full py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400"
            />
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-amber-700 bg-amber-50/80 p-2 rounded-lg border border-amber-200/50">
              <HugeiconsIcon icon={ShieldCheckIcon} size={14} className="flex-shrink-0" />
              <span>Choose a safe public cafe, park, or library. Your exact address is never shared.</span>
            </div>
          </div>

          {/* Short Bio (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Short Bio (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Avid fiction reader who loves discussing good stories over coffee..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full py-2 px-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 resize-none"
            />
          </div>

          {/* Public vs Private Notice */}
          <div className="p-3 bg-cream rounded-xl border border-slate-200/80 text-[11px] text-slate-500 leading-relaxed">
            <span className="font-semibold text-slate-700">🔒 Privacy Promise: </span>
            Your phone number, email address, and tokens remain strictly private and will never appear on public profiles or book listings.
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSkip}
              className="w-full sm:w-1/3 py-2.5 px-4 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs sm:text-sm transition text-center"
            >
              Skip for now
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-2/3 py-2.5 px-4 rounded-lg bg-brand hover:bg-brand/90 text-white font-semibold text-xs sm:text-sm shadow-md transition active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
              <span>Save & Get Started</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )}
</AnimatePresence>
);
};

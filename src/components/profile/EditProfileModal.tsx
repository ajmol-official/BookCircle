import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Camera01Icon,
  Upload01Icon,
  Location01Icon,
  Settings01Icon,
  Delete02Icon,
} from '@hugeicons/core-free-icons';
import { useAuth } from '../../context/AuthContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { cleanAvatarUrl } from '../../utils/avatarUtils';
import { compressImageFile } from '../../utils/imageUtils';
import { resolveViewerHandoverLocations } from '../../utils/distanceUtils';

export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: {
    name: string;
    location: string;
    bio: string;
    avatar?: string;
    phoneNumber?: string;
    email?: string;
  };
  onSave: (updated: {
    name: string;
    location: string;
    bio: string;
    avatar: string;
    phoneNumber?: string;
  }) => void | Promise<void>;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSave,
}) => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const savedSpots = resolveViewerHandoverLocations(currentUser);
  const primarySpotName = savedSpots[0]?.name || '';
  const accountEmail = (userProfile.email || currentUser?.email || '').trim();

  const [name, setName] = useState(userProfile.name);
  const [location, setLocation] = useState(userProfile.location);
  const [phoneNumber, setPhoneNumber] = useState(
    userProfile.phoneNumber ?? currentUser?.phoneNumber ?? ''
  );
  const [bio, setBio] = useState(userProfile.bio);
  const [avatar, setAvatar] = useState(cleanAvatarUrl(userProfile.avatar));
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state whenever modal opens or userProfile changes
  useEffect(() => {
    if (isOpen) {
      setName(userProfile.name);
      setLocation(userProfile.location);
      setPhoneNumber(userProfile.phoneNumber ?? currentUser?.phoneNumber ?? '');
      setBio(userProfile.bio);
      setAvatar(cleanAvatarUrl(userProfile.avatar));
      setIsSaving(false);
      setIsSaved(false);
      setUploadError(null);
      setSaveError(null);
    }
  }, [isOpen, userProfile, currentUser?.phoneNumber]);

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

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      const compressed = await compressImageFile(file, 256, 0.82);
      setAvatar(compressed);
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to process image file.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    setSaveError(null);
    try {
      await onSave({
        name: name.trim() || userProfile.name,
        location: location.trim() || 'Local Neighborhood',
        bio: bio.trim(),
        avatar,
        phoneNumber: phoneNumber.trim() || undefined,
      });
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        onClose();
      }, 800);
    } catch (err: any) {
      setSaveError(err?.message || 'Could not save profile changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-2xl p-6 sm:p-7 shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition"
          aria-label="Close"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={18} />
        </button>

        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-brand bg-brand/10 px-2.5 py-0.5 rounded-full">
            Reader Profile
          </span>
          <h3 id="edit-profile-title" className="font-serif text-2xl font-semibold text-slate-800 mt-1">
            Edit Profile
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Update your profile photo, contact details, and reading bio whenever you like.
          </p>
        </div>

        {isSaved ? (
          <div className="py-16 text-center animate-in fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center mb-4 ring-8 ring-emerald-50">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={32} />
            </div>
            <h4 className="font-serif text-2xl font-semibold text-slate-800">
              Profile Updated!
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-xs mx-auto">
              Your profile details have been successfully updated.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto flex-1">
            {/* 1. Profile Picture Section */}
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="block text-sm font-medium text-slate-700">
                  Profile Picture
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
                  {avatar && (
                    <button
                      type="button"
                      onClick={() => setAvatar('')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition shadow-2xs"
                      title="Remove photo and use initials"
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
                onChange={handleFileUpload}
                className="hidden"
              />

              {uploadError && (
                <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
                  {uploadError}
                </p>
              )}

              {/* Avatar Preview */}
              <div className="flex items-center gap-4 pt-1">
                <div className="relative group flex-shrink-0">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt="Active Avatar"
                      className="w-16 h-16 rounded-full object-cover ring-4 ring-brand/20 shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-brand/10 border-2 border-brand/30 text-brand font-serif font-bold text-2xl flex items-center justify-center shadow-md">
                      {name ? name.charAt(0).toUpperCase() : 'BC'}
                    </div>
                  )}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
                    title="Change photo"
                  >
                    <HugeiconsIcon icon={Camera01Icon} size={18} />
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-700">
                    {avatar ? 'Your current profile photo' : 'Using your initials badge'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    Click the photo or use Upload Photo (PNG, JPG, or WebP up to 10MB).
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Basic Info Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maya Lin"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Primary Meetup Location
                </label>
                <div className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <HugeiconsIcon
                      icon={Location01Icon}
                      size={16}
                      className={primarySpotName ? 'text-brand flex-shrink-0' : 'text-slate-400 flex-shrink-0'}
                    />
                    <span
                      className={`text-sm truncate ${
                        primarySpotName ? 'font-medium text-slate-800' : 'text-slate-500'
                      }`}
                    >
                      {primarySpotName || 'Not set yet'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/settings#section-handover');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark bg-brand/10 hover:bg-brand/15 px-2.5 py-1 rounded-md transition flex-shrink-0 cursor-pointer"
                  >
                    <HugeiconsIcon icon={Settings01Icon} size={13} />
                    <span>{primarySpotName ? 'Manage' : 'Set spot'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Contact Fields (Phone Optional + Auto-filled Read-Only Email) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="edit-profile-phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="edit-profile-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. +880 17XX-XXXXXX"
                  title="Optional & private — never shown on your public profile"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition"
                />
              </div>

              <div>
                <label htmlFor="edit-profile-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="edit-profile-email"
                  type="email"
                  autoComplete="email"
                  value={accountEmail}
                  readOnly
                  disabled
                  placeholder="No email linked"
                  title="Synced from your signed-in account"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50/90 text-sm text-slate-600 cursor-not-allowed select-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Bio &amp; Reading Habit
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell your neighbors what books you love and how you like to exchange them..."
                className="block w-full p-3.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand resize-none transition"
              />
            </div>

            {saveError && (
              <p className="text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
                {saveError}
              </p>
            )}

            {/* Actions */}
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="flex-1 py-3 rounded-lg border border-slate-200 text-slate-600 font-semibold text-xs sm:text-sm hover:bg-slate-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 py-3 rounded-lg bg-brand hover:bg-brand-dark active:scale-[0.98] text-white font-semibold text-xs sm:text-sm shadow-md transition disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

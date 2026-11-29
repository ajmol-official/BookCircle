import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  BookOpen01Icon,
  Facebook02Icon,
  InstagramIcon,
  YoutubeIcon,
} from '@hugeicons/core-free-icons';

interface FooterSectionProps {
  onOpenCoffeeModal: () => void;
  onComingSoon?: (platform: string) => void;
}

const FACEBOOK_URL = 'https://web.facebook.com/book2circle';
const CONTACT_EMAIL = 'bookcircle2026@gmail.com';

export const FooterSection: React.FC<FooterSectionProps> = ({
  onOpenCoffeeModal,
  onComingSoon,
}) => {
  const navigate = useNavigate();

  const handleRoute = (path: string) => {
    navigate(path);
  };

  return (
    <footer className="bg-[#F3F0FC] border-t border-brand-200/70 pt-8 pb-24 md:pt-9 md:pb-5 mt-auto">
      <div className="max-w-[1248px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Multi-Column Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          {/* Brand & Mission Column */}
          <div className="lg:col-span-4 space-y-2">
            <button
              type="button"
              onClick={() => handleRoute('/')}
              className="inline-flex items-center gap-2.5 group cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                <HugeiconsIcon icon={BookOpen01Icon} size={18} className="text-white" />
              </div>
              <span className="font-serif text-xl font-semibold tracking-tight text-brand">
                BookCircle
              </span>
            </button>

            <p className="text-sm sm:text-base font-medium text-ink-primary">
              Read · Share · Grow
            </p>

            <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
              Connecting readers, sharing stories, and building a sustainable future for books.
            </p>
          </div>

          {/* Navigation Columns (Explore, Community, Support) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-6">
            {/* Column 1: Explore */}
            <div className="space-y-2">
              <h3 className="text-sm sm:text-base font-semibold text-ink-primary">Explore</h3>
              <ul className="space-y-1.5 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('/who-we-are')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Who We Are
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('/authors')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Discover Authors
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('/readers')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Find Readers
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('/books')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Browse Books
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 2: Community */}
            <div className="space-y-2">
              <h3 className="text-sm sm:text-base font-semibold text-ink-primary">Community</h3>
              <ul className="space-y-1.5 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('/how-we-work')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    How We Work
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('/how-we-work#community-guidelines')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Community Guidelines
                  </button>
                </li>
                <li>
                  <a
                    href={FACEBOOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-brand transition-colors inline-block"
                  >
                    Facebook Community
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Support */}
            <div className="col-span-2 sm:col-span-1 space-y-2">
              <h3 className="text-sm sm:text-base font-semibold text-ink-primary">Support</h3>
              <ul className="grid grid-cols-2 sm:grid-cols-1 gap-1.5 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={onOpenCoffeeModal}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Buy Us a Coffee
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleRoute('/who-we-are#contact-us')}
                    className="hover:text-brand transition-colors cursor-pointer text-left"
                  >
                    Contact Us
                  </button>
                </li>
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Issue Report — BookCircle')}`}
                    className="hover:text-brand transition-colors inline-block"
                  >
                    Report an Issue
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Social Row */}
        <div className="pt-4 border-t border-brand-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
          <p className="text-center sm:text-left">
            © 2026 BookCircle. All rights reserved.
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onComingSoon?.('Instagram')}
              aria-label="Instagram (coming soon)"
              title="Instagram — Coming soon"
              className="p-1 rounded-lg text-slate-500/75 hover:text-brand hover:bg-white/70 transition-colors cursor-pointer"
            >
              <HugeiconsIcon icon={InstagramIcon} size={19} />
            </button>

            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="BookCircle on Facebook"
              title="Visit BookCircle on Facebook"
              className="p-1 rounded-lg text-slate-700 hover:text-brand hover:bg-white/70 transition-colors"
            >
              <HugeiconsIcon icon={Facebook02Icon} size={19} />
            </a>

            <button
              type="button"
              onClick={() => onComingSoon?.('YouTube')}
              aria-label="YouTube (coming soon)"
              title="YouTube — Coming soon"
              className="p-1 rounded-lg text-slate-500/75 hover:text-brand hover:bg-white/70 transition-colors cursor-pointer"
            >
              <HugeiconsIcon icon={YoutubeIcon} size={19} />
            </button>
          </div>

          {/* Legal Links */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleRoute('/privacy')}
              className="hover:text-brand transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => handleRoute('/terms')}
              className="hover:text-brand transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;

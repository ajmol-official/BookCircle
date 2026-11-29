import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  Shield01Icon,
  File01Icon,
} from '@hugeicons/core-free-icons';

interface LegalSection {
  title: string;
  paragraphs: string[];
}

interface LegalPageLayoutProps {
  badgeLabel: string;
  title: string;
  lastUpdated: string;
  intro: string;
  icon: typeof Shield01Icon;
  sections: LegalSection[];
}

const LegalPageLayout: React.FC<LegalPageLayoutProps> = ({
  badgeLabel,
  title,
  lastUpdated,
  intro,
  icon,
  sections,
}) => {
  const navigate = useNavigate();

  return (
    <div className="py-8 sm:py-12 max-w-4xl mx-auto w-full space-y-8">
      <div>
        <button
          type="button"
          onClick={() => {
            if (window.history.state && window.history.state.idx > 0) {
              navigate(-1);
            } else {
              navigate('/');
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-brand transition-colors cursor-pointer mb-4"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={15} />
          <span>Back</span>
        </button>

        <div className="bg-white rounded-3xl p-7 sm:p-10 border border-slate-200/85 shadow-card space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand flex items-center justify-center flex-shrink-0">
              <HugeiconsIcon icon={icon} size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-brand">{badgeLabel}</p>
              <p className="text-xs text-ink-muted">Last updated: {lastUpdated}</p>
            </div>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-primary tracking-tight">
            {title}
          </h1>

          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed max-w-[65ch]">
            {intro}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/85 shadow-card divide-y divide-slate-200/70 overflow-hidden">
        {sections.map((section, index) => (
          <section key={section.title} className="p-6 sm:p-8 space-y-3">
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-ink-primary">
              {index + 1}. {section.title}
            </h2>
            <div className="space-y-2.5 text-sm sm:text-base text-ink-secondary leading-relaxed max-w-[65ch]">
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="bg-cream-100/85 border border-cream-300 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-ink-secondary">
          Questions about these policies? Write to{' '}
          <a
            href="mailto:bookcircle2026@gmail.com"
            className="font-semibold text-brand hover:underline"
          >
            bookcircle2026@gmail.com
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => navigate('/who-we-are#contact-us')}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-semibold transition active:scale-[0.98] cursor-pointer whitespace-nowrap"
        >
          Contact Us
        </button>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <LegalPageLayout
    badgeLabel="Legal & Trust"
    title="Privacy Policy"
    lastUpdated="November 2026"
    icon={Shield01Icon}
    intro="The Book Circle is built around neighborhood trust. This policy explains simply and honestly what information we store, how it is used, and how your reading privacy stays protected."
    sections={[
      {
        title: 'Information You Share With BookCircle',
        paragraphs: [
          'When you create an account, we store the profile details you provide—such as your display name, general neighborhood area, profile photo, optional bio, and preferred public handover spots.',
          'We also store the books you list on your shelf, your reading status choices, wishlisted titles, and borrow or gift exchange records.',
        ],
      },
      {
        title: 'Private Shelves vs. Public Community Discovery',
        paragraphs: [
          'Books marked for Lending or Donation appear in neighborhood discovery so nearby readers can request them. Books added to your Personal Bookshelf remain hidden from public discovery and search.',
          'Your personal email address and direct contact credentials are never sold, rented, or shown publicly to other readers.',
        ],
      },
      {
        title: 'Local Meetups & In-App Messaging',
        paragraphs: [
          'Handover coordination happens inside BookCircle between the two members involved in an active request. We encourage using public spots—such as libraries, cafes, or campus lounges—and never require sharing home addresses or private phone numbers.',
        ],
      },
      {
        title: 'Data Access & Removal',
        paragraphs: [
          'You may update your profile details, change a book’s availability mode, or delete your listed books anytime from your account. To request account or data removal, contact us at bookcircle2026@gmail.com.',
        ],
      },
    ]}
  />
);

export const TermsPage: React.FC = () => (
  <LegalPageLayout
    badgeLabel="Community Agreement"
    title="Terms & Conditions"
    lastUpdated="November 2026"
    icon={File01Icon}
    intro="By using The Book Circle, you agree to participate respectfully in a neighbor-to-neighbor reading community. These guidelines keep lending, gifting, and exchanges fair for everyone."
    sections={[
      {
        title: 'Community Purpose (Non-Commercial Sharing)',
        paragraphs: [
          'The Book Circle exists solely for peer-to-peer book lending, permanent community gifts, and academic book donations. Selling books, charging rental fees, or using listings for commercial solicitation is not permitted.',
        ],
      },
      {
        title: 'Care for Borrowed Books & Returns',
        paragraphs: [
          'Readers who borrow a physical book agree to treat it carefully, avoid permanent damage, and return it on or before the agreed return date—or request a timely extension through the platform.',
          'Books listed as Free Gifts or Academic Donations pass permanently to the recipient with no return obligation once the handover is confirmed.',
        ],
      },
      {
        title: 'Safe In-Person Handovers',
        paragraphs: [
          'All book exchanges happen in person between community members. We strongly recommend meeting in daylight at public, well-lit locations such as local cafes, libraries, or transit hubs.',
        ],
      },
      {
        title: 'Honest Listings, Reviews & Conduct',
        paragraphs: [
          'Members agree to describe book conditions honestly, communicate respectfully in messages, and post genuine reviews. BookCircle reserves the right to remove spam, abusive content, or misleading listings.',
        ],
      },
    ]}
  />
);

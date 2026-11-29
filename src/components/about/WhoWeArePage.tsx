import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  BookOpen01Icon,
  Globe02Icon,
  SparklesIcon,
  UserGroupIcon,
  FavouriteIcon,
  ArrowRight01Icon,
  BookOpen02Icon,
  Mail01Icon,
  Copy01Icon,
  CheckmarkCircle02Icon,
  SentIcon,
} from '@hugeicons/core-free-icons';

// Swap to 'hello@thebookcircle.org' once domain inbox is ready
const CONTACT_EMAIL = 'bookcircle2026@gmail.com';

interface WhoWeArePageProps {
  onExploreBooks?: () => void;
  onSupportMission?: () => void;
  onHowWeWork?: () => void;
}

export const WhoWeArePage: React.FC<WhoWeArePageProps> = ({
  onExploreBooks,
  onSupportMission,
  onHowWeWork,
}) => {
  const navigate = useNavigate();
  const [contactName, setContactName] = useState('');
  const [contactHeadline, setContactHeadline] = useState('');
  const [contactDescription, setContactDescription] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [mailTriggered, setMailTriggered] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const handleExplore = () => {
    if (onExploreBooks) {
      onExploreBooks();
    } else {
      navigate('/books');
    }
  };

  const handleHowWeWork = () => {
    if (onHowWeWork) {
      onHowWeWork();
    } else {
      navigate('/how-we-work');
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2500);
    } catch {
      setEmailCopied(false);
    }
  };

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    const name = contactName.trim();
    const headline = contactHeadline.trim();
    const description = contactDescription.trim();

    if (!name || !headline || !description) {
      setContactError('Please fill in your name, headline, and description.');
      return;
    }

    setContactError(null);
    const body = `Hi BookCircle Team,\n\n${description}\n\nBest regards,\n${name}`;
    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(headline)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    setMailTriggered(true);
  };

  const plans = [
    {
      horizon: 'Near Term',
      title: 'Rooted neighborhood reading circles',
      description:
        'Strengthen hyperlocal book culture across campuses, residential blocks, and public gathering spots so readers know what lives on the shelves right around them.',
    },
    {
      horizon: 'Education Access',
      title: 'Expanding the student textbook commons',
      description:
        'Grow dedicated academic book donations across schools, colleges, and universities so essential course materials pass cleanly from one graduating cohort to the next.',
    },
    {
      horizon: 'Literary Voices',
      title: 'A richer home for authors & translators',
      description:
        'Build an accurate, respectful catalog that celebrates writers, regional literature, and translators—giving readers deeper context around every title in circulation.',
    },
    {
      horizon: 'Long-Term Stewardship',
      title: 'Independent, reader-sustained infrastructure',
      description:
        'Keep The Book Circle independent, thoughtfully maintained, and free from paywalls—guided by transparent community stewardship rather than aggressive monetization.',
    },
  ];

  const values = [
    {
      title: 'Accessibility',
      description:
        'Cost and geography should never decide who gets to read a great book. We work to make literature welcoming and open for curious readers everywhere.',
      icon: BookOpen02Icon,
      accent: 'bg-brand-50 text-brand',
    },
    {
      title: 'Sustainability',
      description:
        'Printing a book takes trees, ink, and transport. Every physical volume that passes between multiple readers extends the life of what already exists.',
      icon: Globe02Icon,
      accent: 'bg-accent-sage-subtle text-accent-sage-text',
    },
    {
      title: 'Knowledge Sharing',
      description:
        'Books hold ideas meant to be debated, annotated, and passed forward. Sharing a meaningful read spreads insight far beyond a single bookcase.',
      icon: SparklesIcon,
      accent: 'bg-amber-badge/15 text-accent-amber-text',
    },
    {
      title: 'Community Support',
      description:
        'Strong reading culture grows through everyday generosity—neighbors trusting neighbors, students helping students, and readers cheering on new voices.',
      icon: UserGroupIcon,
      accent: 'bg-brand-50 text-brand',
    },
  ];

  return (
    <div className="py-8 sm:py-12 w-full space-y-16 sm:space-y-24">
      {/* 1. Editorial Masthead & Our Story */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-2 sm:pt-4">
        <div className="lg:col-span-7 space-y-6">
          <p className="text-sm font-medium text-brand">
            Who we are &amp; our story
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink-primary tracking-tight leading-[1.13] text-balance">
            Turning private bookshelves into a shared neighborhood commons.
          </h1>

          <div className="space-y-4 text-base sm:text-lg text-ink-secondary leading-relaxed max-w-[62ch]">
            <p>
              The Book Circle began with a quiet observation: across almost every street and
              campus, millions of wonderful books sit untouched after a single read, while someone
              nearby is searching for that exact story or textbook.
            </p>
            <p>
              We started this project out of a belief that books carry their real value in motion—when
              stories travel from hand to hand, spark conversations between neighbors, and remind
              us that a reading life does not belong behind closed doors.
            </p>
          </div>
        </div>

        {/* Framed Editorial Manifesto Note */}
        <aside className="lg:col-span-5 bg-cream-100/85 border border-cream-300 rounded-3xl p-7 sm:p-9 space-y-6">
          <div className="w-11 h-11 rounded-2xl bg-brand text-white flex items-center justify-center shadow-sm">
            <HugeiconsIcon icon={BookOpen01Icon} size={22} />
          </div>

          <blockquote className="font-serif text-xl sm:text-2xl font-medium text-ink-primary leading-snug">
            “A great library doesn’t need marble halls. Sometimes it already exists—spread across
            the shelves of a single neighborhood.”
          </blockquote>

          <div className="pt-4 border-t border-cream-300/90 flex items-center justify-between gap-4 text-xs text-ink-muted">
            <span className="font-semibold text-ink-secondary">The Book Circle Project</span>
            <span>Reader-first · Community-led</span>
          </div>
        </aside>
      </section>

      {/* 2. Mission & Vision Architectural Split */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/85 shadow-card flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="inline-block text-sm font-medium text-brand">
              Our mission
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary tracking-tight text-balance">
              Build living communities around books, generosity, and curiosity.
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Our purpose is to make reading deeply social, affordable, and enduring. By encouraging
              people to circulate the books they love—and to welcome new readers without financial
              barriers—we aim to keep physical reading culture vibrant in everyday life.
            </p>
          </div>

          <p className="pt-4 border-t border-slate-100 text-xs text-ink-muted">
            Every shared book is a quiet act of trust between people who might otherwise never meet.
          </p>
        </article>

        <article className="bg-brand-900 text-white rounded-3xl p-8 sm:p-10 shadow-card-hover relative overflow-hidden flex flex-col justify-between space-y-6">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-brand-500/25 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <span className="inline-block text-sm font-medium text-brand-200">
              Our vision
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
              A world where no meaningful book gathers dust while a reader goes without.
            </h2>
            <p className="text-sm sm:text-base text-brand-100/90 leading-relaxed">
              We imagine neighborhoods where every home shelf contributes to a wider civic fabric—where
              students find the textbooks they need, classics live across generations, and local
              reading circles thrive naturally alongside independent writers and libraries.
            </p>
          </div>

          <p className="relative z-10 pt-4 border-t border-white/15 text-xs text-brand-200/90">
            Fewer unread paperbacks left idle; more readers connected across communities.
          </p>
        </article>
      </section>

      {/* 3. Our Plans & Long-Term Aspirations */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary tracking-tight">
            Our plans &amp; where we are going
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            The long-term initiatives shaping how The Book Circle grows over the years ahead.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/85 shadow-card divide-y divide-slate-200/75 overflow-hidden">
          {plans.map((plan, index) => (
            <div
              key={plan.title}
              className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
            >
              <div className="md:col-span-4 flex items-center md:flex-col md:items-start gap-3 md:gap-1">
                <span className="font-serif text-sm font-semibold text-brand tabular-nums">
                  0{index + 1}
                </span>
                <span className="text-xs font-semibold text-ink-muted">
                  {plan.horizon}
                </span>
              </div>

              <div className="md:col-span-8 space-y-2">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-ink-primary">
                  {plan.title}
                </h3>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed max-w-[60ch]">
                  {plan.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Our Values (Balanced 2x2 Grid) */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary tracking-tight">
            Our values
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Whether we are designing a new initiative or growing into a new city, four core values
            keep The Book Circle grounded.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {values.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card space-y-4"
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${val.accent}`}>
                  <HugeiconsIcon icon={Icon} size={21} />
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif text-xl font-semibold text-ink-primary">
                    {val.title}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                    {val.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Contact Us & Closing Invitation */}
      <section
        id="contact-us"
        className="bg-cream-100/85 border border-cream-300 rounded-3xl p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start scroll-mt-24"
      >
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium text-brand">Contact us</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink-primary tracking-tight text-balance">
              Let’s build The Book Circle together.
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Have an idea for a neighborhood circle, want to collaborate, or just want to say
              hello? Send us a note anytime.
            </p>
          </div>

          {/* Direct Email & Copy Control */}
          <div className="bg-white/90 rounded-2xl p-4 border border-cream-300/90 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand flex items-center justify-center flex-shrink-0">
                <HugeiconsIcon icon={Mail01Icon} size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink-muted">Write directly to</p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-xs sm:text-sm font-semibold text-ink-primary hover:text-brand truncate block transition-colors"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="px-3 py-1.5 rounded-lg bg-surface-subtle hover:bg-brand/10 border border-slate-200 text-xs font-semibold text-ink-secondary hover:text-brand transition flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <HugeiconsIcon
                icon={emailCopied ? CheckmarkCircle02Icon : Copy01Icon}
                size={13}
                className={emailCopied ? 'text-emerald-600' : undefined}
              />
              <span>{emailCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleExplore}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold text-xs sm:text-sm shadow-sm transition active:scale-[0.98] cursor-pointer"
            >
              <span>Explore the Library</span>
              <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
            </button>

            {onSupportMission && (
              <button
                type="button"
                onClick={onSupportMission}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-cream-50 text-ink-primary font-semibold text-xs sm:text-sm border border-cream-300 shadow-sm transition active:scale-[0.98] cursor-pointer"
              >
                <HugeiconsIcon icon={FavouriteIcon} size={14} className="text-red-500 fill-red-500" />
                <span>Support the Project</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleHowWeWork}
              className="px-2 py-2 text-xs sm:text-sm font-semibold text-brand hover:text-brand-dark hover:underline transition cursor-pointer"
            >
              How We Work →
            </button>
          </div>
        </div>

        {/* Simple Contact Form */}
        <form
          onSubmit={handleSendMail}
          className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card space-y-4"
        >
          {contactError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {contactError}
            </div>
          )}

          <div>
            <label
              htmlFor="who-we-are-contact-name"
              className="block text-xs font-semibold text-ink-secondary mb-1.5"
            >
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="who-we-are-contact-name"
              type="text"
              required
              value={contactName}
              onChange={(e) => {
                setContactName(e.target.value);
                if (contactError) setContactError(null);
              }}
              placeholder="Your name"
              className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-xl border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-2xs"
            />
          </div>

          <div>
            <label
              htmlFor="who-we-are-contact-headline"
              className="block text-xs font-semibold text-ink-secondary mb-1.5"
            >
              Headline <span className="text-red-500">*</span>
            </label>
            <input
              id="who-we-are-contact-headline"
              type="text"
              required
              value={contactHeadline}
              onChange={(e) => {
                setContactHeadline(e.target.value);
                if (contactError) setContactError(null);
              }}
              placeholder="What is your message about?"
              className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-xl border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-2xs"
            />
          </div>

          <div>
            <label
              htmlFor="who-we-are-contact-description"
              className="block text-xs font-semibold text-ink-secondary mb-1.5"
            >
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="who-we-are-contact-description"
              required
              rows={4}
              value={contactDescription}
              onChange={(e) => {
                setContactDescription(e.target.value);
                if (contactError) setContactError(null);
              }}
              placeholder="Write your message here..."
              className="w-full px-3.5 py-2.5 bg-surface-subtle rounded-xl border border-surface-border text-xs sm:text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand shadow-2xs resize-none"
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[11px] text-ink-muted">
              {mailTriggered
                ? `Opening your mail app to ${CONTACT_EMAIL}. No mail app? Use Copy on the left.`
                : `Opens your email app addressed to ${CONTACT_EMAIL}.`}
            </p>
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-semibold shadow-sm transition active:scale-[0.98] inline-flex items-center justify-center gap-2 whitespace-nowrap flex-shrink-0 cursor-pointer"
            >
              <HugeiconsIcon icon={SentIcon} size={15} />
              <span>Send Mail</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default WhoWeArePage;

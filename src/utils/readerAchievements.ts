import type { Book, ExchangeTransaction, UserReadingStatusValue } from '../types';
import type { Review } from '../types/review';

export type AchievementPillarId = 'reliability' | 'sharing' | 'reading' | 'reviews';

export interface ReaderAchievementSlot {
  id: AchievementPillarId;
  pillarLabel: string;
  title: string;
  subtitle: string;
  description: string;
  dotClass: string;
  earned: boolean;
  tier: number;
  maxTier: number;
  nextHint: string;
  progressCurrent: number;
  progressTarget: number;
}

export interface ReaderAchievementSummary {
  slots: ReaderAchievementSlot[];
  reliabilityStats: {
    tier: number;
    onTimeCount: number;
    totalReturns: number;
  };
  booksReadCount: number;
  reviewsCount: number;
}

interface ComputeReaderAchievementsParams {
  userId?: string;
  userName?: string;
  books: Book[];
  exchanges: ExchangeTransaction[];
  reviews: Review[];
  readingStatuses?: Record<string, UserReadingStatusValue>;
  fallbackTotalBorrows?: number;
  isMockProfile?: boolean;
}

const normalize = (value?: string) => (value || '').trim().toLowerCase();

const matchesParticipant = (
  participantId: string | undefined,
  participantName: string | undefined,
  targetId?: string,
  targetName?: string
): boolean => {
  if (targetId && participantId && participantId === targetId) return true;
  if (targetName && participantName && normalize(participantName) === normalize(targetName)) {
    return true;
  }
  return false;
};

const isGeneratedBoilerplateDescription = (description?: string): boolean => {
  if (!description) return false;
  const trimmed = description.trim();
  return trimmed.startsWith('Edition:') || trimmed.startsWith('Translated by ');
};

const isReturnOnTime = (tx: ExchangeTransaction): boolean => {
  if (tx.lenderFeedback && tx.lenderFeedback.includes('Return: Late')) return false;
  if (typeof tx.daysLeft === 'number' && tx.daysLeft < 0) return false;
  if (tx.dueDate && tx.completedDate) {
    const dueTs = Date.parse(tx.dueDate);
    const doneTs = Date.parse(tx.completedDate);
    if (!Number.isNaN(dueTs) && !Number.isNaN(doneTs)) {
      return doneTs <= dueTs + 86400000;
    }
  }
  return true;
};

export interface ReturnReliabilityMetrics {
  totalReturns: number;
  onTimeCount: number;
  conditionIssuesCount: number;
  cleanOnTimeCount: number;
  punctualityRate: number;
  punctualityPct: number;
  tier: number;
  trustTierLabel: string;
  trustScoreLabel: string;
}

/**
 * Single source of truth for computing return reliability from completed borrow transactions.
 */
export function computeReturnReliabilityMetrics({
  userId,
  userName,
  exchanges,
  fallbackTotalBorrows = 0,
  isMockProfile = false,
}: {
  userId?: string;
  userName?: string;
  exchanges: ExchangeTransaction[];
  fallbackTotalBorrows?: number;
  isMockProfile?: boolean;
}): ReturnReliabilityMetrics {
  const completedBorrowReturns = exchanges.filter(
    (ex) =>
      ex.exchangeType === 'borrow' &&
      ex.status === 'completed' &&
      matchesParticipant(ex.borrowerId, ex.borrowerName, userId, userName)
  );

  let totalReturns = completedBorrowReturns.length;
  let onTimeCount = completedBorrowReturns.filter(isReturnOnTime).length;
  const conditionIssuesCount = completedBorrowReturns.filter(
    (ex) => ex.conditionIssue || ex.conditionVerified === 'Damaged'
  ).length;
  const cleanOnTimeCount = completedBorrowReturns.filter(
    (ex) => isReturnOnTime(ex) && !ex.conditionIssue && ex.conditionVerified !== 'Damaged'
  ).length;

  if (totalReturns === 0 && isMockProfile && fallbackTotalBorrows > 0) {
    totalReturns = fallbackTotalBorrows;
    onTimeCount = fallbackTotalBorrows;
  }

  const effectiveCleanOnTime =
    totalReturns > 0 && completedBorrowReturns.length === 0 ? onTimeCount : cleanOnTimeCount;
  const punctualityRate = totalReturns > 0 ? onTimeCount / totalReturns : 0;
  const punctualityPct = totalReturns > 0 ? Math.round((effectiveCleanOnTime / totalReturns) * 100) : 0;

  let tier = 1;
  let trustTierLabel = 'Tier 1 · Novice Reader';
  if (totalReturns >= 15 && punctualityRate === 1 && conditionIssuesCount === 0) {
    tier = 5;
    trustTierLabel = 'Tier 5 · Exemplary Patron';
  } else if (totalReturns >= 5 && punctualityRate >= 0.95 && conditionIssuesCount === 0) {
    tier = 4;
    trustTierLabel = 'Tier 4 · Trusted Steward';
  } else if (totalReturns >= 3 && punctualityRate >= 0.9) {
    tier = 3;
    trustTierLabel = 'Tier 3 · Punctual Neighbor';
  } else if (totalReturns >= 3 && onTimeCount >= 1) {
    tier = 2;
    trustTierLabel = 'Tier 2 · Reliable Reader';
  }

  const trustScoreLabel =
    totalReturns > 0 ? `${punctualityPct}% on schedule · ${onTimeCount}/${totalReturns} on time` : 'No returns yet';

  return {
    totalReturns,
    onTimeCount,
    conditionIssuesCount,
    cleanOnTimeCount: effectiveCleanOnTime,
    punctualityRate,
    punctualityPct,
    tier,
    trustTierLabel,
    trustScoreLabel,
  };
}

/**
 * Computes the 4 priority achievement slots for a reader's profile header
 * from verified exchange, book, reading-status, and review records.
 */
export function computeReaderAchievements({
  userId,
  userName,
  books,
  exchanges,
  reviews,
  readingStatuses = {},
  fallbackTotalBorrows = 0,
  isMockProfile = false,
}: ComputeReaderAchievementsParams): ReaderAchievementSummary {
  // 1. Return Reliability (Priority 1)
  const {
    totalReturns,
    onTimeCount,
    conditionIssuesCount,
    punctualityRate,
    tier: reliabilityTier,
  } = computeReturnReliabilityMetrics({
    userId,
    userName,
    exchanges,
    fallbackTotalBorrows,
    isMockProfile,
  });

  let reliabilitySlot: ReaderAchievementSlot;

  if (totalReturns === 0) {
    reliabilitySlot = {
      id: 'reliability',
      pillarLabel: 'Return Reliability',
      title: 'New Borrower',
      subtitle: '0 returns yet',
      description: 'Borrow and return books on time to build trust with nearby lenders.',
      dotClass: 'bg-slate-300',
      earned: false,
      tier: 0,
      maxTier: 3,
      nextHint: 'Complete 1 on-time return to earn Word Kept',
      progressCurrent: 0,
      progressTarget: 1,
    };
  } else if (totalReturns >= 15 && punctualityRate === 1 && conditionIssuesCount === 0) {
    reliabilitySlot = {
      id: 'reliability',
      pillarLabel: 'Return Reliability',
      title: 'Exemplary Patron',
      subtitle: `${onTimeCount}/${totalReturns} on schedule`,
      description: '100% punctual return record across 15+ community borrows.',
      dotClass: 'bg-[#0F6E56]',
      earned: true,
      tier: 3,
      maxTier: 3,
      nextHint: 'Highest return reliability milestone achieved',
      progressCurrent: totalReturns,
      progressTarget: 15,
    };
  } else if (totalReturns >= 5 && punctualityRate >= 0.95 && conditionIssuesCount === 0) {
    reliabilitySlot = {
      id: 'reliability',
      pillarLabel: 'Return Reliability',
      title: 'Trusted Steward',
      subtitle: `${onTimeCount}/${totalReturns} on schedule`,
      description: 'Consistent on-time returns and careful book handling.',
      dotClass: 'bg-[#0F6E56]',
      earned: true,
      tier: 2,
      maxTier: 3,
      nextHint: 'Reach 15 on-time returns (100%) for Exemplary Patron',
      progressCurrent: onTimeCount,
      progressTarget: 15,
    };
  } else if (onTimeCount >= 1) {
    reliabilitySlot = {
      id: 'reliability',
      pillarLabel: 'Return Reliability',
      title: 'Word Kept',
      subtitle: `${onTimeCount}/${totalReturns} on schedule`,
      description: 'Returned borrowed community books on schedule.',
      dotClass: 'bg-[#0F6E56]',
      earned: true,
      tier: 1,
      maxTier: 3,
      nextHint: 'Complete 5 on-time returns (95%+) for Trusted Steward',
      progressCurrent: onTimeCount,
      progressTarget: 5,
    };
  } else {
    reliabilitySlot = {
      id: 'reliability',
      pillarLabel: 'Return Reliability',
      title: 'Active Borrower',
      subtitle: `${onTimeCount}/${totalReturns} on schedule`,
      description: 'Return books on or before their due date to raise punctuality.',
      dotClass: 'bg-[#EF9F27]',
      earned: true,
      tier: 1,
      maxTier: 3,
      nextHint: 'Complete an on-time return to earn Word Kept',
      progressCurrent: onTimeCount,
      progressTarget: 1,
    };
  }

  // 2. Sharing & Gifting (Priority 2)
  const publicListedCount = books.filter(
    (b) => b.availabilityMode !== 'personal' && b.status !== 'claimed'
  ).length;

  const ownerExchanges = exchanges.filter((ex) =>
    matchesParticipant(ex.ownerId, ex.ownerName, userId, userName)
  );
  const completedGiftsCount = ownerExchanges.filter(
    (ex) => ex.exchangeType === 'gift' && ex.status === 'claim_completed'
  ).length;
  const completedLendsCount = ownerExchanges.filter(
    (ex) =>
      ex.exchangeType === 'borrow' &&
      (ex.status === 'completed' ||
        ex.status === 'active_loan' ||
        ex.status === 'return_scheduled' ||
        ex.status === 'return_in_progress')
  ).length;
  const totalShared = completedGiftsCount + completedLendsCount;

  let sharingSlot: ReaderAchievementSlot;
  if (publicListedCount === 0 && totalShared === 0) {
    sharingSlot = {
      id: 'sharing',
      pillarLabel: 'Sharing & Gifting',
      title: 'Ready to Share',
      subtitle: '0 books listed',
      description: 'Make a book available for lending or donation in your neighborhood.',
      dotClass: 'bg-slate-300',
      earned: false,
      tier: 0,
      maxTier: 3,
      nextHint: 'List 1 book for lending or donation to earn Open Shelf',
      progressCurrent: 0,
      progressTarget: 1,
    };
  } else if (totalShared >= 3) {
    sharingSlot = {
      id: 'sharing',
      pillarLabel: 'Sharing & Gifting',
      title: 'Circle Keeper',
      subtitle: `${totalShared} books shared`,
      description: 'Completed 3+ real book handovers with neighbors.',
      dotClass: 'bg-[#3C3489]',
      earned: true,
      tier: 3,
      maxTier: 3,
      nextHint: 'Top community sharing milestone achieved',
      progressCurrent: totalShared,
      progressTarget: 3,
    };
  } else if (completedGiftsCount >= 1) {
    sharingSlot = {
      id: 'sharing',
      pillarLabel: 'Sharing & Gifting',
      title: 'Generous Heart',
      subtitle: `${totalShared} shared · ${publicListedCount} listed`,
      description: 'Gifted a book for a neighbor to keep forever.',
      dotClass: 'bg-[#0F6E56]',
      earned: true,
      tier: 2,
      maxTier: 3,
      nextHint: 'Complete 3 total shares or gifts for Circle Keeper',
      progressCurrent: totalShared,
      progressTarget: 3,
    };
  } else if (completedLendsCount >= 1) {
    sharingSlot = {
      id: 'sharing',
      pillarLabel: 'Sharing & Gifting',
      title: 'Active Lender',
      subtitle: `${totalShared} shared · ${publicListedCount} listed`,
      description: 'Shared physical copies with readers nearby.',
      dotClass: 'bg-[#3C3489]',
      earned: true,
      tier: 2,
      maxTier: 3,
      nextHint: 'Complete 3 total shares or gifts for Circle Keeper',
      progressCurrent: totalShared,
      progressTarget: 3,
    };
  } else {
    sharingSlot = {
      id: 'sharing',
      pillarLabel: 'Sharing & Gifting',
      title: 'Open Shelf',
      subtitle: `${publicListedCount} ${publicListedCount === 1 ? 'book' : 'books'} listed`,
      description: 'Listed books for neighbors to borrow or claim.',
      dotClass: 'bg-[#3C3489]',
      earned: true,
      tier: 1,
      maxTier: 3,
      nextHint: 'Complete 1 real handover to earn Active Lender or Generous Heart',
      progressCurrent: totalShared,
      progressTarget: 1,
    };
  }

  // 3. Reading Journey (Priority 3 — personal reading record + depth-backed milestone)
  const readCatalogKeys = new Set<string>();
  Object.entries(readingStatuses).forEach(([key, status]) => {
    if (status === 'read') {
      readCatalogKeys.add(key);
    }
  });
  books.forEach((b) => {
    if (b.readingStatus === 'read') {
      readCatalogKeys.add(b.catalogId || b.id);
    }
  });

  const booksReadCount = readCatalogKeys.size;
  const booksWithNotesCount = books.filter(
    (b) =>
      Boolean(b.description) &&
      !isGeneratedBoilerplateDescription(b.description) &&
      (b.description || '').trim().length >= 15
  ).length;
  const thoughtfulReviewsCount = reviews.filter((r) => r.text.trim().length >= 40).length;
  const reflectionCount = thoughtfulReviewsCount + booksWithNotesCount;

  let readingSlot: ReaderAchievementSlot;
  if (booksReadCount === 0) {
    readingSlot = {
      id: 'reading',
      pillarLabel: 'Reading Journey',
      title: 'Reading Journey',
      subtitle: '0 books read',
      description: 'Track completed books across your personal shelf.',
      dotClass: 'bg-slate-300',
      earned: false,
      tier: 0,
      maxTier: 3,
      nextHint: 'Mark 1 book as Read to earn Curious Reader',
      progressCurrent: 0,
      progressTarget: 1,
    };
  } else if (booksReadCount >= 10 && reflectionCount >= 3) {
    readingSlot = {
      id: 'reading',
      pillarLabel: 'Reading Journey',
      title: 'Book Lover',
      subtitle: `${booksReadCount} books read`,
      description: 'Completed 10+ reads paired with thoughtful notes or reviews.',
      dotClass: 'bg-[#EF9F27]',
      earned: true,
      tier: 3,
      maxTier: 3,
      nextHint: 'Top reading milestone achieved',
      progressCurrent: booksReadCount,
      progressTarget: 10,
    };
  } else if (booksReadCount >= 3 && reflectionCount >= 1) {
    readingSlot = {
      id: 'reading',
      pillarLabel: 'Reading Journey',
      title: 'Dedicated Reader',
      subtitle: `${booksReadCount} books read`,
      description: 'Logged 3+ completed books with personal reading reflections.',
      dotClass: 'bg-[#EF9F27]',
      earned: true,
      tier: 2,
      maxTier: 3,
      nextHint: 'Read 10 books with 3+ reviews or notes for Book Lover',
      progressCurrent: booksReadCount,
      progressTarget: 10,
    };
  } else {
    readingSlot = {
      id: 'reading',
      pillarLabel: 'Reading Journey',
      title: 'Curious Reader',
      subtitle: `${booksReadCount} ${booksReadCount === 1 ? 'book' : 'books'} read`,
      description: 'Started logging completed books on BookCircle.',
      dotClass: 'bg-[#EF9F27]',
      earned: true,
      tier: 1,
      maxTier: 3,
      nextHint: 'Read 3 books and share 1 review or note for Dedicated Reader',
      progressCurrent: booksReadCount,
      progressTarget: 3,
    };
  }

  // 4. Reader Voice / Reviews (Priority 4)
  const totalReviews = reviews.length;
  let reviewsSlot: ReaderAchievementSlot;
  if (thoughtfulReviewsCount === 0) {
    reviewsSlot = {
      id: 'reviews',
      pillarLabel: 'Reader Voice',
      title: 'Reader Voice',
      subtitle:
        totalReviews > 0
          ? `${totalReviews} short ${totalReviews === 1 ? 'note' : 'notes'}`
          : '0 reviews written',
      description: 'Write thoughtful book reviews to help nearby neighbors discover reads.',
      dotClass: 'bg-slate-300',
      earned: false,
      tier: 0,
      maxTier: 2,
      nextHint: 'Write 1 thoughtful review (40+ chars) for First Margin Note',
      progressCurrent: 0,
      progressTarget: 1,
    };
  } else if (thoughtfulReviewsCount >= 3) {
    reviewsSlot = {
      id: 'reviews',
      pillarLabel: 'Reader Voice',
      title: 'Guiding Light',
      subtitle: `${totalReviews} reviews shared`,
      description: 'Shared 3+ thoughtful reviews guiding community book picks.',
      dotClass: 'bg-[#3C3489]',
      earned: true,
      tier: 2,
      maxTier: 2,
      nextHint: 'Highest reviewer milestone achieved',
      progressCurrent: thoughtfulReviewsCount,
      progressTarget: 3,
    };
  } else {
    reviewsSlot = {
      id: 'reviews',
      pillarLabel: 'Reader Voice',
      title: 'First Margin Note',
      subtitle: `${totalReviews} ${totalReviews === 1 ? 'review' : 'reviews'} shared`,
      description: 'Published thoughtful book notes for the community.',
      dotClass: 'bg-[#3C3489]',
      earned: true,
      tier: 1,
      maxTier: 2,
      nextHint: 'Write 3 thoughtful reviews to earn Guiding Light',
      progressCurrent: thoughtfulReviewsCount,
      progressTarget: 3,
    };
  }

  return {
    slots: [reliabilitySlot, sharingSlot, readingSlot, reviewsSlot],
    reliabilityStats: {
      tier: reliabilityTier,
      onTimeCount,
      totalReturns,
    },
    booksReadCount,
    reviewsCount: totalReviews,
  };
}

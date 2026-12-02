export * from './auth';
export * from './author';
export * from './review';
export * from './writer';

import type { HandoverLocation } from './auth';

export type BookClassification = 'general' | 'academic';
export type GeneralBookType = 'original' | 'translated';
export type AcademicEducationLevel = 'School' | 'College' | 'University' | 'Professional';
export type CollegeAcademicGroup = 'Science' | 'Business Studies' | 'Humanities';
export type UserReadingStatusValue = 'read' | 'reading' | 'want_to_read';

export interface AcademicMetadata {
  schoolGrade?: string;
  schoolSubject?: string;
  collegeGroup?: CollegeAcademicGroup;
  collegeSubject?: string;
  universityDepartment?: string;
  universityCourse?: string;
  professionalField?: string;
  professionalSubject?: string;
}

export interface UserReadingStatus {
  id?: string;
  userId: string;
  catalogId: string;
  status: UserReadingStatusValue;
  createdAt?: string;
  updatedAt?: string;
}

export type BookCategory = 'General' | 'Fiction' | 'Non-fiction' | 'Science' | 'History' | 'Poetry';

export interface Book {
  id: string;
  catalogId?: string; // Canonical Unique Book Title ID for shared reviews and ratings
  title: string;
  author: string;
  authorId?: string; // Canonical Author ID / slug
  authorCountry?: string;
  coverImage: string;
  rating: number;
  reviewsCount: number;
  distance: string;
  ownersCount: number;
  category: BookCategory;
  status: 'available' | 'lent_out' | 'donation' | 'claimed';
  ownerId?: string;
  ownerName: string;
  ownerAvatar: string;
  ownerTrust: string;
  description?: string;
  condition?: 'Like New' | 'Very Good' | 'Good' | 'Fair';
  availabilityMode?: 'lending' | 'donation' | 'personal';
  bookType?: 'Original Copy' | 'Translated Copy';
  bookClassification?: BookClassification;
  generalType?: GeneralBookType;
  translator?: string;
  translationLanguage?: string;
  edition?: string;
  educationLevel?: AcademicEducationLevel;
  academicMetadata?: AcademicMetadata;
  readingStatus?: UserReadingStatusValue;
  wishlistCount?: number;
  publishedYear?: string;
  ownerHandoverLocations?: HandoverLocation[];
  owner?: {
    name: string;
    avatar: string;
    distance?: string;
  };
}

export interface CatalogBook {
  id: string; // Unique Book ID (e.g. 'the-god-of-small-things')
  title: string;
  author: string;
  authorId?: string;
  authorCountry?: string;
  coverImage: string;
  rating: number;
  reviewsCount: number;
  wishlistCount?: number;
  category: BookCategory;
  synopsis: string;
  publishedYear?: string;
  existingOwners?: {
    name: string;
    avatar: string;
    condition: string;
    distance?: string;
  }[];
}

export interface CatalogWork {
  id: string; // Canonical Unique Book ID (e.g. 'the-god-of-small-things')
  title: string;
  author: string;
  authorId?: string;
  authorCountry?: string;
  coverImage: string;
  category: BookCategory;
  rating: number;
  reviewsCount: number;
  synopsis?: string;
  publishedYear?: string;
  totalCopies: number;
  availableCopies: number;
}

export interface Reader {
  id: string;
  name: string;
  avatar: string;
  distance: string;
  location?: string;
  memberSince: string;
  booksAvailable: number;
  booksForLending?: number;
  booksForDonation?: number;
  lentOutCount?: number;
  dueSoon?: number;
  rating: number;
  totalBorrows: number;
  trustTier?: string;
  trustScore?: string;
  bio?: string;
  favoriteGenres?: string[];
  verified?: boolean;
  preferredHandoverLocations?: HandoverLocation[];
}

// ─── UNIFIED EXCHANGE LIFECYCLE & ACTIVITY TYPES ─────────────────────────────

export type ExchangeType = 'borrow' | 'gift';

export type ExchangeStatus =
  // Borrowing stream
  | 'pending_approval'        // Borrower sent request; waiting for owner decision
  | 'accepted'                // Owner approved; meetup scheduled
  | 'handover_in_progress'    // Meetup arrived; waiting for dual pickup confirmation
  | 'active_loan'             // Both confirmed handover; active 30-day loan
  | 'return_scheduled'        // Return meetup arranged by borrower
  | 'return_in_progress'      // Borrower confirmed handed back; owner reviewing receipt
  | 'completed'               // Return verified by owner; recorded in History
  | 'declined'                // Owner declined request
  | 'cancelled'               // Cancelled before handover
  | 'disputed_handover'       // Issue reported during pickup/return meetup
  // Donation stream
  | 'pending_claim'           // Recipient submitted gift claim
  | 'claim_accepted'          // Donor approved claim; meetup scheduled
  | 'claim_handover'          // Awaiting dual gift handover confirmation
  | 'claim_completed'         // Gift handed over; permanently in History
  | 'claim_declined'          // Donor declined claim
  | 'claim_cancelled';        // Recipient cancelled claim

export interface HandoverConfirmation {
  lenderConfirmed: boolean;
  lenderConfirmedAt?: string;
  borrowerConfirmed: boolean;
  borrowerConfirmedAt?: string;
}

export interface ReturnScheduleDetails {
  trackingCode: string;
  date: string;
  time: string;
  spot: string;
  note?: string;
  borrowerConfirmed: boolean;
  borrowerConfirmedAt?: string;
  lenderConfirmed: boolean;
  lenderConfirmedAt?: string;
  conditionVerified?: 'Like New' | 'Good' | 'Minor Wear' | 'Damaged';
  conditionNotes?: string;
}

export interface ExchangeTransaction {
  id: string;
  bookId: string;
  catalogId?: string;
  bookTitle: string;
  bookAuthor: string;
  bookCover: string;
  exchangeType: ExchangeType;
  status: ExchangeStatus;

  // Participants
  borrowerId: string;
  borrowerName: string;
  borrowerAvatar: string;
  borrowerTrust?: string;
  borrowerDistance?: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  ownerTrust?: string;

  // Handover & Meetup
  requestDate: string;
  meetupDate: string;
  meetupTime: string;
  meetupSpot: string;
  message?: string;

  // Dual confirmation state
  pickupConfirmation: HandoverConfirmation;

  // Loan Schedule (for borrowing)
  handoverDate?: string;
  dueDate?: string;
  totalDays?: number;
  daysUsed?: number;
  daysLeft?: number;

  // Return Handover Schedule (for borrowing)
  returnSchedule?: ReturnScheduleDetails;

  // History, Rating & Independent Dual Feedback
  completedDate?: string;
  rating?: number;
  feedback?: string;
  lenderRating?: number;
  lenderFeedback?: string;
  lenderRatedAt?: string;
  borrowerRating?: number;
  borrowerFeedback?: string;
  borrowerRatedAt?: string;
  conditionIssue?: boolean;
  originalCondition?: 'Like New' | 'Very Good' | 'Good' | 'Fair';
  conditionVerified?: 'Like New' | 'Good' | 'Minor Wear' | 'Damaged';
  conditionNotes?: string;
  disputeReason?: string;
  disputedAt?: string;
  disputedBy?: string;
  reminderSentAt?: string;
  lastReminderBy?: string;
}



/**
 * Author to Country lookup map and helper utilities for BookCircle
 */

export const AUTHOR_COUNTRY_MAP: Record<string, string> = {
  'Arundhati Roy': 'India',
  'Erin Morgenstern': 'United States',
  'Richard Powers': 'United States',
  'Min Jin Lee': 'South Korea',
  'John Williams': 'United States',
  'Cho Nam-Joo': 'South Korea',
  'Mario Puzo': 'United States',
  'Yuval Noah Harari': 'Israel',
  'Carl Sagan': 'United States',
  'Jared Diamond': 'United States',
  'Bill Bryson': 'United States',
  'Paulo Coelho': 'Brazil',
  'Susan Cain': 'United States',
  'Coleman Barks & Rumi': 'Iran',
  'Rumi': 'Iran',
  'Viktor E. Frankl': 'Austria',
  'Humayun Ahmed': 'Bangladesh',
  'হুমায়ূন আহমেদ': 'Bangladesh',
  'Kazi Nazrul Islam': 'Bangladesh',
  'কাজী নজরুল ইসলাম': 'Bangladesh',
  'Rabindranath Tagore': 'India',
  'রবীন্দ্রনাথ ঠাকুর': 'India',
  'Tahmima Anam': 'Bangladesh',
  'Muhammad Zafar Iqbal': 'Bangladesh',
  'Muhammed Zafar Iqbal': 'Bangladesh',
  'মুহম্মদ জাফর ইকবাল': 'Bangladesh',
  'Jahanara Imam': 'Bangladesh',
  'জাহানারা ইমাম': 'Bangladesh',
  'Sarat Chandra Chattopadhyay': 'India',
  'শরৎচন্দ্র চট্টোপাধ্যায়': 'India',
  'Bibhutibhushan Bandyopadhyay': 'India',
  'বিভূতিভূষণ বন্দ্যোপাধ্যায়': 'India',
  'Haruki Murakami': 'Japan',
  'Kazuo Ishiguro': 'Japan',
  'George Orwell': 'United Kingdom',
  'Jane Austen': 'United Kingdom',
  'J.K. Rowling': 'United Kingdom',
  'Neil Gaiman': 'United Kingdom',
  'Arthur Conan Doyle': 'United Kingdom',
  'Agatha Christie': 'United Kingdom',
  'Gabriel García Márquez': 'Colombia',
  'Leo Tolstoy': 'Russia',
  'Fyodor Dostoevsky': 'Russia',
  'Albert Camus': 'France',
  'Franz Kafka': 'Czech Republic',
  'Chimamanda Ngozi Adichie': 'Nigeria',
  'Khaled Hosseini': 'Afghanistan',
  'Malcolm Gladwell': 'Canada',
  'Stephen King': 'United States',
  'Toni Morrison': 'United States',
  'Salman Rushdie': 'India',
  'Ernest Hemingway': 'United States',
  'F. Scott Fitzgerald': 'United States',
  'Harper Lee': 'United States',
  'Cormac McCarthy': 'United States',
};

export const COUNTRY_FLAGS: Record<string, string> = {
  'United States': '🇺🇸',
  'United Kingdom': '🇬🇧',
  'India': '🇮🇳',
  'Bangladesh': '🇧🇩',
  'South Korea': '🇰🇷',
  'Japan': '🇯🇵',
  'Brazil': '🇧🇷',
  'Austria': '🇦🇹',
  'Israel': '🇮🇱',
  'Iran': '🇮🇷',
  'Canada': '🇨🇦',
  'Colombia': '🇨🇴',
  'France': '🇫🇷',
  'Germany': '🇩🇪',
  'Nigeria': '🇳🇬',
  'Russia': '🇷🇺',
  'Czech Republic': '🇨🇿',
  'Afghanistan': '🇦🇫',
  'Australia': '🇦🇺',
  'International': '🌐',
  'Other': '🌐',
};

/**
 * Resolves the author's country of origin.
 * Checks explicit book property first, then dictionary lookup, with fallback to 'International'.
 */
export function getAuthorCountry(authorName: string, explicitCountry?: string): string {
  if (explicitCountry && explicitCountry.trim()) {
    return explicitCountry.trim();
  }
  if (!authorName) return 'International';

  const trimmed = authorName.normalize('NFC').trim();
  if (AUTHOR_COUNTRY_MAP[trimmed]) {
    return AUTHOR_COUNTRY_MAP[trimmed];
  }

  // Case-insensitive match attempt (NFC-safe for Bangla)
  const lower = trimmed.toLowerCase();
  for (const [author, country] of Object.entries(AUTHOR_COUNTRY_MAP)) {
    const normAuthor = author.normalize('NFC').toLowerCase();
    if (normAuthor === lower || lower.includes(normAuthor)) {
      return country;
    }
  }

  return 'International';
}

export function getCountryFlag(countryName: string): string {
  return COUNTRY_FLAGS[countryName] || '🌐';
}


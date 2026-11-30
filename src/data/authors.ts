import type { Author } from '../types/author';
import type { Book } from '../types';
import { isPublicDiscoveryBook } from '../utils/bookVisibility';

/**
 * Pre-populated Directory of Canonical Authors in BookCircle.
 *
 * Authors are distinct from BookCircle members (Readers).
 * An Author represents a literary creator and their bibliography in the catalogue,
 * regardless of whether they have registered on BookCircle.
 */
export const initialAuthors: Author[] = [
  {
    id: 'author-arundhati-roy',
    slug: 'arundhati-roy',
    name: 'Arundhati Roy',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Arundhati_Roy_W.jpg',
    nationality: 'Indian',
    countryFlag: '🇮🇳',
    profession: 'Novelist, Essayist & Human Rights Activist',
    bio: 'Suzanna Arundhati Roy is an Indian author best known for her debut novel "The God of Small Things", which won the Man Booker Prize for Fiction in 1997 and became the biggest-selling book by a non-expatriate Indian author. She is also a widely respected political essayist and campaigner for environmental protection and social justice.',
    born: '1961',
    birthPlace: 'Shillong, Meghalaya, India',
    literaryAchievements: [
      'Man Booker Prize for Fiction (1997)',
      'Sydney Peace Prize (2004)',
      'Norman Mailer Prize for Lifetime Achievement (2011)',
      'European Essay Prize (2023)'
    ],
    notableWorks: [
      'The God of Small Things',
      'The Ministry of Utmost Happiness',
      'Azadi: Freedom. Fascism. Fiction.'
    ],
    websiteUrl: 'https://www.penguinrandomhouse.com/authors/26252/arundhati-roy',
    isClaimed: false,
    isVerified: true,
    followersCount: 1420
  },
  {
    id: 'author-erin-morgenstern',
    slug: 'erin-morgenstern',
    name: 'Erin Morgenstern',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Erin_morgenstern_2011.jpg',
    nationality: 'American',
    countryFlag: '🇺🇸',
    profession: 'Novelist & Multimedia Artist',
    bio: 'Erin Morgenstern is an American author and multimedia artist. She is best known for "The Night Circus", her mesmerizing debut novel published in 2011 that spent weeks on the New York Times bestseller list and won the American Library Association Alex Award. Her lush, atmospheric prose has captivated readers across the world.',
    born: '1978',
    birthPlace: 'Marshfield, Massachusetts, USA',
    literaryAchievements: [
      'Alex Award (American Library Association, 2012)',
      'Locus Award for Best First Novel Nominee',
      'Mythopoeic Fantasy Award Finalist'
    ],
    notableWorks: ['The Night Circus', 'The Starless Sea'],
    websiteUrl: 'https://erinmorgenstern.com',
    isClaimed: false,
    isVerified: true,
    followersCount: 890
  },
  {
    id: 'author-richard-powers',
    slug: 'richard-powers',
    name: 'Richard Powers',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Richard_Powers_%28author%29.jpg',
    nationality: 'American',
    countryFlag: '🇺🇸',
    profession: 'Novelist & MacArthur Fellow',
    bio: 'Richard Powers is an American novelist whose twelve novels explore the effects of modern science and technology on human consciousness and the natural world. His 2018 novel "The Overstory" won the Pulitzer Prize for Fiction and was shortlisted for the Man Booker Prize.',
    born: '1957',
    birthPlace: 'Evanston, Illinois, USA',
    literaryAchievements: [
      'Pulitzer Prize for Fiction (2019)',
      'National Book Award for Fiction (2006)',
      'MacArthur Fellowship ("Genius Grant", 1989)'
    ],
    notableWorks: ['The Overstory', 'The Echo Maker', 'Bewilderment'],
    isClaimed: false,
    isVerified: true,
    followersCount: 650
  },
  {
    id: 'author-min-jin-lee',
    slug: 'min-jin-lee',
    name: 'Min Jin Lee',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/b/bc/Min_Jin_Lee_Headshot.jpg',
    nationality: 'Korean-American',
    countryFlag: '🇰🇷',
    profession: 'Novelist, Essayist & Journalist',
    bio: 'Min Jin Lee is a Korean-American author and journalist based in New York. Her epic historical saga "Pachinko" was a finalist for the National Book Award for Fiction, a New York Times Top 10 Book of the Year, and the basis for an acclaimed television series.',
    born: '1968',
    birthPlace: 'Seoul, South Korea',
    literaryAchievements: [
      'National Book Award Finalist (2017)',
      'Medici Book Club Prize',
      'Guggenheim Fellowship (2022)'
    ],
    notableWorks: ['Pachinko', 'Free Food for Millionaires'],
    websiteUrl: 'https://www.minjinlee.com',
    isClaimed: false,
    isVerified: true,
    followersCount: 1120
  },
  {
    id: 'author-john-williams',
    slug: 'john-williams',
    name: 'John Williams',
    nationality: 'American',
    countryFlag: '🇺🇸',
    profession: 'Novelist, Poet & Academic',
    bio: 'John Edward Williams was an American author, editor, and professor of English. He is celebrated for his novel "Stoner" (1965), which achieved massive international rediscovery decades after publication as a quietly devastating masterpiece, and "Augustus" (1972), which won the U.S. National Book Award.',
    born: '1922',
    birthPlace: 'Clarksville, Texas, USA',
    literaryAchievements: [
      'U.S. National Book Award for Fiction (1973)',
      'Rockefeller Foundation Fellowship'
    ],
    notableWorks: ['Stoner', 'Augustus', "Butcher's Crossing"],
    isClaimed: false,
    isVerified: false,
    followersCount: 430
  },
  {
    id: 'author-cho-nam-joo',
    slug: 'cho-nam-joo',
    name: 'Cho Nam-Joo',
    nativeName: '조남주',
    nativeLanguage: 'ko',
    nationality: 'South Korean',
    countryFlag: '🇰🇷',
    profession: 'Novelist & Scriptwriter',
    bio: 'Cho Nam-Joo is a South Korean novelist and former television scriptwriter. Her groundbreaking novel "Kim Jiyoung, Born 1982" sold over two million copies globally and sparked widespread conversation about gender equality across East Asia and internationally.',
    born: '1978',
    birthPlace: 'Seoul, South Korea',
    literaryAchievements: [
      "Today's Writer Award (2017)",
      'International Booker Prize Longlist (2020)'
    ],
    notableWorks: ['Kim Jiyoung, Born 1982', 'Saha'],
    isClaimed: false,
    isVerified: true,
    followersCount: 760
  },
  {
    id: 'author-mario-puzo',
    slug: 'mario-puzo',
    name: 'Mario Puzo',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/4/48/Mario_Puzo_1972_%28cropped%29.jpg',
    nationality: 'American',
    countryFlag: '🇺🇸',
    profession: 'Novelist, Screenwriter & Journalist',
    bio: 'Mario Gianluigi Puzo was an American author, screenwriter, and journalist. He is best known for his crime novels about the Italian-American Mafia, particularly "The Godfather" (1969), which he co-adapted into Francis Ford Coppola\'s Academy Award-winning film trilogy.',
    born: '1920',
    birthPlace: 'Hell\'s Kitchen, New York City, USA',
    literaryAchievements: [
      'Academy Award for Best Adapted Screenplay (1972, 1974)',
      'Golden Globe Award for Best Screenplay (1972)'
    ],
    notableWorks: ['The Godfather', 'The Sicilian', 'The Last Don'],
    isClaimed: false,
    isVerified: false,
    followersCount: 580
  },
  {
    id: 'author-yuval-noah-harari',
    slug: 'yuval-noah-harari',
    name: 'Yuval Noah Harari',
    nativeName: 'יובל נח הררי',
    nativeLanguage: 'he',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/5/58/MKr364751_Yuval_Noah_Harari_%28Frankfurter_Buchmesse_2024%29.jpg',
    nationality: 'Israeli',
    countryFlag: '🇮🇱',
    profession: 'Historian, Philosopher & Public Intellectual',
    bio: 'Yuval Noah Harari is an Israeli historian and professor in the Department of History at the Hebrew University of Jerusalem. He is the author of international bestsellers including "Sapiens: A Brief History of Humankind", "Homo Deus", and "Nexus", with over 45 million books sold in 65 languages.',
    born: '1976',
    birthPlace: 'Kiryat Ata, Israel',
    literaryAchievements: [
      'Polonsky Prize for Creativity and Originality (2009, 2012)',
      'Foreign Policy Top 100 Global Thinkers'
    ],
    notableWorks: ['Sapiens: A Brief History of Humankind', 'Homo Deus', '21 Lessons for the 21st Century'],
    websiteUrl: 'https://www.ynharari.com',
    isClaimed: false,
    isVerified: true,
    followersCount: 2850
  },
  {
    id: 'author-carl-sagan',
    slug: 'carl-sagan',
    name: 'Carl Sagan',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Carl_Sagan_Planetary_Society.JPG',
    nationality: 'American',
    countryFlag: '🇺🇸',
    profession: 'Astronomer, Astrophysicist & Science Communicator',
    bio: 'Carl Edward Sagan was an American astronomer, planetary scientist, and science communicator. He is famous for his television series and companion book "Cosmos: A Personal Voyage", and for championing the search for extraterrestrial intelligence and scientific wonder.',
    born: '1934',
    birthPlace: 'Brooklyn, New York, USA',
    literaryAchievements: [
      'Pulitzer Prize for General Non-Fiction (1978)',
      'NASA Distinguished Public Service Medal',
      'Public Welfare Medal (National Academy of Sciences)'
    ],
    notableWorks: ['Cosmos', 'Contact', 'Pale Blue Dot', 'The Demon-Haunted World'],
    isClaimed: false,
    isVerified: false,
    followersCount: 1980
  },
  {
    id: 'author-jared-diamond',
    slug: 'jared-diamond',
    name: 'Jared Diamond',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Jared_Diamond_author_academic.jpg',
    nationality: 'American',
    countryFlag: '🇺🇸',
    profession: 'Geographer, Historian & Anthropologist',
    bio: 'Jared Mason Diamond is an American geographer, historian, anthropologist, and professor at UCLA. He is celebrated for his influential study "Guns, Germs, and Steel" (1997), which examined how geographic and environmental factors shaped global history.',
    born: '1937',
    birthPlace: 'Boston, Massachusetts, USA',
    literaryAchievements: [
      'Pulitzer Prize for General Non-Fiction (1998)',
      'U.S. National Medal of Science (1999)',
      'Tyler Prize for Environmental Achievement'
    ],
    notableWorks: ['Guns, Germs, and Steel', 'Collapse: How Societies Choose to Fail or Succeed', 'Upheaval'],
    isClaimed: false,
    isVerified: true,
    followersCount: 520
  },
  {
    id: 'author-bill-bryson',
    slug: 'bill-bryson',
    name: 'Bill Bryson',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/3/35/Neil_MacGregor%2C_Bill_Bryson%2C_Claire_Walker%2C_Huw_Edwards_%2828449155987%29_%28Bryson_cropped%29.jpg',
    nationality: 'American-British',
    countryFlag: '🇺🇸',
    profession: 'Author, Travel Writer & Science Communicator',
    bio: 'William McGuire Bryson is an American-British author of celebrated books on travel, the English language, and science. His bestselling work "A Short History of Nearly Everything" (2003) brought the history of modern science and discovery alive for millions of readers.',
    born: '1951',
    birthPlace: 'Des Moines, Iowa, USA',
    literaryAchievements: [
      'Aventis Prize for Science Books (2004)',
      'Descartes Prize for Science Communication (2005)',
      'Honorary Officer of the Order of the British Empire (OBE)'
    ],
    notableWorks: ['A Short History of Nearly Everything', 'Notes from a Small Island', 'The Body: A Guide for Occupants'],
    isClaimed: false,
    isVerified: true,
    followersCount: 680
  },
  {
    id: 'author-paulo-coelho',
    slug: 'paulo-coelho',
    name: 'Paulo Coelho',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Paulo_Coelho%2C_June_2024.jpg',
    nationality: 'Brazilian',
    countryFlag: '🇧🇷',
    profession: 'Lyricist & Novelist',
    bio: 'Paulo Coelho de Souza is an internationally renowned Brazilian novelist and lyricist. His fable "The Alchemist" has sold hundreds of millions of copies worldwide and holds the Guinness World Record for the most translated book by a living author.',
    born: '1947',
    birthPlace: 'Rio de Janeiro, Brazil',
    literaryAchievements: [
      'Crystal Award (World Economic Forum)',
      'Chevalier de la Légion d\'Honneur (France)',
      'Guinness World Record for Most Translated Book by a Living Author'
    ],
    notableWorks: ['The Alchemist', 'Brida', 'Veronika Decides to Die'],
    websiteUrl: 'https://paulocoelhoblog.com',
    isClaimed: false,
    isVerified: true,
    followersCount: 3100
  },
  {
    id: 'author-susan-cain',
    slug: 'susan-cain',
    name: 'Susan Cain',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/6/61/SusanCainPortrait_250px_20120305.jpg',
    nationality: 'American',
    countryFlag: '🇺🇸',
    profession: 'Author, Lecturer & Advocate',
    bio: 'Susan Cain is an American author and former corporate attorney. Her groundbreaking book "Quiet: The Power of Introverts in a World That Can\'t Stop Talking" spent over seven years on the New York Times bestseller list, fundamentally transforming workplace culture and schools.',
    born: '1968',
    birthPlace: 'New York City, New York, USA',
    literaryAchievements: [
      'New York Times Bestseller for over 7 consecutive years',
      'Goodreads Choice Award for Best Nonfiction',
      'Inc. Magazine Top Thought Leader'
    ],
    notableWorks: [
      'Quiet: The Power of Introverts in a World That Can\'t Stop Talking',
      'Bittersweet: How Sorrow and Longing Make Us Whole'
    ],
    websiteUrl: 'https://susancain.net',
    isClaimed: false,
    isVerified: true,
    followersCount: 840
  },
  {
    id: 'author-coleman-barks-rumi',
    slug: 'coleman-barks-rumi',
    name: 'Coleman Barks & Rumi',
    nationality: 'American / Persian',
    countryFlag: '🇺🇸',
    profession: 'Translators & Mystical Poets',
    bio: 'Jalāl al-Dīn Muḥammad Rūmī was a 13th-century Persian poet, Islamic jurist, and Sufi mystic whose verses have transcended national and cultural boundaries. Coleman Barks is an American poet and emeritus professor whose modern English renderings of Rumi have made him one of the most widely read poets in the world today.',
    born: '1207 / 1937',
    birthPlace: 'Balkh, Khorasan / Chattanooga, Tennessee',
    literaryAchievements: [
      'Pushcart Prize Winner (Coleman Barks)',
      'UNESCO Rumi Medal (2006)'
    ],
    notableWorks: ['The Essential Rumi', 'The Soul of Rumi', 'The Book of Love'],
    isClaimed: false,
    isVerified: false,
    followersCount: 920
  },
  {
    id: 'author-viktor-e-frankl',
    slug: 'viktor-e-frankl',
    name: 'Viktor E. Frankl',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Viktor_Frankl2.jpg',
    nationality: 'Austrian',
    countryFlag: '🇦🇹',
    profession: 'Neurologist, Psychiatrist & Author',
    bio: 'Viktor Emil Frankl was an Austrian neurologist, psychiatrist, and Holocaust survivor. As founder of logotherapy, he argued that humanity’s primary motivation is the search for purpose and meaning. His memoir "Man\'s Search for Meaning" is recognized as one of the most influential books of the twentieth century.',
    born: '1905',
    birthPlace: 'Vienna, Austria-Hungary',
    literaryAchievements: [
      'Oskar Pfister Award (American Psychiatric Association)',
      'Grand Decoration of Honour in Gold (Republic of Austria)',
      'Over 16 million copies in print worldwide'
    ],
    notableWorks: ["Man's Search for Meaning", 'The Will to Meaning', 'The Doctor and the Soul'],
    isClaimed: false,
    isVerified: false,
    followersCount: 1650
  },
  {
    id: 'author-kazuo-ishiguro',
    slug: 'kazuo-ishiguro',
    name: 'Kazuo Ishiguro',
    photo: 'https://upload.wikimedia.org/wikipedia/commons/8/86/MKr377543_Kazuo_Ishiguro_%28A_Pale_View_of_Hills%2C_Cannes_2025%29.jpg',
    nationality: 'British',
    countryFlag: '🇬🇧',
    profession: 'Novelist, Screenwriter & Nobel Laureate',
    bio: 'Sir Kazuo Ishiguro OBE FRSA FRSL is a British novelist, screenwriter, and musician. He was awarded the Nobel Prize in Literature in 2017, praised by the Swedish Academy as a writer who, "in novels of great emotional force, has uncovered the abyss beneath our illusory sense of connection with the world." His acclaimed works include The Remains of the Day, Never Let Me Go, and Klara and the Sun.',
    born: '1954',
    birthPlace: 'Nagasaki, Japan',
    literaryAchievements: [
      'Nobel Prize in Literature (2017)',
      'Booker Prize for Fiction (1989)',
      'Order of the British Empire (OBE, 1995)',
      'Knight Bachelor (2018)'
    ],
    notableWorks: ['The Remains of the Day', 'Never Let Me Go', 'Klara and the Sun'],
    websiteUrl: 'https://www.nobelprize.org/prizes/literature/2017/ishiguro/biographical/',
    isClaimed: false,
    isVerified: true,
    followersCount: 2840
  },
  // ─── Popular Bangladeshi & Bengali Literary Voices ───
  {
    id: 'author-humayun-ahmed',
    slug: 'humayun-ahmed',
    name: 'Humayun Ahmed',
    nativeName: 'হুমায়ূন আহমেদ',
    nativeLanguage: 'bn',
    nationality: 'Bangladeshi',
    countryFlag: '🇧🇩',
    profession: 'Novelist, Playwright & Filmmaker',
    bio: 'Humayun Ahmed was one of the most beloved and influential modern Bangladeshi writers, dramatists, and filmmakers. Through unforgettable characters like Himu and Misir Ali, his clear, witty, and deeply humane prose shaped generations of Bengali readers.',
    born: '1948',
    birthPlace: 'Mohanganj, Netrokona, Bangladesh',
    literaryAchievements: [
      'Ekushey Padak (1994)',
      'Bangla Academy Literary Award (1981)',
      'Bangladesh National Film Award'
    ],
    notableWorks: ['Nondito Noroke', 'Shonkhonil Karagar', 'Himu', 'Deyal', 'Jochona O Jononir Golpo'],
    isClaimed: false,
    isVerified: true,
    followersCount: 4120
  },
  {
    id: 'author-muhammed-zafar-iqbal',
    slug: 'muhammed-zafar-iqbal',
    name: 'Muhammed Zafar Iqbal',
    nativeName: 'মুহম্মদ জাফর ইকবাল',
    nativeLanguage: 'bn',
    nationality: 'Bangladeshi',
    countryFlag: '🇧🇩',
    profession: 'Science Fiction Author, Physicist & Educator',
    bio: 'Muhammed Zafar Iqbal is a Bangladeshi author, physicist, and academic widely admired for pioneering Bengali science fiction and beloved young-adult novels that inspire curiosity, science literacy, and social empathy.',
    born: '1952',
    birthPlace: 'Sylhet, Bangladesh',
    literaryAchievements: [
      'Bangla Academy Literary Award (2004)',
      'Pioneer of Modern Bengali Science Fiction'
    ],
    notableWorks: ['Dipu Number Two', 'Amar Bondhu Rashed', 'Copotronic Sukh Dukho', 'Ami Topu'],
    isClaimed: false,
    isVerified: true,
    followersCount: 2350
  },
  {
    id: 'author-rabindranath-tagore',
    slug: 'rabindranath-tagore',
    name: 'Rabindranath Tagore',
    nativeName: 'রবীন্দ্রনাথ ঠাকুর',
    nativeLanguage: 'bn',
    nationality: 'Bengali / Indian',
    countryFlag: '🇧🇩',
    profession: 'Poet, Novelist, Playwright & Polymath',
    bio: 'Rabindranath Tagore reshaped Bengali literature, music, and art in the late 19th and early 20th centuries. In 1913 he became the first non-European laureate to win the Nobel Prize in Literature for "Gitanjali".',
    born: '1861',
    birthPlace: 'Jorasanko, Kolkata',
    literaryAchievements: [
      'Nobel Prize in Literature (1913)',
      'Author of Bangladesh and India National Anthems'
    ],
    notableWorks: ['Gitanjali', 'Gora', 'Chokher Bali', 'Shesher Kobita', 'Golpoguchho'],
    isClaimed: false,
    isVerified: true,
    followersCount: 3890
  },
  {
    id: 'author-kazi-nazrul-islam',
    slug: 'kazi-nazrul-islam',
    name: 'Kazi Nazrul Islam',
    nativeName: 'কাজী নজরুল ইসলাম',
    nativeLanguage: 'bn',
    nationality: 'Bangladeshi',
    countryFlag: '🇧🇩',
    profession: 'National Poet of Bangladesh, Essayist & Musician',
    bio: 'Known as Bidrohi Kobi (The Rebel Poet), Kazi Nazrul Islam is Bangladesh’s national poet whose fearless verse, short stories, and thousands of Nazrul Geeti songs championed equality, anti-colonial resistance, and spiritual humanism.',
    born: '1899',
    birthPlace: 'Churulia, Bengal',
    literaryAchievements: [
      'National Poet of Bangladesh',
      'Ekushey Padak (1976)'
    ],
    notableWorks: ['Agnibeena', 'Bidrohi', 'Bisher Banshi', 'Mrityukshuda'],
    isClaimed: false,
    isVerified: true,
    followersCount: 2940
  },
  {
    id: 'author-jahanara-imam',
    slug: 'jahanara-imam',
    name: 'Jahanara Imam',
    nativeName: 'জাহানারা ইমাম',
    nativeLanguage: 'bn',
    nationality: 'Bangladeshi',
    countryFlag: '🇧🇩',
    profession: 'Writer, Educator & Civic Activist',
    bio: 'Jahanara Imam was a Bangladeshi writer and educator revered as Shaheed Janani. Her classic Liberation War diary "Ekattorer Dingulee" stands as one of the most moving historical memoirs in Bengali literature.',
    born: '1929',
    birthPlace: 'Sundarpur, Murshidabad',
    literaryAchievements: [
      'Bangla Academy Literary Award (1991)',
      'Independence Award (1997)'
    ],
    notableWorks: ['Ekattorer Dingulee', 'Gajikochhop', 'Onyo Jibon'],
    isClaimed: false,
    isVerified: true,
    followersCount: 1580
  },
  {
    id: 'author-sarat-chandra-chattopadhyay',
    slug: 'sarat-chandra-chattopadhyay',
    name: 'Sarat Chandra Chattopadhyay',
    nativeName: 'শরৎচন্দ্র চট্টোপাধ্যায়',
    nativeLanguage: 'bn',
    nationality: 'Bengali / Indian',
    countryFlag: '🇮🇳',
    profession: 'Novelist & Short Story Writer',
    bio: 'Sarat Chandra Chattopadhyay was one of the most widely translated and read Bengali novelists of the early twentieth century, celebrated for compassionate portraits of everyday village and family life.',
    born: '1876',
    birthPlace: 'Debanandapur, Hooghly',
    literaryAchievements: [
      'Jagattarini Gold Medal (University of Calcutta, 1923)',
      'D.Litt., University of Dhaka (1936)'
    ],
    notableWorks: ['Devdas', 'Srikanta', 'Pather Dabi', 'Parineeta'],
    isClaimed: false,
    isVerified: true,
    followersCount: 2140
  },
  {
    id: 'author-bibhutibhushan-bandyopadhyay',
    slug: 'bibhutibhushan-bandyopadhyay',
    name: 'Bibhutibhushan Bandyopadhyay',
    nativeName: 'বিভূতিভূষণ বন্দ্যোপাধ্যায়',
    nativeLanguage: 'bn',
    nationality: 'Bengali / Indian',
    countryFlag: '🇮🇳',
    profession: 'Novelist & Short Story Writer',
    bio: 'Bibhutibhushan Bandyopadhyay was an acclaimed Bengali novelist whose lyrical storytelling about rural Bengal—most famously the "Apu" novels—inspired Satyajit Ray’s landmark Apu Trilogy.',
    born: '1894',
    birthPlace: 'Muraripur, Bengal',
    literaryAchievements: [
      'Rabindra Puraskar (1951)'
    ],
    notableWorks: ['Pather Panchali', 'Aparajito', 'Aranyak', 'Chander Pahar'],
    isClaimed: false,
    isVerified: true,
    followersCount: 1890
  }
];

/**
 * Unicode NFC normalization + whitespace/case normalization so keyboard differences
 * (e.g. Bangla precomposed vs decomposed characters) always compare cleanly.
 */
export function normalizeAuthorText(value?: string): string {
  if (!value) return '';
  return value.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Deterministic non-empty hash fallback for unlisted non-Latin names so distinct
 * authors in Bangla/Chinese/Arabic never collide on an empty "" slug.
 */
function hashUnicodeName(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Normalizes author names into URL-safe ASCII slugs.
 * Resolves known bilingual authors (Bangla/native or English) to their unified English slug,
 * and avoids returning an empty string for unlisted non-Latin scripts.
 */
export function generateAuthorSlug(name: string): string {
  if (!name || !name.trim()) return 'unknown-author';

  const normalizedInput = normalizeAuthorText(name);
  const directKnown = initialAuthors.find(
    (a) =>
      normalizeAuthorText(a.name) === normalizedInput ||
      (a.nativeName && normalizeAuthorText(a.nativeName) === normalizedInput) ||
      (a.penName && normalizeAuthorText(a.penName) === normalizedInput) ||
      a.slug.toLowerCase() === normalizedInput
  );
  if (directKnown) return directKnown.slug;

  const asciiSlug = normalizedInput
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (asciiSlug) return asciiSlug;
  return `u-${hashUnicodeName(normalizedInput)}`;
}

/**
 * Checks whether an Author record matches a raw name, nativeName, penName, id, or slug.
 */
export function matchesAuthorIdentifier(author: Author, identifier: string): boolean {
  const normTarget = normalizeAuthorText(identifier);
  if (!normTarget) return false;

  if (
    normalizeAuthorText(author.id) === normTarget ||
    normalizeAuthorText(author.slug) === normTarget ||
    normalizeAuthorText(author.name) === normTarget ||
    (author.nativeName && normalizeAuthorText(author.nativeName) === normTarget) ||
    (author.penName && normalizeAuthorText(author.penName) === normTarget)
  ) {
    return true;
  }

  const targetSlug = generateAuthorSlug(identifier);
  if (targetSlug && targetSlug !== 'unknown-author' && author.slug.toLowerCase() === targetSlug) {
    return true;
  }

  return false;
}

/**
 * Checks whether an Author matches a search query in either English or original script.
 */
export function authorMatchesSearch(author: Author, query: string): boolean {
  const q = normalizeAuthorText(query);
  if (!q) return true;

  return Boolean(
    normalizeAuthorText(author.name).includes(q) ||
      (author.nativeName && normalizeAuthorText(author.nativeName).includes(q)) ||
      (author.penName && normalizeAuthorText(author.penName).includes(q)) ||
      normalizeAuthorText(author.profession).includes(q) ||
      normalizeAuthorText(author.nationality).includes(q) ||
      (author.notableWorks || []).some((w) => normalizeAuthorText(w).includes(q))
  );
}

/**
 * Selective native-name display rule for browse/grid cards:
 * - Always show Bangla native names cleanly alongside English for Bangladeshi/Bengali authors.
 * - For other scripts (Korean, Hebrew, Japanese, Chinese), keep cards English-only
 *   unless the user's current search matches the native name.
 */
export function getCardNativeName(author: Pick<Author, 'nativeName' | 'nativeLanguage'>, searchQuery?: string): string | undefined {
  if (!author.nativeName) return undefined;
  if (author.nativeLanguage === 'bn') return author.nativeName;
  if (searchQuery && normalizeAuthorText(author.nativeName).includes(normalizeAuthorText(searchQuery))) {
    return author.nativeName;
  }
  return undefined;
}

/**
 * Retrieves all registered authors.
 */
export function getAllAuthors(): Author[] {
  return initialAuthors;
}

/**
 * Finds an author by slug or ID across the supplied (or initial) author list.
 */
export function getAuthorBySlug(slug: string, authorPool: Author[] = initialAuthors): Author | undefined {
  if (!slug) return undefined;
  return authorPool.find((a) => matchesAuthorIdentifier(a, slug));
}

/**
 * Finds an author by universal English name, native script name, or pen name (NFC-normalized).
 */
export function getAuthorByName(name: string, authorPool: Author[] = initialAuthors): Author | undefined {
  if (!name) return undefined;
  return authorPool.find((a) => matchesAuthorIdentifier(a, name));
}

/**
 * Gets or dynamically creates an author profile for an author who may not be in the initial dataset.
 * Guarantees any book author resolves cleanly without empty-slug collisions.
 */
export function getOrCreateAuthor(
  name: string,
  fallbackCountry?: string,
  authorPool: Author[] = initialAuthors
): Author {
  const existing = getAuthorByName(name, authorPool) || getAuthorBySlug(generateAuthorSlug(name), authorPool);
  if (existing) {
    if (fallbackCountry && !existing.nationality) {
      return { ...existing, nationality: fallbackCountry };
    }
    return existing;
  }

  const cleanName = (name || 'Unknown Author').normalize('NFC').trim();
  const slug = generateAuthorSlug(cleanName);
  return {
    id: `author-${slug}`,
    slug,
    name: cleanName,
    nationality: fallbackCountry || undefined,
    profession: 'Author',
    bio: undefined,
    isClaimed: false,
    isVerified: false,
    followersCount: 0
  };
}

/**
 * Filters community books belonging to an author (matching authorId, English name, or nativeName).
 */
export function getBooksByAuthor(
  books: Book[],
  authorIdentifier: string,
  authorPool: Author[] = initialAuthors
): Book[] {
  if (!books || !authorIdentifier) return [];
  const targetAuthor =
    getAuthorBySlug(authorIdentifier, authorPool) || getAuthorByName(authorIdentifier, authorPool);
  const normalizedSlug = targetAuthor ? targetAuthor.slug : generateAuthorSlug(authorIdentifier);
  const normId = normalizeAuthorText(authorIdentifier);

  return books.filter((book) => {
    if (!isPublicDiscoveryBook(book)) return false;
    if (
      book.authorId &&
      (normalizeAuthorText(book.authorId) === normId ||
        normalizeAuthorText(book.authorId) === normalizeAuthorText(normalizedSlug) ||
        (targetAuthor && normalizeAuthorText(book.authorId) === normalizeAuthorText(targetAuthor.id)))
    ) {
      return true;
    }
    if (targetAuthor) {
      return matchesAuthorIdentifier(targetAuthor, book.author);
    }
    return generateAuthorSlug(book.author) === normalizedSlug || normalizeAuthorText(book.author) === normId;
  });
}

/**
 * Returns unique books by an author, deduplicating physical copies by title or catalogId.
 */
export function getUniqueCatalogBooksByAuthor(
  books: Book[],
  authorIdentifier: string,
  authorPool: Author[] = initialAuthors
): Book[] {
  const allAuthorBooks = getBooksByAuthor(books, authorIdentifier, authorPool);
  const seenTitles = new Set<string>();
  const uniqueBooks: Book[] = [];

  for (const book of allAuthorBooks) {
    const key = normalizeAuthorText(book.catalogId || book.title);
    if (!seenTitles.has(key)) {
      seenTitles.add(key);
      uniqueBooks.push(book);
    }
  }

  return uniqueBooks;
}

-- Fix UPDATE RLS policy so signed-in users can claim unclaimed seeded authors,
-- and seed all 23 canonical BookCircle directory authors into public.writer_profiles.
-- Safe and idempotent to run multiple times in Supabase SQL Editor.

drop policy if exists "Users can update own writer profile" on public.writer_profiles;
create policy "Users can update own writer profile"
  on public.writer_profiles for update
  using (
    auth.uid() is not null
    and (auth.uid() = user_id or (is_claimed = false and user_id is null))
  )
  with check (auth.uid() is not null and auth.uid() = user_id);

insert into public.writer_profiles (
  id, slug, user_id, name, native_name, profession, photo, nationality,
  country_flag, born, birth_place, bio, website_url,
  literary_achievements, notable_works, is_claimed, is_verified, followers_count
)
values
  (
    'author-arundhati-roy', 'arundhati-roy', null, 'Arundhati Roy', null,
    'Novelist, Essayist & Human Rights Activist',
    'https://upload.wikimedia.org/wikipedia/commons/7/7b/Arundhati_Roy_W.jpg',
    'Indian', '🇮🇳', '1961', 'Shillong, Meghalaya, India',
    'Suzanna Arundhati Roy is an Indian author best known for her debut novel "The God of Small Things", which won the Man Booker Prize for Fiction in 1997 and became the biggest-selling book by a non-expatriate Indian author. She is also a widely respected political essayist and campaigner for environmental protection and social justice.',
    'https://www.penguinrandomhouse.com/authors/26252/arundhati-roy',
    '["Man Booker Prize for Fiction (1997)","Sydney Peace Prize (2004)","Norman Mailer Prize for Lifetime Achievement (2011)","European Essay Prize (2023)"]'::jsonb,
    '["The God of Small Things","The Ministry of Utmost Happiness","Azadi: Freedom. Fascism. Fiction."]'::jsonb,
    false, true, 1420
  ),
  (
    'author-erin-morgenstern', 'erin-morgenstern', null, 'Erin Morgenstern', null,
    'Novelist & Multimedia Artist',
    'https://upload.wikimedia.org/wikipedia/commons/1/15/Erin_morgenstern_2011.jpg',
    'American', '🇺🇸', '1978', 'Marshfield, Massachusetts, USA',
    'Erin Morgenstern is an American author and multimedia artist. She is best known for "The Night Circus", her mesmerizing debut novel published in 2011 that spent weeks on the New York Times bestseller list and won the American Library Association Alex Award. Her lush, atmospheric prose has captivated readers across the world.',
    'https://erinmorgenstern.com',
    '["Alex Award (American Library Association, 2012)","Locus Award for Best First Novel Nominee","Mythopoeic Fantasy Award Finalist"]'::jsonb,
    '["The Night Circus","The Starless Sea"]'::jsonb,
    false, true, 890
  ),
  (
    'author-richard-powers', 'richard-powers', null, 'Richard Powers', null,
    'Novelist & MacArthur Fellow',
    'https://upload.wikimedia.org/wikipedia/commons/8/8f/Richard_Powers_%28author%29.jpg',
    'American', '🇺🇸', '1957', 'Evanston, Illinois, USA',
    'Richard Powers is an American novelist whose twelve novels explore the effects of modern science and technology on human consciousness and the natural world. His 2018 novel "The Overstory" won the Pulitzer Prize for Fiction and was shortlisted for the Man Booker Prize.',
    null,
    '["Pulitzer Prize for Fiction (2019)","National Book Award for Fiction (2006)","MacArthur Fellowship (\"Genius Grant\", 1989)"]'::jsonb,
    '["The Overstory","The Echo Maker","Bewilderment"]'::jsonb,
    false, true, 650
  ),
  (
    'author-min-jin-lee', 'min-jin-lee', null, 'Min Jin Lee', null,
    'Novelist, Essayist & Journalist',
    'https://upload.wikimedia.org/wikipedia/commons/b/bc/Min_Jin_Lee_Headshot.jpg',
    'Korean-American', '🇰🇷', '1968', 'Seoul, South Korea',
    'Min Jin Lee is a Korean-American author and journalist based in New York. Her epic historical saga "Pachinko" was a finalist for the National Book Award for Fiction, a New York Times Top 10 Book of the Year, and the basis for an acclaimed television series.',
    'https://www.minjinlee.com',
    '["National Book Award Finalist (2017)","Medici Book Club Prize","Guggenheim Fellowship (2022)"]'::jsonb,
    '["Pachinko","Free Food for Millionaires"]'::jsonb,
    false, true, 1120
  ),
  (
    'author-john-williams', 'john-williams', null, 'John Williams', null,
    'Novelist, Poet & Academic', null,
    'American', '🇺🇸', '1922', 'Clarksville, Texas, USA',
    'John Edward Williams was an American author, editor, and professor of English. He is celebrated for his novel "Stoner" (1965), which achieved massive international rediscovery decades after publication as a quietly devastating masterpiece, and "Augustus" (1972), which won the U.S. National Book Award.',
    null,
    '["U.S. National Book Award for Fiction (1973)","Rockefeller Foundation Fellowship"]'::jsonb,
    '["Stoner","Augustus","Butcher''s Crossing"]'::jsonb,
    false, false, 430
  ),
  (
    'author-cho-nam-joo', 'cho-nam-joo', null, 'Cho Nam-Joo', '조남주',
    'Novelist & Scriptwriter', null,
    'South Korean', '🇰🇷', '1978', 'Seoul, South Korea',
    'Cho Nam-Joo is a South Korean novelist and former television scriptwriter. Her groundbreaking novel "Kim Jiyoung, Born 1982" sold over two million copies globally and sparked widespread conversation about gender equality across East Asia and internationally.',
    null,
    '["Today''s Writer Award (2017)","International Booker Prize Longlist (2020)"]'::jsonb,
    '["Kim Jiyoung, Born 1982","Saha"]'::jsonb,
    false, true, 760
  ),
  (
    'author-mario-puzo', 'mario-puzo', null, 'Mario Puzo', null,
    'Novelist, Screenwriter & Journalist',
    'https://upload.wikimedia.org/wikipedia/commons/4/48/Mario_Puzo_1972_%28cropped%29.jpg',
    'American', '🇺🇸', '1920', 'Hell''s Kitchen, New York City, USA',
    'Mario Gianluigi Puzo was an American author, screenwriter, and journalist. He is best known for his crime novels about the Italian-American Mafia, particularly "The Godfather" (1969), which he co-adapted into Francis Ford Coppola''s Academy Award-winning film trilogy.',
    null,
    '["Academy Award for Best Adapted Screenplay (1972, 1974)","Golden Globe Award for Best Screenplay (1972)"]'::jsonb,
    '["The Godfather","The Sicilian","The Last Don"]'::jsonb,
    false, false, 580
  ),
  (
    'author-yuval-noah-harari', 'yuval-noah-harari', null, 'Yuval Noah Harari', 'יובל נח הררי',
    'Historian, Philosopher & Public Intellectual',
    'https://upload.wikimedia.org/wikipedia/commons/5/58/MKr364751_Yuval_Noah_Harari_%28Frankfurter_Buchmesse_2024%29.jpg',
    'Israeli', '🇮🇱', '1976', 'Kiryat Ata, Israel',
    'Yuval Noah Harari is an Israeli historian and professor in the Department of History at the Hebrew University of Jerusalem. He is the author of international bestsellers including "Sapiens: A Brief History of Humankind", "Homo Deus", and "Nexus", with over 45 million books sold in 65 languages.',
    'https://www.ynharari.com',
    '["Polonsky Prize for Creativity and Originality (2009, 2012)","Foreign Policy Top 100 Global Thinkers"]'::jsonb,
    '["Sapiens: A Brief History of Humankind","Homo Deus","21 Lessons for the 21st Century"]'::jsonb,
    false, true, 2850
  ),
  (
    'author-carl-sagan', 'carl-sagan', null, 'Carl Sagan', null,
    'Astronomer, Astrophysicist & Science Communicator',
    'https://upload.wikimedia.org/wikipedia/commons/b/be/Carl_Sagan_Planetary_Society.JPG',
    'American', '🇺🇸', '1934', 'Brooklyn, New York, USA',
    'Carl Edward Sagan was an American astronomer, planetary scientist, and science communicator. He is famous for his television series and companion book "Cosmos: A Personal Voyage", and for championing the search for extraterrestrial intelligence and scientific wonder.',
    null,
    '["Pulitzer Prize for General Non-Fiction (1978)","NASA Distinguished Public Service Medal","Public Welfare Medal (National Academy of Sciences)"]'::jsonb,
    '["Cosmos","Contact","Pale Blue Dot","The Demon-Haunted World"]'::jsonb,
    false, false, 1980
  ),
  (
    'author-jared-diamond', 'jared-diamond', null, 'Jared Diamond', null,
    'Geographer, Historian & Anthropologist',
    'https://upload.wikimedia.org/wikipedia/commons/7/79/Jared_Diamond_author_academic.jpg',
    'American', '🇺🇸', '1937', 'Boston, Massachusetts, USA',
    'Jared Mason Diamond is an American geographer, historian, anthropologist, and professor at UCLA. He is celebrated for his influential study "Guns, Germs, and Steel" (1997), which examined how geographic and environmental factors shaped global history.',
    null,
    '["Pulitzer Prize for General Non-Fiction (1998)","U.S. National Medal of Science (1999)","Tyler Prize for Environmental Achievement"]'::jsonb,
    '["Guns, Germs, and Steel","Collapse: How Societies Choose to Fail or Succeed","Upheaval"]'::jsonb,
    false, true, 520
  ),
  (
    'author-bill-bryson', 'bill-bryson', null, 'Bill Bryson', null,
    'Author, Travel Writer & Science Communicator',
    'https://upload.wikimedia.org/wikipedia/commons/3/35/Neil_MacGregor%2C_Bill_Bryson%2C_Claire_Walker%2C_Huw_Edwards_%2828449155987%29_%28Bryson_cropped%29.jpg',
    'American-British', '🇺🇸', '1951', 'Des Moines, Iowa, USA',
    'William McGuire Bryson is an American-British author of celebrated books on travel, the English language, and science. His bestselling work "A Short History of Nearly Everything" (2003) brought the history of modern science and discovery alive for millions of readers.',
    null,
    '["Aventis Prize for Science Books (2004)","Descartes Prize for Science Communication (2005)","Honorary Officer of the Order of the British Empire (OBE)"]'::jsonb,
    '["A Short History of Nearly Everything","Notes from a Small Island","The Body: A Guide for Occupants"]'::jsonb,
    false, true, 680
  ),
  (
    'author-paulo-coelho', 'paulo-coelho', null, 'Paulo Coelho', null,
    'Lyricist & Novelist',
    'https://upload.wikimedia.org/wikipedia/commons/0/02/Paulo_Coelho%2C_June_2024.jpg',
    'Brazilian', '🇧🇷', '1947', 'Rio de Janeiro, Brazil',
    'Paulo Coelho de Souza is an internationally renowned Brazilian novelist and lyricist. His fable "The Alchemist" has sold hundreds of millions of copies worldwide and holds the Guinness World Record for the most translated book by a living author.',
    'https://paulocoelhoblog.com',
    '["Crystal Award (World Economic Forum)","Chevalier de la Légion d''Honneur (France)","Guinness World Record for Most Translated Book by a Living Author"]'::jsonb,
    '["The Alchemist","Brida","Veronika Decides to Die"]'::jsonb,
    false, true, 3100
  ),
  (
    'author-susan-cain', 'susan-cain', null, 'Susan Cain', null,
    'Author, Lecturer & Advocate',
    'https://upload.wikimedia.org/wikipedia/commons/6/61/SusanCainPortrait_250px_20120305.jpg',
    'American', '🇺🇸', '1968', 'New York City, New York, USA',
    'Susan Cain is an American author and former corporate attorney. Her groundbreaking book "Quiet: The Power of Introverts in a World That Can''t Stop Talking" spent over seven years on the New York Times bestseller list, fundamentally transforming workplace culture and schools.',
    'https://susancain.net',
    '["New York Times Bestseller for over 7 consecutive years","Goodreads Choice Award for Best Nonfiction","Inc. Magazine Top Thought Leader"]'::jsonb,
    '["Quiet: The Power of Introverts in a World That Can''t Stop Talking","Bittersweet: How Sorrow and Longing Make Us Whole"]'::jsonb,
    false, true, 840
  ),
  (
    'author-coleman-barks-rumi', 'coleman-barks-rumi', null, 'Coleman Barks & Rumi', null,
    'Translators & Mystical Poets', null,
    'American / Persian', '🇺🇸', '1207 / 1937', 'Balkh, Khorasan / Chattanooga, Tennessee',
    'Jalāl al-Dīn Muḥammad Rūmī was a 13th-century Persian poet, Islamic jurist, and Sufi mystic whose verses have transcended national and cultural boundaries. Coleman Barks is an American poet and emeritus professor whose modern English renderings of Rumi have made him one of the most widely read poets in the world today.',
    null,
    '["Pushcart Prize Winner (Coleman Barks)","UNESCO Rumi Medal (2006)"]'::jsonb,
    '["The Essential Rumi","The Soul of Rumi","The Book of Love"]'::jsonb,
    false, false, 920
  ),
  (
    'author-viktor-e-frankl', 'viktor-e-frankl', null, 'Viktor E. Frankl', null,
    'Neurologist, Psychiatrist & Author',
    'https://upload.wikimedia.org/wikipedia/commons/f/fe/Viktor_Frankl2.jpg',
    'Austrian', '🇦🇹', '1905', 'Vienna, Austria-Hungary',
    'Viktor Emil Frankl was an Austrian neurologist, psychiatrist, and Holocaust survivor. As founder of logotherapy, he argued that humanity’s primary motivation is the search for purpose and meaning. His memoir "Man''s Search for Meaning" is recognized as one of the most influential books of the twentieth century.',
    null,
    '["Oskar Pfister Award (American Psychiatric Association)","Grand Decoration of Honour in Gold (Republic of Austria)","Over 16 million copies in print worldwide"]'::jsonb,
    '["Man''s Search for Meaning","The Will to Meaning","The Doctor and the Soul"]'::jsonb,
    false, false, 1650
  ),
  (
    'author-kazuo-ishiguro', 'kazuo-ishiguro', null, 'Kazuo Ishiguro', null,
    'Novelist, Screenwriter & Nobel Laureate',
    'https://upload.wikimedia.org/wikipedia/commons/8/86/MKr377543_Kazuo_Ishiguro_%28A_Pale_View_of_Hills%2C_Cannes_2025%29.jpg',
    'British', '🇬🇧', '1954', 'Nagasaki, Japan',
    'Sir Kazuo Ishiguro OBE FRSA FRSL is a British novelist, screenwriter, and musician. He was awarded the Nobel Prize in Literature in 2017, praised by the Swedish Academy as a writer who, "in novels of great emotional force, has uncovered the abyss beneath our illusory sense of connection with the world." His acclaimed works include The Remains of the Day, Never Let Me Go, and Klara and the Sun.',
    'https://www.nobelprize.org/prizes/literature/2017/ishiguro/biographical/',
    '["Nobel Prize in Literature (2017)","Booker Prize for Fiction (1989)","Order of the British Empire (OBE, 1995)","Knight Bachelor (2018)"]'::jsonb,
    '["The Remains of the Day","Never Let Me Go","Klara and the Sun"]'::jsonb,
    false, true, 2840
  ),
  (
    'author-humayun-ahmed', 'humayun-ahmed', null, 'Humayun Ahmed', 'হুমায়ূন আহমেদ',
    'Novelist, Playwright & Filmmaker', null,
    'Bangladeshi', '🇧🇩', '1948', 'Mohanganj, Netrokona, Bangladesh',
    'Humayun Ahmed was one of the most beloved and influential modern Bangladeshi writers, dramatists, and filmmakers. Through unforgettable characters like Himu and Misir Ali, his clear, witty, and deeply humane prose shaped generations of Bengali readers.',
    null,
    '["Ekushey Padak (1994)","Bangla Academy Literary Award (1981)","Bangladesh National Film Award"]'::jsonb,
    '["Nondito Noroke","Shonkhonil Karagar","Himu","Deyal","Jochona O Jononir Golpo"]'::jsonb,
    false, true, 4120
  ),
  (
    'author-muhammed-zafar-iqbal', 'muhammed-zafar-iqbal', null, 'Muhammed Zafar Iqbal', 'মুহম্মদ জাফর ইকবাল',
    'Science Fiction Author, Physicist & Educator', null,
    'Bangladeshi', '🇧🇩', '1952', 'Sylhet, Bangladesh',
    'Muhammed Zafar Iqbal is a Bangladeshi author, physicist, and academic widely admired for pioneering Bengali science fiction and beloved young-adult novels that inspire curiosity, science literacy, and social empathy.',
    null,
    '["Bangla Academy Literary Award (2004)","Pioneer of Modern Bengali Science Fiction"]'::jsonb,
    '["Dipu Number Two","Amar Bondhu Rashed","Copotronic Sukh Dukho","Ami Topu"]'::jsonb,
    false, true, 2350
  ),
  (
    'author-rabindranath-tagore', 'rabindranath-tagore', null, 'Rabindranath Tagore', 'রবীন্দ্রনাথ ঠাকুর',
    'Poet, Novelist, Playwright & Polymath', null,
    'Bengali / Indian', '🇧🇩', '1861', 'Jorasanko, Kolkata',
    'Rabindranath Tagore reshaped Bengali literature, music, and art in the late 19th and early 20th centuries. In 1913 he became the first non-European laureate to win the Nobel Prize in Literature for "Gitanjali".',
    null,
    '["Nobel Prize in Literature (1913)","Author of Bangladesh and India National Anthems"]'::jsonb,
    '["Gitanjali","Gora","Chokher Bali","Shesher Kobita","Golpoguchho"]'::jsonb,
    false, true, 3890
  ),
  (
    'author-kazi-nazrul-islam', 'kazi-nazrul-islam', null, 'Kazi Nazrul Islam', 'কাজী নজরুল ইসলাম',
    'National Poet of Bangladesh, Essayist & Musician', null,
    'Bangladeshi', '🇧🇩', '1899', 'Churulia, Bengal',
    'Known as Bidrohi Kobi (The Rebel Poet), Kazi Nazrul Islam is Bangladesh’s national poet whose fearless verse, short stories, and thousands of Nazrul Geeti songs championed equality, anti-colonial resistance, and spiritual humanism.',
    null,
    '["National Poet of Bangladesh","Ekushey Padak (1976)"]'::jsonb,
    '["Agnibeena","Bidrohi","Bisher Banshi","Mrityukshuda"]'::jsonb,
    false, true, 2940
  ),
  (
    'author-jahanara-imam', 'jahanara-imam', null, 'Jahanara Imam', 'জাহানারা ইমাম',
    'Writer, Educator & Civic Activist', null,
    'Bangladeshi', '🇧🇩', '1929', 'Sundarpur, Murshidabad',
    'Jahanara Imam was a Bangladeshi writer and educator revered as Shaheed Janani. Her classic Liberation War diary "Ekattorer Dingulee" stands as one of the most moving historical memoirs in Bengali literature.',
    null,
    '["Bangla Academy Literary Award (1991)","Independence Award (1997)"]'::jsonb,
    '["Ekattorer Dingulee","Gajikochhop","Onyo Jibon"]'::jsonb,
    false, true, 1580
  ),
  (
    'author-sarat-chandra-chattopadhyay', 'sarat-chandra-chattopadhyay', null, 'Sarat Chandra Chattopadhyay', 'শরৎচন্দ্র চট্টোপাধ্যায়',
    'Novelist & Short Story Writer', null,
    'Bengali / Indian', '🇮🇳', '1876', 'Debanandapur, Hooghly',
    'Sarat Chandra Chattopadhyay was one of the most widely translated and read Bengali novelists of the early twentieth century, celebrated for compassionate portraits of everyday village and family life.',
    null,
    '["Jagattarini Gold Medal (University of Calcutta, 1923)","D.Litt., University of Dhaka (1936)"]'::jsonb,
    '["Devdas","Srikanta","Pather Dabi","Parineeta"]'::jsonb,
    false, true, 2140
  ),
  (
    'author-bibhutibhushan-bandyopadhyay', 'bibhutibhushan-bandyopadhyay', null, 'Bibhutibhushan Bandyopadhyay', 'বিভূতিভূষণ বন্দ্যোপাধ্যায়',
    'Novelist & Short Story Writer', null,
    'Bengali / Indian', '🇮🇳', '1894', 'Muraripur, Bengal',
    'Bibhutibhushan Bandyopadhyay was an acclaimed Bengali novelist whose lyrical storytelling about rural Bengal—most famously the "Apu" novels—inspired Satyajit Ray’s landmark Apu Trilogy.',
    null,
    '["Rabindra Puraskar (1951)"]'::jsonb,
    '["Pather Panchali","Aparajito","Aranyak","Chander Pahar"]'::jsonb,
    false, true, 1890
  )
on conflict (id) do nothing;

-- Refresh PostgREST schema cache
notify pgrst, 'reload schema';

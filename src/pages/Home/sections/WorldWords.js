/**
 * Little lines about books and reading, in the world's languages.
 * Shown in a loose, hand-placed ring around the hero bouquet on large screens.
 * `at` is the centre of each line (x/y as % of the art column) and its tilt in
 * degrees; `mobile` lines also show on phones.
 */
export const WORLD_WORDS = [
  { text: 'Tolle, lege.', lang: 'la', language: 'Latina', meaning: 'Take up and read.', at: { x: 8, y: 4.8, r: -10 }, mobile: true },
  { text: 'Varje bok är en dörr.', lang: 'sv', language: 'Svenska', meaning: 'Every book is a door.', at: { x: 29, y: 5.1, r: 8 } },
  { text: 'Bücher sind Gärten für die Seele.', lang: 'de', language: 'Deutsch', meaning: 'Books are gardens for the soul.', at: { x: 85.2, y: 7.2, r: -8 }, mobile: true },
  { text: '开卷有益', lang: 'zh', language: '中文', meaning: 'Opening a book always brings something good.', at: { x: 61.4, y: 20.2, r: -9 }, big: true, mobile: true },
  { text: 'Membaca membuka cakrawala.', lang: 'id', language: 'Bahasa Indonesia', meaning: 'Reading opens new horizons.', at: { x: 12.8, y: 16.8, r: 7 } },
  { text: 'Κάθε βιβλίο είναι ένα ταξίδι.', lang: 'el', language: 'Ελληνικά', meaning: 'Every book is a journey.', at: { x: 54.8, y: 6.1, r: -6 } },
  { text: 'Een boek is een tuin vol woorden.', lang: 'nl', language: 'Nederlands', meaning: 'A book is a garden full of words.', at: { x: 38.6, y: 18.6, r: 4 } },

  { text: 'En cada libro florece un mundo.', lang: 'es', language: 'Español', meaning: 'In every book, a world blooms.', at: { x: 13, y: 29.5, r: -3 }, mobile: true },
  { text: 'किताबें दुनिया की खिड़कियाँ हैं', lang: 'hi', language: 'हिन्दी', meaning: 'Books are windows to the world.', at: { x: 11, y: 41.5, r: -4 }, mobile: true },
  { text: 'Lire, c’est rêver les yeux ouverts.', lang: 'fr', language: 'Français', meaning: 'To read is to dream with open eyes.', at: { x: 11.4, y: 53.5, r: 6 }, mobile: true },
  { text: 'Kitap, kalbin bahçesidir.', lang: 'tr', language: 'Türkçe', meaning: 'A book is the garden of the heart.', at: { x: 14, y: 64.9, r: -6 } },
  { text: 'Kitabu ni rafiki asiyekuacha.', lang: 'sw', language: 'Kiswahili', meaning: 'A book is a friend who never leaves you.', at: { x: 16.6, y: 76.1, r: 5 } },

  { text: 'Leggere è viaggiare senza muoversi.', lang: 'it', language: 'Italiano', meaning: 'Reading is travelling without moving.', at: { x: 86.2, y: 33.2, r: 5 }, mobile: true },
  { text: '책 속에 길이 있다', lang: 'ko', language: '한국어', meaning: 'There is a path inside books.', at: { x: 90.3, y: 44.4, r: 6 }, mobile: true },
  { text: '本の中に、もうひとつの世界', lang: 'ja', language: '日本語', meaning: 'Inside a book, another world.', at: { x: 84, y: 21.3, r: 3 }, mobile: true },
  { text: 'کتاب، یار مهربان', lang: 'fa', dir: 'rtl', language: 'فارسی', meaning: 'A book, the kindest companion.', at: { x: 89, y: 53.7, r: -7 } },
  { text: 'Kto czyta, nigdy nie jest sam.', lang: 'pl', language: 'Polski', meaning: 'Whoever reads is never alone.', at: { x: 84.1, y: 73.4, r: -4 } },

  { text: 'Quem lê, vive mil vidas.', lang: 'pt', language: 'Português', meaning: 'Whoever reads lives a thousand lives.', at: { x: 14.5, y: 88.3, r: -8 }, mobile: true },
  { text: 'В каждой книге — целая вселенная.', lang: 'ru', language: 'Русский', meaning: 'In every book, a whole universe.', at: { x: 50, y: 73.1, r: -5 }, mobile: true },
  { text: 'ספר הוא חבר נאמן', lang: 'he', dir: 'rtl', language: 'עברית', meaning: 'A book is a loyal friend.', at: { x: 87.2, y: 63, r: 10 } },
  { text: 'புத்தகம் ஒரு அறிவுத் தோட்டம்', lang: 'ta', language: 'தமிழ்', meaning: 'A book is a garden of knowledge.', at: { x: 40.7, y: 88.8, r: 4 } },
  { text: 'Sách là ngọn đèn soi đường.', lang: 'vi', language: 'Tiếng Việt', meaning: 'Books are a lamp that lights the way.', at: { x: 67.2, y: 85.5, r: 7 } },
  { text: 'خير جليس في الزمان كتاب', lang: 'ar', dir: 'rtl', language: 'العربية', meaning: 'The best companion in any age is a book.', at: { x: 81, y: 95.7, r: -3 }, nowrap: true, mobile: true },
]

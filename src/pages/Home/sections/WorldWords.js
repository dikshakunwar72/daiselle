/**
 * Little lines about books and reading, in the world's languages.
 * Shown floating around the hero bouquet. `pos` places each one on large
 * screens (percentages of the art column); `mobile` lines also show on phones.
 */
export const WORLD_WORDS = [
  // top rows
  { text: 'Tolle, lege.', lang: 'la', language: 'Latina', meaning: 'Take up and read.', pos: { top: '0%', left: '0%' }, mobile: true },
  { text: 'Varje bok är en dörr.', lang: 'sv', language: 'Svenska', meaning: 'Every book is a door.', pos: { top: '1%', left: '26%' } },
  { text: 'Bücher sind Gärten für die Seele.', lang: 'de', language: 'Deutsch', meaning: 'Books are gardens for the soul.', pos: { top: '0%', left: '52%' }, mobile: true },
  { text: '开卷有益', lang: 'zh', language: '中文', meaning: 'Opening a book always brings something good.', pos: { top: '-1%', right: '0%' }, big: true, mobile: true },
  { text: 'Membaca membuka cakrawala.', lang: 'id', language: 'Bahasa Indonesia', meaning: 'Reading opens new horizons.', pos: { top: '11%', left: '-3%' } },
  { text: 'Κάθε βιβλίο είναι ένα ταξίδι.', lang: 'el', language: 'Ελληνικά', meaning: 'Every book is a journey.', pos: { top: '12%', left: '35%' } },
  { text: 'Een boek is een tuin vol woorden.', lang: 'nl', language: 'Nederlands', meaning: 'A book is a garden full of words.', pos: { top: '11%', right: '-3%' } },

  // left column
  { text: 'En cada libro florece un mundo.', lang: 'es', language: 'Español', meaning: 'In every book, a world blooms.', pos: { top: '25%', left: '-2%' }, mobile: true },
  { text: 'किताबें दुनिया की खिड़कियाँ हैं', lang: 'hi', language: 'हिन्दी', meaning: 'Books are windows to the world.', pos: { top: '36%', left: '-5%' }, mobile: true },
  { text: 'Lire, c’est rêver les yeux ouverts.', lang: 'fr', language: 'Français', meaning: 'To read is to dream with open eyes.', pos: { top: '50%', left: '-4%' }, mobile: true },
  { text: 'Kitap, kalbin bahçesidir.', lang: 'tr', language: 'Türkçe', meaning: 'A book is the garden of the heart.', pos: { top: '62.5%', left: '-3%' } },
  { text: 'Kitabu ni rafiki asiyekuacha.', lang: 'sw', language: 'Kiswahili', meaning: 'A book is a friend who never leaves you.', pos: { top: '70%', left: '-1%' } },

  // right column
  { text: 'Leggere è viaggiare senza muoversi.', lang: 'it', language: 'Italiano', meaning: 'Reading is travelling without moving.', pos: { top: '25%', right: '-2%' }, mobile: true },
  { text: '책 속에 길이 있다', lang: 'ko', language: '한국어', meaning: 'There is a path inside books.', pos: { top: '38.5%', right: '-3%' }, mobile: true },
  { text: '本の中に、もうひとつの世界', lang: 'ja', language: '日本語', meaning: 'Inside a book, another world.', pos: { top: '49%', right: '-2%' }, mobile: true },
  { text: 'کتاب، یار مهربان', lang: 'fa', dir: 'rtl', language: 'فارسی', meaning: 'A book, the kindest companion.', pos: { top: '61%', right: '-2%' } },
  { text: 'Kto czyta, nigdy nie jest sam.', lang: 'pl', language: 'Polski', meaning: 'Whoever reads is never alone.', pos: { top: '69%', right: '-1%' } },

  // bottom rows
  { text: 'Quem lê, vive mil vidas.', lang: 'pt', language: 'Português', meaning: 'Whoever reads lives a thousand lives.', pos: { top: '81%', left: '-2%' }, mobile: true },
  { text: 'В каждой книге — целая вселенная.', lang: 'ru', language: 'Русский', meaning: 'In every book, a whole universe.', pos: { top: '81%', left: '35%' }, mobile: true },
  { text: 'ספר הוא חבר נאמן', lang: 'he', dir: 'rtl', language: 'עברית', meaning: 'A book is a loyal friend.', pos: { top: '83%', right: '-2%' } },
  { text: 'புத்தகம் ஒரு அறிவுத் தோட்டம்', lang: 'ta', language: 'தமிழ்', meaning: 'A book is a garden of knowledge.', pos: { top: '94%', left: '2%' } },
  { text: 'Sách là ngọn đèn soi đường.', lang: 'vi', language: 'Tiếng Việt', meaning: 'Books are a lamp that lights the way.', pos: { top: '96%', left: '33%' } },
  { text: 'خير جليس في الزمان كتاب', lang: 'ar', dir: 'rtl', language: 'العربية', meaning: 'The best companion in any age is a book.', pos: { top: '94%', right: '0%' }, nowrap: true, mobile: true },
]

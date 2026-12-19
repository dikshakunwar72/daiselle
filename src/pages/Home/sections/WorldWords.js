/**
 * Little lines about books and reading, in the world's languages.
 * Shown in a loose, hand-placed ring around the hero bouquet on large screens.
 * `at` is the centre of each line (x/y as % of the art column) and its tilt in
 * degrees; `mobile` lines also show on phones.
 */
export const WORLD_WORDS = [
  { text: 'Tolle, lege.', lang: 'la', language: 'Latina', meaning: 'Take up and read.', at: { x: 89.8, y: 70.4, r: 7 }, mobile: true },
  { text: 'Varje bok är en dörr.', lang: 'sv', language: 'Svenska', meaning: 'Every book is a door.', at: { x: 30.3, y: 17.2, r: -10 } },
  { text: 'Bücher sind Gärten für die Seele.', lang: 'de', language: 'Deutsch', meaning: 'Books are gardens for the soul.', at: { x: 51.6, y: 70.8, r: 5 }, mobile: true },
  { text: '开卷有益', lang: 'zh', language: '中文', meaning: 'Opening a book always brings something good.', at: { x: 10.2, y: 69.6, r: 5 }, big: true, mobile: true },
  { text: 'Membaca membuka cakrawala.', lang: 'id', language: 'Bahasa Indonesia', meaning: 'Reading opens new horizons.', at: { x: 83.6, y: 51.3, r: 6 } },
  { text: 'Κάθε βιβλίο είναι ένα ταξίδι.', lang: 'el', language: 'Ελληνικά', meaning: 'Every book is a journey.', at: { x: 17.4, y: 60.5, r: -6 } },
  { text: 'Een boek is een tuin vol woorden.', lang: 'nl', language: 'Nederlands', meaning: 'A book is a garden full of words.', at: { x: 83.1, y: 41.3, r: -5 } },

  { text: 'En cada libro florece un mundo.', lang: 'es', language: 'Español', meaning: 'In every book, a world blooms.', at: { x: 28.3, y: 26.8, r: -7 }, mobile: true },
  { text: 'किताबें दुनिया की खिड़कियाँ हैं', lang: 'hi', language: 'हिन्दी', meaning: 'Books are windows to the world.', at: { x: 47.4, y: 80.7, r: 4 }, mobile: true },
  { text: 'Lire, c’est rêver les yeux ouverts.', lang: 'fr', language: 'Français', meaning: 'To read is to dream with open eyes.', at: { x: 50.5, y: 17.6, r: -3 }, mobile: true },
  { text: 'Kitap, kalbin bahçesidir.', lang: 'tr', language: 'Türkçe', meaning: 'A book is the garden of the heart.', at: { x: 25.7, y: 80.0, r: -7 } },
  { text: 'Kitabu ni rafiki asiyekuacha.', lang: 'sw', language: 'Kiswahili', meaning: 'A book is a friend who never leaves you.', at: { x: 18.4, y: 37.1, r: 6 } },

  { text: 'Leggere è viaggiare senza muoversi.', lang: 'it', language: 'Italiano', meaning: 'Reading is travelling without moving.', at: { x: 72.8, y: 23.0, r: -3 }, mobile: true },
  { text: '책 속에 길이 있다', lang: 'ko', language: '한국어', meaning: 'There is a path inside books.', at: { x: 7.6, y: 27.9, r: 9 }, mobile: true },
  { text: '本の中に、もうひとつの世界', lang: 'ja', language: '日本語', meaning: 'Inside a book, another world.', at: { x: 28.8, y: 70.8, r: -5 }, mobile: true },
  { text: 'کتاب، یار مهربان', lang: 'fa', dir: 'rtl', language: 'فارسی', meaning: 'A book, the kindest companion.', at: { x: 91.9, y: 23.7, r: -6 } },
  { text: 'Kto czyta, nigdy nie jest sam.', lang: 'pl', language: 'Polski', meaning: 'Whoever reads is never alone.', at: { x: 73.8, y: 71.9, r: -6 } },

  { text: 'Quem lê, vive mil vidas.', lang: 'pt', language: 'Português', meaning: 'Whoever reads lives a thousand lives.', at: { x: 69.1, y: 80.7, r: -5 }, mobile: true },
  { text: 'В каждой книге — целая вселенная.', lang: 'ru', language: 'Русский', meaning: 'In every book, a whole universe.', at: { x: 50.5, y: 27.2, r: 4 }, mobile: true },
  { text: 'ספר הוא חבר נאמן', lang: 'he', dir: 'rtl', language: 'עברית', meaning: 'A book is a loyal friend.', at: { x: 69.1, y: 14.5, r: -8 } },
  { text: 'புத்தகம் ஒரு அறிவுத் தோட்டம்', lang: 'ta', language: 'தமிழ்', meaning: 'A book is a garden of knowledge.', at: { x: 16.4, y: 49.0, r: -5 } },
  { text: 'Sách là ngọn đèn soi đường.', lang: 'vi', language: 'Tiếng Việt', meaning: 'Books are a lamp that lights the way.', at: { x: 82.6, y: 62.0, r: -4 } },
  { text: 'خير جليس في الزمان كتاب', lang: 'ar', dir: 'rtl', language: 'العربية', meaning: 'The best companion in any age is a book.', at: { x: 76.9, y: 31.8, r: -6 }, nowrap: true, mobile: true },
  { text: 'বই মনের জানালা', lang: 'bn', language: 'বাংলা', meaning: 'Books are windows of the mind.', at: { x: 7.1, y: 7.3, r: -7 } },
  { text: 'หนังสือเปิดโลกกว้าง', lang: 'th', language: 'ไทย', meaning: 'Books open up the wide world.', at: { x: 71.2, y: 4.2, r: -5 } },
  { text: 'Книга вчить, як на світі жить.', lang: 'uk', language: 'Українська', meaning: 'A book teaches how to live in the world.', at: { x: 49.5, y: 8.0, r: -3 } },
  { text: 'Čtení je cesta do jiných světů.', lang: 'cs', language: 'Čeština', meaning: 'Reading is a path to other worlds.', at: { x: 24.7, y: 88.8, r: 5 } },
  { text: 'Kirjat ovat sielun ikkunoita.', lang: 'fi', language: 'Suomi', meaning: 'Books are windows of the soul.', at: { x: 46.9, y: 90.3, r: 4 } },
  { text: 'En bok er en venn som alltid venter.', lang: 'nb', language: 'Norsk', meaning: 'A book is a friend who always waits.', at: { x: 27.2, y: 6.5, r: -6 } },
  { text: 'Գիրքը լավագույն ընկերն է', lang: 'hy', language: 'Հայերեն', meaning: 'A book is the best of friends.', at: { x: 88.3, y: 13.4, r: -5 } },
  { text: 'Libroj estas pordoj al la mondo.', lang: 'eo', language: 'Esperanto', meaning: 'Books are doors to the world.', at: { x: 10.2, y: 16.5, r: 5 } },
  { text: 'वाचाल तर वाचाल', lang: 'mr', language: 'मराठी', meaning: 'If you read, you will be saved.', at: { x: 6.6, y: 77.7, r: 9 } },
  { text: 'ਕਿਤਾਬਾਂ ਗਿਆਨ ਦਾ ਖ਼ਜ਼ਾਨਾ ਹਨ', lang: 'pa', language: 'ਪੰਜਾਬੀ', meaning: 'Books are a treasure of knowledge.', at: { x: 69.7, y: 92.2, r: -7 } },
  { text: 'መጽሐፍ የእውቀት ብርሃን ነው', lang: 'am', language: 'አማርኛ', meaning: 'A book is the light of knowledge.', at: { x: 90.9, y: 81.9, r: 5 } },
  { text: 'પુસ્તક સાચો મિત્ર છે', lang: 'gu', language: 'ગુજરાતી', meaning: 'A book is a true friend.', at: { x: 90.3, y: 90.7, r: -6 } },
]

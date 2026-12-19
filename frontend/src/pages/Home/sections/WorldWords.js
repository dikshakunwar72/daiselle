/**
 * Book love in the world's languages, for the hero.
 * RING_BOOK and RING_READ ring the bouquet like a seal; WORLD_WORDS are the lines
 * shown one at a time beneath it, each with its native language name and
 * an English meaning.
 */

/* Ring words are split into a top arc and a bottom arc so every word reads
   upright. Only scripts that render cleanly along a curve are used here; the
   others appear in the lines below. */
export const RING_BOOK = {
  top: [['book', 'en'], ['libro', 'es'], ['livre', 'fr'], ['Buch', 'de'], ['livro', 'pt'], ['книга', 'ru'], ['βιβλίο', 'el'], ['书', 'zh']],
  bottom: [['kitap', 'tr'], ['kitabu', 'sw'], ['sách', 'vi'], ['책', 'ko'], ['本', 'ja'], ['kniha', 'cs'], ['boek', 'nl'], ['książka', 'pl']],
}

export const RING_READ = {
  top: [['read', 'en'], ['leer', 'es'], ['lire', 'fr'], ['lesen', 'de'], ['leggere', 'it'], ['читать', 'ru']],
  bottom: [['διαβάζω', 'el'], ['读', 'zh'], ['読む', 'ja'], ['읽다', 'ko'], ['okumak', 'tr'], ['soma', 'sw'], ['đọc', 'vi']],
}

export const WORLD_WORDS = [
  { text: 'Kitabu ni rafiki asiyekuacha.', lang: 'sw', language: 'Kiswahili', meaning: 'A book is a friend who never leaves you.' },
  { text: 'Lire, c’est rêver les yeux ouverts.', lang: 'fr', language: 'Français', meaning: 'To read is to dream with open eyes.' },
  { text: '开卷有益', lang: 'zh', language: '中文', meaning: 'Opening a book always brings something good.' },
  { text: 'Quem lê, vive mil vidas.', lang: 'pt', language: 'Português', meaning: 'Whoever reads lives a thousand lives.' },
  { text: 'किताबें दुनिया की खिड़कियाँ हैं', lang: 'hi', language: 'हिन्दी', meaning: 'Books are windows to the world.' },
  { text: 'Blindur er bóklaus maður.', lang: 'is', language: 'Íslenska', meaning: 'Blind is the one without books.' },
  { text: 'خير جليس في الزمان كتاب', lang: 'ar', dir: 'rtl', language: 'العربية', meaning: 'The best companion in any age is a book.' },
  { text: 'En cada libro florece un mundo.', lang: 'es', language: 'Español', meaning: 'In every book, a world blooms.' },
  { text: '本の中に、もうひとつの世界', lang: 'ja', language: '日本語', meaning: 'Inside a book, another world.' },
  { text: 'Bücher sind Gärten für die Seele.', lang: 'de', language: 'Deutsch', meaning: 'Books are gardens for the soul.' },
  { text: 'वाचाल तर वाचाल', lang: 'mr', language: 'मराठी', meaning: 'If you read, you will be saved.' },
  { text: 'O carte e o grădină pe care o porți în buzunar.', lang: 'ro', language: 'Română', meaning: 'A book is a garden you carry in your pocket.' },
  { text: '책 속에 길이 있다', lang: 'ko', language: '한국어', meaning: 'There is a path inside books.' },
  { text: 'Kto czyta, nigdy nie jest sam.', lang: 'pl', language: 'Polski', meaning: 'Whoever reads is never alone.' },
  { text: 'Κάθε βιβλίο είναι ένα ταξίδι.', lang: 'el', language: 'Ελληνικά', meaning: 'Every book is a journey.' },
  { text: 'کتاب، یار مهربان', lang: 'fa', dir: 'rtl', language: 'فارسی', meaning: 'A book, the kindest companion.' },
  { text: 'Leggere è viaggiare senza muoversi.', lang: 'it', language: 'Italiano', meaning: 'Reading is travelling without moving.' },
  { text: 'Книга вчить, як на світі жить.', lang: 'uk', language: 'Українська', meaning: 'A book teaches how to live in the world.' },
  { text: 'Tolle, lege.', lang: 'la', language: 'Latina', meaning: 'Take up and read.' },
  { text: 'বই মনের জানালা', lang: 'bn', language: 'বাংলা', meaning: 'Books are windows of the mind.' },
  { text: 'Een boek is een tuin vol woorden.', lang: 'nl', language: 'Nederlands', meaning: 'A book is a garden full of words.' },
  { text: 'Sách là ngọn đèn soi đường.', lang: 'vi', language: 'Tiếng Việt', meaning: 'Books are a lamp that lights the way.' },
  { text: 'Varje bok är en dörr.', lang: 'sv', language: 'Svenska', meaning: 'Every book is a door.' },
  { text: 'ספר הוא חבר נאמן', lang: 'he', dir: 'rtl', language: 'עברית', meaning: 'A book is a loyal friend.' },
  { text: 'Kitap, kalbin bahçesidir.', lang: 'tr', language: 'Türkçe', meaning: 'A book is the garden of the heart.' },
  { text: 'หนังสือเปิดโลกกว้าง', lang: 'th', language: 'ไทย', meaning: 'Books open up the wide world.' },
  { text: 'В каждой книге — целая вселенная.', lang: 'ru', language: 'Русский', meaning: 'In every book, a whole universe.' },
  { text: 'Un llibre obert és un cervell que parla.', lang: 'ca', language: 'Català', meaning: 'An open book is a mind that speaks.' },
  { text: 'புத்தகம் ஒரு அறிவுத் தோட்டம்', lang: 'ta', language: 'தமிழ்', meaning: 'A book is a garden of knowledge.' },
  { text: 'Minden könyv egy új kaland.', lang: 'hu', language: 'Magyar', meaning: 'Every book is a new adventure.' },
  { text: 'Membaca membuka cakrawala.', lang: 'id', language: 'Bahasa Indonesia', meaning: 'Reading opens new horizons.' },
  { text: 'کتابیں خوابوں کا گھر ہیں', lang: 'ur', dir: 'rtl', language: 'اردو', meaning: 'Books are the home of dreams.' },
  { text: 'Kirjat ovat sielun ikkunoita.', lang: 'fi', language: 'Suomi', meaning: 'Books are windows of the soul.' },
  { text: 'წიგნი სიბრძნის წყაროა', lang: 'ka', language: 'ქართული', meaning: 'A book is a spring of wisdom.' },
  { text: 'En bok er en venn som alltid venter.', lang: 'nb', language: 'Norsk', meaning: 'A book is a friend who always waits.' },
  { text: 'ਕਿਤਾਬਾਂ ਗਿਆਨ ਦਾ ਖ਼ਜ਼ਾਨਾ ਹਨ', lang: 'pa', language: 'ਪੰਜਾਬੀ', meaning: 'Books are a treasure of knowledge.' },
  { text: 'Læs, og verden bliver større.', lang: 'da', language: 'Dansk', meaning: 'Read, and the world grows larger.' },
  { text: 'Գիրքը լավագույն ընկերն է', lang: 'hy', language: 'Հայերեն', meaning: 'A book is the best of friends.' },
  { text: 'Čtení je cesta do jiných světů.', lang: 'cs', language: 'Čeština', meaning: 'Reading is a path to other worlds.' },
  { text: 'መጽሐፍ የእውቀት ብርሃን ነው', lang: 'am', language: 'አማርኛ', meaning: 'A book is the light of knowledge.' },
  { text: 'Ang aklat ay ilaw ng isip.', lang: 'fil', language: 'Filipino', meaning: 'A book is a light for the mind.' },
  { text: 'किताब ज्ञानको भण्डार हो', lang: 'ne', language: 'नेपाली', meaning: 'A book is a storehouse of knowledge.' },
  { text: 'Libroj estas pordoj al la mondo.', lang: 'eo', language: 'Esperanto', meaning: 'Books are doors to the world.' },
  { text: 'પુસ્તક સાચો મિત્ર છે', lang: 'gu', language: 'ગુજરાતી', meaning: 'A book is a true friend.' },
  { text: 'Llyfr yw’r ffrind gorau.', lang: 'cy', language: 'Cymraeg', meaning: 'A book is the best friend.' },
  { text: 'Membaca jambatan ilmu.', lang: 'ms', language: 'Bahasa Melayu', meaning: 'Reading is the bridge to knowledge.' },
  { text: 'Lees is lekker.', lang: 'af', language: 'Afrikaans', meaning: 'Reading is a joy.' },
  { text: 'Књига је прозор у свет.', lang: 'sr', language: 'Српски', meaning: 'A book is a window onto the world.' },
  { text: 'Knjiga je najbolji prijatelj.', lang: 'hr', language: 'Hrvatski', meaning: 'A book is the best friend.' },
  { text: 'Книгата е най-добрият приятел.', lang: 'bg', language: 'Български', meaning: 'A book is the best of friends.' },
  { text: 'Kniha je najlepší priateľ.', lang: 'sk', language: 'Slovenčina', meaning: 'A book is the best friend.' },
  { text: 'Knjiga je najboljši prijatelj.', lang: 'sl', language: 'Slovenščina', meaning: 'A book is the best friend.' },
  { text: 'Knyga – geriausias draugas.', lang: 'lt', language: 'Lietuvių', meaning: 'A book is the best friend.' },
  { text: 'Grāmata ir labākais draugs.', lang: 'lv', language: 'Latviešu', meaning: 'A book is the best friend.' },
  { text: 'Raamat on parim sõber.', lang: 'et', language: 'Eesti', meaning: 'A book is the best friend.' },
  { text: 'Liburua lagun ona da.', lang: 'eu', language: 'Euskara', meaning: 'A book is a good friend.' },
  { text: 'Ler é vivir mil vidas.', lang: 'gl', language: 'Galego', meaning: 'To read is to live a thousand lives.' },
  { text: 'Libri është miku më i mirë.', lang: 'sq', language: 'Shqip', meaning: 'A book is the best friend.' },
  { text: 'Книгата е најдобриот пријател.', lang: 'mk', language: 'Македонски', meaning: 'A book is the best friend.' },
  { text: 'Кніга — лепшы сябар.', lang: 'be', language: 'Беларуская', meaning: 'A book is the best friend.' },
  { text: 'Кітап — білім бұлағы.', lang: 'kk', language: 'Қазақша', meaning: 'A book is a spring of knowledge.' },
  { text: 'Kitob — bilim manbai.', lang: 'uz', language: 'Oʻzbekcha', meaning: 'A book is a source of knowledge.' },
  { text: 'Kitab bilik mənbəyidir.', lang: 'az', language: 'Azərbaycanca', meaning: 'A book is a source of knowledge.' },
  { text: 'Ном бол мэдлэгийн далай.', lang: 'mn', language: 'Монгол', meaning: 'A book is an ocean of knowledge.' },
  { text: 'ಪುಸ್ತಕವೇ ಉತ್ತಮ ಸ್ನೇಹಿತ', lang: 'kn', language: 'ಕನ್ನಡ', meaning: 'A book is the best friend.' },
  { text: 'పుస్తకం మంచి స్నేహితుడు', lang: 'te', language: 'తెలుగు', meaning: 'A book is a good friend.' },
  { text: 'പുസ്തകം നല്ല സുഹൃത്ത്', lang: 'ml', language: 'മലയാളം', meaning: 'A book is a good friend.' },
  { text: 'Il-ktieb huwa l-aħjar ħabib.', lang: 'mt', language: 'Malti', meaning: 'A book is the best friend.' },
  { text: 'Liv se pi bon zanmi.', lang: 'ht', language: 'Kreyòl ayisyen', meaning: 'A book is the best friend.' },
  { text: 'विद्या ददाति विनयम्', lang: 'sa', language: 'संस्कृतम्', meaning: 'Knowledge gives humility.' },
]

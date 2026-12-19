/**
 * Open Library uses MARC language codes (eng, fre, ger…). Names for the
 * common ones; anything else is shown as its code rather than guessed.
 */
const MARC = {
  eng: 'English', spa: 'Spanish', fre: 'French', ger: 'German', ita: 'Italian', por: 'Portuguese',
  rus: 'Russian', jpn: 'Japanese', chi: 'Chinese', kor: 'Korean', ara: 'Arabic', hin: 'Hindi',
  ben: 'Bengali', urd: 'Urdu', per: 'Persian', tur: 'Turkish', pol: 'Polish', dut: 'Dutch',
  swe: 'Swedish', nor: 'Norwegian', dan: 'Danish', fin: 'Finnish', gre: 'Greek', heb: 'Hebrew',
  cze: 'Czech', slo: 'Slovak', hun: 'Hungarian', rum: 'Romanian', bul: 'Bulgarian', ukr: 'Ukrainian',
  srp: 'Serbian', hrv: 'Croatian', slv: 'Slovenian', lit: 'Lithuanian', lav: 'Latvian', est: 'Estonian',
  cat: 'Catalan', baq: 'Basque', glg: 'Galician', wel: 'Welsh', gle: 'Irish', ice: 'Icelandic',
  lat: 'Latin', tha: 'Thai', vie: 'Vietnamese', ind: 'Indonesian', may: 'Malay', tgl: 'Tagalog',
  tam: 'Tamil', tel: 'Telugu', mar: 'Marathi', guj: 'Gujarati', pan: 'Punjabi', mal: 'Malayalam',
  kan: 'Kannada', nep: 'Nepali', swa: 'Swahili', amh: 'Amharic', afr: 'Afrikaans', epo: 'Esperanto',
  arm: 'Armenian', geo: 'Georgian', alb: 'Albanian', mac: 'Macedonian', bel: 'Belarusian', kaz: 'Kazakh',
  uzb: 'Uzbek', aze: 'Azerbaijani', mon: 'Mongolian', yid: 'Yiddish', san: 'Sanskrit', mul: 'Multiple languages',
}

export const languageName = (code) => MARC[code] || code

/** Languages offered as a Discover filter. */
export const FILTER_LANGUAGES = [
  'eng', 'spa', 'fre', 'ger', 'ita', 'por', 'rus', 'jpn', 'chi', 'kor', 'ara', 'hin',
  'tur', 'pol', 'dut', 'swe', 'gre', 'per', 'heb', 'ukr', 'vie', 'ind',
].map((code) => ({ code, label: MARC[code] }))

// Les langues de la version itch.io, dans l'ordre des boutons. Ajouter une langue : une ligne ici et un fichier langues/xx.json.
//   name : son nom dans cette langue. locale : les dates et les grands nombres.
//   dot : 1.6 et 25% au lieu de 1,6 et 25 %. full : deux-points pleine largeur, et retour à la ligne sans espaces (chinois, japonais)
//   item : l'ordre du nom d'un équipement, « Bonnet du sentier » ou « 小路的软帽 ». the : l'article à passer en minuscule au milieu d'une phrase
//   font : la police pixel de polices/ pour ce que Jersey 15 ne sait pas écrire. fake : la faire grossir par le navigateur, elle est trop fine à côté de Jersey. size : sa taille à côté de Jersey
const suffix = (noun, end) => `${noun} ${end}`;
export const LANGS = {
  en: { name: 'English', locale: 'en-US', dot: true, the: 'The ', item: suffix },
  fr: { name: 'Français', locale: 'fr-FR' },
  de: { name: 'Deutsch', locale: 'de-DE', the: 'Die ', item: suffix, nouns: true },
  es: { name: 'Español', locale: 'es-ES', the: 'La ', item: suffix },
  ru: { name: 'Русский', locale: 'ru-RU', item: suffix, font: 'ru', fake: true, size: 94 },
  zh: { name: '简体中文', locale: 'zh-CN', html: 'zh-Hans', dot: true, full: true, item: (noun, end) => `${end}${noun}`, font: 'zh', fake: true, size: 92 },
  ja: { name: '日本語', locale: 'ja-JP', dot: true, full: true, item: (noun, end) => `${end}${noun}`, font: 'ja', fake: true, size: 92 },
  ko: { name: '한국어', locale: 'ko-KR', dot: true, item: (noun, end) => `${end} ${noun}`, font: 'ko', size: 92 },
};

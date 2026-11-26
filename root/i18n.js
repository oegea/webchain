// Traducciones. Cada idioma es un fichero en i18n/ con las mismas claves. Para añadir uno: copia i18n/es.js,
// tradúcelo y añade una línea a LANGS. Funciona igual en el navegador y en el CLI.
// El español va siempre cargado (es el original y el respaldo si a un idioma le falta un texto); los demás se
// cargan solo cuando se eligen.
import es from './i18n/es.js';

// código → nombre en su propio idioma y configuración regional para fechas y números.
export const LANGS = {
  es: { name: 'Español', locale: 'es-ES' },
  ca: { name: 'Català', locale: 'ca-ES' },
  gl: { name: 'Galego', locale: 'gl-ES' },
  eu: { name: 'Euskara', locale: 'eu-ES' },
  oc: { name: 'Aranés', locale: 'ca-ES' }, // los navegadores no traen formatos para el occitano; el catalán usa los mismos
  en: { name: 'English', locale: 'en-GB' },
  fr: { name: 'Français', locale: 'fr-FR' },
  de: { name: 'Deutsch', locale: 'de-DE' },
  it: { name: 'Italiano', locale: 'it-IT' },
  pt: { name: 'Português', locale: 'pt-PT' },
  ru: { name: 'Русский', locale: 'ru-RU' },
  zh: { name: '简体中文', locale: 'zh-CN' },
  ja: { name: '日本語', locale: 'ja-JP' },
};

const DICT = { es };
let lang = 'es';

export const getLang = () => lang;
export const getLocale = () => LANGS[lang].locale;

/** De una o varias preferencias ("ca-ES", "ca_ES.UTF-8", ["eu", "es"]…), el primer idioma disponible. */
export function pick(...wanted) {
  for (const w of wanted.flat()) {
    const short = String(w ?? '').slice(0, 2).toLowerCase();
    if (LANGS[short]) return short;
  }
  return null;
}

/** Carga (si hace falta) y activa un idioma. Devuelve el que queda activo. */
export async function setLang(...wanted) {
  const code = pick(...wanted);
  if (!code) return lang;
  if (!DICT[code]) {
    try { DICT[code] = (await import(`./i18n/${code}.js`)).default; } catch { return lang; }
  }
  lang = code;
  return lang;
}
export const has = (key) => key in DICT[lang] || key in es;

/** Texto de una clave, con sus {variables} sustituidas. */
export function t(key, vars = {}) {
  const s = DICT[lang][key] ?? es[key];
  if (s === undefined) return key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

/** Trozos de un texto con {variables}, para intercalar elementos (enlaces, importes) sin perder el orden de cada idioma. */
export function parts(key, vars = {}) {
  const s = DICT[lang][key] ?? es[key] ?? key;
  return s.split(/(\{\w+\})/).filter(Boolean).map((p) => (/^\{\w+\}$/.test(p) ? { value: vars[p.slice(1, -1)] } : { text: p }));
}

/**
 * Explica un error de la red. La red solo devuelve códigos (p. ej. "insufficient_funds") con datos;
 * las apps pueden rechazar con su propio texto, que se muestra tal cual.
 */
export function errorText(code, detail = {}, money = String) {
  const key = 'err.' + code;
  if (!has(key)) return String(code);
  const v = { ...detail };
  for (const k of ['missing', 'have', 'need']) if (k in v) v[k] = money(v[k]);
  if (v.key && has('param.' + v.key)) v.key = t('param.' + v.key);
  return t(key, v);
}

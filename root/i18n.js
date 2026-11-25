// Traducciones. Cada idioma es un fichero en i18n/ con las mismas claves; para añadir uno,
// copia i18n/es.js, tradúcelo y regístralo aquí. Funciona igual en el navegador y en el CLI.
import es from './i18n/es.js';
import en from './i18n/en.js';

const DICT = { es, en };
export const LANGS = { es: 'Español', en: 'English' };
let lang = 'es';

export const getLang = () => lang;
export function setLang(code) {
  const short = String(code ?? '').slice(0, 2).toLowerCase();
  if (DICT[short]) lang = short;
  return lang;
}
export const has = (key) => key in DICT[lang] || key in DICT.es;

/** Texto de una clave, con sus {variables} sustituidas. */
export function t(key, vars = {}) {
  const s = DICT[lang][key] ?? DICT.es[key];
  if (s === undefined) return key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

/** Trozos de un texto con {variables}, para intercalar elementos (enlaces, importes) sin perder el orden de cada idioma. */
export function parts(key, vars = {}) {
  const s = DICT[lang][key] ?? DICT.es[key] ?? key;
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

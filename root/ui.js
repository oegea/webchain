// Piezas de interfaz: HTML seguro, iconos, diálogos y avisos.
import { t } from './i18n.js';

// ── HTML seguro por defecto: todo lo interpolado se escapa ───────────────────
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const raw = (s) => ({ __raw: String(s) });
export const out = (v) => (v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(out).join('') : v.__raw !== undefined ? v.__raw : esc(v));
export const html = (strings, ...vals) => raw(strings.reduce((acc, s, i) => acc + s + (i < vals.length ? out(vals[i]) : ''), ''));
export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const ICONS = {
  send: '<path d="M7 17 17 7M9 7h8v8"/>',
  receive: '<path d="M17 7 7 17M15 17H7V9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  tag: '<path d="M4 12V5a1 1 0 0 1 1-1h7l8 8-8 8-8-8Z"/><circle cx="8.5" cy="8.5" r="1.2"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/>',
  down: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 20V8M7 13l5-5 5 5M5 4h14"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.8M12 17h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6 6 0 0 1 3.5 5.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  wallet: '<path d="M4 7a2 2 0 0 1 2-2h11v4"/><rect x="4" y="7" width="16" height="12" rx="2"/><circle cx="16" cy="13" r="1.2"/>',
  spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  file: '<path d="M7 3h7l5 5v13H7V3Z"/><path d="M14 3v5h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
  ledger: '<rect x="3" y="8" width="18" height="8" rx="2.5"/><rect x="6" y="10.5" width="7" height="3" rx=".6"/><circle cx="17" cy="12" r="1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
};
export const icon = (name) => raw(`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ''}</svg>`);

// Avatar de color derivado de un texto: hace reconocibles a simple vista direcciones y apps.
export function avatar(seed, cls = '') {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const a = (h >>> 0) % 360;
  const b = (a + 40 + ((h >>> 9) % 80)) % 360;
  return raw(`<span class="av ${cls}" style="background:linear-gradient(135deg,hsl(${a} 78% 62%),hsl(${b} 72% 48%))"></span>`);
}

// ── Aviso inferior: progreso y resultado de cada operación ──────────────────
let noteTimer;
export function note(kind, msg) {
  const el = $('#note');
  clearTimeout(noteTimer);
  if (!kind) { el.className = ''; return; }
  el.innerHTML = out(html`${kind === 'busy' ? raw('<span class="spin"></span>') : kind === 'ok' ? raw('<svg class="tick" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>') : raw('<span class="bang">!</span>')}<span>${msg}</span>`);
  el.className = `show ${kind}${String(msg).length > 64 ? ' long' : ''}`;
  if (kind !== 'busy') noteTimer = setTimeout(() => { el.className = ''; }, kind === 'bad' ? 7000 : 3800);
}

// ── Diálogo ─────────────────────────────────────────────────────────────────
// ask() muestra un paso y devuelve sus valores (o null si se cancela). El diálogo queda abierto y
// "ocupado" tras aceptar, para encadenar pasos sin parpadeos; quien lo usa llama a closeDialog() al acabar.
const dialog = () => $('#dialog');
export function closeDialog() { if (dialog().open) dialog().close(); }

function field(f) {
  const attrs = html`name="${f.name}" ${f.optional || f.readonly ? '' : raw('required')} ${f.readonly ? raw('readonly') : ''} placeholder="${f.placeholder ?? ''}" autocomplete="${f.autocomplete ?? 'off'}" ${f.autofocus ? raw('autofocus') : ''}`;
  let control;
  if (f.type === 'select') control = html`<select name="${f.name}">${f.options.map(([v, l]) => html`<option value="${v}" ${v === f.value ? raw('selected') : ''}>${l}</option>`)}</select>`;
  else if (f.type === 'textarea') control = html`<textarea ${attrs} rows="${f.rows ?? 4}" spellcheck="false">${f.value ?? ''}</textarea>`;
  else if (f.type === 'file') control = html`<input type="file" name="${f.name}" accept="${f.accept ?? ''}" required>`;
  else if (f.type === 'check') return html`<label class="check"><input type="checkbox" name="${f.name}" ${f.value ? raw('checked') : ''} ${f.optional ? '' : raw('required')}><span>${f.label}</span></label>`;
  else control = html`<input type="${f.type ?? 'text'}" ${attrs} value="${f.value ?? ''}" inputmode="${f.inputmode ?? ''}">`;
  return html`<label class="field"><span>${f.label}</span>${control}${f.hint ? html`<small>${f.hint}</small>` : ''}</label>`;
}

export function ask({ title, text, body, fields = [], ok = t('common.continue'), cancelText = t('common.cancel'), danger = false, step, validate, onOpen, noCancel = false }) {
  return new Promise((resolve) => {
    const d = dialog();
    d.innerHTML = out(html`<form novalidate>
      ${step ? html`<div class="steps">${Array.from({ length: step[1] }, (_, i) => html`<i class="${i < step[0] ? 'on' : ''}"></i>`)}</div>` : ''}
      <h3>${title}</h3>${text ? html`<p class="lead">${text}</p>` : ''}
      ${body ?? ''}${fields.map(field)}
      <p class="err" hidden></p>
      <div class="actions">${noCancel ? '' : html`<button type="button" class="ghost" data-cancel>${cancelText}</button>`}<button class="${danger ? 'danger' : 'primary'}" data-ok>${ok}</button></div>
    </form>`);
    const form = $('form', d);
    const err = $('.err', d);
    let settled = false;
    const finish = (v) => { if (!settled) { settled = true; resolve(v); } };
    $('[data-cancel]', d)?.addEventListener('click', () => d.close());
    d.onclose = () => finish(null);
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form));
      const btn = $('[data-ok]', d);
      btn.disabled = true;
      btn.classList.add('busy');
      let problem = null;
      try { problem = validate ? await validate(values, form) : null; } catch (e) { problem = e.message; }
      if (problem) {
        err.textContent = problem;
        err.hidden = false;
        btn.disabled = false;
        btn.classList.remove('busy');
        form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        return;
      }
      finish(values);
    };
    if (!d.open) d.showModal();
    onOpen?.(form);
    ($('[autofocus]', d) ?? $('input:not([type=checkbox]):not([readonly]), textarea, select', d))?.focus();
  });
}

export async function copyText(value, what = t('common.copied')) {
  await navigator.clipboard.writeText(value);
  note('ok', what);
}

export function download(filename, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Anima un número desde cero hasta su valor (data-count en unidades, data-decimals). */
export function countUp(el, format) {
  const target = Number(el.dataset.count);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !target) { el.textContent = format(target); return; }
  const t0 = performance.now();
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / 700);
    el.textContent = format(Math.round(target * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

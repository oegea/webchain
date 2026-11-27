// Dibujos del asistente del Ledger: un boceto de cada modelo y la imitación de la pantalla del aparato.
// Son SVG y HTML propios, con los colores de la web: no se carga nada de fuera.
import { html, raw } from './ui.js';

const svg = (inner) => raw(`<svg class="hwart" viewBox="0 0 120 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`);
const ART = {
  // Barra con pantalla ancha y dos botones en el canto de arriba.
  nanosp: '<rect x="12" y="22" width="96" height="26" rx="6"/><rect x="24" y="28" width="46" height="14" rx="2" class="scr"/><path d="M34 22v-4h10v4M56 22v-4h10v4"/><circle cx="92" cy="35" r="7"/>',
  // Como el anterior, con los botones en la cara (uno dentro del eje) y Bluetooth.
  nanox: '<rect x="12" y="22" width="96" height="26" rx="13"/><rect x="34" y="28" width="38" height="14" rx="2" class="scr"/><circle cx="23" cy="35" r="4"/><circle cx="93" cy="35" r="7"/><circle cx="93" cy="35" r="2.5"/><path d="m80 8 5 4-9 7M80 22v-14M76 11l9 8-5 3" stroke-width="1.6"/>',
  // Tarjeta con pantalla táctil que ocupa toda la cara.
  stax: '<rect x="34" y="6" width="52" height="52" rx="6"/><path d="M40 6v52" /><rect x="46" y="12" width="34" height="40" rx="2" class="scr"/>',
  // Barra pequeña, pantalla estrecha y dos botones arriba.
  nanos: '<rect x="22" y="24" width="76" height="22" rx="4"/><rect x="34" y="29" width="30" height="12" rx="2" class="scr"/><path d="M40 24v-4h8v4M54 24v-4h8v4"/><circle cx="84" cy="35" r="6"/>',
};
/** Boceto de un modelo de Ledger. */
export const deviceArt = (model) => svg(ART[model] ?? ART.nanosp);

/**
 * Una pantalla del aparato: título y texto, como se ven en un Nano. Los textos van en inglés, tal cual los
 * escribe el aparato, para que el usuario compare letra a letra.
 */
export const screen = (title, value = '') => html`<span class="hwscreen"><b>${title}</b>${value ? html`<span>${value}</span>` : ''}</span>`;

/** Los dos botones del Nano, con el que hay que pulsar resaltado: 'right', 'left' o 'both'. */
export const buttons = (which) => raw(`<svg class="hwbtn" viewBox="0 0 44 16" aria-hidden="true"><rect x="2" y="3" width="16" height="10" rx="3" class="${which !== 'right' ? 'on' : ''}"/><rect x="26" y="3" width="16" height="10" rx="3" class="${which !== 'left' ? 'on' : ''}"/></svg>`);

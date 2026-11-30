// Reparar un nodo que se ha quedado solo en una rama.
//
// Cuándo pasa. Si todos los validadores se apagan a la vez justo al confirmar un bloque, puede que un nodo llegue a
// guardar el bloque X de la altura h y los demás, al volver, decidan otro (Y) en esa misma altura y sigan. Ese nodo
// pide el bloque h+1, ve que no encadena con su X, y no puede avanzar nunca.
//
// Qué se hace. El nodo descarta su último bloque y vuelve a sincronizar, pero SOLO si se cumple todo esto:
//
//  1. La alternativa es para la misma altura que su último bloque y parte del mismo bloque anterior.
//  2. Lleva firmas de más de 2/3 del stake que validaba esa altura (las mismas reglas con que aceptó el suyo). Sin
//     eso, cualquiera podría hacer retroceder a un nodo; con eso, solo quien ya controla la red.
//  3. Hay al menos un bloque más construido encima, también con 2/3 de firmas: dos bloques firmados en la misma
//     altura son un empate; el que tiene continuación es el que la red ha seguido.
//  4. Solo el ÚLTIMO bloque, nunca más atrás, y nunca una altura igual o inferior a la última que este nodo ya
//     reparó (`floor`, que se guarda en disco y solo sube). Sin ese tope las reparaciones podrían encadenarse hacia
//     atrás —quitar el 100, luego el 99…— y para alturas antiguas bastarían las firmas de quienes validaban entonces
//     y ya no arriesgan nada: reescribir la historia bloque a bloque.
//
// Cómo. No se deshace nada en caliente (estado, índices y consenso tendrían que revertirse a mano, y olvidar una
// pieza dejaría al nodo incoherente). Se anota la reparación en disco y el nodo se detiene; al arrancar, quita ese
// bloque del libro antes de cargar nada y sigue por el camino de siempre.
//
// Qué no hace: no evita la bifurcación (eso exige un registro en disco de todos los mensajes de consenso; ver
// PENDIENTES.md), y no decide nada si ninguna rama tiene 2/3.
import fs from 'node:fs';
import { writeAll } from './files.js';
import path from 'node:path';

/**
 * ¿Debe este nodo descartar su último bloque? Devuelve null si sí, o el motivo (texto) por el que no.
 *  mine: su último bloque · tip: su altura · floor: última altura que ya reparó
 *  a, b: lo que ofrece el otro nodo para las alturas tip y tip+1 ({ block, commit })
 *  hashOf(block): huella de un bloque · signed(hash, height, commit): ¿firmado por más de 2/3 de quienes validaban `tip`?
 */
export function repairVerdict({ mine, tip, floor, a, b, hashOf, signed }) {
  if (!mine || !Number.isSafeInteger(tip) || tip < 1 || mine.height !== tip) return 'sin último bloque propio';
  if (tip <= floor) return 'esa altura ya se reparó una vez, o queda por debajo de una reparación';
  if (!a?.block || !b?.block) return 'el otro nodo no ofrece esa altura y la siguiente';
  if (a.block.height !== tip || b.block.height !== tip + 1) return 'alturas que no corresponden';
  if (hashOf(a.block) !== a.block.hash || hashOf(b.block) !== b.block.hash) return 'bloques alterados';
  if (a.block.hash === mine.hash) return 'es el mismo bloque';
  if (a.block.prev !== mine.prev) return 'no parte del mismo bloque anterior';
  if (b.block.prev !== a.block.hash) return 'el siguiente no continúa la alternativa';
  if (!signed(a.block.hash, tip, a.commit)) return 'la alternativa no tiene firmas de 2/3';
  if (!signed(b.block.hash, tip + 1, b.commit)) return 'su continuación no tiene firmas de 2/3';
  return null;
}

const fileOf = (dir) => path.join(dir, 'repair.json');
/** Lo anotado en disco: { floor } y, si hay una reparación por hacer al arrancar, { drop, hash }. */
export function readRepair(dir) {
  if (!fs.existsSync(fileOf(dir))) return { floor: 0 };
  const r = JSON.parse(fs.readFileSync(fileOf(dir), 'utf8')); // si no se puede leer, el nodo no arranca: el tope no se pierde
  if (!Number.isSafeInteger(r.floor) || r.floor < 0) throw new Error(`${fileOf(dir)} no es válido`);
  return r;
}
export function writeRepair(dir, state) {
  const tmp = fileOf(dir) + '.tmp';
  const fd = fs.openSync(tmp, 'w', 0o600);
  try { writeAll(fd, JSON.stringify(state)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, fileOf(dir));
}

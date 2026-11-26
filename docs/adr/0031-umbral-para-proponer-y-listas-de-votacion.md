# 0031 · Stake mínimo para proponer según la concentración, y listas de votación navegables

**Estado:** vigente. Amplía [0007](0007-gobierno-por-stake.md) y [0024](0024-retirada-de-contenido.md).

## Contexto

Con el gobierno ya repartido entre varias wallets, el autor observó tres cosas:

- «Que alguien con un porcentaje muy bajo de stake global pueda hacer propuestas parece contraproducente. Habría
  que buscar una fórmula que, dependiendo de cuán diversificado esté el stake, pida un mínimo de participación
  para poder sugerir. Si está muy fragmentado y cada persona tiene muy poco, será muy poquito. Si está
  concentrado, será más alto. Que no venga alguien con un 0,5 % en una red donde alguien tiene el 50 % y empiece
  a poner propuestas *spameando*. ¿Crees que es necesario, o la red ya se protege sola?»
- «La pantalla donde se ven las propuestas de gobierno o de retirada no parece usable ni fácilmente navegable.»
- «En los datos guardados de una app no se puede pedir fácilmente la retirada de un registro.»

## ¿Se protegía sola la red?

En lo esencial, sí: una propuesta no hace nada hasta reunir más de 2/3 del stake, y enviarla consume una
comisión. Lo que no estaba protegido es **la atención de quienes votan**: cada propuesta aparece en la lista, hay
que leerla, y ocupa sitio para siempre. Con una comisión de fracciones de céntimo, alguien con un stake mínimo
podía abrir cientos. No rompe nada, pero degrada el gobierno hasta hacerlo inservible. Merece un límite, y un
límite que no excluya a nadie con una participación razonable.

## Decisión

### El mínimo depende de lo repartido que esté el stake

Se usa una medida clásica de concentración, el índice de Herfindahl-Hirschman: la suma de los cuadrados de las
partes de cada staker, `H = Σ (parteᵢ)²`. Su inverso, `1/H`, es el **número efectivo de stakers**: vale N cuando
hay N stakers iguales, y se acerca a 1 cuando uno solo lo tiene casi todo.

```
stake mínimo para proponer = proposeShare % × (stake total ÷ número efectivo de stakers)
                           = proposeShare × Σ(stakeᵢ²) ÷ (100 × stake total)
```

En palabras: para proponer hay que tener, al menos, un porcentaje de lo que tiene un **staker típico**.
`proposeShare` es un ajuste de la red, **10 %** por defecto; con 0, basta tener algo de stake.

| Reparto del stake | Stakers efectivos | Mínimo para proponer |
| --- | --- | --- |
| Una wallet con el 100 % | 1 | 10 % del total |
| Dos wallets al 50 % | 2 | 5 % del total |
| Una con el 50 % y 500 con el 0,1 % | ≈ 4 | ≈ 2,5 % del total: las pequeñas no llegan |
| 20 iguales (5 % cada una) | 20 | 0,5 % del total: todas llegan |
| 1.000 iguales | 1.000 | 0,01 % del total: todas llegan |

Es exactamente el comportamiento pedido: muy repartido, mínimo muy bajo; concentrado, o fragmentado alrededor de
unos pocos grandes, mínimo más alto.

### A qué afecta y a qué no

- **Afecta** a proponer cambios de reglas: ajustes, nombre del token y versiones del root.
- **No afecta a votar**: cualquier stake, por pequeño que sea, vota.
- **No afecta a pedir la retirada de un contenido**: eso sigue abierto a cualquier wallet, con depósito
  ([0024](0024-retirada-de-contenido.md)). Quien sufre un contenido no tiene por qué tener stake.

### Cómo se calcula sin recorrer a todos

La lógica del root no puede listar a los stakers, y recorrerlos en cada propuesta sería además una vía de abuso.
Se mantiene un único valor, `staked_sq` (la suma de cuadrados), que se actualiza cada vez que cambia el stake de
alguien: se resta su cuadrado anterior y se suma el nuevo. Los números son demasiado grandes para la aritmética
habitual, así que se opera con enteros exactos y se guarda como texto. Una red anterior lo calcula una vez al
actualizarse. La prueba comprueba que el valor incremental coincide con recalcularlo desde cero.

### Listas de votación

Las propuestas de gobierno y las peticiones de retirada comparten ahora la misma presentación:

- **Cada una es una fila que se despliega**, con un título que dice qué se propone («Cambiar ajustes de la red
  (2)», «Llamar al token “Libre” (LIB)», «Retirar contenido (1)»), quién y cuándo, y su estado. Las que siguen en
  votación aparecen desplegadas; las cerradas, plegadas.
- **Filtro por estado** con recuento: en votación, aprobadas, rechazadas o caducadas, todas. Si hay alguna en
  votación, la lista empieza por ellas.
- **«Espera tu voto»**: las que puedes votar y aún no has votado van marcadas y resaltadas.
- **La votación, legible**: porcentaje a favor y en contra, cuánto falta para aprobarse y hasta cuándo.
- **Cada propuesta tiene su propia dirección** (`#/network/gov/<nº>`), a la que llevan los enlaces de la
  actividad y del libro. Antes llevaban a la lista entera.
- La lista va lo primero; la explicación de cómo funciona, al final.
- En gobierno se indica el mínimo para proponer y el stake propio; si no se llega, las opciones de proponer
  aparecen desactivadas, con la explicación.

### Pedir la retirada de un dato

En «ver lo que guarda» de una app, cada entrada lleva su botón **Pedir retirada** a la vista. Antes estaba dentro
del desplegable del JSON.

## Alternativas descartadas

- **Un porcentaje fijo del stake total** (por ejemplo, el 1 %). Con el stake muy repartido dejaría fuera a casi
  todos; con uno muy concentrado no frenaría a nadie relevante.
- **Un depósito por propuesta**, como en las retiradas. Frena el abuso, pero convierte proponer en algo que
  cuesta, también para quien tiene derecho de sobra. Se reserva para quien no tiene stake.
- **Limitar el número de propuestas abiertas por wallet.** Se esquiva repartiendo el stake entre varias wallets.
- **Que varias wallets pequeñas sumen para proponer.** Es justo, y añade un mecanismo de apoyos. Queda como
  mejora: hoy pueden pedírselo a alguien que llegue al mínimo.
- **Recorrer a los stakers para calcular la concentración.** Explicado arriba.

## Consecuencias

- En una red con el stake concentrado, proponer queda en manos de quienes tienen una parte apreciable. Es
  deliberado, y el porcentaje se cambia por votación.
- Repartir el stake propio entre varias wallets **no** ayuda a esquivar el mínimo: cada una tendría menos.
- La medida cuenta wallets, no personas: alguien puede aparentar que el stake está repartido dividiéndolo entre
  muchas wallets suyas, lo que baja el mínimo para todos. No gana nada para sí (sus wallets pequeñas también
  necesitan llegar), pero conviene saber que la cifra de «stakers efectivos» es un máximo.
- El mínimo se evalúa al proponer. Una propuesta ya abierta sigue su curso aunque su autor retire stake después.
- Probado en `test/root.js`: stake concentrado, repartido entre 20 iguales, ajuste a cero, exactitud de la medida
  tras aportar y retirar, y que votar y pedir retiradas siguen abiertos. En navegador: filtros, dirección propia
  de cada propuesta, opciones desactivadas por debajo del mínimo y botón de retirada en cada dato.

# 0009 · Las apps se sirven por ruta y el navegador las aísla

**Estado:** vigente. Sustituye a los subdominios, que llegaron a implementarse.

## Contexto

La visión original: «cuando a través de un nodo entras a `nombrenodo.com/loquesea`, entras a "loquesea" como
nombre de servicio. Si lo dejas vacío, entras al root».

El problema de las rutas es de seguridad del navegador. La wallet vive en la web del root, en el mismo dominio.
Si las apps se sirven en `nodo.com/app1/` y `nodo.com/app2/`, todas comparten **origen** con la wallet y entre
sí: una app podría leer el almacenamiento de la wallet, abrir su página y manipularla, o leer los datos de otra
app.

Por eso se implementó primero con **subdominios** (`nombre.nodo.com`), que dan un origen distinto a cada app, y
la ruta redirigía al subdominio. Funcionaba, pero se rechazó: «no queremos subdominios por app; ha de ser por
rutas». Los subdominios exigen además DNS con comodín y certificados comodín en cada nodo.

## Decisión

Las apps se sirven por ruta, y el nodo las envía con una política que hace que **el navegador las ejecute en un
origen aislado**:

```
Content-Security-Policy:
  default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob:;
  connect-src 'self';
  frame-ancestors 'none';
  sandbox allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox
```

- `sandbox` sin `allow-same-origin` da a la página un origen opaco: aunque su URL sea `nodo.com/app/`, para el
  navegador no comparte origen con nada. No puede leer `localStorage` ni cookies del dominio, ni manipular otras
  páginas del nodo.
- `connect-src 'self'` impide que la app conecte con servidores de fuera: «entornos muy controlados, sin
  visibilidad exterior».
- `allow-popups-to-escape-sandbox` permite que la ventana de la wallet que abre la app sí sea una página normal
  del root.

### Enrutado

| Ruta | Destino |
| --- | --- |
| `/_/…` | Sistema |
| `/<nombre>/…` con nombre vigente y apuntado | La app |
| `/<id>/…` con id de servicio existente | La app |
| `/<nombre>` sin barra final | Redirección a `/<nombre>/` |
| Cualquier otra | El servicio root |

Una ruta sin extensión que no corresponde a ningún fichero devuelve el `index.html` de la app (para apps de una
sola página).

### Cómo habla una app con la wallet

La app no puede tocar la wallet, así que le pide cosas abriendo una ventana del root y enviándole un mensaje:

- `wc.request(operación, datos, { value })`: que el usuario firme una operación.
- `wc.account()`: que el usuario diga qué wallet usa, sin firmar.

Como la app tiene origen opaco, **la ventana de la wallet no puede saber qué app la abrió**. Por eso no muestra
«la app X te pide…» como hecho comprobado, sino exactamente **qué se va a firmar**: servicio, operación, datos y
pago; y avisa de forma destacada si la operación actúa sobre el root (tus tokens, nombres, stake o votos).

## Alternativas descartadas

- **Subdominios.** Mejor aislamiento nativo y la app conserva `localStorage`, pero descartados por decisión
  expresa y por la carga de DNS y certificados.
- **Rutas sin aislamiento.** Inaceptable: cualquier app podría robar o manipular la wallet.
- **Wallet como extensión del navegador.** Es lo más seguro para importes serios, pero rompe el «todo web» y
  añade un paso de instalación. Queda como opción futura.

## Consecuencias

- La URL es la que se quería: `nodo.com/mi-app/`.
- **Una app no dispone de `localStorage`, cookies ni service workers.** Su estado vive en su almacén. Es una
  limitación real para quien desarrolla y está documentada en la guía.
- Las apps deben enlazar sus ficheros en relativo (`./estilo.css`), porque viven bajo una ruta.
- **Riesgo que no tiene solución técnica completa:** una app maliciosa puede dibujar una pantalla falsa pidiendo
  la contraseña maestra, y la barra de direcciones mostrará el dominio del nodo. Mitigación en curso: un sello
  personal que solo la web real del root puede mostrar. Ver [0018](0018-riesgos-y-deuda.md).
- La política no impide que una app saque datos por navegación (redirigir a una URL externa con datos en ella).
  Como los datos de las apps son públicos, el impacto es bajo.
- Comprobado en Chrome real: desde una app servida por ruta no se puede leer la bóveda, las cookies ni manipular
  la web del root, no se puede salir a internet, y sí se pueden leer los datos de la red.

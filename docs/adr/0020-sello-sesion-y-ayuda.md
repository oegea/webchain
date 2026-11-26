# 0020 · Sello personal, sesión de pestaña y ayuda en dos niveles

**Estado:** vigente.

## Contexto

Tras varias rondas de revisión de la interfaz, el encargo fue seguir criticándola: «usuarios noobs deben moverse
con mucha soltura, y técnicos deben encontrar también respuestas». Tres problemas quedaban señalados:

1. **Suplantación de la wallet.** Una app comparte dominio con la wallet
   ([0009](0009-apps-por-ruta-aisladas.md)). No puede tocarla, pero puede dibujar una pantalla idéntica a la de
   la contraseña maestra, y la barra de direcciones no la delata.
2. **Bloqueo en cada recarga.** La wallet desbloqueada vivía solo en memoria, así que recargar la página pedía
   la contraseña otra vez. Coherente con «pedir la contraseña al entrar», pero cansino.
3. **Vocabulario y profundidad.** La interfaz usa palabras (stake, validador, bloque) que un usuario nuevo no
   conoce, y a la vez no explicaba a un técnico qué garantiza la red ni cómo comprobarlo.

## Decisión

### Sello personal

Al crear la primera wallet se asignan al usuario **tres símbolos al azar**, su sello. Se guardan en el
almacenamiento del origen del root, que las apps no pueden leer porque corren aisladas.

El sello se muestra **siempre que se pide la contraseña maestra**: en los diálogos de la web y en la ventana de
firma que abren las apps. Una pantalla falsa dibujada por una app no puede conocerlo. La regla para el usuario
es una sola frase: «si no ves tu sello, no escribas la contraseña».

Se puede cambiar desde la página de wallets.

### Sesión de pestaña

La wallet en uso sigue desbloqueada **en esa pestaña** durante 15 minutos sin actividad. Cada uso renueva el
plazo. Se guarda en el almacenamiento de sesión del navegador (se borra al cerrar la pestaña) y se elimina al
bloquear. **Cambiar de wallet sigue pidiendo la contraseña**, y también cualquier acción sobre la bóveda (ver
la frase o una clave, exportar, añadir, quitar).

### Ayuda en dos niveles

- **Ayuda** (`#/help`), para quien empieza: lo básico en un minuto, un glosario de doce palabras (cada una
  enlaza a donde se usa) y ocho preguntas frecuentes (¿cuesta dinero?, ¿cómo consigo tokens?, ¿puede una app
  robarme?, ¿puedo deshacer un envío?, ¿es privado?, ¿quién manda?…).
- **Cómo funciona por dentro** (`#/tech`), para quien quiere el detalle: las piezas, la vida de una operación
  paso a paso, por qué todos los nodos obtienen lo mismo, qué puede comprobar uno mismo, la referencia de la API
  con enlaces vivos, lo que la red todavía no garantiza, y enlaces a estos ADR y al código.
- **Guía para crear apps** (`#/dev`), para quien desarrolla.
- Ayudas desplegables en contexto (qué es el stake, qué pasa si caduca un nombre, cómo sabe la red que un
  dominio es mío…), para no tener que salir de la página.

Todo enlazado desde el pie de cada página, y la ayuda también desde la bienvenida.

## Alternativas descartadas

- **Pedir la contraseña solo en una ventana aparte del navegador** (que sí muestra su URL). Más robusto frente a
  suplantación, pero empeora cada interacción y no evita que el usuario la escriba en una imitación.
- **Una frase elegida por el usuario** como sello. Más personal, pero añade un paso al alta; tres símbolos se
  recuerdan de un vistazo.
- **Mantener la clave en `localStorage` para no pedir nunca la contraseña.** Demasiado riesgo: sobreviviría al
  cierre del navegador.
- **Bloquear siempre al recargar.** Es lo que había.
- **Tutorial interactivo paso a paso.** Más vistoso, pero frágil de mantener; un glosario y unas preguntas
  frecuentes resuelven la mayoría de dudas.

## Consecuencias

- La suplantación pasa de «indetectable» a «detectable por un usuario que conozca su sello». **No es una
  solución técnica**: depende de que el usuario se fije. Sigue en la lista de riesgos
  ([0018](0018-riesgos-y-deuda.md)).
- El sello no es un secreto criptográfico: cualquier código que se ejecute en el origen del root puede leerlo.
  Protege frente a apps, no frente a un nodo malicioso.
- La sesión de pestaña deja la clave de la wallet en uso en el almacenamiento de sesión durante el plazo. Las
  apps no pueden leerlo (aislamiento), pero sí cualquier código del root. Es un equilibrio entre comodidad y
  exposición que conviene poder ajustar; hoy el plazo es fijo.
- Las tres páginas de ayuda son texto que hay que mantener al día en cada idioma; la prueba de traducciones
  garantiza que no falte ninguna clave, no que el contenido siga siendo cierto.
- Comprobado en navegador: el sello es el mismo en la página, en el diálogo de contraseña y en la ventana de
  firma; tras recargar, la wallet sigue desbloqueada; las páginas de ayuda y técnica se muestran completas.

# 0010 · Wallets derivadas de 24 palabras, bóveda cifrada en el navegador y copia exportable

**Estado:** vigente.

## Contexto

Lo pedido: una interfaz web «súper limpia» para generar wallets, elegir entre las que tienes, y que pida una
contraseña maestra cada vez que entras en una o cambias. Más adelante: que las cuentas se deriven de 24 palabras
«como hace Ledger», poder añadir pares de claves sueltos, y exportar e importar todo en un JSON cifrado con una
contraseña de exportación.

## Decisión

### Claves

Una wallet es un par ed25519. La dirección es `w` seguida de la clave pública en hexadecimal (65 caracteres).
No hay compresión ni suma de verificación en la dirección.

### Frase de 24 palabras

- **BIP-39** con la lista de palabras en inglés: 256 bits de entropía + 8 de suma de verificación → 24 palabras.
  La semilla se obtiene con PBKDF2-HMAC-SHA512, 2048 iteraciones, sal `mnemonic`.
- **SLIP-0010** para derivar claves ed25519 (solo derivación endurecida). Ruta de la cuenta *n*:
  `m/44'/7765'/n'/0'`. El número 7765 no está registrado; habría que registrar uno si el proyecto crece.
- Implementado con WebCrypto, sin librerías (`root/hd.js`), y verificado en las pruebas contra dos
  implementaciones de referencia (`@scure/bip39` y `ed25519-hd-key`).

De una sola frase salen todas las cuentas: «Nueva cuenta» deriva la siguiente sin apuntar nada más. Al
**recuperar** con la frase se trae la primera cuenta y las siguientes mientras tengan actividad en la red
(saldo, operaciones firmadas o stake).

### Creación guiada

1. Se muestran las 24 palabras, con la instrucción de apuntarlas en papel.
2. Se piden dos de ellas al azar, para comprobar que se apuntaron.
3. Se crea la contraseña maestra (mínimo 8 caracteres).

### Bóveda

Todo se guarda en el `localStorage` del origen del root, cifrado:

- clave derivada de la contraseña maestra con PBKDF2-SHA256 (310.000 iteraciones) y sal aleatoria;
- cifrado AES-GCM con vector aleatorio.

La bóveda contiene la frase, el índice de la siguiente cuenta y la lista de wallets (cada una con su origen:
derivada de la frase o añadida con su clave). Fuera de la bóveda solo hay una lista pública de nombres y
direcciones, para poder mostrarlas sin contraseña.

La contraseña se pide al entrar en una wallet, al cambiar de wallet y para cualquier acción sobre la bóveda (ver
la frase o una clave, añadir, quitar, exportar). La wallet desbloqueada vive solo en memoria.

### Claves sueltas y copia

- Se puede añadir una wallet con su clave privada; convive con las de la frase.
- **Exportar**: tras la contraseña maestra, se elige una contraseña de exportación y se descarga un JSON con la
  bóveda cifrada con esa segunda contraseña.
- **Importar**: se fusiona con lo que hubiera. Si la bóveda no tenía frase, adopta la de la copia; si tenía
  otra, las cuentas de la copia entran como wallets sueltas.

## Alternativas descartadas

- **Lista de palabras en español.** Existe una oficial, pero las frases no son compatibles entre listas y el
  inglés es lo que usan los monederos físicos. Cambiarla es fácil si se prefiere.
- **Guardar la clave sin cifrar, o cifrada con una contraseña por wallet.** Lo primero es inseguro; lo segundo,
  incómodo sin ganar nada.
- **Argon2 en lugar de PBKDF2.** Mejor frente a ataques con hardware, pero no está en WebCrypto y exigiría una
  librería.
- **Extensión de navegador o monedero físico.** Más seguro; fuera del alcance «todo web».

## Consecuencias

- Crear una wallet lleva un minuto y no pide correo ni teléfono.
- La contraseña maestra no se puede recuperar; lo que salva al usuario son las 24 palabras. Las wallets añadidas
  con clave no salen de la frase: hay que guardar su clave o una copia.
- **Límite que hay que decir claro:** si entras por el nodo de otra persona, ese operador puede servirte una web
  modificada que robe la contraseña. Para importes serios: nodo propio en local, o una futura extensión.
- En los importes la coma es el decimal y «1.000» se lee como 1. El envío tiene un paso de revisión que muestra
  la cantidad antes de confirmar.
- Comprobado en navegador: ni la frase ni las claves aparecen en claro en el almacenamiento ni en el fichero de
  copia; una frase mal escrita se rechaza con el motivo; y una copia se importa en un navegador vacío.

# 0019 · Dominios propios: alquiler en la cadena, verificación por DNS en cada nodo

**Estado:** vigente.

## Contexto

La petición: «estaría guay poder apuntar una app a través de un dominio convencional. Verificar el dominio con un
registro TXT, y que eso quede en registro. Que la asignación se pague por día también, con renovación automática.
Y que cuando entren con un hostname que haga match, lleve directamente. ¿Igual el TXT debe ser la clave pública
desde la que pagamos?»

El problema de fondo es que **el DNS no se puede consultar dentro del consenso**. Dos validadores pueden recibir
respuestas distintas (propagación, cachés, un servidor caído), y la lógica de la red no tiene acceso a la red
exterior precisamente para que todos obtengan el mismo resultado
([0002](0002-web-estatica-y-logica-determinista.md)). Así que «verificar el dominio y anotarlo como verificado»
no puede ser una operación de la cadena.

## Decisión

Separar las dos mitades:

### En la cadena: quién reclama el dominio y a qué app lo apunta

`root/logic/domains.js`. Un registro por dominio **y por wallet**:

```
dom:<dominio>:<wallet>   { target, expires, period, auto }
```

- `domain_rent` lo alquila por días (precio en el ajuste `domainDay`, 0,05 al día por defecto) y puede fijar ya
  el destino. `domain_point` lo cambia; `domain_auto` activa o quita la renovación.
- La renovación automática usa el mismo mecanismo que los nombres ([0013](0013-nombres-de-servicio.md)): una
  lista por día de caducidad que procesa el mantenimiento de cada bloque.
- **Varias wallets pueden reclamar el mismo dominio.** No hay «primero que llega»: en la cadena conviven todas
  las reclamaciones, y cada wallet gestiona solo la suya.

### En cada nodo: comprobar el DNS al servir

Cuando llega una petición cuyo `Host` no es el del propio nodo, el nodo:

1. consulta el registro `TXT` de `_webchain.<dominio>` y extrae las wallets publicadas con la forma
   `webchain=w…`;
2. para cada una, mira si esa wallet tiene en la cadena una reclamación vigente de ese dominio con destino;
3. si la encuentra, sirve esa app en todo el dominio.

Es decir: el TXT contiene **la wallet que paga**, tal como se intuía. La consulta se recuerda cinco minutos (un
minuto si no hay registro), con un tope de dominios en memoria.

Esto hace inútil «ocupar» dominios ajenos: quien alquile `midominio.com` sin controlar su DNS paga por nada,
porque ningún nodo le hará caso. Por eso no hace falta exclusividad en la cadena, y por eso tampoco se puede
bloquear al dueño legítimo.

### Cómo se sirve

- La app ocupa todo el dominio: `midominio.com/` es su raíz. `/_/api/…` y `/_/client.js` también responden ahí.
- Se le aplica la misma política de aislamiento que por ruta ([0009](0009-apps-por-ruta-aisladas.md)), para
  que una app se comporte igual entre por donde se entre.
- En un dominio propio la librería cliente no puede deducir qué app es por la ruta, ni dónde está la wallet.
  El nodo le inyecta ambas cosas: el servicio, su almacén y la dirección del nodo (donde vive la wallet del
  usuario). La ventana de firma se abre en el nodo.

### Lo que tiene que hacer el dueño del dominio

Dos registros en su DNS, que la web muestra listos para copiar:

| Tipo | Nombre | Valor |
| --- | --- | --- |
| `TXT` | `_webchain.midominio.com` | `webchain=<su wallet>` |
| `CNAME` o `A` | `midominio.com` | un nodo de la red |

### Para operadores

- `GET /_/api/domain/<dominio>` dice qué publica el DNS, quién lo ha reclamado y si está verificado.
- `GET /_/api/tls?domain=<dominio>` responde 200 solo si el dominio está verificado y apunta a una app. Sirve
  para que un proxy con certificados automáticos (por ejemplo, Caddy con TLS bajo demanda) sepa para qué
  dominios debe pedir certificado, y no se pueda abusar de él.
- En `config.json` se pueden fijar registros a mano (`dns`), para probar en local sin DNS real.

### Redes ya existentes

El ajuste `domainDay` no existía cuando nacieron las redes anteriores. La lógica nueva lo incorpora al activarse,
con su valor por defecto, para que se pueda cambiar por votación como los demás. Y los ajustes iniciales pasan a
guardarse en el génesis de cada red, para que añadir un ajuste al código no altere la re-ejecución de cadenas ya
creadas ([0015](0015-red-entre-nodos-y-persistencia.md)).

## Alternativas descartadas

- **Verificar en la cadena con un oráculo** (validadores que consultan el DNS y votan). Es la versión «correcta»
  de un dato externo, pero es mucha maquinaria para algo que cada nodo puede comprobar solo, y además el DNS
  puede cambiar después de verificado.
- **Exclusividad: el primero que alquila se queda el dominio.** Permitiría bloquear dominios ajenos.
- **Un token aleatorio en el TXT** en vez de la wallet. Exigiría guardar el reto en la cadena y no aporta nada:
  la wallet ya es pública y ya identifica a quien paga.
- **Sin aislamiento en dominios propios** (son otro origen y la app podría usar `localStorage`). Se prefirió un
  comportamiento único.

## Consecuencias

- Una app de la red puede tener su dominio de siempre, y sigue siendo la red quien la sirve.
- **La verificación depende de cada nodo y de su DNS.** Durante la propagación, unos nodos pueden servir el
  dominio y otros no. No es estado de consenso, y no pretende serlo.
- Si el dueño quita el registro TXT, el dominio deja de funcionar en minutos aunque el alquiler siga pagado.
- **El certificado TLS es cosa del operador del nodo** al que apunta el dominio. La red no emite certificados.
- El dominio apunta a **un** nodo (el del `CNAME`): si ese nodo cae, el dominio cae aunque la app siga viva en
  la red. Se mitiga apuntando a varios nodos con varios registros `A`.
- Quien controla el DNS de un dominio controla a dónde lleva; un secuestro de DNS secuestra la app en ese
  dominio. No es peor que en la web convencional.
- Un atacante puede provocar consultas DNS enviando cabeceras `Host` inventadas; están acotadas por la caché y
  solo se consultan nombres con forma de dominio.
- Probado en red de varios nodos: el dominio abre la app donde el DNS confirma a la wallet; una reclamación
  ajena no lo secuestra; un nodo cuyo DNS no lo confirma no lo sirve; renovación automática y caducidad.
- **No probado:** un dominio real con DNS real y certificado.

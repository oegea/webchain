# Guía para desenvolvedores: o modelo

**Para quen é:** para quen sabe facer unha páxina web con HTML e JavaScript e quere publicar unha aplicación na rede.

**Que convén ter lido antes:** [Que é webchain](01-que-es.md). Se che interesa o porqué dos custos, [Como funciona a rede](11-como-funciona.md).

A guía ten catro páxinas:

1. **O modelo** (esta): que é unha aplicación aquí, que leva dentro e como probala.
2. [A lóxica](21-la-logica.md): o código que executan os validadores.
3. [A web, a sinatura e a API](22-la-web-y-la-api.md): a páxina, como pide asinar, a API HTTP, nomes, dominios e publicar.
4. [Un exemplo completo, erros frecuentes e lista de comprobación](23-ejemplo-y-buenas-practicas.md).

Hai ademais un resumo compacto en inglés, pensado para axentes de IA: [`llms.txt`](../llms.txt).

Os exemplos tomados da guía da web van en inglés; os do cartafol `examples/` do repositorio (o club, o libro de visitas), en castelán, tal como están alí. Nestas páxinas «aplicación» e «servizo» son o mesmo, igual que «operación» e «método».

## Cinco palabras antes de empezar

| Palabra | Que é |
| --- | --- |
| **Almacén** | A lista de pares chave–valor onde unha aplicación garda os seus datos. É pública. |
| **Identificador** | O dunha aplicación empeza por `s`; o do seu almacén, por `d`. |
| **Titular** | A wallet que publicou a aplicación. |
| **Recibo** | O que devolve a rede tras executar unha operación: se foi ben, o resultado, e canto custou. |
| **Unidades mínimas** | Os importes van sempre en enteiros: 1 token = 1.000.000 unidades. |

## O modelo mental

Se vés de facer webs cun servidor detrás, hai que cambiar tres ideas.

**Non hai servidor teu.** Unha aplicación é un ficheiro zip que se garda no libro da rede. Dentro leva dúas cousas:

- **Páxinas**: HTML, CSS, JavaScript, imaxes. Os nodos entréganas tal cal ao navegador de quen visita. Non executan nada da túa páxina.
- **Lóxica** (opcional): un ficheiro JavaScript coas regras da túa aplicación. Este si o executan os nodos, pero dentro dunha caixa pechada: sen rede, sen ficheiros, sen reloxo propio. O único que pode facer é ler e escribir no almacén de datos da túa aplicación e mover os tokens que a aplicación teña.

**Non hai sesións nin contas de usuario.** Quen usa a túa aplicación identifícase coa súa wallet, que é a mesma en todas as aplicacións. Non gardas contrasinais nin correos. O único que a rede che garante é **que wallet asinou cada operación**, e con iso constrúese todo o demais.

**Ler e escribir son cousas moi distintas.**

| | Ler | Escribir |
| --- | --- | --- |
| Quen o fai | A túa páxina, preguntándolle ao nodo | A túa lóxica, executada por todos os validadores |
| Custa | Nada | Unha comisión, que paga quen asina |
| Tarda | O que unha petición web | Ata que o bloque é definitivo |
| Fai falta wallet | Non | Si |

A túa páxina non pode escribir no almacén. Só pode pedir, en nome de quen asina, que se execute unha función da túa lóxica. Esa función decide.

Isto é o que fai fiables os datos: calquera pode modificar a túa páxina no seu navegador, pero ninguén pode modificar a lóxica que executan os validadores, salvo o seu titular, e só publicando unha versión nova, que queda á vista.

**Todo é público.** O almacén pode lelo calquera. Non gardes nada secreto nin persoal.

## Que leva o zip

```
my-app/
  index.html      ← a páxina
  logic.js        ← as regras (opcional)
  app.json        ← título, descrición, icona e cor (opcional)
  app.js, style.css, logo.svg ...
```

- **`index.html`** é o que se lle entrega a quen abre a aplicación. Pode ir acompañado de todos os ficheiros que precise.
- **`logic.js`** contén as funcións que se poden pedir desde fóra. En vez dun só ficheiro podes usar un cartafol `logic/` con varios `.js`: únense por orde alfabética de nome.
- **`app.json`** só serve para presentala. Admite `title` (ata 40 caracteres), `description` (ata 160), `icon` (un ficheiro de imaxe do propio zip) e `color` (`#rrggbb`). Todo é opcional.

O zip ten que traer `index.html`, lóxica, ou as dúas cousas. Unha aplicación pode ser só páxina (unha web estática) ou só lóxica (un servizo que usan outras webs ou programas).

Límites do zip: como moito 500 ficheiros; o tamaño comprimido máximo é un axuste da rede (agora mesmo, {{param:maxZipKb}} KB); e non pode abrirse a máis de vinte veces o seu tamaño comprimido (máis 1 MB), nin a máis de 64 MB en total.

## A aplicación máis pequena

Un contador que calquera pode subir. Son dous ficheiros. Este exemplo é o da guía que trae a propia web, e a súa lóxica execútase na batería de probas do proxecto.

`my-app/index.html`:

```html
<!doctype html>
<meta charset="utf-8">
<title>Counter</title>
<h1 id="total">…</h1>
<button id="plus">+1</button>
<p id="msg"></p>

<script type="module">
  import * as wc from '/_/client.js';                     // every node serves this library

  const show = async () => { total.textContent = (await wc.get('total')) ?? 0; };   // reading is free
  show();

  plus.onclick = async () => {
    try {
      const receipt = await wc.request('add', { by: 1 }); // opens the user's wallet to sign
      msg.textContent = receipt.ok ? 'Saved by ' + receipt.from.slice(0, 8) : receipt.error;
      show();
    } catch (e) {
      msg.textContent = e.code === 'cancelled' ? 'Cancelled.' : 'Could not open the wallet.';
    }
  };
</script>
```

`my-app/logic.js`:

```js
// logic.js — runs on every validator. Same input, same result, everywhere.
export function add({ by }) {
  if (!Number.isInteger(by) || by < 1 || by > 10) fail('Pick a number from 1 to 10.');
  const total = (db.get('total') ?? 0) + by;
  db.set('total', total);
  db.set('last', { wallet: ctx.sender, by, time: ctx.time });
  return { total };                       // comes back to your page in the receipt
}
```

Que pasa cando alguén preme o botón:

1. A páxina chama a `wc.request('add', { by: 1 })`.
2. Ábrese unha xanela da wallet, que é do nodo e non da túa aplicación. A persoa ve que se lle pide e asina.
3. A operación viaxa á rede. Un validador métea nun bloque; todos executan `add({ by: 1 })` e comproban que lles dá o mesmo.
4. Cando o bloque é definitivo, `wc.request` devolve o **recibo**: se foi ben, o que devolveu a túa función e quen asinou.
5. A páxina volve ler o total.

## Probala na túa máquina

Non fai falta gastar tokens da rede real para desenvolver. Podes levantar no teu ordenador unha rede completa dun só nodo, cuxos tokens son todos teus.

Requisito: Node.js 22.7 ou posterior.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # unha rede nova na túa máquina; pídeche escoller un contrasinal
webchain start           # abre http://localhost:8080
```

Despois, nesta orde:

**1. Publica o teu cartafol.** Abre outro terminal, entra no cartafol `webchain` e repite a liña do `alias` (só vale no terminal onde se escribiu). As ordes que asinan pídenche o contrasinal que escolliches en `init`. A aplicación responde xa en `http://localhost:8080/<identificador>/`; poñerlle un nome é opcional. Tamén podes publicar sen terminal: en `http://localhost:8080`, en **Apps**, arrastra o cartafol.

```sh
webchain deploy ../my-app                # imprime o identificador da aplicación (empeza por s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # o identificador que imprimiu deploy
```

As ordes asinan coa wallet fundadora desa rede local se non indicas outra con `--from`.

**2. Ten no navegador unha wallet con saldo.** Sen isto, ao premer o botón da túa aplicación ábrese a xanela de sinatura e non hai con que asinar. No terminal, `webchain wallet export founder` mostra a chave privada da wallet fundadora. En `http://localhost:8080`, preme **Xa teño unha → Unha chave privada** e pégaa. (Se ese navegador xa ten wallets: preme na túa wallet, arriba, para abrir **As túas wallets**, e usa **Engadir con chave privada**.)

**3. Abre a aplicación**: `http://localhost:8080/my-app/`, e preme o botón.

**4. Cambia e volve publicar.** Cada cambio, tamén da páxina ou dos estilos, é unha publicación nova:

```sh
webchain deploy ../my-app --update s1f…
```

E recargas. Os datos que a aplicación xa gardase consérvanse entre versións.

Non podes abrir `index.html` directamente desde o disco para probar: a páxina importa `/_/client.js`, que só existe servida por un nodo. Para maquetar sen publicar cada vez, traballa con datos de proba e deixa a importación para o final.

## Os teus usuarios precisan tokens

É a primeira pregunta de quen vén de facer webs correntes, e a resposta condiciona o deseño:

- **Ler é libre.** Quen visita a túa aplicación vea enteira sen wallet e sen tokens.
- **Escribir págao quen asina.** A comisión sae sempre da wallet que asina a operación. A túa aplicación non pode pagala polos seus usuarios.
- **Quen non ten wallet** e preme un botón que pide sinatura ve a xanela da rede dicíndolle que aínda non ten wallet, cunha ligazón para creala.
- **De onde sacan os tokens:** de alguén que llos envíe. Ti mesmo podes enviárllelos, e a túa lóxica pode pagarlle a unha wallet con `pay` desde o saldo da aplicación. O token non se vende: dáse gratis a quen o pide para probar a rede ([Primeiros pasos](05-primeros-pasos.md)).

Deseña pensando que a maioría dos teus visitantes só lerá.

**Canto consome na rede en marcha, cos axustes de hoxe:** publicar custa {{tokens:storagePerKb}} por cada KB do zip (o contador de arriba ocupa menos de 1 KB); un nome de 5 a 7 caracteres, {{tokens:nameMid}} por día; e cada pulsación do botón, da orde de {{fee:300}}, tendo libres {{maxfee:app}}. Para publicar hai que ter libres ademais {{maxfee:transfer}}. Esas cifras son as dunha operación de menos de 1 KB; desde a versión 5 do protocolo, se a túa aplicación envía moitos datos nunha operación, cada KB adicional consome {{tokens:storagePerKb}} máis.

**Se usas un empaquetador** (Vite e similares), marca `/_/client.js` como externo: sérveo o nodo e non debe entrar no teu paquete.

## O que convén saber antes de seguir

- **O código dunha aplicación publicada é público** e queda no libro coa súa pegada. Calquera pode comprobar que código exacto executa a rede.
- **Só a wallet que publicou unha aplicación pode publicar unha versión nova.**
- **Non existe unha operación para despublicar.** Podes publicar unha versión nova baleira de contido e deixar de apuntarlle o seu nome, pero as versións anteriores seguen no libro. Os nodos conservan o zip da versión vixente e o da anterior; das máis antigas gardan só a pegada. Non o tomes como un borrado: quen copiou o libro antes pode conservalas.
- **A rede pode retirar ou borrar contido.** Os que teñen stake poden votar que unha aplicación ou un dato seu deixe de servirse, e en casos graves que se borre. A túa aplicación ten que toleralo; explícase en [A web, a sinatura e a API](22-la-web-y-la-api.md). O porqué está en [Por que existe e que defende](10-valores.md).
- **Os axustes da rede cambian.** As comisións, os prezos e varios límites pode cambialos unha votación. Non os escribas á man no teu código: leos do nodo (`wc.status()` devolve os vixentes en `params`).
- **É software experimental.** Non constrúas sobre el nada que non poidas permitirte perder.

**Seguinte:** [A lóxica](21-la-logica.md)

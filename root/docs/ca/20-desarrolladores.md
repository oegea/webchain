# Guia per a desenvolupadors: el model

**Per a qui és:** per a qui sap fer una pàgina web amb HTML i JavaScript i vol publicar una aplicació a la xarxa.

**Què convé haver llegit abans:** [Què és webchain](01-que-es.md). Si t’interessa el perquè dels costos, [Com funciona la xarxa](11-como-funciona.md).

La guia té quatre pàgines:

1. **El model** (aquesta): què és una aplicació aquí, què porta a dins i com provar-la.
2. [La lògica](21-la-logica.md): el codi que executen els validadors.
3. [La web, la signatura i l’API](22-la-web-y-la-api.md): la pàgina, com demana signar, l’API HTTP, noms, dominis i publicar.
4. [Un exemple complet, errors freqüents i llista de comprovació](23-ejemplo-y-buenas-practicas.md).

Hi ha a més un resum compacte en anglès, pensat per a agents d’IA: [`llms.txt`](../llms.txt).

Els exemples presos de la guia de la web van en anglès; els de la carpeta `examples/` del repositori (el club, el llibre de visites), en castellà, tal com hi són. En aquestes pàgines «aplicació» i «servei» són el mateix, igual que «operació» i «mètode».

## Cinc paraules abans de començar

| Paraula | Què és |
| --- | --- |
| **Magatzem** | La llista de parells clau–valor on una aplicació desa les seves dades. És pública. |
| **Identificador** | El d’una aplicació comença per `s`; el del seu magatzem, per `d`. |
| **Titular** | La wallet que va publicar l’aplicació. |
| **Rebut** | El que retorna la xarxa després d’executar una operació: si ha anat bé, el resultat, i quant ha costat. |
| **Unitats mínimes** | Els imports van sempre en enters: 1 token = 1.000.000 unitats. |

## El model mental

Si vens de fer webs amb un servidor al darrere, cal canviar tres idees.

**No hi ha cap servidor teu.** Una aplicació és un fitxer zip que es desa al llibre de la xarxa. A dins porta dues coses:

- **Pàgines**: HTML, CSS, JavaScript, imatges. Els nodes les lliuren tal qual al navegador de qui visita. No executen res de la teva pàgina.
- **Lògica** (opcional): un fitxer JavaScript amb les regles de la teva aplicació. Aquest sí que l’executen els nodes, però dins d’una caixa tancada: sense xarxa, sense fitxers, sense rellotge propi. L’única cosa que pot fer és llegir i escriure al magatzem de dades de la teva aplicació i moure els tokens que l’aplicació tingui.

**No hi ha sessions ni comptes d’usuari.** Qui fa servir la teva aplicació s’identifica amb la seva wallet, que és la mateixa a totes les aplicacions. No deses contrasenyes ni correus. L’única cosa que la xarxa et garanteix és **quina wallet ha signat cada operació**, i amb això es construeix tota la resta.

**Llegir i escriure són coses molt diferents.**

| | Llegir | Escriure |
| --- | --- | --- |
| Qui ho fa | La teva pàgina, preguntant al node | La teva lògica, executada per tots els validadors |
| Costa | Res | Una comissió, que paga qui signa |
| Triga | El que triga una petició web | Fins que el bloc és definitiu |
| Cal wallet | No | Sí |

La teva pàgina no pot escriure al magatzem. Només pot demanar, en nom de qui signa, que s’executi una funció de la teva lògica. Aquesta funció decideix.

Això és el que fa fiables les dades: qualsevol pot modificar la teva pàgina al seu navegador, però ningú no pot modificar la lògica que executen els validadors, tret del seu titular, i només publicant una versió nova, que queda a la vista.

**Tot és públic.** El magatzem el pot llegir qualsevol. No hi desis res secret ni personal.

## Què porta el zip

```
my-app/
  index.html      ← la pàgina
  logic.js        ← les regles (opcional)
  app.json        ← títol, descripció, icona i color (opcional)
  app.js, style.css, logo.svg ...
```

- **`index.html`** és el que es lliura a qui obre l’aplicació. Pot anar acompanyat de tots els fitxers que necessiti.
- **`logic.js`** conté les funcions que es poden demanar des de fora. En comptes d’un sol fitxer pots fer servir una carpeta `logic/` amb diversos `.js`: s’uneixen per ordre alfabètic de nom.
- **`app.json`** només serveix per presentar-la. Admet `title` (fins a 40 caràcters), `description` (fins a 160), `icon` (un fitxer d’imatge del mateix zip) i `color` (`#rrggbb`). Tot és opcional.

El zip ha de portar `index.html`, lògica, o totes dues coses. Una aplicació pot ser només pàgina (una web estàtica) o només lògica (un servei que fan servir altres webs o programes).

Límits del zip: com a molt 500 fitxers; la mida comprimida màxima és un ajust de la xarxa (ara mateix, {{param:maxZipKb}} KB); i no es pot obrir a més de vint vegades la seva mida comprimida (més 1 MB), ni a més de 64 MB en total.

## L’aplicació més petita

Un comptador que qualsevol pot fer pujar. Són dos fitxers. Aquest exemple és el de la guia que porta la mateixa web, i la seva lògica s’executa a la bateria de proves del projecte.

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

Què passa quan algú prem el botó:

1. La pàgina crida `wc.request('add', { by: 1 })`.
2. S’obre una finestra de la wallet, que és del node i no de la teva aplicació. La persona veu què se li demana i signa.
3. L’operació viatja a la xarxa. Un validador la posa en un bloc; tots executen `add({ by: 1 })` i comproven que els dona el mateix.
4. Quan el bloc és definitiu, `wc.request` retorna el **rebut**: si ha anat bé, el que ha retornat la teva funció i qui ha signat.
5. La pàgina torna a llegir el total.

## Provar-la a la teva màquina

No cal gastar tokens de la xarxa real per desenvolupar. Pots aixecar al teu ordinador una xarxa completa d’un sol node, els tokens de la qual són tots teus.

Requisit: Node.js 22.7 o posterior.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # una xarxa nova a la teva màquina; et demana que triïs una contrasenya
webchain start           # obre http://localhost:8080
```

Després, en aquest ordre:

**1. Publica la teva carpeta.** Obre un altre terminal, entra a la carpeta `webchain` i repeteix la línia de l’`alias` (només val al terminal on es va escriure). Les ordres que signen et demanen la contrasenya que vas triar a `init`. L’aplicació respon ja a `http://localhost:8080/<identificador>/`; posar-li un nom és opcional. També pots publicar sense terminal: a `http://localhost:8080`, a **Apps**, arrossega-hi la carpeta.

```sh
webchain deploy ../my-app                # imprimeix l’identificador de l’aplicació (comença per s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # l’identificador que ha imprès deploy
```

Les ordres signen amb la wallet fundadora d’aquesta xarxa local si no n’indiques una altra amb `--from`.

**2. Tingues al navegador una wallet amb saldo.** Sense això, en prémer el botó de la teva aplicació s’obre la finestra de signatura i no hi ha amb què signar. Al terminal, `webchain wallet export founder` ensenya la clau privada de la wallet fundadora. A `http://localhost:8080`, prem **Ja en tinc una → Una clau privada** i enganxa-la. (Si aquest navegador ja té wallets: prem la teva wallet, a dalt, per obrir **Les teves wallets**, i fes servir **Afegeix amb clau privada**.)

**3. Obre l’aplicació**: `http://localhost:8080/my-app/`, i prem el botó.

**4. Canvia i torna a publicar.** Cada canvi, també de la pàgina o dels estils, és una publicació nova:

```sh
webchain deploy ../my-app --update s1f…
```

I recarregues. Les dades que l’aplicació ja hagués desat es conserven entre versions.

No pots obrir `index.html` directament des del disc per provar: la pàgina importa `/_/client.js`, que només existeix servida per un node. Per maquetar sense publicar cada vegada, treballa amb dades de prova i deixa la importació per al final.

## Els teus usuaris necessiten tokens

És la primera pregunta de qui ve de fer webs corrents, i la resposta condiciona el disseny:

- **Llegir és lliure.** Qui visita la teva aplicació la veu sencera sense wallet i sense tokens.
- **Escriure ho paga qui signa.** La comissió surt sempre de la wallet que signa l’operació. La teva aplicació no la pot pagar pels seus usuaris.
- **Qui no té wallet** i prem un botó que demana signatura veu la finestra de la xarxa dient-li que encara no té wallet, amb un enllaç per crear-la.
- **D’on treuen els tokens:** d’algú que els hi enviï. Tu mateix els hi pots enviar, i la teva lògica pot pagar a una wallet amb `pay` des del saldo de l’aplicació. El token no es ven: es dona gratis a qui el demana per provar la xarxa ([Primers passos](05-primeros-pasos.md)).

Dissenya pensant que la majoria dels teus visitants només llegirà.

**Quant consumeix a la xarxa en marxa, amb els ajustos d’avui:** publicar costa {{tokens:storagePerKb}} per cada KB del zip (el comptador de més amunt ocupa menys d’1 KB); un nom de 5 a 7 caràcters, {{tokens:nameMid}} per dia; i cada pulsació del botó, de l’ordre de {{fee:300}}, tenint lliures {{maxfee:app}}. Per publicar cal tenir lliures a més {{maxfee:transfer}}. Aquestes xifres són les d’una operació de menys d’1 KB; des de la versió 5 del protocol, si la teva aplicació envia moltes dades en una operació, cada KB addicional consumeix {{tokens:storagePerKb}} més.

**Si fas servir un empaquetador** (Vite i similars), marca `/_/client.js` com a extern: el serveix el node i no ha d’entrar al teu paquet.

## El que convé saber abans de continuar

- **El codi d’una aplicació publicada és públic** i queda al llibre amb la seva empremta. Qualsevol pot comprovar quin codi exacte executa la xarxa.
- **Només la wallet que va publicar una aplicació en pot publicar una versió nova.**
- **No existeix cap operació per despublicar.** Pots publicar una versió nova buida de contingut i deixar d’apuntar-hi el seu nom, però les versions anteriors continuen al llibre. Els nodes conserven el zip de la versió vigent i el de l’anterior; de les més antigues només en guarden l’empremta. No ho prenguis com un esborrat: qui va copiar el llibre abans les pot conservar.
- **La xarxa pot retirar o esborrar contingut.** Els qui tenen stake poden votar que una aplicació o una dada seva es deixi de servir, i en casos greus que s’esborri. La teva aplicació ho ha de tolerar; s’explica a [La web, la signatura i l’API](22-la-web-y-la-api.md). El perquè és a [Per què existeix i què defensa](10-valores.md).
- **Els ajustos de la xarxa canvien.** Les comissions, els preus i diversos límits els pot canviar una votació. No els escriguis a mà al teu codi: llegeix-los del node (`wc.status()` retorna els vigents a `params`).
- **És programari experimental.** No hi construeixis a sobre res que no et puguis permetre perdre.

**Següent:** [La lògica](21-la-logica.md)

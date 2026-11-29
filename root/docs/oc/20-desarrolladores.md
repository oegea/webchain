# Guida entà desvolopaires: eth modèl

**Entà qui ei:** entà qui sap hèr ua pagina web damb HTML e JavaScript e vò publicar ua aplicacion en hilat.

**Qué conven auer liejut abans:** [Qué ei webchain](01-que-es.md). Se t’interèsse eth perqué des còsti, [Com foncione er hilat](11-como-funciona.md).

Era guida a quate pagines:

1. **Eth modèl** (aguesta): qué ei ua aplicacion aciu, qué pòrte laguens e com provar-la.
2. [Era logica](21-la-logica.md): eth còdi qu’executen es validadors.
3. [Era web, era signatura e era API](22-la-web-y-la-api.md): era pagina, com demane signar, era API HTTP, nòms, domenis e publicar.
4. [Un exemple complet, errors frequents e lista de comprovacion](23-ejemplo-y-buenas-practicas.md).

I a ath delà un resumit compacte en anglés, pensat entà agents d’IA: [`llms.txt`](../llms.txt).

Es exemples prenudi dera guida dera web van en anglés; es dera carpeta `examples/` deth repositòri (eth club, eth libre de visites), en espanhòu, tau coma son aquiu. En aguestes pagines «aplicacion» e «servici» son çò de madeish, parièr que «operacion» e «metòde».

## Cinc paraules abans de començar

| Paraula | Qué ei |
| --- | --- |
| **Magasèm** | Era lista de pars clau–valor a on ua aplicacion sauve es sues donades. Ei publica. |
| **Identificador** | Eth d’ua aplicacion comence per `s`; eth deth sòn magasèm, per `d`. |
| **Titular** | Era wallet que publiquèc era aplicacion. |
| **Recebut** | Çò que torne er hilat dempús d’executar ua operacion: s’anèc ben, eth resultat, e guaire costèc. |
| **Unitats minimes** | Es impòrts van tostemp en entièrs: 1 token = 1.000.000 unitats. |

## Eth modèl mentau

Se vies de hèr webs damb un servidor ath darrèr, cau cambiar tres idèes.

**Non i a servidor tòn.** Ua aplicacion ei un fichèr zip que se sauve en libre der hilat. Laguens pòrte dues causes:

- **Pagines**: HTML, CSS, JavaScript, imatges. Es nòdes les autregen taus quaus ath navegador de qui visite. Non executen arren dera tua pagina.
- **Logica** (opcionau): un fichèr JavaScript damb es règles dera tua aplicacion. Aguest òc que l’executen es nòdes, mès laguens d’ua caisha barrada: sense hilat, sense fichèrs, sense relòtge pròpri. Era soleta causa que pòt hèr ei liéger e escríuer en magasèm de donades dera tua aplicacion e mòir es tokens qu’era aplicacion age.

**Non i a sessions ne compdes d’usuari.** Qui utilize era tua aplicacion s’identifique damb era sua wallet, qu’ei era madeisha en totes es aplicacions. Non sauves contrasenhes ne corrèus. Era soleta causa qu’er hilat te garantís ei **quina wallet signèc cada operacion**, e damb aquerò se bastís tot çò d’aute.

**Liéger e escríuer son causes fòrça diferentes.**

| | Liéger | Escríuer |
| --- | --- | --- |
| Qui ac hè | Era tua pagina, en tot preguntar ath nòde | Era tua logica, executada per toti es validadors |
| Còste | Arren | Ua comission, que pague qui signe |
| Tarde | Çò qu’ua peticion web | Enquia qu’eth blòc ei definitiu |
| Cau wallet | Non | Òc |

Era tua pagina non pòt escríuer en magasèm. Sonque pòt demanar, en nòm de qui signe, que s’execute ua foncion dera tua logica. Aquera foncion decidís.

Açò ei çò que hè fidables es donades: quinsevolh pòt modificar era tua pagina en sòn navegador, mès arrés pòt modificar era logica qu’executen es validadors, exceptat eth sòn titular, e sonque en tot publicar ua version naua, que demore ara vista.

**Tot ei public.** Eth magasèm lo pòt liéger quinsevolh. Non i sauves arren de secrèt ne de personau.

## Qué pòrte eth zip

```
my-app/
  index.html      ← era pagina
  logic.js        ← es règles (opcionau)
  app.json        ← títol, descripcion, icòna e color (opcionau)
  app.js, style.css, logo.svg ...
```

- **`index.html`** ei çò que s’autrege a qui daurís era aplicacion. Pòt anar acompanhat de toti es fichèrs que li calguen.
- **`logic.js`** conten es foncions que se pòden demanar des de dehòra. En lòc d’un solet fichèr pòs utilizar ua carpeta `logic/` damb diuèrsi `.js`: se junhen per orde alfabetic de nòm.
- **`app.json`** sonque servís entà presentar-la. Admet `title` (enquia 40 caractèrs), `description` (enquia 160), `icon` (un fichèr d’imatge deth pròpri zip) e `color` (`#rrggbb`). Tot ei opcionau.

Eth zip a de portar `index.html`, logica, o es dues causes. Ua aplicacion pòt èster sonque pagina (ua web estatica) o sonque logica (un servici qu’utilizen d’autes webs o programes).

Limits deth zip: coma maxim 500 fichèrs; era mesura comprimida maxima ei un ajustament der hilat (ara madeish, {{param:maxZipKb}} KB); e non se pòt daurir a mès de vint còps era sua mesura comprimida (mès 1 MB), ne a mès de 64 MB en totau.

## Era aplicacion mès petita

Un compdador que quinsevolh pòt pujar. Son dus fichèrs. Aguest exemple ei eth dera guida que pòrte era pròpria web, e era sua logica s’execute ena bateria de pròves deth projècte.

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

Qué se passe quan quauqu’un clique eth boton:

1. Era pagina cride `wc.request('add', { by: 1 })`.
2. Se daurís ua hièstra dera wallet, qu’ei deth nòde e non dera tua aplicacion. Era persona ve qué se li demane e signe.
3. Era operacion viatge entar hilat. Un validador la met en un blòc; toti executen `add({ by: 1 })` e compròven que les da çò de madeish.
4. Quan eth blòc ei definitiu, `wc.request` torne eth **recebut**: s’anèc ben, çò que tornèc era tua foncion e qui signèc.
5. Era pagina torne a liéger eth totau.

## Provar-la ena tua maquina

Non cau despéner tokens der hilat reau entà desvolopar. Pòs lheuar en tòn ordinador un hilat complet d’un solet nòde, qu’es sòns tokens son toti tòns.

Requisit: Node.js 22.7 o posterior.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # un hilat nau ena tua maquina; te demane de causir ua contrasenha
webchain start           # daurís http://localhost:8080
```

Dempús, en aguest orde:

**1. Publica era tua carpeta.** Daurís ua auta terminau, entra ena carpeta `webchain` e repetís era linha der `alias` (sonque vau ena terminau a on s’escriuec). Es comandes que signen te demanen era contrasenha que causires en `init`. Era aplicacion respon ja en `http://localhost:8080/<identificador>/`; méter-li un nòm ei opcionau. Tanben pòs publicar sense terminau: en `http://localhost:8080`, en **Apps**, arrossega era carpeta.

```sh
webchain deploy ../my-app                # imprimís er identificador dera aplicacion (comence per s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # er identificador qu’imprimic deploy
```

Es comandes signen damb era wallet fondadora d’aqueth hilat locau se non n’indiques ua auta damb `--from`.

**2. Ages en navegador ua wallet damb sòlde.** Sense açò, en clicar eth boton dera tua aplicacion se daurís era hièstra de signatura e non i a damb qué signar. Ena terminau, `webchain wallet export founder` mòstre era clau privada dera wallet fondadora. En `http://localhost:8080`, clica **Ja n’è ua → Ua clau privada** e pega-la. (S’aqueth navegador ja a wallets: clica era tua wallet, ensús, entà daurir **Es tues wallets**, e utiliza **Híger damb clau privada**.)

**3. Daurís era aplicacion**: `http://localhost:8080/my-app/`, e clica eth boton.

**4. Cambia e torna a publicar.** Cada cambi, tanben dera pagina o des estils, ei ua publicacion naua:

```sh
webchain deploy ../my-app --update s1f…
```

E recargues. Es donades qu’era aplicacion ja auesse sauvat se consèrven entre versions.

Non pòs daurir `index.html` dirèctament des deth disc entà provar: era pagina impòrte `/_/client.js`, que sonque existís servida per un nòde. Entà maquetar sense publicar cada còp, trabalha damb donades de pròva e dèisha era importacion entara fin.

## Es tòns usuaris an besonh de tokens

Ei era prumèra pregunta de qui ven de hèr webs correntes, e era responsa condicione eth dessenh:

- **Liéger ei liure.** Qui visite era tua aplicacion la ve sancera sense wallet e sense tokens.
- **Escríuer ac pague qui signe.** Era comission ges tostemp dera wallet que signe era operacion. Era tua aplicacion non la pòt pagar pes sòns usuaris.
- **Qui non a wallet** e clique un boton que demane signatura ve era hièstra der hilat que li ditz qu’encara non a wallet, damb un ligam entà crear-la.
- **D’a on trèn es tokens:** de quauqu’un que les ac envie. Tu madeish les ac pòs enviar, e era tua logica pòt pagar a ua wallet damb `pay` des deth sòlde dera aplicacion. Eth token non se ven: se da a gratis a qui lo demane entà provar er hilat ([Prumèrs passi](05-primeros-pasos.md)).

Dessenha en tot pensar qu’era majoritat des tòns visitants sonque liegerà.

**Guaire consumís en hilat en marcha, damb es ajustaments d’aué:** publicar còste {{tokens:storagePerKb}} per cada KB deth zip (eth compdador de dessús ocupe mens d’1 KB); un nòm de 5 a 7 caractèrs, {{tokens:nameMid}} per dia; e cada clic deth boton, der orde de {{fee:300}}, en tot auer liures {{maxfee:app}}. Entà publicar cau auer liures ath delà {{maxfee:transfer}}. Aguestes chifres son es d’ua operacion de mens d’1 KB; des dera version 5 deth protocòl, s’era tua aplicacion envie fòrça donades en ua operacion, cada KB addicionau consumís {{tokens:storagePerKb}} mès.

**S’utilizes un empaquetador** (Vite e semblables), mèrca `/_/client.js` coma extèrn: lo servís eth nòde e non a d’entrar en tòn paquet.

## Çò que conven saber abans de seguir

- **Eth còdi d’ua aplicacion publicada ei public** e demore en libre damb era sua emprenta. Quinsevolh pòt comprovar quin còdi exacte execute er hilat.
- **Sonque era wallet que publiquèc ua aplicacion pòt publicar ua version naua.**
- **Non existís ua operacion entà despublicar.** Pòs publicar ua version naua ueda de contengut e deishar d’apuntar-li eth sòn nòm, mès es versions anteriores contunhen en libre. Es nodes consèrven eth zip dera version vigenta e eth dera anteriora; des mès antigues sonque ne sauven era emprenta. Non ac prengues coma un esfaçament: qui copièc eth libre abans les pòt conservar.
- **Er hilat pòt retirar o esfaçar contengut.** Es qu’an stake pòden votar qu’ua aplicacion o ua donada sua se dèishe de servir, e en casi grèus que s’esface. Era tua aplicacion ac a de tolerar; s’explique en [Era web, era signatura e era API](22-la-web-y-la-api.md). Eth perqué ei en [Per qué existís e qué defen](10-valores.md).
- **Es ajustaments der hilat cambien.** Es comissions, es prètzi e diuèrsi limits les pòt cambiar ua votacion. Non les escriues a man en tòn còdi: lieg-les deth nòde (`wc.status()` torne es vigents en `params`).
- **Ei logiciau experimentau.** Non bastisques ath dessús arren que non te pogues perméter de pèrder.

**Seguent:** [Era logica](21-la-logica.md)

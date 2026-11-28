# Per què existeix i què defensa

**Per a qui és:** per a qui vol entendre el perquè del projecte abans de fer-lo servir, sostenir-lo o criticar-lo.

**Què convé haver llegit abans:** les pàgines de la primera part, sobretot [Què és webchain](01-que-es.md) i [El token](02-el-token.md).

## D’on parteix

Durant un temps qualsevol va poder posar en peu un lloc web propi. Avui publicar depèn, gairebé sempre, d’unes poques plataformes que decideixen què es veu i què desapareix, i que poden canviar les seves condicions quan vulguin.

Aquest projecte parteix d’una convicció del seu autor: publicar sense demanar permís —un text, una eina, la feina d’un grup— és valuós, i convé que existeixi una manera de fer-ho que no depengui de la voluntat d’una empresa.

En començar, això és un objectiu i no un fet. Per publicar calen tokens, i gairebé tots els té l’autor; es donen gratis a qui els demana. Mentre sigui així, publicar aquí depèn d’una persona. Deixaria de dependre d’ella en la mesura que els tokens fossin en més mans.

Està pensat per a qui aprèn pel seu compte, per a qui ensenya, per a un grup de recerca, una associació o un mitjà petit.

Per això la xarxa està construïda per no tenir una empresa que la controli, les seves regles són públiques i només canvien per votació. Al principi aquesta votació la decideix una persona, l’autor. El final d’aquesta pàgina hi torna.

## Què s’intenta i què no

**S’intenta** posar en marxa una xarxa repartida entre diverses persones que funcioni i que qualsevol pugui fer servir: comprovar si una xarxa així pot ser útil i comprensible.

**No s’intenta** fer negoci. Per a l’autor, Oriol Egea, que el va idear i el va programar, és un projecte personal i no professional: els tokens que té els dona gratis i no els ven. El programa és de codi obert: qualsevol el pot llegir, fer servir, modificar o muntar la seva pròpia xarxa.

No hi ha un pla tancat. És un projecte personal. No es busquen validadors: no hi ha convocatòria ni condicions publicades. Els nodes que validen són de l’autor i de persones que ell coneix personalment i que formen part del projecte, amb qui ho ha parlat. El protocol és obert: qualsevol pot muntar un node amb el programa, que és lliure. Repartir el govern de la xarxa continua sent un objectiu, i es fa per aquesta via: cedint stake a persones que l’autor coneix. Què suposaria que l’stake es repartís és a [El token](02-el-token.md).

## Per què en aquesta xarxa es pot retirar material

Seria còmode dir que en una xarxa com aquesta «res no es pot esborrar». Aquí s’ha decidit el contrari, per dues raons.

**Primera: els qui sostenen la xarxa són persones, i en responen.** Qui manté un node lliura des de la seva màquina el que la xarxa allotja, viu en algun lloc i està subjecte a les seves lleis. Si no pogués deixar de servir un contingut, l’única manera de complir una ordre seria apagar el node. Una xarxa així només la podrien sostenir els qui estiguessin disposats a incomplir la llei.

**Segona: hi ha continguts que fan mal a persones concretes**, i aquest mal dura mentre el contingut se serveix: una suplantació, una campanya d’assetjament, dades personals publicades sense permís. Poder deixar de servir-lo és l’única cosa que l’atura.

I no és un cas teòric: avui qualsevol genera una aplicació en minuts, i una estafa es publica amb la mateixa facilitat que un blog.

El cost d’aquesta decisió és real: el mateix mecanisme que retira una estafa pot retirar una cosa legítima si la vota una majoria suficient. La resta de la pàgina explica què s’ha fet perquè això sigui difícil i quedi a la vista.

## Qui ho pot fer: tres vies

L’important no és només que es pugui, sinó **qui** pot i **amb quant acord**. Hi ha tres vies. Cadascuna arriba més lluny que l’anterior i exigeix, per això, un acord més ampli. Cap no és en mans d’un usuari solt: un usuari no pot retirar res; ho pot demanar.

### Via 1: qui manté un node, al seu node

Qui manté un node pot fer que el seu node deixi de servir un contingut concret. Ho decideix sol, sota la seva responsabilitat, sense esperar cap votació: perquè li ho exigeix una autoritat del seu país, perquè algú l’ha avisat o perquè ho ha vist ell.

L’ha d’afegir a una llista i reiniciar el node. L’efecte es limita al seu node. Els altres continuen servint aquest contingut mentre els qui els mantenen o la xarxa no decideixin una altra cosa. I és públic: cada node mostra la llista del que ha bloquejat pel seu compte (a **Xarxa → Retirades**).

### Via 2: la xarxa retira un contingut, per votació

Qualsevol persona amb una wallet pot demanar que alguna cosa es retiri de **tota** la xarxa: una aplicació, una dada que una aplicació va desar, un nom, un domini o el contingut d’una operació. Ha d’explicar-ne el motiu per escrit, i deixa el dipòsit que fixa un ajust (ara mateix, {{tokens:reportDeposit}}), pensat per frenar les peticions en massa. No s’avisa de manera especial qui va publicar el contingut: la petició és pública, com tot.

**El dipòsit no torna a qui demana sense tenir stake**, prosperi o no la petició. Segons les regles actuals es reparteix entre els primers vint que votin, en proporció al seu stake i sigui quin sigui el seu vot. Qui demana tenint stake vota en presentar-la i entra en aquest repartiment; si ningú més no vota, el recupera sencer. Mentre una persona decideixi sola, a aquesta persona demanar una retirada no li costa el dipòsit.

Els qui tenen stake voten durant un termini (ara mateix, {{param:flagDays}} dies). La retirada s’aprova amb més de dos terços de tot l’stake a favor: la mateixa majoria que cal per canviar una regla. Si s’aprova, cap node no serveix ja aquest contingut.

Tres precisions:

- **Retirar no és esborrar.** El contingut es deixa de mostrar a la web i a les consultes normals, però continua a la còpia del llibre de cada node, i aquesta còpia es lliura sencera a qui la demana per posar-se al dia. Qui descarregui el llibre el continua veient. Val igual per al que algú bloqueja al seu node.
- **Una retirada es pot desfer** amb una altra votació, que pot demanar qualsevol i també deixa dipòsit. Hi ha una excepció: un nom retirat se li treu a qui el tenia, i desfer la retirada el deixa lliure per llogar-lo una altra vegada; no l’hi torna.
- **Retirar no toca el saldo de cap wallet.** Si es retira una operació que va moure tokens, se’n deixa de veure el contingut; el moviment es manté.

### Via 3: la xarxa esborra un contingut

Per al que no ha de continuar existint en cap disc existeix l’esborrat. A diferència de la retirada, només el pot proposar qui té prou stake per proposar. Les regles actuals exigeixen el 80 % de tot l’stake a favor, amb el motiu per escrit. Quan s’aprova, cada node elimina aquest contingut del seu disc i només en conserva l’empremta, que serveix per comprovar que la resta del llibre no ha canviat. Queda a més a la vista quina adreça el va escriure, en quina aplicació i quan. I l’empremta, per a una dada curta i endevinable com un telèfon, permet a qui ho sospiti comprovar quina era ([Dades personals](16-datos-personales.md)). És irreversible, i per això és el més difícil d’aprovar.

Només arriba a contingut d’aplicacions: el seu codi, una dada o totes les dades que desa. Un nom, un domini o el text d’una operació de la mateixa xarxa només es poden retirar. I té un límit pràctic: no pot eliminar les còpies que algú hagués fet abans, ni garantir el que faci un node amb un programa modificat.

### Si no fas servir la xarxa i alguna cosa d’ella et perjudica

Tens dos camins que no exigeixen wallet ni tokens:

- **Escriure a qui manté el node** pel qual ho has vist. Pot deixar de servir-ho al seu node sense esperar ningú. Si ha publicat una declaració amb la seva forma de contacte, és al principi de la pàgina **Legal** d’aquest node.
- **Obrir un avís al repositori del projecte** (`https://github.com/oegea/webchain`) o escriure a `imoriol@duck.com`, descrivint el contingut i el motiu. El repositori és públic: no hi incloguis dades personals.

Demanar la retirada a tota la xarxa sí que exigeix una wallet i el dipòsit.

### A part: l’aturada d’emergència

Hi ha un quart mecanisme que no actua sobre continguts: davant d’una fallada que s’està explotant o d’un atac en curs, la meitat o més de l’stake pot aturar la xarxa un temps limitat (ara mateix, {{param:haltHours}} hores). Està explicat a [Com funciona](11-como-funciona.md).

## A què no arriben retirar ni esborrar

Retirar, esborrar o aturar no poden crear tokens ni treure a una wallet el seu saldo, el seu stake o el seu vot. Dues precisions: si s’esborra una aplicació, els tokens que tingués passen a qui la va publicar; i durant una aturada ningú no pot moure res. I cap d’ells no pot reescriure el passat. Cada node comprova la còpia del llibre que rep. La rebutja si li falta un saldo, un vot o una operació de la mateixa xarxa. I si li falta un contingut, només l’accepta quan el mateix llibre porta l’ordre d’esborrar-lo. Esborrar tampoc no és substituir: un contingut pot desaparèixer, però ningú no en pot posar un altre al seu lloc.

Una altra cosa són les regles mateixes. **Qui reuneix més de dos terços de l’stake pot aprovar unes regles noves, i unes regles noves poden canviar qualsevol cosa d’aquí endavant**, també com es creen o es mouen els tokens. No hi ha cap impossibilitat tècnica que ho impedeixi. El que protegeix els altres són dues coses: que calgui aquesta majoria i que tot canvi quedi escrit i a la vista. La protecció que falta és que l’stake estigui repartit, i en començar no ho està.

## Quan les lleis no coincideixen

Els nodes poden ser en països diferents, i les lleis no diuen el mateix a tots. El que un tribunal ordena retirar en un país pot ser una publicació legítima en un altre.

La xarxa no resol aquest desacord imposant a tothom la llei més restrictiva, ni ignorant-les totes. El resol separant les vies. Qui manté un node subjecte a aquella llei bloqueja el contingut al seu node i compleix. La resta de la xarxa decideix a part: si no hi ha un acord ampli, el contingut continua disponible pels altres nodes.

És una conseqüència buscada. Protegeix qui manté el node, que pot complir la seva llei sense abandonar la xarxa. I protegeix qui publica, perquè la decisió d’un sol país no basta perquè una cosa desaparegui a tot arreu.

## La posició sobre la censura

Censurar és impedir que algú publiqui perquè a qui té el poder no li agrada el que diu. L’autor hi està en contra. El disseny ho dificulta de tres maneres: retirar una cosa de tota la xarxa exigeix més de dos terços de l’stake; com més greu és la mesura, més acord demana; i tot queda a la vista. Aquestes barreres valen quan l’stake està repartit. En començar no ho està: més avall es diu què suposa.

**El mecanisme no fixa quins motius valen.** Ho decideix en cada cas qui vota, amb el motiu per escrit. Dos terços de l’stake poden retirar qualsevol contingut per qualsevol motiu.

El que hi ha, a més del mecanisme, és un criteri que l’autor declara per als seus propis vots: retirar el que gairebé tots els ordenaments persegueixen, com el terrorisme i la violència organitzada, el dany a menors, l’assetjament, el frau i l’exposició de dades personals de qui no ho ha consentit. En el discurs d’odi les lleis no coincideixen entre països, però el criteri de l’autor està decidit: mentre tingui stake, votarà per retirar-lo. És un criteri, no una regla, i no obliga ningú més.

El que l’autor pensa d’aquests límits, i el que no està disposat a sostenir, és a [Llibertats i límits](10b-libertades-y-limites.md).

El que limita l’abús d’aquests mecanismes:

- **Tot és públic.** Cada petició, el seu motiu, qui la va presentar, qui va votar i què: queda al llibre.
- **Més gravetat, més acord.** Més de dos terços per retirar; el 80 % per esborrar.
- **El que és reversible es pot revertir.** Una retirada es desfà amb una altra votació (amb l’excepció dels noms).
- **Cap d’ells treu a una wallet el seu saldo, el seu stake ni el seu vot.**

**El límit del principi.** Mentre l’autor tingui més de dos terços de l’stake, pot aprovar una retirada sol i a l’instant; amb el 80 %, un esborrat. L’anterior continua valent —tot queda a la vista, i retirar no toca el saldo de ningú—, però el contrapès arriba quan l’stake està repartit. Què hauria de passar per a això és a [Repartiment i govern](12-reparto-y-gobierno.md).

**Següent:** [Llibertats i límits](10b-libertades-y-limites.md)

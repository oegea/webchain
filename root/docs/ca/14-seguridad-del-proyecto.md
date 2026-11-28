# Seguretat del projecte: com s’ha posat a prova i com avisar d’una fallada

**Per a qui és:** per a qui vol saber fins a quin punt es pot refiar del programa, i per a qui ha trobat una fallada i vol avisar.

**Què convé haver llegit abans:** [Com funciona la xarxa](11-como-funciona.md).

## El mètode: rondes d’atac independents

Qui escriu un programa prova el que se li acut. Un atacant prova el que no se li va acudir a qui el va escriure. Per això les proves pròpies no basten.

El mètode que s’ha seguit aquí és repetir **rondes d’atac**. A cada ronda, un revisor que no ha escrit el codi i no coneix els arranjaments anteriors més que pels documents rep un encàrrec: trencar la xarxa i demostrar-ho. Convé dir què és aquest revisor: a la pràctica, **un agent d’intel·ligència artificial nou a cada ronda**, sense memòria de les anteriors. No és una auditoria d’una empresa especialitzada ni d’una persona externa.

Cada ronda segueix els mateixos passos:

1. El codi es congela mentre dura. El revisor treballa en només lectura, aixeca els seus propis nodes i ataca.
2. Lliura un informe: cada fallada trobada, la seva gravetat i el guió que la demostra (un programa petit que reprodueix l’atac pas a pas). Distingeix el que s’ha demostrat del que se sospita, i diu què no va arribar a provar.
3. Cada fallada greu es reprodueix abans de donar-la per certa.
4. Es corregeix buscant-ne la causa de fons, no tapant el cas concret. Si l’arranjament de fons és massa gran, no es disfressa: s’anota com a límit conegut.
5. Cada fallada corregida deixa una prova que reprodueix l’atac, i el guió de l’atacant es torna a executar contra l’arranjament.
6. S’escriu què va fallar, per què se’n va poder abusar, per què no es va veure abans i com es pot repetir. I es llança la ronda següent, amb un revisor nou.

Es considera **greu** el que permeti crear o destruir tokens, robar o congelar tokens d’un altre, desquadrar la comptabilitat, saltar-se un termini, falsejar una votació, aturar la xarxa o un node amb poc cost, fer que nodes honrats calculin resultats diferents, o bloquejar les operacions d’altres.

A més de les rondes, el projecte té una bateria de proves automàtiques que inclou una xarxa real de quatre nodes.

## Quantes rondes i què van trobar

Quan es va escriure aquesta pàgina (novembre de 2026), el repositori documentava **divuit rondes**. Què en va sortir:

- **Les primeres rondes van trobar fallades greus, i algunes de crítiques.** Entre elles: una manera de crear tokens del no-res; diverses maneres d’aturar la xarxa sencera sense tenir stake i gairebé sense cost; casos en què dos nodes honrats calculaven resultats diferents; i una manera d’anul·lar la penalització per doble signatura.
- **Diverses rondes van trencar l’arranjament de la ronda anterior.** És la dada més incòmoda i la més útil: durant un tram llarg, cada correcció que consistia a apujar un límit o tapar el camp assenyalat queia a la ronda següent. Van aguantar les correccions que van canviar el disseny.
- **La ronda 11 va ser la primera sense fallades greus. La 12, pensada per confirmar-ho, no ho va confirmar**: va trobar una porta que ningú no havia mirat (el fitxer adjunt a una operació), amb dues fallades crítiques.
- **La ronda 14 va tancar la primera versió** sense fallades greus. No va trobar cap manera que algú sense stake creï o robi tokens, aturi la xarxa o escrigui al llibre sense pagar.
- **Les rondes 15 a 18 van cobrir el que s’hi va afegir després**: les claus xifrades del node, les ordres per operar-lo, l’app del Ledger i l’actualització automàtica. La 15 va trobar tres problemes greus (dos a les eines de qui manté un node i un a la instal·lació de l’app del Ledger, que afectava l’ordinador de l’usuari) i cap en el que signa l’aparell. La 16 va trobar que l’arranjament de la 15 obria la porta a una doble signatura, i una altra fallada greu a les eines del node. La 17 va trobar dues fallades greus més en arranjaments recents: el bloqueig que impedeix arrencar dues vegades el mateix node continuava tenint un forat, i el Ledger podia signar una proposta ensenyant diferent una dada amb efecte. Totes dues es van corregir. En l’actualització automàtica la 17 no va trobar res greu, encara que va treballar en bona part llegint el codi, cosa que no equival a confirmar-ho. La 18, ja executant, tampoc no hi va trobar res greu.

Les fallades s’agrupen en set famílies, que el projecte fa servir ara com a llista de comprovació:

1. Refiar-se d’una dada que tria l’adversari.
2. Imposar una cosa a un tercer sense el seu consentiment.
3. Fer servir el còmput com a arma: fer que l’operació d’un altre esgoti el seu topall.
4. Arreglar una cosa i obrir-ne una altra.
5. Corregir una dada derivada en llegir-la, després d’haver canviat allò de què depèn.
6. Avisar d’un problema en comptes d’impedir-lo.
7. Acceptar una dada d’un tipus diferent de l’esperat.

El detall de cada ronda és a `docs/seguridad-lecciones.md`, el mètode a `COMO_PROBAR_SEGURIDAD.md` i el que queda sense resoldre a `PENDIENTES.md`, tots tres al repositori.

## Què no garanteix tot això

- **No demostra que no quedin fallades.** Divuit rondes en què gairebé cadascuna va trobar alguna cosa diuen sobretot que la següent en pot trobar més. El criteri amb què es va tancar la primera versió no va ser «zero fallades», que no s’assoleix mai, sinó aquest: una ronda en què ningú sense stake aconsegueix robar, crear tokens, aturar la xarxa ni escriure sense pagar. Des d’aleshores, la regla és fer una ronda quan canvia el nucli, el node, l’intèrpret que executa les aplicacions o les regles. No tot el que s’hi ha afegit l’ha tinguda ja.
- **No diuen res del que pot fer qui té majoria d’stake.** Les rondes busquen el que pot fer algú **sense** aquesta majoria. El que pot fer qui la té (canviar les regles) no és una fallada: és el disseny, i està explicat a [Repartiment i govern](12-reparto-y-gobierno.md).
- **No és una auditoria externa.** Ningú aliè al projecte no ha revisat el codi de manera professional.
- **Gairebé tot s’ha provat en una sola màquina.** No s’ha vist com es comporten màquines de tipus diferent executant el mateix llibre.
- **No hi ha ús real.** Una xarxa amb poques persones no ensenya el que n’ensenya una amb moltes.
- **Hi ha peces menys provades que d’altres.** L’actualització automàtica és la més delicada; l’app del Ledger s’ha provat en un únic aparell físic; i el visor que ensenya aquesta documentació (el convertidor que la passa a pàgina web) i els últims canvis de la web estan pendents de la seva ronda.
- **Hi ha límits coneguts sense resoldre**, resumits a [Com funciona](11-como-funciona.md).

La conclusió del mateix projecte és aquesta: programari experimental, raonable per a una xarxa petita els tokens de la qual avui no tenen valor monetari, i no per a diners de debò.

## Com avisar d’una fallada de seguretat

Si trobes alguna cosa que creus que és una fallada de seguretat, s’agraeix molt que avisis.

**On.**

- Per correu, a `imoriol@duck.com`. És la via adequada per al que és delicat, perquè és privada.
- Per GitHub, al repositori `https://github.com/oegea/webchain`. Tingues en compte que el que hi escriguis és públic.

**S’agraeix que no ho publiquis abans d’avisar.** Si la fallada permet fer mal (moure fons d’altres, aturar la xarxa, executar alguna cosa en un node), escriure primer en privat dona marge per corregir-la abans que algú l’aprofiti. És una petició, no una condició: tu decideixes.

**Què incloure a l’avís.**

- **Què has trobat**, en una o dues frases, i a quina part afecta (el node, les regles, la web, l’app del Ledger, l’actualització automàtica).
- **Què permet fer** i qui ho podria fer: cal tenir stake?, quant costa?
- **Com reproduir-ho**: els passos, i si el tens, el guió o l’operació exacta.
- **On ho has provat**: en una xarxa pròpia a la teva màquina, o a la xarxa en marxa. El més recomanable és la primera opció: muntar una xarxa local és qüestió de dues ordres (són a [la guia per a desenvolupadors](20-desarrolladores.md)), i així no afectes ningú.
- **Amb quina versió** del programa: la que mostra el node, o l’identificador del canvi al repositori.
- **Què has vist i què només sospites.** Totes dues coses serveixen, però convé distingir-les.
- Si vols que se t’esmenti en corregir-ho, i com.

No hi incloguis dades personals de tercers ni claus reals.

Tingues present que el projecte el manté una persona: no hi ha un equip de guàrdia ni un programa de recompenses, i la resposta pot trigar.

Si el que vols avisar no és una fallada del programa sinó **un contingut** que no hauria de ser a la xarxa, el camí és un altre: la petició de retirada, explicada a [Per què existeix i què defensa](10-valores.md).

**Següent:** [El token i la llei](15-el-token-y-la-ley.md)

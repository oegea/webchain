# Dades personals: què és públic, què no s’ha d’escriure i com demanar que alguna cosa es retiri

**Per a qui és:** per a qualsevol que faci servir la xarxa o hi publiqui una aplicació, i per a qui hagi trobat a la xarxa una dada seva que no hi hauria de ser.

**Què convé haver llegit abans:** [Què és webchain](01-que-es.md) i [Seguretat pràctica](04-seguridad-practica.md). La pàgina **Legal** de la web (al peu de totes les pàgines) explica, amb les seves citacions, com entén l’autor l’encaix de la xarxa en el Reglament General de Protecció de Dades (RGPD).

## El primer de tot: el que escrius a la xarxa és públic

Tot el que es desa a la xarxa ho pot llegir qualsevol, i es copia als nodes de persones diferents. No hi ha missatges privats ni dades «només per als meus contactes».

Per això, la petició més important d’aquesta pàgina:

- **No escriguis dades personals (*datos personales*) a la xarxa**: ni teves que no vulguis veure públiques, ni d’altres persones. Un nom amb cognoms, un telèfon, una adreça, un document, una foto d’algú, dades de salut: res d’això no hi hauria d’entrar.
- **Si publiques una aplicació, no la dissenyis perquè la gent hi escrigui dades personals.** L’autor entén que qui decideix que una dada personal s’escrigui a la xarxa és qui respon d’haver-la publicat.

Publicar dades d’una altra persona sense el seu permís no és un afer privat teu: la llei, per regla general, ho tracta com un tractament de dades del qual respons tu.

Aquesta petició és la mesura que protegeix. Com es veu més avall, el que es pot fer després amb una dada ja escrita és limitat.

## Què desa la xarxa i què no

| | Es desa? | Qui ho veu? |
| --- | --- | --- |
| Les teves claus i les teves 24 paraules | La xarxa no les rep ni les desa: són al teu navegador, xifrades amb la teva contrasenya mentre la wallet està bloquejada | Ningú més, si el node pel qual entres és honrat ([Seguretat pràctica](04-seguridad-practica.md)) |
| El teu nom, correu o telèfon | La xarxa no els demana ni els desa | — |
| Galetes de seguiment o analítica | No se’n fan servir | — |
| L’adreça de xarxa (IP) des de la qual et connectes | El programa del node no la desa al disc ni porta registre de visites; la té en memòria mentre dura la teva connexió i, per limitar abusos, uns segons i transformada. El que faci la màquina o el proveïdor de qui manté el node no depèn del programa | El node pel qual entres la coneix mentre t’atén, com qualsevol lloc web |
| Les adreces de wallet i els moviments de tokens | Sí, sempre | Qualsevol |
| Noms, dominis i els textos de les operacions de la mateixa xarxa (el motiu d’una petició, una proposta, la declaració de qui manté un node) | Sí. Es poden retirar, però no esborrar | Qualsevol, mentre no es retirin |
| Les aplicacions i el que s’hi escriu | Sí, mentre la xarxa no ho esborri | Qualsevol, mentre no es retiri |

Una adreça de wallet no diu qui ets. Però tot el que fas amb ella queda unit a aquesta adreça i a la vista: qui arribi a relacionar-la amb tu en podrà veure tota l’activitat. Si demanes tokens per un canal en què se’t coneix, estàs fent tu aquesta relació davant de qui te’ls envia.

Les aplicacions allotjades funcionen aïllades de la teva wallet, però aquest aïllament no impedeix que una aplicació et porti a una altra web o t’obri un formulari extern: ho explica [Seguretat pràctica](04-seguridad-practica.md).

## Si a la xarxa hi ha una dada teva que no hi hauria de ser

Pots demanar que es deixi de mostrar. Hi ha tres camins. Cap no depèn d’una empresa. **En començar, tots tres depenen a la pràctica d’una persona, l’autor**, que manté el primer node i té gairebé tot l’stake ([Per què existeix i què defensa](10-valores.md)).

**1. Escriure a qui manté el node pel qual ho has vist.** Pot fer que el seu node deixi de mostrar un contingut, sense esperar ningú (l’ha d’afegir a una llista i reiniciar el node). Si ha publicat la seva declaració, és al principi de la pàgina **Legal** d’aquest node i diu com contactar-hi. Si no, escriu a l’autor. **Aquest és el camí si no tens wallet ni tokens.**

**2. Demanar la retirada a tota la xarxa.** Es fa des de la fitxa del contingut: busca’l (a **Xarxa → Retirades**, el botó **Demana una retirada** porta al cercador), obre’n la fitxa i prem **Demana que es retiri aquesta app** (o **aquesta dada**, o **el contingut d’aquesta operació**, o **aquest domini**). Cal:

- una wallet;
- tokens per al dipòsit (ara mateix, {{tokens:reportDeposit}}) i per a la comissió de l’operació;
- triar un motiu («Dades personals» n’és un) i explicar-lo per escrit. **Aquesta explicació queda a la vista de tothom per sempre: no hi repeteixis la dada que vols retirar.**

Les peticions es veuen i es voten a **Xarxa → Retirades**. Si l’aprova qui té stake, amb més de dos terços, tots els nodes deixen de mostrar aquest contingut.

**3. L’esborrat.** Per als casos greus, les regles permeten eliminar del disc de tots els nodes el que desa una aplicació, amb el 80 % de l’stake. Només el pot proposar qui té prou stake per proposar.

Com funciona cadascun, les seves majories i els seus terminis és a [Per què existeix i què defensa](10-valores.md) i a [Com funciona la xarxa](11-como-funciona.md).

## A què arriba de debò cada cosa

Convé saber-ho abans de fer servir la xarxa, no després.

**Retirar (en un node o a tota la xarxa) treu el contingut de la web i de les consultes normals. No el treu del llibre.** Cada node lliura el llibre sencer a qualsevol que l’hi demani, que és com els nodes es posen al dia els uns amb els altres. Qui descarregui el llibre continua veient el que s’ha retirat.

**Esborrar elimina el que desen les aplicacions** (el seu codi, una dada, totes les seves dades) del disc dels nodes. Té tres límits:

- **No arriba a noms, dominis ni als textos de les operacions de la mateixa xarxa.** Aquests només es poden retirar.
- **Del que s’ha esborrat en queda rastre:** quina adreça ho va escriure, en quina aplicació, amb quina operació i quan, i una empremta del contingut. Una empremta és un número que es calcula a partir del contingut i no permet reconstruir-lo; però per a una dada curta i endevinable, com un telèfon o un número de document, qui sospiti quina era la pot provar contra l’empremta i confirmar-ho.
- **No arriba a les còpies que algú hagués fet abans**, ni al que faci un node amb un programa modificat.

**Les adreces de wallet i els moviments de tokens no es poden esborrar.** Són la comptabilitat de la xarxa.

**Res d’això no és immediat.** Qui manté un node l’ha de reiniciar, i la votació de la xarxa té el seu termini (tret que qui decideix tingui la majoria ell sol).

És una limitació d’aquesta tecnologia. Per això el que protegeix és no escriure la dada.

## Com encaixa això en l’RGPD

El que segueix és la posició de l’autor, raonada a la pàgina Legal amb les sentències i directrius en què es recolza. No és una resolució: cap tribunal ni autoritat no s’ha pronunciat sobre aquesta xarxa.

- **Minimització i protecció des del disseny.** La xarxa està feta per no necessitar dades personals, i el programa del node no conserva adreces IP al disc.
- **Qui respon de cada cosa.** L’autor entén que qui escriu una dada personal a la xarxa decideix aquest tractament i en respon. Qui manté un node conserva i lliura una còpia del que s’ha publicat sense triar-ho ni conèixer-ho, i respon del que decideix: per això pot deixar de mostrar un contingut al seu node i pot publicar com avisar-lo.
- **Dret de supressió (*derecho de supresión*).** És on aquestes xarxes encaixen pitjor en la norma, i la impossibilitat tècnica no serveix d’excusa. Aquí s’atén de tres maneres: no demanant dades, deixant de mostrar (en un node o a tota la xarxa) i esborrant, amb els límits dits més amunt.

El que aquesta pàgina **no** afirma: que existeixi una decisió que declari aquesta xarxa conforme a l’RGPD. Les autoritats europees desaconsellen desar dades personals en xarxes d’aquesta mena; aquesta és la raó de la petició amb què comença aquesta pàgina.

## A qui adreçar-te

- **Per exercir un dret sobre les teves dades, o avisar d’un contingut sense tenir wallet:** a qui manté el node pel qual accedeixes, si ha publicat la seva declaració a la pàgina **Legal**; si no, a l’autor.
- **Per demanar la retirada a tota la xarxa:** des de la fitxa del contingut, com s’explica més amunt.
- **Per escriure a l’autor:** pel [repositori del projecte a GitHub](https://github.com/oegea/webchain) (és públic: no hi posis la dada) o per correu a [imoriol@duck.com](mailto:imoriol@duck.com).

**Següent:** [Guia per a desenvolupadors](20-desarrolladores.md)

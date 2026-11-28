# Seguretat pràctica: com tenir cura de la teva wallet

**Per a qui és:** per a qualsevol que hagi de crear una wallet, encara que només sigui per provar.

**Què convé haver llegit abans:** [Què és webchain](01-que-es.md). Ajuda haver llegit [El token](02-el-token.md).

Tot el que segueix són consells. Ningú no t’obliga a seguir-los i la xarxa no comprova si ho fas: tu decideixes quanta cura mereix el que tens.

## Què és una wallet

Una wallet no és un usuari amb contrasenya desat a l’ordinador d’una empresa (encara que la web de vegades en digui «compte»). És **una clau secreta**: un número molt llarg que només tens tu. Els teus tokens no són «dins» de la wallet; estan anotats al llibre de la xarxa al costat de la teva adreça, i la clau és l’única cosa que permet moure’ls.

D’aquí surten tres conseqüències que convé assumir des del principi:

- **Qui té la clau, mana.** No hi ha cap altra comprovació. Si algú aconsegueix la teva clau, pot fer amb la teva wallet tot el que pots fer tu.
- **No existeix «he oblidat la contrasenya».** No hi ha cap servei que en desi una còpia, ni cap persona que la pugui restablir. Ni l’autor ni els qui mantenen els nodes tenen accés a la teva clau.
- **El que s’ha fet no ho desfàs tu, ni ningú per tu.** Un enviament confirmat queda anotat. (L’única cosa que podria canviar un saldo després són unes regles noves aprovades per més de dos terços de l’stake, com explica [Què és webchain](01-que-es.md).)

Hi ha tres secrets, i no són el mateix. En un banc «clau» i «contrasenya» són sinònims; aquí no:

| Què | Per a què serveix | Si ho perds |
| --- | --- | --- |
| **Les 24 paraules** | D’elles surten les claus de les teves wallets. Ho recuperen tot, en qualsevol navegador. Van en paper. | Si a més perds el navegador, no hi ha remei. |
| **La contrasenya mestra** | La tries tu. Obre les teves wallets en aquest navegador. | Se’n tria una altra recuperant amb les 24 paraules. |
| **La clau privada** | El secret d’una sola wallet. Només l’has de desar a part si vas afegir una wallet «amb clau privada». | Aquesta wallet es perd. |

## Les 24 paraules

Quan crees la teva wallet a la web, el primer que veus són 24 paraules corrents en un ordre concret. És la teva **frase de recuperació**.

**Què són.** Una manera d’escriure un número secret molt gran de forma que una persona el pugui copiar sense equivocar-se. És un sistema estàndard que fan servir també altres wallets i alguns aparells per desar claus (més avall es parla d’un).

**Per què d’elles surten totes les teves wallets.** A partir d’aquest número es calculen, sempre igual, tantes claus com vulguis, cadascuna amb la seva adreça: és a dir, tantes wallets com vulguis. La web també en diu «comptes» (el compte 1, el compte 2…): un compte és una wallet. Per això en crear un **Compte nou** no has d’apuntar res de nou. I per això amb les 24 paraules recuperes les teves wallets en qualsevol navegador: la primera sempre, i les següents, per ordre, mentre tinguin saldo, stake o operacions (la cerca s’atura a la primera que no tingui res). Si alguna no apareix, crea-la una altra vegada amb **Compte nou**: surt la mateixa.

**Com desar-les.**

- En **paper**, a mà, en l’ordre exacte.
- En **dos llocs** diferents, per si un es perd, es crema o es mulla.
- **Mai en una foto, al núvol, en un correu, en un xat ni en un fitxer sense xifrar de l’ordinador.** Tot això es copia i viatja sense que ho vegis.

**Què passa si les perds.** Mentre el teu navegador conservi la wallet i recordis la contrasenya, la pots continuar fent servir, i la web te les torna a ensenyar (**Mostra la meva frase de recuperació**): apunta-les una altra vegada. Però si a més perds el navegador (canvies d’ordinador, se n’esborren les dades, es trenca el disc), no hi ha manera de recuperar res. Ningú no et pot ajudar.

**Què passa si algú les veu.** Té les teves wallets, totes, igual que tu. No hi ha manera de «canviar-li el pany» a una wallet: l’única cosa que pots fer és crear una wallet nova amb unes altres paraules i enviar-hi el que tinguis, abans que ho faci l’altra persona. El que sigui en stake pot trigar a poder-se recuperar, de manera que convé no arribar a aquesta situació.

**Ningú legítim te les demanarà mai.** Ni l’autor, ni un validador, ni «suport», ni una aplicació. Qui et demana les paraules vol les teves wallets.

## La contrasenya de la web

A més de les paraules, la web et demana una **contrasenya mestra**. Fa una feina diferent i més modesta.

**Què protegeix.** Les claus de les teves wallets es desen al teu navegador xifrades (il·legibles sense la contrasenya). Si algú copia les dades del teu navegador, sense la contrasenya no pot llegir les teves claus; sí que veu quines adreces tens, i el teu segell. La web la demana per entrar en una wallet. Un cop a dins, les operacions que facis a la web de la xarxa se signen **sense tornar-la a demanar** fins que la bloquegis, tanquis la pestanya o passin 15 minuts sense signar res: aleshores es bloqueja sola (pot trigar uns segons més) i l’operació següent torna a demanar la contrasenya. Cada operació que es confirma, i cada recàrrega de la pàgina, reinicien aquest termini; moure’t per la web sense signar, no. Mentre està desbloquejada no hi ha protecció: la clau en ús està oberta en aquella pestanya. Si t’apartes de l’ordinador, no esperis el termini: bloqueja-la. (La finestra que obren les aplicacions per demanar-te una signatura sí que demana la contrasenya cada vegada. Les wallets d’un Ledger no fan servir contrasenya: es confirmen a l’aparell.)

**Què no protegeix.**

- **No serveix per recuperar res.** Si l’oblides, el que et salva són les 24 paraules.
- **No protegeix d’un ordinador compromès.** Un programa maliciós que registri el que tecleges veu la contrasenya.
- **És tan forta com llarga sigui.** Un fitxer xifrat amb una contrasenya curta es pot provar a força d’intents. La web exigeix 8 caràcters com a mínim; una frase llarga és millor.

**El segell.** Cada vegada que la web et demana la contrasenya mostra tres símbols: el teu **segell**. Es trien a l’atzar la primera vegada i es desen al teu navegador, on les aplicacions allotjades no els poden llegir. Si mai et demanen la contrasenya i els símbols no hi són, o en són uns altres, no l’escriguis. El segell et protegeix d’una aplicació o d’un altre lloc web que imiti la pantalla de la contrasenya. No et protegeix del mateix node pel qual entres: ho explica l’apartat sobre refiar-se del node, més avall.

**Les teves wallets es desen en un navegador concret i per a una adreça web concreta.** Si entres per un altre node (que té una altra adreça web) o des d’un altre navegador, veuràs la mateixa xarxa i els mateixos saldos, però les teves wallets no hi seran: les hauràs de portar amb les teves 24 paraules o amb una còpia.

## Còpies de seguretat

Tens tres maneres de no dependre d’un sol navegador:

- **Les 24 paraules**, en paper. Recuperen les wallets que surten de la teva frase.
- **Una còpia xifrada**: prem la teva wallet, a dalt, per obrir la pàgina **Les teves wallets**; al final, a **Còpia de seguretat → Exporta una còpia xifrada**, es descarrega un fitxer `.json` amb les teves wallets (i la teva frase), xifrat amb la contrasenya que triïs en aquell moment. És tan segur com aquesta contrasenya, i sense ella no serveix.
- **La clau privada** d’una wallet solta, per a les que vas afegir «amb clau privada» i no surten de la teva frase. Aquestes **no** es recuperen amb les 24 paraules: desa’n la clau o una còpia xifrada.

Les wallets d’un Ledger no es recuperen de la còpia: s’afegeixen de nou amb l’assistent.

## Fer servir un Ledger

Si no tens un Ledger, et pots saltar aquest apartat.

Un Ledger és un aparell petit que desa les claus fora de l’ordinador. Amb ell, cada operació es confirma prement els seus botons.

**Què aporta.** La clau no és al navegador ni surt de l’aparell. Encara que el teu ordinador estigui compromès, o el node pel qual entres et serveixi una web manipulada, res no se signa sense que tu ho confirmis a l’aparell, i l’aparell ensenya a la seva pròpia pantalla el que signarà. Hi ha una excepció: una operació d’una aplicació (no de la mateixa xarxa) que porti accents o altres símbols se signa a cegues; l’aparell ho avisa i només n’ensenya una empremta.

**Què veus a l’aparell.** Abans de signar, la web et diu què ha d’aparèixer a la pantalla del Ledger: la xarxa, l’operació, la destinació, l’import. Compara-ho. Si coincideix, confirmes a «Sign operation»; si no, continues fins a «Reject operation». Els textos de l’aparell són en anglès, i la seva pantalla no dibuixa accents: el text lliure que no té efecte (el motiu d’una proposta, per exemple) s’ensenya simplificat després d’una pantalla que ho avisa. En les operacions de la mateixa xarxa, el que té efecte (adreces, imports, noms, dominis) s’ensenya exacte. L’aparell no compara res per tu: qui compara i rebutja ets tu.

**El que has de saber abans de fer-lo servir.**

- **L’app no és oficial.** No és al catàleg de Ledger ni l’ha revisada Ledger. S’instal·la des de la mateixa web, per USB, i l’aparell n’avisa. Res no s’instal·la sense que ho acceptis a l’aparell.
- **Compara l’identificador.** Abans d’instal·lar, l’aparell mostra l’identificador de l’app. L’assistent ensenya el que espera, i també està publicat al repositori del projecte (`ledger/README.md`): mira’l allà si no vols dependre del node pel qual entres.
- **Només funciona amb el Ledger Nano S Plus**, en un ordinador amb Chrome, Edge, Brave o Opera, i amb la web servida per HTTPS.
- **Està poc provada en aparells reals.** S’ha provat a l’emulador de Ledger, amb un aparell simulat i en un únic aparell físic: el Nano S Plus de l’autor, el 27 de novembre de 2026 (instal·lació des de la web amb el botó, alta d’una wallet i un enviament signat). La resta de casos i altres versions de l’aparell no s’han provat en un aparell físic.
- **No la recomanem a qui no vulgui instal·lar al seu aparell una cosa que Ledger no ha revisat.** És una decisió teva.

Per disseny, si el teu Ledger fa servir les mateixes 24 paraules que una wallet de la web, les adreces haurien de ser les mateixes; no s’ha comprovat en un aparell real.

## En fer servir la web

**Comprova l’adreça de destinació abans d’enviar.** Un enviament a una adreça equivocada no es recupera. Compara’n el principi i el final, no només el principi.

**Llegeix el que signes, i mira quin botó prems.** Els enviaments, les cessions, aportar o recuperar stake i publicar ensenyen un resum abans de signar: és el moment d’aturar-se si alguna cosa no quadra. Altres accions (cobrar, recollir, llogar un nom, un vot corrent) se signen en prémer el botó, sense pas intermedi.

**Desconfia de qui demana les paraules o la clau.** Sempre.

**Què pot i què no pot fer una aplicació allotjada.** Les aplicacions que la gent publica a la xarxa s’obren al teu navegador aïllades de tota la resta:

El que no poden:

- **No poden** llegir les teves wallets, la teva contrasenya ni el teu segell.
- **No poden** fer peticions a altres servidors ni carregar res de fora de la xarxa.
- **No poden** demanar-te que signis operacions de la mateixa xarxa (enviar tokens, stake, vots, noms). Si ho intenten, la finestra de la wallet ho rebutja.

El que sí que poden:

- **Sí que poden** demanar-te que signis una operació de la mateixa aplicació, amb un pagament adjunt o sense. Aleshores s’obre la finestra de la wallet, que és de la xarxa i no de l’aplicació, i t’ensenya **a quina aplicació va** l’operació (no quina l’ha demanada: això no ho pot saber), quina operació és, amb quines dades i quant pagues. Si hi ha pagament, l’import apareix destacat.
- **Sí que poden** demanar-te que diguis quina wallet fas servir. Només reben la teva adreça, que és pública.
- **Sí que poden** obrir un enllaç o una finestra cap a una altra web, o enviar un formulari, i amb això treure a fora el que tu hi escriguis. Per això: **no escriguis mai la teva contrasenya ni les teves 24 paraules dins d’una aplicació**, demani el que demani i s’assembli al que s’assembli.

El nom que mostra una aplicació el posa qui la va publicar i pot dir qualsevol cosa. El que la identifica sense engany és l’identificador que apareix al seu costat a la finestra de signatura (un text que comença per `s`). És el mateix que mostra la fitxa d’aquesta aplicació a **Apps**: si has de pagar, compara’ls.

**El que deses en una aplicació és públic.** No hi escriguis res que no publicaries, i encara menys dades personals: el que es pot fer després amb elles és limitat ([Dades personals](16-datos-personales.md)).

## Què vol dir refiar-se del node pel qual entres

La web que veus te l’envia el node pel qual entres. Un node honrat t’envia la web que la xarxa ha aprovat. Un node deshonest te’n podria enviar una altra: una que sembli igual i que, en escriure la teva contrasenya, es quedi amb les teves claus. El teu navegador no té manera de comprovar tot sol que la web rebuda és l’aprovada. Tampoc el segell no t’avisaria: aquesta web falsa arriba des de la mateixa adreça web i el pot llegir.

Què pots fer:

- **Entrar per un node d’algú en qui confiïs**, o pel teu. Si no coneixes ningú que en mantingui un, fes servir poc saldo.
- **Fixar-te en l’adreça web** de la barra del navegador: que sigui la d’un node que coneixes (aquesta documentació es llegeix des de {{site:url}}) i que comenci per `https`, la connexió protegida.
- **Fer servir un Ledger** per al que t’importi: la clau no passa per la web.
- **Separar wallets**: una per al dia a dia amb poc saldo, i una altra per al que vulguis guardar.

## Què fer si alguna cosa va malament

- **Creus que algú ha vist les teves paraules o la teva clau.** Crea una wallet nova (amb paraules noves) i envia-hi el que tinguis lliure com més aviat millor. El que tinguis en stake, recupera-ho i recull-ho quan passi el termini.
- **Has oblidat la contrasenya.** No es pot recuperar. El que conserves són les teves 24 paraules: amb elles recuperes les teves wallets en un navegador (o un perfil de navegador) que encara no tingui wallets d’aquesta xarxa, i hi tries una contrasenya nova. L’opció és **Ja en tinc una → Les meves 24 paraules de recuperació**.
- **Has perdut el navegador o l’ordinador.** Igual: les 24 paraules, o la teva còpia xifrada.
- **Has enviat a una adreça equivocada.** No es pot desfer. Si coneixes qui té aquesta adreça, només aquesta persona t’ho pot tornar.
- **El node pel qual entres no respon.** Entra per un altre. Els teus tokens no són en un node: són al llibre, que tenen tots.
- **Has vist alguna cosa estranya a la xarxa o al programa.** Avisa: [Seguretat del projecte](14-seguridad-del-proyecto.md) explica com.

**Següent:** [Primers passos](05-primeros-pasos.md)

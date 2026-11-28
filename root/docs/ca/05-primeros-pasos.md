# Primers passos

**Per a qui és:** per a qui vol fer servir la xarxa per primera vegada: crear una wallet, aconseguir tokens, fer servir una aplicació, enviar, aportar stake, cobrar el rendiment i votar.

**Què convé haver llegit abans:** [Seguretat pràctica](04-seguridad-practica.md). Per aportar stake i votar, també [Com s’obtenen els tokens](03-como-se-obtienen.md).

Els noms en **negreta** són els que apareixen a la web en català quan es va escriure aquesta pàgina. La web canvia amb el temps (els seus textos també s’aproven per votació), de manera que algun botó es pot dir diferent quan llegeixis això; el recorregut és el mateix.

## On anar

La web de la xarxa és a **{{site:url}}**. Si estàs llegint això dins d’aquesta web, ja hi ets: és l’adreça web que veus a la barra del navegador.

Aquesta és l’adreça web d’un node. N’hi ha d’altres, i qualsevol d’ells ensenya la mateixa web i les mateixes dades (tret del que cadascun hagi decidit no mostrar al seu).

No cal instal·lar res. A dalt veuràs el menú **Inici · Apps · Noms · Llibre · Xarxa**.

Pots mirar sense wallet: obrir aplicacions, consultar el **Llibre**, veure els validadors a **Xarxa**. La wallet cal quan vulguis que alguna cosa quedi anotada.

## 1. Crear una wallet

1. A **Inici**, prem **Crea la meva wallet · 1 minut**.
2. **La teva frase de recuperació.** Apareixen 24 paraules. Apunta-les en paper, en ordre. Marca **Les he apuntades. Sé que ningú legítim me les demanarà mai.** i prem **Ja les tinc**.
3. **Comprovem que les tens.** La web et demana dues de les paraules, pel seu número. Escriu-les i prem **Comprova**.
4. **Crea la teva contrasenya mestra.** Escriu-la dues vegades (mínim 8 caràcters). En aquesta mateixa pantalla apareixen tres símbols: és el teu **segell**. Recorda’ls: sortiran cada vegada que la web et demani la contrasenya.
5. **La teva wallet ja està a punt.** Veus la teva adreça: un text que comença per `w`. Prem **Comença**.

Si ja tens una wallet d’aquesta xarxa, al primer pas prem **Ja en tinc una** i tria com portar-la: **Les meves 24 paraules de recuperació**, **Una clau privada**, **Un fitxer de còpia (.json)** o **Un Ledger (Nano S Plus)**.

## 2. Aconseguir els teus primers tokens

Una wallet acabada de crear és buida. La web t’ho diu (**La teva wallet és buida.**) i t’ofereix **Mostra la meva adreça**.

1. A **Inici**, al requadre **La teva wallet**, prem **Rep**.
2. Copia l’adreça que apareix. És pública: no dona accés a res.
3. Envia-la a algú que tingui tokens i te’n vulgui cedir alguns. En començar la xarxa, a la pràctica, és l’autor.

L’autor no ven tokens. La xarxa comença amb poc ús, oberta a coneguts; qui la vulgui provar li pot escriure, i ell decideix cas per cas si li dona una quantitat petita i lliure, sense demanar res a canvi. Per demanar-la, escriu a `imoriol@duck.com` o a `https://github.com/oegea/webchain` amb la teva adreça. No cal res més. Tingues en compte tres coses:

- **És una persona, no un servei.** No hi ha un termini de resposta ni una quantitat fixa. Amb molt pocs tokens es fan moltes operacions; convé dir per a què els vols (provar, publicar una aplicació).
- **En demanar-los uneixes la teva identitat a la teva adreça.** Qui rep el teu correu sabrà que aquesta adreça és teva; si escrius a GitHub, ho sabrà qualsevol. I tot el que faci aquesta adreça és públic. Si t’importa, escriu des d’un contacte que no t’identifiqui, o demana amb una wallet i fes-ne servir després una altra.
- **Mentre esperes** pots fer tot el que no necessita tokens: obrir aplicacions i consultar el **Llibre** i la **Xarxa**.

Quan arribin, veuràs el saldo a **La teva wallet** i el moviment a **La teva activitat**.

**Si t’envien tokens amb una restricció**, no arriben al teu saldo: apareixen a **Ofertes pendents**, amb el que t’ofereixen i els botons **Accepta** i **Rebutja**. Llegeix la condició i el termini abans d’acceptar. Per acceptar necessites una mica de saldo lliure, perquè és una operació i paga comissió.

## 3. Fer servir una aplicació

1. Ves a **Apps** i obre’n una. També pots escriure’n el nom al cercador d’**Inici**. Llegir no necessita wallet ni tokens.
2. Quan facis alguna cosa que l’aplicació hagi de desar (deixar un missatge, respondre una enquesta), s’obre una finestra. Aquesta finestra és de la xarxa, no de l’aplicació, i porta el teu **segell**. T’ensenya a quina aplicació va l’operació, què signaràs, amb quines dades i quant consumeix. Si hi ha un pagament, apareix destacat.
3. Tria la wallet, escriu la teva contrasenya i prem **Signa** (o **Paga i signa**). Si no vols, **No signis**.
4. En uns segons queda anotat i l’aplicació ho mostra.

El que escrius en una aplicació és públic. I no escriguis mai la teva contrasenya ni les teves 24 paraules dins d’una aplicació: l’única pantalla que les demana és la de la xarxa, la que porta el teu segell.

## 4. Enviar tokens

1. A **La teva wallet**, prem **Envia**.
2. A **Per a**, enganxa l’adreça de destinació (comença per `w` i té 65 caràcters).
3. A **Quantitat**, escriu quant. Els decimals s’escriuen amb punt o amb coma (1.5 o 1,5). No hi posis separador de milers: tant «1.000» com «1,000» es llegeixen com a 1. (Aquesta documentació escriu «1.000 tokens» amb punt de miler, com és costum en català; a la casella, escriu 1000.)
4. Prem **Revisa**. La web t’ensenya un resum sota el títol **Tot correcte?**
5. Comprova l’adreça i la quantitat, i prem **Envia ara**.

Els enviaments són definitius.

Per enviar amb una restricció, marca **Aplica restriccions** en aquest mateix formulari i tria la condició (**No es pot transferir** o **Obligat a stake**) i els dies.

### Quant saldo lliure cal

Cada operació consumeix la comissió que fixen els ajustos. Però per poder-la signar has de tenir lliure el màxim que aquesta operació podria arribar a consumir, encara que després consumeixi molt menys i se te’n torni la diferència. Amb els ajustos d’avui:

| Per a | Has de tenir lliures | El que sol consumir |
| --- | --- | --- |
| Enviar tokens | {{maxfee:transfer}} | de l’ordre de {{fee:1000}} |
| Aportar o recuperar stake, cobrar el rendiment, acceptar una oferta | {{maxfee:stake}} | de l’ordre de {{fee:1000}} |
| Proposar o votar | {{maxfee:vote}} | una mica més |
| Signar una operació d’una aplicació | {{maxfee:app}} | de l’ordre de {{fee:300}} |

Sense aquest marge l’operació no entra. Per això convé no deixar mai la wallet a zero ni aportar-ho tot com a stake. La finestra de signatura d’una aplicació t’ensenya aquest màxim («mai més de…»); en les operacions de la mateixa web només veuràs la comissió aproximada. Com es calcula és a [Com funciona](11-como-funciona.md).

## 5. Aportar stake

No cal per fer servir la xarxa. Serveix per donar suport a un node i per votar; mentre el node validi, a més rendeix.

1. Ves a **Xarxa**. A la pestanya **Validadors** hi ha una targeta per cada node.
2. Tria un node. Aportar-li stake és refiar-te de qui el manté: si aquest node fa trampa, en perds una part (ara mateix, el {{param:slashPct}} %). Què mirar a la targeta: si **valida** (o **li falta stake**), si apareix com a **no està signant**, i **qui hi dona suport**. La pàgina **Legal** ensenya, si l’ha publicada, la declaració de qui manté el node pel qual entres.
3. Prem **Aporta stake**, escriu la quantitat (segons les regles actuals, 1 token com a mínim) i confirma.

Des d’aquell moment aquests tokens voten, i rendeixen mentre el node validi i signi. A **Inici** apareixen a l’apartat **El teu stake**.

**Per recuperar el teu stake**, al node prem **Retira** (així es diu el botó). La quantitat deixa de comptar a l’instant. Hi ha un termini d’espera, que avui és de {{param:unstakeDays}} dies. Si aquest termini és més gran que zero, quan ha passat apareix com a **ja disponible** a **El teu stake en espera de retirada** i la reculls amb **Recull el que hi ha disponible**; si és zero, torna al teu saldo a l’instant.

**Per canviar de node sense treure l’stake**, fes servir **Mou el meu stake a un altre node**.

## 6. Cobrar el rendiment

El rendiment s’acumula al teu nom, però no passa sol al teu saldo.

1. A **Inici**, sota **La teva wallet**, busca **Rendiment per cobrar**.
2. Prem **Cobrar**. Se signa en prémer, sense pas intermedi: una operació, amb la seva comissió, per cada node en què tinguis rendiment pendent.

També es cobra sol cada vegada que aportes més, recuperes o mous aquest stake. Cobrar el rendiment és una operació i consumeix la seva comissió, de manera que no surt a compte fer-ho per quantitats diminutes.

## 7. Votar

Només vota qui té stake.

1. Ves a **Xarxa → Govern**. Si hi ha propostes que esperen el teu vot, **Inici** t’ho avisa amb el botó **Revisa i vota**.
2. Cada proposta diu què canvia, qui la va presentar, quant stake hi ha a favor i en contra, i fins quan es pot votar.
3. Prem **Vota a favor** o **Vota en contra**.
4. En les propostes de més abast, o si el teu vot és el que decideix, la web t’ensenya abans quin percentatge quedaria a favor i t’avisa que el canvi s’aplicaria en aquell mateix moment; confirmes amb **Signa el meu vot**. En les altres, el vot se signa en prémer.

El teu vot és públic i queda al llibre. El pots canviar mentre la proposta continuï oberta. Votar no crea tokens.

Les peticions per retirar un contingut de la xarxa es voten igual, a **Xarxa → Retirades**. (En elles, el dipòsit de qui va fer la petició es reparteix entre els primers vint que voten, sigui quin sigui el seu vot, inclòs qui la va fer si té stake.)

## Si vols anar un pas més enllà

- **Veure les teves wallets, desar-ne una còpia o fer servir un Ledger:** prem la teva wallet, a dalt, per obrir la pàgina **Les teves wallets**. Allà hi ha **Còpia de seguretat → Exporta una còpia xifrada** i **Fes servir un Ledger**.
- **Publicar una aplicació:** [Guia per a desenvolupadors](20-desarrolladores.md).
- **Entendre què hi ha al darrere:** [Per què existeix i què defensa](10-valores.md) i [Com funciona](11-como-funciona.md).

## Contacte

L’autor és Oriol Egea. Correu: `imoriol@duck.com`. Repositori: `https://github.com/oegea/webchain`.

**Següent:** [Per què existeix i què defensa](10-valores.md)

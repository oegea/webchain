# Ser validador

**Per a qui és:** per a qui es planteja mantenir un node que validi, o vol saber què suposa abans d’oferir-s’hi.

**Què convé haver llegit abans:** [Com s’obtenen els tokens](03-como-se-obtienen.md), [Com funciona la xarxa](11-como-funciona.md) i [Repartiment i govern](12-reparto-y-gobierno.md).

**En quina fase està això:** una xarxa petita, en proves, gairebé d’ús personal. S’hi entra com a validador per acord amb l’autor, que cedeix l’stake a persones de la seva confiança. El contacte és al final de la pàgina.

## Què és validar

Un validador és un node amb prou stake al seu nom. Fa dues coses:

- **Proposa blocs quan li toca.** Pren operacions pendents, les executa i difon el bloc.
- **Comprova i signa els blocs dels altres.** Executa cada bloc proposat pel seu compte i només el signa si obté exactament el mateix resultat.

Un bloc és definitiu quan el signen validadors amb més de dos terços de l’stake que valida. Amb l’stake repartit, cap validador no decideix sol. En començar no és així: mentre un node reuneixi més de dos terços de l’stake que valida, les seves signatures basten per confirmar un bloc, i sense ell la xarxa s’atura.

Mantenir un node i governar la xarxa són coses diferents. El vot el té qui **aporta** l’stake, no qui manté la màquina. Si altres persones aporten stake al teu node, voten elles amb el seu.

## Què cal

**Una màquina encesa de manera estable.** Per a una xarxa petita n’hi ha prou amb una màquina modesta; el projecte no ha publicat xifres de memòria ni de disc. Tingues en compte dos límits actuals: en arrencar, el node torna a executar tot el llibre, i desa l’historial en memòria, de manera que les necessitats creixen amb l’ús.

**Node.js 22.7 o posterior**, i el programa del repositori.

**Connexió estable i una adreça web a la qual els altres puguin arribar.** Un node escolta per defecte al port 8080. Per a un node públic convé un domini i connexió segura (HTTPS): el programa demana i renova els certificats sol (`webchain https tu-dominio.example`), un cop el domini apunta a la màquina. Aquesta ordre passa el node als ports 80 i 443, que a la majoria de sistemes exigeixen permisos especials: tingues-ho en compte en executar-lo amb un usuari dedicat.

**Stake.** El node valida quan reuneix el mínim: ara mateix, {{tokens:minStake}}. El pot aportar qui el manté, altres persones o una barreja. Avui aquesta quantitat només s’aconsegueix perquè algú te la cedeix.

**Saldo lliure a la wallet del node.** El node signa pel seu compte la comprovació de dominis, que consumeix comissió (denunciar una doble signatura és gratis). Amb els ajustos d’avui n’hi ha prou amb molt poc: cada comprovació necessita lliures {{maxfee:transfer}}.

**Temps i ganes de mantenir-lo.** És un programa experimental: caldrà actualitzar, mirar el que el node va anotant i reaccionar si alguna cosa falla.

## Què reps

- **El que no es destrueix de les comissions dels blocs que proposes** (ara mateix se’n destrueix el {{param:burnPct}} %). Arriba a la wallet del node. Proposes en proporció a l’stake del teu node.
- **El rendiment de l’stake que hagis aportat tu mateix**, en el percentatge que fixa un ajust (ara mateix, el {{pct:rewardBps}} % l’any), mentre el teu node validi i signi. El rendiment de l’stake que t’aportin altres és d’ells.
- **Vot**, en proporció al teu propi stake.

El que es rep aquí és pes a la xarxa i marge per fer-la servir, no diners. Amb els ajustos d’avui, el que rendeix l’stake d’un validador dona per fer servir la xarxa amb escreix.

## Què arrisques i a què et compromets

**El compromís.** L’stake que necessites te’l cedeix algú. No hi ha una xifra fixada (com a molt, de l’ordre d’un 5 % o un 10 % del total de tokens, i segons es vagi veient); segurament com a «obligat a stake» i per trams, segons el cas. En acceptar-lo, aquests tokens són teus i no els pots treure de l’stake fins a aquella data. Si abans deixes de mantenir el node no els perds: pots moure aquest stake a un altre node (el que s’ha mogut queda un termini «en trànsit» abans de poder-se moure una altra vegada). Però mentre continuï en un node apagat, compta per als dos terços i no signa, i no rendeix.

**La doble signatura.** Si el teu node signa, en el mateix intent, dues versions diferents del mateix bloc, qualsevol pot presentar les dues signatures com a prova, i es destrueix una part de l’stake del node (ara mateix, el {{param:slashPct}} %): del teu **i del dels qui te’l van aportar**. No cal mala fe. Les causes habituals són descuits:

- arrencar dos nodes amb la mateixa clau (`node.json`);
- restaurar una còpia antiga del fitxer de signatures del node (`votes.log`, al directori del node) en un validador en marxa.

**La inactivitat.** Si el teu node no signa, no hi ha penalització i ningú no l’aparta. Però mentre no signa, el seu stake no rendeix, tu no proposes blocs, i la web avisa els qui et van aportar stake que la seva part no està rendint. Se’l poden endur a un altre node quan vulguin.

Hi ha a més un efecte sobre tothom: l’stake d’un node caigut continua comptant per als dos terços que calen. Amb prou nodes caiguts, la xarxa s’atura.

**La clau del node.** Ha de ser a la màquina, perquè el node signa amb ella. Si es filtra, algú pot signar en nom del teu node i provocar una penalització.

**L’actualització automàtica.** Si la deixes activada (ho està per defecte), qui controli la wallet publicadora executa codi a la teva màquina. Llegeix-ho abans a [Com funciona](11-como-funciona.md), i executa el node amb un usuari del sistema dedicat.

**La teva responsabilitat.** És el risc més seriós per a una persona real. Qui manté un node lliura des de la seva màquina el que allotja la xarxa, i en respon segons la llei del lloc on viu. Per a això tens dues eines:

- **Bloquejar un contingut al teu node**, tu sol. Es fa afegint el contingut a la llista `block` del fitxer `config.json` del node, amb una d’aquestes formes: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` o `tx:<huella de la operación>`. El node llegeix aquesta llista en arrencar (cal reiniciar-lo perquè el canvi tingui efecte), i la mostra públicament.
- **Publicar la teva declaració**: sota quina llei operes, a què et compromets i com avisar-te d’un contingut. Apareix al principi de la pàgina **Legal** per a qui entra pel teu node. Es publica des d’aquesta mateixa pàgina amb la wallet del node, o amb `webchain statement fichero.txt`. Ho pot fer un node que hagi proposat almenys un bloc.

Com t’assabentes que hi ha alguna cosa per bloquejar: perquè algú t’avisa pel contacte que hagis publicat, o perquè t’ho exigeix una autoritat. El programa no vigila el contingut per tu.

## Com es munta, en resum

El fitxer `README.md` del repositori té el pas a pas. A grans trets:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` et demana que triïs una contrasenya (protegeix la clau del node al disc) i et mostra **l’adreça del node**. El node descarrega el llibre, el comprova tornant-lo a executar i comença a servir. Perquè validi, algú ha d’aportar stake a aquesta adreça fins a arribar al mínim.

Per a un node estable, deixa que l’arrenqui el sistema (el `README.md` en porta un exemple). Tingues present que un node que arrenca sense ningú al davant necessita la seva contrasenya d’algun lloc, i les claus són aleshores tan segures com aquest lloc.

## Com es manté

- **Actualitzar.** Per defecte el node s’actualitza sol amb el que publiqui la wallet autoritzada. Ho pots veure i canviar amb `webchain autoupdate status`, `off` i `on`. A mà: `git pull && npm ci` i `webchain restart`.
- **Les versions de protocol tenen data.** Quan se n’aprova una, el teu node ha d’estar actualitzat abans del bloc en què entra en vigor. Si no, s’atura sol fins que l’actualitzis.
- **Còpies.** Desa una còpia del directori del node, però **no restauris mai un fitxer de signatures antic** en un validador en marxa: podria tornar a signar una cosa que ja va signar.
- **Mirar.** `webchain status` ensenya el número de l’últim bloc i quants validadors i nodes coneguts hi ha; `webchain logs`, el que el node va anotant. A la web, **Xarxa** mostra si el teu node està signant.
- **Repartir el risc.** No posis diversos validadors a la mateixa màquina ni al mateix proveïdor.

## La fase actual

La xarxa comença petita, i el que es busca és posar-la a prova a petita escala. Comença amb un node, el de l’autor. En aquesta fase l’autor decideix cas per cas a qui dona tokens per provar-la, i hi afegeix, sobretot, nodes de persones de confiança propera. No hi ha un pla tancat sobre el que vindrà després.

L’autor està obert a qualsevol missatge. Si vols col·laborar o ser validador, escriu-li: per correu a `imoriol@duck.com`, o a `https://github.com/oegea/webchain` (això últim és públic). Ajuda que expliquis qui ets, on seria la màquina i quant de temps la pots mantenir.

**Següent:** [Seguretat del projecte](14-seguridad-del-proyecto.md)

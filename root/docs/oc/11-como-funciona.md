# Com foncione er hilat

**Entà qui ei:** entà qui vò compréner eth mecanisme complet sense liéger eth còdi: com se decidís un blòc, qué còste cada causa, com se govèrne e a on son es limits.

**Qué conven auer liejut abans:** es pagines dera prumèra part, e [Per qué existís e qué defen](10-valores.md).

En aguesta pagina, quan ua chifra ei un **ajustament** der hilat (quauquarren qu’ua votacion pòt cambiar), apareish damb era sua valor d’aué. Quan quauquarren ei part deth **mecanisme** (ac fixe eth programa; cambiar-lo exigís aprovar un programa nau), se ditz atau.

## Es pèces

En [Qué ei webchain](01-que-es.md) se presentèren tres capes que cambien de manèra diferenta. Aciu van damb eth sòn nòm tecnic:

| Capa | Qué ei | Com cambie |
| --- | --- | --- |
| **Ajustaments** | Es numèros der hilat (comissions, tèrmes, prètzi). | Ua votacion damb mès de 2/3. S’apliquen de seguit. |
| **Règles e web** (eth servici **root**) | Qui a guaire, er stake, es nòms, eth govèrn, e era pròpria web. Son sauvades en hilat coma ua aplicacion mès, sense patron. | Ua votacion damb mès de 2/3 les remplace sanceres. S’apliquen de seguit. |
| **Programa deth nòde** (eth **nuclèu**) | Çò qu’ei installat en cada maquina: compròve signatures, bastís e valide blòcs, se met d’acòrd damb es auti, execute es règles e era logica des aplicacions, e cobre es comissions. | Cada nòde installe eth programa nau, e ua votacion apròve que regisquen es sues règles naues (era «version de protocòl»), passat un tèrme. |

Ath dessús i son **es aplicacions** que publique era gent.

## Nòdes e validadors

Quinsevolh nòde sauve ua còpia complèta deth libre e la servís a qui entre per eth. Un nòde ei ath delà **validador** quan er stake metut ath sòn nòm arribe ath minim (ara madeish, {{tokens:minStake}}). Er ensem de validadors se recalcule damb cada blòc.

Eth pes d’un validador ei eth sòn stake. Totes es majoritats que ne parle aguesta pagina son majoritats **de stake**, non de nombre de nòdes. Entà confirmar un blòc compde er stake des validadors; entà ua votacion de govèrn, tot er stake der hilat.

## Com se decidís un blòc

Er hilat utilize un procediment coneishut (eth de Tendermint) qu’a ua proprietat preciosa: un blòc confirmat ei definitiu. Non i a versions alternatives deth libre que competisquen.

Entà cada blòc:

1. **Prepausa.** A un validador li tòque prepausar. Eth torn ei rotatiu e ponderat: ara longa cada validador prepause en proporcion ath sòn stake, e er orde ei public. Eth proponent pren operacions des que demoren torn en sòn nòde, les execute e difon eth blòc damb eth resultat.
2. **Prumèra ronda (prevòt).** Cada validador execute eth blòc peth sòn compde. S’obten exactament eth madeish resultat e eth blòc complís es règles, signe un òc; se non, signe un «cap». (Açò non ei era votacion de govèrn, qu’ei ua auta causa e s’explique mès enjós.)
3. **Dusau ronda (precompromís).** S’un validador ve que mès de dus tèrci der stake que valide didec òc ad aqueth blòc ena prumèra ronda, s’i compromet e lo signe un aute còp.
4. **Confirmacion.** Quan mès de dus tèrci der stake s’an comprometut, eth blòc ei definitiu. Toti es nòdes apliquen eth sòn resultat.

Per qué dues rondes e non ua? Pr’amor qu’era dusau ei era qu’empedís que dus blòcs diferents obtenguen majoritat ath còp: qui s’a comprometut damb un blòc non vòte per un aute en aqueth madeish lòc deth libre, exceptat que veigue ua majoritat naua en un assag posterior.

**S’eth proponent non apareish**, es auti demoren un temps e passen ar assag seguent, damb un aute proponent. Es temps d’espèra creishen en cada assag.

**Se què un nòde**, er hilat seguís mentre demore en linha mès de dus tèrci der stake. Damb mens, **s’arture**: non confirme arren, mès tanpòc se partís en dus. Quan torne er stake sufisent, contunhe. D’aciu ges ua conseqüéncia: qui mantengue validadors que somen un tèrç o mès der stake que valide pòt arturar er hilat, encara que non pogue faussejar arren.

**Se non i a operacions**, non se produsissen blòcs. Eth libre non creish en repaus.

## Tipes d’operacion

| Familha | Qué hè | Qui pòt |
| --- | --- | --- |
| Transferir | Envie tokens entà ua auta adreça | Quinsevolha wallet damb sòlde |
| Stake | Méter, recuperar, arremassar çò de recuperat, mòir entà un aute nòde, cobrar eth rendiment | Quinsevolha wallet |
| Denóncia de dobla signatura | Presente dues signatures contradictòries d’un validador | Quinsevolh; ena practica ac hèn es nòdes solets |
| Cessions damb restriccion | Enviar, acceptar, refusar o anullar ua cession; méter coma stake çò de blocat; liberar çò de vençut | Qui cedís e qui recep |
| Demanar tokens | Dotar eth fons de liuraments; demanar eth liurament der intervau | Dotar, quinsevolha wallet damb sòlde; demanar, quinsevolha wallet, tanben sense sòlde |
| Nòms | Logar per dies un nòm, apuntar-lo a ua aplicacion, activar era renovacion | Quinsevolha wallet |
| Domenis | Logar un domeni pròpri, apuntar-lo, demanar que se compròve | Quinsevolha wallet; era comprovacion l’anòten es validadors |
| Publicar aplicacions | Publicar ua aplicacion o ua version naua; crear un magasèm addicionau | Quinsevolha wallet; ua version naua, sonque eth sòn titular |
| Operacions d’ua aplicacion | Çò qu’era logica de cada aplicacion permete | Segons decidisque aguesta logica |
| Govèrn | Prepausar, votar, barrar ua prepausa caducada | Prepausar e votar, qui a stake; demanar era retirada d’un contengut, quinsevolh |
| Declaracion der operador (er operador ei qui mantie un nòde) | Publicar eth tèxte legau d’un nòde | Era wallet d’un nòde qu’age prepausat bèth blòc |
| Version deth programa | Senhalar ua version naua deth programa deth nòde | Sonque era wallet publicadora autorizada (s’explique mès enjós) |

## Com se decidís çò que còste ua operacion

### Era comission

Tota operacion consumís ua comission damb tres parts: ua basa fixa, eth calcul que despen e çò qu’ocupe en libre. Per aquerò ua operacion grana còste mès qu’ua de petita. I a dues excepcions, que segons eth programa actuau son gratuïtes: era peticion de tokens que prospère e era denóncia valida d’ua dobla signatura (des dera version 5 deth protocòl, sonque se non pòrte arren de mès e era penalizacion non ei a zèro).

```
comission = comission basa + calcul utilizat × prètz deth calcul + mesura
mesura    = KB qu’ocupe era operacion en libre (en tot arredonir entà naut) × prètz per KB
```

- **Era comission de basa** se pague tostemp. Ara madeish ei de {{tokens:baseFee}}.
- **Eth calcul** mesure eth trabalh qu’era operacion da as validadors, en unitats. Se compde parièr en toti es nòdes. Ara madeish cada unitat còste {{tokens:gasPrice}}.
- **Era mesura** ei çò qu’era operacion ocupe en libre: eth sòn tèxte complet, damb es sues donades e era sua signatura, mesurat en bytes (eth zip d’ua aplicacion va a despart: s’explique mès enjós). Se pague per KB, en tot arredonir entà naut, ath madeish prètz qu’aguest zip: ara madeish, {{tokens:storagePerKb}} per KB. Ua operacion correnta ocupe mens d’1 KB e pague 1 KB. Hè part deth mecanisme des dera version 5 deth protocòl; abans, era mesura non se cobraue.

Com se compde eth calcul ei part deth mecanisme (ac fixe eth programa):

| Qué | Unitats |
| --- | --- |
| Cada lectura en magasèm | 5 |
| Cada escritura en magasèm | 5, mès ua per cada caractèr dera clau complèta (damb er identificador deth magasèm dauant) e dera valor tau coma se sauve |
| Cada esfaçament en magasèm | 5, mès ua per cada caractèr dera clau complèta (des dera version 5 deth protocòl; abans, 5) |
| Cada avís public qu’emet era operacion | 5, mès ua per cada caractèr |
| Cada pagament que hè era logica d’ua aplicacion | 200 |
| Eth trabalh d’executar era logica | 250 per cada tròç de procès (uns milèrs d’instruccions) |
| Cercar laguens d’un tèxte, ena logica d’ua aplicacion | Ath delà, segons era mesura deth tèxte e de çò cercat |
| Çò qu’era operacion torne, o er error e eth sòn detalh se falhe | Ua per cada byte de çò que demore en recebut (des dera version 5 deth protocòl; abans, arren) |

Per aquerò **era mesura impòrte**: sauvar fòrça còste fòrça. Tornar fòrça, tanben: çò qu’ua operacion respon demore en libre madeish que çò que sauve. E çò que viatge damb era operacion se pague per KB, ac utilize era logica o non.

Cada operacion a un **limit de calcul**: eth maxim que pòt utilizar. Entàs operacions des aplicacions ei un ajustament (ara madeish, {{param:gasLimit}} unitats). Es operacions deth pròpri hilat an un limit minim fixat peth programa:

| Operacions | Limit minim |
| --- | --- |
| Enviar, nòms, domenis, publicar, refusar o anullar ua cession, dotar eth fons de liuraments | 25.000 unitats |
| Es de stake; enviar o acceptar ua cession | 50.000 unitats |
| Prepausar, votar e barrar ua prepausa | 150.000 unitats |
| Denonciar ua dobla signatura | 400.000 unitats |

S’er ajustament generau siguesse màger qu’eth limit dera hilèra, vau er ajustament. Demanar tokens ei a part: eth sòn limit ei fixe, de 5.000 unitats, e non depen de cap d’ajustament, pr’amor que non pague comission.

**Quin sòlde liure cau.** Entà poder signar ua operacion as d’auer liure eth maxim que poirie arribar a consumir (eth «cas pejor» dera sua comission):

```
cas pejor = comission basa + limit de calcul d’aquera operacion × prètz deth calcul + mesura
```

Se te separe aguesta quantitat e s’execute era operacion. Deth calcul se te torne çò que non s’utilizèc, que sòl èster lèu tot. Era mesura non se torne: ei fixa e se sap abans d’executar. Sense eth cas pejor liure, era operacion ne tansevolhe entre. S’era operacion pòrte eth zip d’ua aplicacion, cau auer liure ath delà çò que còste aguest zip.

**Damb es ajustaments d’aué:**

| Operacion | Unitats que sòl utilizar | Çò que consumís | Çò que cau auer liure |
| --- | --- | --- | --- |
| Ua operacion correnta d’ua aplicacion (era estimacion qu’utilize era web) | 300 | {{fee:300}} | {{maxfee:app}} |
| Méter stake (mesurat en ua pròva: 1.146) | ues 1.200 | {{fee:1200}} | {{maxfee:stake}} |
| Cobrar eth rendiment (mesurat: 735) | ues 800 | {{fee:800}} | {{maxfee:stake}} |
| Enviar tokens (non mesurat; deth madeish orde) | — | — | {{maxfee:transfer}} |
| Prepausar o votar | — | — | {{maxfee:vote}} |

Es chifres dera taula son es d’ua operacion de mens d’1 KB, qu’ei çò de normau. Des dera version 5 deth protocòl, ua operacion damb fòrça donades consumís, e a besonh de liures, {{tokens:storagePerKb}} mès per cada KB addicionau.

Era hièstra de signatura d’ua aplicacion mòstre eth maxim («jamès mès de…»). Enes operacions dera pròpria web sonque se ve era comission aproximada.


### Entà on va

De cada comission se destruís era part que fixe un ajustament (ara madeish, eth {{param:burnPct}} %; pòt èster arren o tot) e era rèsta va entara wallet deth nòde que prepausèc eth blòc.

### Aubergar ua aplicacion

Publicar ua aplicacion ei sauvar eth sòn fichèr comprimit (un zip) en libre de toti es nòdes. Se pague per mesura: ara madeish, {{tokens:storagePerKb}} per cada KB, damb un maxim de {{param:maxZipKb}} KB per aplicacion. Ua version naua se pague sancera un aute còp. Ei eth madeish prètz per KB que pague era mesura de quinsevolha operacion. Crear un magasèm de donades addicionau còste, ara madeish, {{tokens:storeCreate}}.

### Nòms e domenis

Se lòguen per dies (coma maxim 365 d’un còp, segons es règles actuaus). Prètzi d’aué, per dia:

| Qué | Prètz per dia |
| --- | --- |
| Nòm de 3 o 4 caractèrs | {{tokens:nameShort}} |
| Nòm de 5 a 7 caractèrs | {{tokens:nameMid}} |
| Nòm de 8 o mès caractèrs | {{tokens:nameLong}} |
| Domeni pròpri | {{tokens:domainDay}} |
| Demanar que se compròve un domeni | {{tokens:domainCheckFee}} (un còp; se repartís entre es nòdes que responen) |

Es loguèrs se repartissen parièr qu’ua comission: se destruís era part que fixe aqueth ajustament e era rèsta va entath nòde que prepause eth blòc.

### Pagaments a ua aplicacion

Ua operacion dirigida a ua aplicacion pòt portar un pagament adjunt. Aguest pagament non ei ua comission: va entath sòlde dera aplicacion, e era sua logica decidís qué hèr-ne (ac explique era [guida entà desvolopaires](20-desarrolladores.md)).

## Qué passe se ua operacion falhe o agòte eth sòn limit de calcul

Ua operacion pòt falhir per tres motius: pr’amor qu’es règles la refusen (non as sòlde, eth nòm ja ei pres), pr’amor qu’era logica d’ua aplicacion la refuse, o pr’amor qu’**agòte eth sòn limit de calcul**.

Enes tres casi passe çò de madeish:

- **Se revertís sancera.** Arren de çò qu’auesse escrit se sauve. Es pagaments qu’auesse hèt non se produsissen. Se portaue un pagament adjunt, non arribe a hèr-se. Jamès demore un estat a mieges.
- **Era comission se cobre madeish**: era basa, eth calcul qu’arribèc a utilizar e era mesura sancera. Es validadors heren eth trabalh d’executar-la e era operacion demorèc anotada en libre.
- **Se portaue un zip** (publicar ua aplicacion), er aubergament d’aqueth zip se cobre madeish, pr’amor qu’eth zip ja viatgèc e demorèc anotat en blòc.
- Demore anotada en libre coma falhida, damb eth motiu.

**Vist des de qui utilize ua aplicacion.** Se ua operacion agòte eth sòn limit de calcul, apareish coma falhida damb aqueth motiu. Non servís repetir-la: lo tornarie a agotar. Lèu tostemp ei un defècte dera aplicacion, que sage de hèr massa d’un còp, e non quauquarren que tu ages hèt mau.

Diferent ei ua operacion **invalida**: mau signada, sense sòlde entath cas pejor, o dehòra d’orde (es operacions d’ua wallet van numerotades, e ua qu’arribe damb un numèro que non tòque se refuse). Aguesta non entre en cap de blòc e non cobre arren.

## Demanar tokens

Entà provar er hilat calen uns pògui tokens. Er hilat les liure solet a qui les demane, des d’un **fons de liuraments**. Son dues operacions.

**Dotar eth fons** (`handout_fund`). Eth fons ei un sòlde que sauven es règles, non era wallet d’arrés. Quinsevolh li pòt passar tokens deth sòn sòlde liure damb ua operacion correnta, que pague era sua comission. Segons es règles actuaus non i a cap d’operacion que trègue çò de dotat: sonque ges en tot liurar-se.

**Demanar** (`handout_claim`). Liure a qui la signe era quantitat que fixe un ajustament (`handoutAmount`; ara madeish, {{tokens:handoutAmount}}) se se complissen tres condicions:

- aguest ajustament ei màger que 0;
- an passat, des deth darrèr liurament, es ores que fixe un aute ajustament (`handoutHours`; ara madeish, {{param:handoutHours}}), mesurades damb era ora des blòcs;
- eth fons a aumens aguesta quantitat.

**Un liurament per intervau, en tot er hilat.** Eth limit non ei per wallet, pr’amor que crear wallets non còste arren e un limit atau non limitarie: ei un liurament entà tot er hilat en cada intervau, e se l’emporte era prumèra peticion qu’arribe. Deth fons non ges mès qu’aguesta quantitat per intervau, demane qui demane. Es règles non guarden qui demane.

**Demanar ei a gratis, e ua peticion que non pòt prosperar non existís.** Açò hè part deth mecanisme (ac fixe eth programa, des dera version 4 deth protocòl). Ua peticion sonque ei valida se, en aqueth punt deth blòc, prospère; alavetz non pague comission ne a besonh de sòlde, de manèra que la pòt signar ua wallet just creada. Se non prosperarie (er ajustament ei a 0, non a passat er intervau, eth fons non n’a pro, er hilat ei en arturada d’emergéncia), non ei ua operacion falhida: eth nòde non l’admet, non entre en cap de blòc e non dèishe arren anotat. Atau arrés pòt escríuer en libre sense còst. Ath delà, en un blòc i entre coma molt ua peticion, que non pòrte arguments, pagament ne fichèr, e eth sòn calcul a un limit fixe.

**Es ajustaments.** Son es dus citadi, e se vòten coma es auti. Eth programa admet ua quantitat de 0 a 1.000 tokens e un intervau d’1 a 8.760 ores. Damb era quantitat a 0 non se pòt demanar, e era web non mòstre eth boton **Demanar tokens**.

**Ara vista.** Cada dotacion e cada liurament ei un movement deth libre. Ena web, **Libre → Provediment** mòstre çò que i a en fons, çò de liurat en totau, eth nombre de liuraments e eth darrèr, e a eth boton **Dotar eth fons de liuraments**.

Abans dera version 4 deth protocòl aguestes dues operacions non existissen.

## Eth govèrn

### Qui pòt prepausar

Prepausar un cambi de règles exigís auer stake, e un minim. Eth minim puge coma mès concentrat ei er stake. Dus exemples: se dètz persones an çò de madeish, n’i a pro damb eth {{param:proposeShare}} % de çò que n’a ua; se ua persona l’a lèu tot, cau eth {{param:proposeShare}} % de çò qu’a era. Era web te ditz en **Hilat → Govèrn** guaire cau e guaire as.

Demanar era retirada d’un contengut non exigís stake: ac pòt hèr quinsevolh, en tot deishar un depòsit.

### Tipes de prepausa, majoritats e tèrmes

Es majoritats se calculen sus **tot er stake der hilat**, non sus es vòts emetudi: non votar equivau a non sostier. Es majoritats les fixen es règles actuaus; cambiar-les exigís aprovar ues règles naues. Es tèrmes que pòrten valor d’aué son ajustaments.

| Prepausa | Qué decidís | Majoritat | Tèrme entà votar |
| --- | --- | --- | --- |
| Ajustaments | Cambie un o diuèrsi ajustaments der hilat | Mès de 2/3 | {{param:voteDays}} dies |
| Nòm deth token | Cambie eth nòm e eth simbèu | Mès de 2/3 | {{param:voteDays}} dies |
| Règles e web | Remplace eth servici root per ua version naua | Mès de 2/3 | {{param:voteDays}} dies |
| Version de protocòl | Apròve eth pas entara version seguenta des règles deth nuclèu, qu’entre en vigor passat un tèrme | Mès de 2/3 (80 % s’ei urgenta) | {{param:voteDays}} dies |
| Wallet publicadora | Autorize, o dèishe d’autorizar, era wallet que publique eth programa deth nòde | Mès de 2/3 | {{param:voteDays}} dies |
| Retirar un contengut / tornar-lo a mostrar | Es nòdes dèishen de servir-lo, o tornen a hèr-ac | Mès de 2/3 | {{param:flagDays}} dies |
| Esfaçar un contengut | Es nòdes l’eliminen deth sòn disc | 80 % | {{param:flagDays}} dies |
| Arturada d’emergéncia | Arture er hilat {{param:haltHours}} ores | Era mitat o mès | 1 dia |
| Prorròga dera arturada | L’alongue {{param:haltExtendHours}} ores, un solet còp | Mès de 2/3 | Mentre dure era arturada |

### Com se debane ua votacion

- **Prepausar ei votar a favor.** Qui prepause damb stake vòte a favor ena madeisha operacion.
- **S’aplique de seguit.** Tanlèu es vòts a favor arriben ara majoritat, eth cambi entre en vigor en aqueth madeish blòc, en toti es nòdes (exceptat ua version de protocòl, que demore ath sòn tèrme). Non se demore ara fin deth tèrme.
- Des dues causes amassa ne ges ua conseqüéncia importanta: **se qui prepause a per eth solet era majoritat de besonh, era prepausa s’apròve e s’aplique en instant que la presente**, sense qu’arrés mès vòte. Mentre er autor age aguesta majoritat, aquerò ei çò que passe damb es sues prepauses; com ei en cada moment se ve en **Hilat**.
- **Se refuse de seguit** quan es vòts en contra hèn impossible d’arribar ara majoritat (un tèrç o mès en contra, en cas generau).
- **Se pòt cambiar eth vòt** mentre era prepausa contunhe dubèrta.
- **Eth vòt seguís ar stake.** Se recupères stake damb ua prepausa dubèrta, eth tòn vòt en era baishe ena madeisha mesura.
- S’acabe eth tèrme sense decision, era prepausa caduque.
- Es règles actuaus limiten a 8 es prepauses dubèrtes qu’en eres ua wallet pòt auer vòt ath còp.

Quin contengut se pòt retirar o esfaçar, e per qué, ei en [Per qué existís e qué defen](10-valores.md).

### Era arturada d’emergéncia

Dauant d’ua fauta que s’ei en tot explotar o d’un atac en cors, era mitat o mès der stake pòt arturar er hilat. Mentre dure (ara madeish, {{param:haltHours}} ores), sonque s’admeten operacions de govèrn e denóncies de dobla signatura; çò que ja ei publicat se pòt seguir liegent. Se lhèue soleta. Se pòt prorrogar un solet còp (ara madeish, {{param:haltExtendHours}} ores mès), e entad aquerò calen mès de dus tèrci. En acabar non se’n pòt activar ua auta enquia que passe un temps proporcionau a çò que durèc (ara madeish, {{param:haltCooldownFactor}} còps). Aguesti limits existissen entà qu’era arturada non servisque entà blocar er hilat. Non actue sus cap de contengut.

## Versions de protocòl

Es règles deth **nuclèu** (com se calcule eth calcul, qué hè valid un blòc) non pòden cambiar d’un còp: toti es nòdes an d’aplicar es madeishes en cada blòc, e un blòc ancian a de seguir dant eth madeish resultat en tornar-lo a executar. Per aquerò van numerotades. Era version que regís aué, e enquia quina compren eth programa deth nòde que per eth entres, se ven ena web, en **Hilat → Govèrn**. Eth programa actuau compren enquiara version 6. Era 4 ahigec era peticion gratuïta de tokens e exigís que tota signatura venga en ua soleta forma exacta; era 5 cobre a cada operacion çò qu’ocupe en libre e çò que dèishe en sòn recebut, e mesure en bytes era sua mesura maxima; era 6 hè qu’eth pas entà ua version naua depene sonque dera ora, damb un tèrme qu’ei un ajustament der hilat.

Cambiar de version foncione atau:

1. Se publique un programa nau, que pòrte es règles naues mès contunhe d’aplicar es de tostemp.
2. Es operadors actualizen es sòns nòdes.
3. Qui a stake vòte eth pas entara version seguenta. Es versions van d’ua en ua.
4. Aprovada, entre en vigor quan passe un tèrme des dera aprovacion (ara madeish, {{param:protocolHours}} ores): en prumèr blòc qu’era sua ora complís aguest tèrme. Mentretant i a marge entà reaccionar, e entà anullar-la damb ua auta votacion. Non cau qu’er hilat age activitat: s’ei en repaus, era version naua s’aplique ath prumèr blòc que i age a compdar d’aquera ora.
5. Des d’aqueth blòc, toti es nòdes apliquen es règles naues ath còp. **Un nòde que non s’age actualizat s’arture solet**, en lòc de seguir damb es règles vielhes e demorar-se en un libre diferent sense saber-ac.

Entà ua reparacion que non pòt demorar existís era varianta **urgenta**: a un tèrme pròpri (ara madeish, {{param:protocolUrgentHours}} ores), mès exigís eth 80 % der stake.

Es dus tèrmes son ajustaments der hilat e se càmbien per votacion. Cambiar-les non afècte ua version ja aprovada: era sua ora demorèc fixada en aprovar-se.

**Es dus tèrmes pòden valer 0.** Alavetz era version regís des deth blòc següent ath que l’apròve: non i a temps entà anullar-la, e un nòde que non age ja eth programa nau s’arture de seguit. Ei un risc que sonque a sentit assumir mentre er hilat ei petit e es sòns nòdes s’actualizen ath còp.

**Enquiara version 5** ère diferent. Era prepausa fixaue ath delà un blòc, damb 20 de marge coma minim, e eth tèrme ère fix: un dia, o ua ora s’ère urgenta. Era version entraue en vigor en complir-se es dues condicions; coma qu’er hilat non produsís blòcs mentre ei en repaus, aqueth blòc podie non arribar enquia que bèth un envièsse operacions. Eth pas dera version 5 ara 6 se hè encara atau.

## Actualizacion automatica deth programa

Eth programa deth nòde se pòt actualizar solet. Ei comòde, e ei tanben **eth màger poder qu’existís en projècte**, atau que conven compréner-lo sancer.

**Com foncione.**

- Er stake non vòte cada version. Autorize **ua wallet publicadora**: ua prepausa de govèrn, aprovada per mès de dus tèrci, nomente ua wallet e guaires ores demoren es nòdes abans d’installar çò que publique (segons es règles actuaus, de 0 a 720; se non s’indique, 0). Sense wallet autorizada non i a actualizacions automatiques.
- **Qui la contròtle.** Era wallet publicadora la met er autor. L’autorize, e la pòt trèir quan volgue, qui age er stake: ath començament, eth madeish. Quina ei en cada moment e damb quin tèrme se ve ena web, en **Hilat → Govèrn**, en apartat **Logiciau des nòdes**.
- Ua version ei un zip sauvat en libre mès ua operacion que lo senhale. Es règles sonque accèpten aguesta operacion dera wallet autorizada, e sonque damb un numèro de version màger qu’er anterior.
- **Cada nòde decidís peth sòn compde.** Un nòde damb era opcion activada installe ua version quan, segons eth libre qu’eth madeish a validat, qui la publiquèc contunhe d’èster era wallet autorizada, era version ei mès naua qu’era sua e a passat eth tèrme. Er operador lo pòt desactivar quan volgue (`webchain autoupdate off`). Es nòdes naui neishen damb era opcion **activada**.
- Era wallet publicadora sonque publique eth programa. Non prepause ne aplique arren: es règles der hilat e es versions de protocòl contunhen d’exigir ua votacion.
- Se ua version installada non arribe a alugar-se (morís tres còps seguidi ena sua prumèra menuta), eth nòde torne ara anteriora.

**Es risqui.**

- **Qui contròtle era wallet publicadora execute còdi en toti es nòdes que s’actualizen solets**, damb es permisi der usuari qu’execute eth nòde, e per tant pòt liéger era clau d’aqueth nòde. Ei un poder diferent deth que da er stake: dus tèrci der stake pòden cambiar es règles der hilat, mès non executar un programa ena maquina de qui mantie un nòde. Era wallet publicadora òc.
- **Aguest poder depen d’ua soleta clau.** Se era publicacion s’automatize (que cada cambi deth programa se publique solet), aguesta clau a d’èster sauvada en servici extèrn qu’ac hè, e ei tan segura coma aqueth servici.
- **Damb tèrme zèro, çò que se publique s’installe de seguit**, sense revision intermediària. Ua error, o un cambi maliciós qu’arribe a publicar-se, s’installe parièr que quinsevolha auta version. Trèir era autorizacion non desinstalle çò que ja ei installat; damb un tèrme màger que zèro, trèir-la a temps òc qu’anulle ua version.
- **Toti es nòdes executen era madeisha version ath còp.** Era tornada entà darrèr capère «non s’aluge»; non capère «s’aluge e se compòrte mau».
- Es dependéncies deth programa non viatgen en zip: eth sòn contengut ei fixat, mès installar-les a besonh d’un servici extèrn de paquets.
- **Ei era pèça mès recenta e era mens rodada.** Dues rondes d’atac (qué son s’explique en [Seguretat deth projècte](14-seguridad-del-proyecto.md)) la revisèren sense trobar arren de grèu; ua d’eres, en bona part en tot liéger eth còdi, çò que non ei ua confirmacion. Maugrat aquerò, eth document qu’arremasse aguesta decision demane ua ronda pròpria abans d’utilizar-la en un hilat damb mès operadors qu’er autor, part de çò ahijut dempús non a agut ronda, e era publicacion automatica des deth repositòri non s’a executat jamès.

Çò qu’eth programa non pòt impausar e cada operador decidís: executar eth nòde damb un usuari deth sistèma dedicat, demanar un tèrme màger que zèro tanlèu i age mès operadors qu’er autor, e desactivar era actualizacion automatica se s’estime mès revisar cada version.

## Limits coneishudi

Resumit de çò qu’eth pròpri projècte a anotat coma non resolvut. Segons aguesta lista, cap des problèmes de dessenh coneishudi permet a quauqu’un sense majoritat de stake crear, panar ne congelar tokens.

**De dessenh, ajornadi entara seguenta version grana:**

- **Places de nòde per orde d’arribada.** Er hilat admet stake en un nombre limitat de nòdes (ara madeish, {{param:maxValidators}}) e compde quinsevolha adreça damb stake, valide o non. Quauqu’un poirie ocupar es places damb plan pòc entà que non entren validadors naui, enquia qu’ua votacion puge eth maxim.
- **Maxim de 100 wallets damb stake per nòde.** Damb pòc se pòden aumplir es places d’un nòde d’un aute.
- **Eth calcul compde instruccions, non temps.** I a operacions que tarden mès de çò qu’eth sòn calcul suggerís. Cada nòde se defen damb limits de temps reau en prepausar e en votar, mès non ei ua mesura exacta.
- **Alugar un nòde torne a executar tot eth libre**, e er istoric se sauve en memòria: damb un libre long, tarde e ocupe.
- **Ua amortada simultanèa de toti es validadors** just en confirmar un blòc pòt deishar eth libre horcat. Eth nòde afectat se repare solet en reiniciar, mès era horcadura pòt passar. Per aquerò conven qu’es validadors siguen en maquines e provedidors diferents.
- **Ues règles naues mau hètes**, aprovades per error, poirien deishar falhint totes es operacions der hilat, includida era votacion que les reglarie. Aué non i a prevista ua gessuda laguens deth pròpri hilat entad aqueth cas.
- **Ua aplicacion pòt cambiar eth sòn còdi** entre que quauqu’un prepare ua operacion e aguesta s’execute.

**De confiança:**

- **Eth tòn navegador se fide deth nòde que per eth entres.** Un nòde desaunèst te pòt servir ua web manipulada (veir [Seguretat practica](04-seguridad-practica.md)).
- **Non utilizes era madeisha clau en un aute hilat.** Un hilat creat damb eth madeish identificador qu’aguest accèpte es madeishes signatures.
- **Sonque se penalize era dobla signatura.** Un validador que non participe non pèrd arren, exceptat çò que dèishe de guanhar.

**Non provat:**

- Maquines de tipe diferent en tot executar eth madeish libre: lèu tot s’a provat en ua soleta maquina.
- Talhs de hilat que partisquen es validadors en dues mitats; un disc reaument plen; emission reau de certificats HTTPS.
- Usatge reau damb fòrça persones.

Era lista complèta, damb era reparacion de hons prevista entà cada punt, ei en fichèr `PENDIENTES.md` deth repositòri.

**Seguent:** [Repartiment e govèrn](12-reparto-y-gobierno.md)

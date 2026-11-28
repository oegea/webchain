# Seguretat deth projècte: com s’a metut a pròva e com avisar d’ua falha

**Entà qui ei:** entà qui vò saber guaire se pòt fidar deth programa, e entà qui a trobat ua falha e vò avisar.

**Qué conven auer liejut abans:** [Com foncione er hilat](11-como-funciona.md).

## Eth metòde: rondes d’atac independentes

Qui escriu un programa pròve çò que li ven en cap. Un atacant pròve çò que non li venguec en cap a qui l’escriuec. Per aquerò es pròves pròpries non son pro.

Eth metòde que s’a seguit aciu ei repetir **rondes d’atac**. En cada ronda, un revisor que non a escrit eth còdi e non coneish es correccions anteriores senon pes documents recep un encargue: trincar er hilat e demostrar-ac. Conven díder qué ei aqueth revisor: ena practica, **un agent d’intelligéncia artificiau nau en cada ronda**, sense memòria des anteriores. Non ei ua auditoria d’ua enterpresa especializada ne d’ua persona extèrna.

Cada ronda seguís es madeishi passi:

1. Eth còdi se congèle mentre dure. Eth revisor trabalhe en sonque lectura, lhèue es sòns pròpris nòdes e ataque.
2. Liure un informe: cada falha trobada, era sua gravetat e eth guion que la demòstre (un programa petit que reprodusís er atac pas a pas). Distinguís çò de demostrat de çò de sospechat, e ditz qué non arribèc a provar.
3. Cada falha grèu se reprodusís abans de dar-la per cèrta.
4. Se corregís en tot cercar era causa de hons, non en tot tapar eth cas concrèt. S’era correccion de hons ei massa grana, non se desguise: s’anòte coma limit coneishut.
5. Cada falha corregida dèishe ua pròva que reprodusís er atac, e eth guion der atacant se torne a executar contra era correccion.
6. S’escriu qué falhèc, per qué se’n podec abusar, per qué non se vedec abans e com se pòt repetir. E se lance era ronda seguenta, damb un revisor nau.

Se considère **grèu** çò que permete crear o destruir tokens, panar o congelar tokens d’un aute, desquadrar era comptabilitat, sautar-se un tèrme, faussar ua votacion, arturar er hilat o un nòde damb pòc còst, hèr que nòdes aunèsti calculen resultats diferents, o blocar es operacions des auti.

Ath delà des rondes, eth projècte a ua bateria de pròves automatiques qu’includís un hilat reau de quate nòdes.

## Guaires rondes e qué trobèren

Quan s’escriuec aguesta pagina (noveme de 2026), eth repositòri documentaue **dètz-e-ueit rondes**. Qué ne gessec:

- **Es prumères rondes trobèren falhes grèus, e quauques ues critiques.** Entre eres: ua manèra de crear tokens deth non-arren; diuèrses manères d’arturar er hilat sancer sense auer stake e lèu sense còst; casi que dus nòdes aunèsti i calculauen resultats diferents; e ua manèra d’anullar era penalizacion per dobla signatura.
- **Diuèrses rondes trinquèren era correccion dera ronda anteriora.** Ei era donada mès incomòda e era mès utila: pendent un tram long, cada correccion que consistie a pujar un limit o tapar eth camp senhalat queiguie ena ronda seguenta. Tenguec es correccions que cambièren eth dessenh.
- **Era ronda 11 siguec era prumèra sense falhes grèus. Era 12, pensada entà confirmar-ac, non ac confirmèc**: trobèc ua pòrta qu’arrés auie guardat (eth fichèr adjunt a ua operacion), damb dues falhes critiques.
- **Era ronda 14 barrèc era prumèra version** sense falhes grèus. Non trobèc cap de manèra de que quauqu’un sense stake cree o pane tokens, arture er hilat o escrigue en libre sense pagar.
- **Es rondes 15 a 18 curbiren çò d’ahijut dempús**: es claus chifrades deth nòde, es comandes entà operar-lo, era app deth Ledger e era actualizacion automatica. Era 15 trobèc tres problèmes grèus (dus enes utisi de qui mantie un nòde e un ena installacion dera app deth Ledger, qu’afectaue ar ordinador der usuari) e cap en çò que signe er aparelh. Era 16 trobèc qu’era correccion dera 15 daurie era pòrta a ua dobla signatura, e ua auta falha grèu enes utisi deth nòde. Era 17 trobèc dues falhes grèus mès en correccions recentes: eth blocatge qu’empedís aviar dus còps eth madeish nòde contunhaue d’auer un horat, e eth Ledger podie signar ua prepausa en tot mostrar diferenta ua donada damb efècte. Es dues se corregiren. Ena actualizacion automatica era 17 non trobèc arren de grèu, encara que trabalhèc en bona part en tot liéger eth còdi, çò que non equivau a confirmar-ac. Era 18, ja en tot executar, tanpòc i trobèc arren de grèu.

Es falhes s’agropen en sèt familhes, qu’eth projècte utilize ara coma lista de comprovacion:

1. Fidar-se d’ua donada que causís er adversari.
2. Impausar quauquarren a ua tèrça persona sense eth sòn consentiment.
3. Utilizar eth calcul coma arma: hèr qu’era operacion d’un aute agote eth sòn maxim.
4. Adobar ua causa e daurir-ne ua auta.
5. Corregir ua donada derivada en liéger-la, dempús d’auer cambiat aquerò que ne depen.
6. Avisar d’un problèma en lòc d’empedir-lo.
7. Acceptar ua donada d’un tipe diferent der esperat.

Eth detalh de cada ronda ei en `docs/seguridad-lecciones.md`, eth metòde en `COMO_PROBAR_SEGURIDAD.md` e çò que demore sense resòlver en `PENDIENTES.md`, es tres en repositòri.

## Qué non garantís tot açò

- **Non demòstre que non demoren falhes.** Dètz-e-ueit rondes que lèu cada ua i trobèc quauquarren diden sustot qu’era seguenta ne pòt trobar mès. Eth critèri que damb eth se barrèc era prumèra version non siguec «zèro falhes», que non s’artenh jamès, senon aguest: ua ronda qu’en era arrés sense stake artenh a panar, crear tokens, arturar er hilat ne escríuer sense pagar. Des d’alavetz, era règla ei hèr ua ronda quan cambie eth nuclèu, eth nòde, er interprèt qu’execute es aplicacions o es règles. Non tot çò d’ahijut l’a auut ja.
- **Non diden arren de çò que pòt hèr qui a majoritat de stake.** Es rondes cèrquen çò que pòt hèr quauqu’un **sense** aquera majoritat. Çò que pòt hèr qui l’a (cambiar es règles) non ei ua falha: ei eth dessenh, e ei explicat en [Repartiment e govèrn](12-reparto-y-gobierno.md).
- **Non ei ua auditoria extèrna.** Arrés estranh ath projècte a revisat eth còdi de manèra professionau.
- **Lèu tot s’a provat en ua soleta maquina.** Non s’a vist com se compòrten maquines de tipe diferent en tot executar eth madeish libre.
- **Non i a usatge reau.** Un hilat damb pòques persones non ensenhe çò qu’ensenhe un damb fòrça.
- **I a pèces mens provades que d’autes.** Era actualizacion automatica ei era mès delicada; era app deth Ledger s’a provat en un solet aparelh fisic; e eth visor que mòstre aguesta documentacion (eth convertidor que la passe a pagina web) e es darrèrs cambis dera web son pendents dera sua ronda.
- **I a limits coneishudi sense resòlver**, resumidi en [Com foncione](11-como-funciona.md).

Era conclusion deth pròpri projècte ei aguesta: logiciau experimentau, rasonable entà un hilat petit qu’es sòns tokens aué non an valor monetari, e non entà sòs de vertat.

## Com avisar d’ua falha de seguretat

Se tròbes quauquarren que creigues qu’ei ua falha de seguretat, s’arregraís fòrça qu’avises.

**A on.**

- Per corrèu, a `imoriol@duck.com`. Ei era via adequada entà çò de delicat, pr’amor qu’ei privada.
- Per GitHub, en repositòri `https://github.com/oegea/webchain`. Tie en compde que çò qu’escrigues aquiu ei public.

**S’arregraís que non ac publiques abans d’avisar.** S’era falha permet hèr mau (mòir fons d’auti, arturar er hilat, executar quauquarren en un nòde), escríuer prumèr en privat da marge entà corregir-la abans que quauqu’un l’aprofite. Ei ua peticion, non ua condicion: tu decidisses.

**Qué includir en avís.**

- **Qué as trobat**, en ua o dues frases, e a quina part afècte (eth nòde, es règles, era web, era app deth Ledger, era actualizacion automatica).
- **Qué permet hèr** e qui ac poirie hèr: cau auer stake?, guaire còste?
- **Com reprodusir-ac**: es passi, e se l’as, eth guion o era operacion exacta.
- **A on ac as provat**: en un hilat pròpri ena tua maquina, o en hilat en marcha. Çò de recomanable ei çò de prumèr: montar un hilat locau ei qüestion de dues comandes (son en [era guida entà desvolopaires](20-desarrolladores.md)), e atau non afèctes ad arrés.
- **Damb quina version** deth programa: era que mòstre eth nòde, o er identificador deth cambi en repositòri.
- **Qué as vist e qué sonque sospèches.** Es dues causes servissen, mès conven distinguir-les.
- Se vòs que se te mencione en corregir-ac, e com.

Non i includisques donades personaus de tèrces persones ne claus reaus.

Tie present qu’eth projècte lo mantie ua persona: non i a ua equipa de garda ne un programa de recompenses, e era responsa pòt tardar.

Se çò que vòs avisar non ei ua falha deth programa senon **un contengut** que non deurie èster en hilat, eth camin ei un aute: era peticion de retirada, explicada en [Per qué existís e qué defen](10-valores.md).

**Seguent:** [Eth token e era lei](15-el-token-y-la-ley.md)

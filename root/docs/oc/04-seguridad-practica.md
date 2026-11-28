# Seguretat practica: com suenhar era tua wallet

**Entà qui ei:** entà quinsevolh que vage a crear ua wallet, encara que sonque sigue entà provar.

**Qué conven auer liejut abans:** [Qué ei webchain](01-que-es.md). Ajude auer liejut [Eth token](02-el-token.md).

Tot çò que seguís son conselhs. Arrés t’obligue a seguir-les e er hilat non compròve s’ac hès: tu decidisses guaire suenh merite çò qu’as.

## Qué ei ua wallet

Ua wallet non ei un usuari damb contrasenha sauvat en ordinador d’ua enterpresa (encara qu’era web ne digue a viatges «compde»). Ei **ua clau secreta**: un numèro plan long que sonque as tu. Es tòns tokens non son «laguens» dera wallet; son anotadi en libre der hilat ath costat dera tua adreça, e era clau ei era soleta causa que permet de mòir-les.

D’aquiu gessen tres conseqüéncies que conven assumir des deth començament:

- **Qui a era clau, mane.** Non i a cap d’auta comprovacion. Se quauqu’un obten era tua clau, pòt hèr damb era tua wallet tot çò que pòs hèr tu.
- **Non existís «è desbrembat era mia contrasenha».** Non i a un servici que ne sauve ua còpia, ne ua persona que la pogue restablir. Ne er autor ne es que mantien es nòdes an accès ara tua clau.
- **Çò hèt non ac des.hès tu, ne arrés per tu.** Un enviament confirmat demore anotat. (Era soleta causa que poirie cambiar un sòlde dempús son ues règles naues aprovades per mès de dus tèrci der stake, coma explique [Qué ei webchain](01-que-es.md).)

I a tres secrets, e non son çò de madeish. En un banc «clau» e «contrasenha» son sinonims; aciu non:

| Qué | Entà qué servís | Se lo pèrdes |
| --- | --- | --- |
| **Es 24 paraules** | D’eres gessen es claus des tues wallets. Ac recupèren tot, en quinsevolh navegador. Van en papèr. | Se ath delà pèrdes eth navegador, non i a remèdi. |
| **Era contrasenha mèstra** | L’escuelhes tu. Daurís es tues wallets en aguest navegador. | Se n’escuelh ua auta en tot recuperar damb es 24 paraules. |
| **Era clau privada** | Eth secret d’ua soleta wallet. Sonque l’as de sauvar a part se higeres ua wallet «damb clau privada». | Aguesta wallet se pèrd. |

## Es 24 paraules

Quan crees era tua wallet ena web, çò de prumèr que ves son 24 paraules correntes en un orde concrèt. Ei era tua **frasa de recuperacion**.

**Qué son.** Ua manèra d’escríuer un numèro secret plan gran de sòrta qu’ua persona lo pogue copiar sense enganhar-se. Ei un sistèma estandard qu’utilizen tanben d’autes wallets e bèri aparelhs entà sauvar claus (mès enjós se parle d’un).

**Per qué d’eres gessen totes es tues wallets.** A compdar d’aqueth numèro se calculen, tostemp parièr, tantes claus coma volgues, cadua damb era sua adreça: ei a díder, tantes wallets coma volgues. Era web ne ditz tanben «compdes» (eth compde 1, eth compde 2…): un compde ei ua wallet. Per aquerò en crear un **Compde nau** non as d’apuntar arren de nau. E per aquerò damb es 24 paraules recupères es tues wallets en quinsevolh navegador: era prumèra tostemp, e es seguentes, per orde, mentre agen sòlde, stake o operacions (era cèrca s’arture ena prumèra que non age arren). Se bèra ua non apareish, crea-la un aute còp damb **Compde nau**: ges era madeisha.

**Com sauvar-les.**

- En **papèr**, a man, en orde exacte.
- En **dus lòcs** diferents, per s’un se pèrd, se creme o se banhe.
- **Jamès en ua fòto, en nívol, en un corrèu, en un chat ne en un fichèr sense chifrar der ordinador.** Tot aquerò se còpie e viatge sense qu’ac veigues.

**Qué passe se les pèrdes.** Mentre eth tòn navegador consèrve era wallet e rebrembes era contrasenha, la pòs seguir utilizant, e era web te les torne a mostrar (**Veir era mia frasa de recuperacion**): apunta-les un aute còp. Mès se ath delà pèrdes eth navegador (cambies d’ordinador, s’esfacen es sues donades, se trinque eth disc), non i a manèra de recuperar arren. Arrés te pòt ajudar.

**Qué passe se quauqu’un les ve.** A es tues wallets, totes, parièr que tu. Non i a manèra de «cambiar-li eth pan» a ua wallet: era soleta causa que pòs hèr ei crear ua wallet naua damb d’autes paraules e enviar-i çò qu’ages, abans de qu’ac hèsque era auta persona. Çò que sigue en stake pòt tardar a poder-se recuperar, atau que conven non arribar ad aguesta situacion.

**Arrés legitim te les demanarà jamès.** Ne er autor, ne un validador, ne «supòrt», ne ua aplicacion. Qui te demane es paraules vò es tues wallets.

## Era contrasenha dera web

Ath delà des paraules, era web te demane ua **contrasenha mèstra**. Hè un trabalh diferent e mès modèst.

**Qué protegís.** Es claus des tues wallets se sauven en tòn navegador chifrades (illegibles sense era contrasenha). Se quauqu’un còpie es donades deth tòn navegador, sense era contrasenha non pòt liéger es tues claus; òc que ve quines adreces as, e eth tòn sagèth. Era web la demane entà entrar en ua wallet. Un còp laguens, es operacions que hèsques ena web der hilat se signen **sense tornar a demanar-la** enquia que la bloques, barres era pestanha o passen 15 menutes sense signar arren: alavetz se bloque soleta (pòt tardar uns segons mès) e era operacion seguenta torne a demanar era contrasenha. Cada operacion que se confirme, e cada recarga dera pagina, reinicien aguest tèrme; botjar-te pera web sense signar, non. Mentre ei desblocada non i a proteccion: era clau en usatge ei dubèrta en aguesta pestanha. Se te separes der ordinador, non demores ath tèrme: bloca-la. (Era hièstra que daurissen es aplicacions entà demanar-te ua signatura òc que demane era contrasenha cada còp. Es wallets d’un Ledger non utilizen contrasenha: se confirmen en aparelh.)

**Qué non protegís.**

- **Non servís entà recuperar arren.** Se la desbrembes, çò que te sauve son es 24 paraules.
- **Non protegís d’un ordinador comprometut.** Un programa maliciós que registre çò que tecleges ve era contrasenha.
- **Ei tan fòrta coma longa sigue.** Un fichèr chifrat damb ua contrasenha cuerta se pòt provar a fòrça d’assagi. Era web exigís 8 caractèrs coma minim; ua frasa longa ei milhor.

**Eth sagèth.** Cada còp qu’era web te demane era contrasenha mòstre tres simbèus: eth tòn **sagèth**. S’escuelhen ar azard eth prumèr còp e se sauven en tòn navegador, a on es aplicacions aubergades non les pòden liéger. Se bèth còp te demanen era contrasenha e es simbèus non i son, o ne son d’auti, non l’escriues. Eth sagèth te protegís d’ua aplicacion o d’un aute lòc web qu’imite era pantalha dera contrasenha. Non te protegís deth pròpri nòde que per eth entres: ac explique er apartat sus fidar-se deth nòde, mès enjós.

**Es tues wallets se sauven en un navegador concrèt e entà ua adreça web concrèta.** S’entres per un aute nòde (qu’a ua auta adreça web) o des d’un aute navegador, veiràs eth madeish hilat e es madeishi sòldes, mès es tues wallets non i seràn: les auràs de hèr vier damb es tues 24 paraules o damb ua còpia.

## Còpies de seguretat

As tres manères de non depéner d’un solet navegador:

- **Es 24 paraules**, en papèr. Recupèren es wallets que gessen dera tua frasa.
- **Ua còpia chifrada**: clica era tua wallet, ensús, entà daurir era pagina **Es tues wallets**; ara fin, en **Còpia de seguretat → Exportar ua còpia chifrada**, se descargue un fichèr `.json` damb es tues wallets (e era tua frasa), chifrat damb era contrasenha qu’escuelhes en aqueth moment. Ei tan segur coma aguesta contrasenha, e sense era non servís.
- **Era clau privada** d’ua wallet soleta, entàs que higeres «damb clau privada» e non gessen dera tua frasa. Aguestes **non** se recupèren damb es 24 paraules: sauva era sua clau o ua còpia chifrada.

Es wallets d’un Ledger non se recupèren dera còpia: se hig de nau damb er assistent.

## Utilizar un Ledger

Se non as un Ledger, pòs sautar aguest apartat.

Un Ledger ei un aparelh petit que sauve es claus dehòra der ordinador. Damb eth, cada operacion se confirme en tot prémer es sòns botons.

**Qué apòrte.** Era clau non ei en navegador ne ges der aparelh. Encara qu’eth tòn ordinador sigue comprometut, o eth nòde que per eth entres te servisque ua web manipulada, arren se signe sense que tu ac confirmes en aparelh, e er aparelh mòstre ena sua pròpria pantalha çò que va a signar. I a ua excepcion: ua operacion d’ua aplicacion (non deth pròpri hilat) que pòrte accents o d’auti simbèus se signe a cègues; er aparelh n’avise e mòstre sonque ua emprenta.

**Qué ves en aparelh.** Abans de signar, era web te ditz qué a d’aparéisher ena pantalha deth Ledger: er hilat, era operacion, eth destin, er impòrt. Compara-lo. Se coincidís, confirmes en «Sign operation»; se non, seguisses enquia «Reject operation». Es tèxtes der aparelh son en anglés, e era sua pantalha non diboishe accents: eth tèxte liure que non a efècte (eth motiu d’ua prepausa, per exemple) se mòstre simplificat dempús d’ua pantalha que n’avise. Enes operacions deth pròpri hilat, çò qu’a efècte (adreces, impòrts, nòms, domenis) se mòstre exacte. Er aparelh non compare arren per tu: qui compare e refuse ès tu.

**Çò qu’as de saber abans d’utilizar-lo.**

- **Era app non ei oficiau.** Non ei en catalòg de Ledger ne l’a revisada Ledger. S’installe des dera pròpria web, per USB, e er aparelh n’avise. Arren s’installe sense qu’ac accèptes en aparelh.
- **Compara er identificador.** Abans d’installar, er aparelh mòstre er identificador dera app. Er assistent mòstre eth que demore, e ei publicat tanben en repositòri deth projècte (`ledger/README.md`): guarda-lo aquiu se non vòs depéner deth nòde que per eth entres.
- **Sonque foncione damb eth Ledger Nano S Plus**, en un ordinador damb Chrome, Edge, Brave o Opera, e damb era web servida per HTTPS.
- **Ei pòc provada en aparelhs reaus.** S’a provat en emulador de Ledger, damb un aparelh simulat e en un solet aparelh fisic: eth Nano S Plus der autor, eth 27 de noveme de 2026 (installacion des dera web damb eth boton, nauta d’ua wallet e un enviament signat). Era rèsta de casi e d’autes versions der aparelh non s’an provat en un aparelh fisic.
- **Non la recomanam a qui non volgue installar en sòn aparelh quauquarren que Ledger non a revisat.** Ei ua decision tua.

Per dessenh, s’eth tòn Ledger utilize es madeishes 24 paraules qu’ua wallet dera web, es adreces aurien d’èster es madeishes; non s’a comprovat en un aparelh reau.

## En utilizar era web

**Compròva era adreça de destin abans d’enviar.** Un enviament a ua adreça enganhada non se recupère. Compara eth començament e era fin, non sonque eth començament.

**Lieg çò que signes, e guarda quin boton cliques.** Es enviaments, es cessions, méter o recuperar stake e publicar mòstren un resumit abans de signar: ei eth moment d’arturar-se se quauquarren non quadre. D’autes accions (cobrar, arremassar, logar un nòm, un vòt corrent) se signen en clicar eth boton, sense pas intermediari.

**Mesfida-te de qui demane es paraules o era clau.** Tostemp.

**Qué pòt e qué non pòt hèr ua aplicacion aubergada.** Es aplicacions que publique era gent en hilat se daurissen en tòn navegador isolades de tota era rèsta:

Çò que non pòden:

- **Non pòden** liéger es tues wallets, era tua contrasenha ne eth tòn sagèth.
- **Non pòden** hèr peticions a d’auti servidors ne cargar arren de dehòra der hilat.
- **Non pòden** demanar-te que signes operacions deth pròpri hilat (enviar tokens, stake, vòts, nòms). S’ac sagen, era hièstra dera wallet ac refuse.

Çò qu’òc que pòden:

- **Òc que pòden** demanar-te que signes ua operacion dera pròpria aplicacion, damb o sense un pagament adjunt. Alavetz se daurís era hièstra dera wallet, qu’ei der hilat e non dera aplicacion, e te mòstre **entà quina aplicacion va** era operacion (non quina l’a demanada: aquerò non ac pòt saber), quina operacion ei, damb quines donades e guaire pagues. Se i a pagament, er impòrt apareish destacat.
- **Òc que pòden** demanar-te que digues quina wallet utilizes. Sonque recében era tua adreça, qu’ei publica.
- **Òc que pòden** daurir un ligam o ua hièstra de cap a ua auta web, o enviar un formulari, e damb aquerò trèir entà dehòra çò que tu i escriues. Per aquerò: **non escriues jamès era tua contrasenha ne es tues 24 paraules laguens d’ua aplicacion**, demane çò que demane e se retire a çò que se retire.

Eth nòm que mòstre ua aplicacion lo met qui la publiquèc e pòt díder quinsevolha causa. Çò que l’identifique sense enganha ei er identificador qu’apareish ath sòn costat ena hièstra de signatura (un tèxte que comence per `s`). Ei eth madeish que mòstre era ficha d’aguesta aplicacion en **Apps**: se vas a pagar, compara-les.

**Çò que sauves en ua aplicacion ei public.** Non escriues arren que non publicaries, e encara mens donades personaus: çò que se pòt hèr dempús damb eres ei limitat ([Donades personaus](16-datos-personales.md)).

## Qué vò díder fidar-se deth nòde que per eth entres

Era web que ves te l’envie eth nòde que per eth entres. Un nòde aunèst t’envie era web qu’er hilat a aprovat. Un nòde desaunèst te’n poirie enviar ua auta: ua que semble parièra e que, en escríuer era tua contrasenha, se demore damb es tues claus. Eth tòn navegador non a manèra de comprovar per eth solet qu’era web recebuda ei era aprovada. Tanpòc eth sagèth t’avisarie: aguesta web faussa arribe des dera madeisha adreça web e lo pòt liéger.

Qué pòs hèr:

- **Entrar per un nòde de quauqu’un que te’n fides**, o peth tòn pròpri. Se non coneishes ad arrés que ne mantengue un, utiliza pòc sòlde.
- **Guardar era adreça web** dera barra deth navegador: que sigue era d’un nòde que coneishes (aguesta documentacion se lieg des de {{site:url}}) e que comence per `https`, era connexion protegida.
- **Utilizar un Ledger** entà çò que t’impòrte: era clau non passe pera web.
- **Separar wallets**: ua entath dia a dia damb pòc sòlde, e ua auta entà çò que volgues sauvar.

## Qué hèr se quauquarren va mau

- **Creses que quauqu’un a vist es tues paraules o era tua clau.** Crea ua wallet naua (damb paraules naues) e envia-i çò qu’ages liure çò de mès lèu possible. Çò qu’ages en stake, recupèra-lo e arremassa-lo quan passe eth tèrme.
- **As desbrembat era contrasenha.** Non se pòt recuperar. Çò que consèrves son es tues 24 paraules: damb eres recupères es tues wallets en un navegador (o un perfil de navegador) qu’encara non age wallets d’aguest hilat, en tot escuélher-i ua contrasenha naua. Era opcion ei **Ja n’è ua → Es mies 24 paraules de recuperacion**.
- **As perdut eth navegador o er ordinador.** Parièr: es 24 paraules, o era tua còpia chifrada.
- **As enviat a ua adreça enganhada.** Non se pòt des.hèr. Se coneishes a qui a aguesta adreça, sonque aguesta persona t’ac pòt tornar.
- **Eth nòde que per eth entres non respon.** Entra per un aute. Es tòns tokens non son en un nòde: son en libre, qu’an toti.
- **As vist quauquarren estranh en hilat o en programa.** Avisa: [Seguretat deth projècte](14-seguridad-del-proyecto.md) explique com.

**Seguent:** [Prumèrs passi](05-primeros-pasos.md)

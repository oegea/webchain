# Èster validador

**Entà qui ei:** entà qui vò compréner qué ei validar e qué implique mantier un nòde.

**Qué conven auer liejut abans:** [Com s’obtien es tokens](03-como-se-obtienen.md), [Com foncione er hilat](11-como-funciona.md) e [Repartiment e govèrn](12-reparto-y-gobierno.md).

**Com ei aué:** Non se cèrquen validadors: non i a convocatòria ne condicions publicades. Es nòdes que validen son der autor e de persones qu’eth coneish personaument e que hèn part deth projècte, que damb eres n’a parlat. Eth protocòl ei dubèrt: quinsevolh pòt montar un nòde damb eth programa, qu’ei liure. Montar un nòde pròpri, o un hilat pròpri, non ei recéber tokens ne stake d’aguest.

## Qué ei validar

Un validador ei un nòde damb pro stake ath sòn nòm. Hè dues causes:

- **Prepause blòcs quan li tòque.** Pren operacions pendentes, les execute e difon eth blòc.
- **Compròve e signe es blòcs des auti.** Execute cada blòc prepausat peth sòn compde e lo signe sonque se obten exactament eth madeish resultat.

Un blòc ei definitiu quan lo signen validadors damb mès de dus tèrci der stake que valide. Damb er stake repartit, cap de validador decidís solet. En començar non ei atau: mentre un nòde amasse mès de dus tèrci der stake que valide, es sues signatures son pro entà confirmar un blòc, e sense eth er hilat s’arture.

Mantier un nòde e governar er hilat son causes diferentes. Eth vòt l’a qui **met** er stake, non qui mantie era maquina. Se d’autes persones meten stake en tòn nòde, vòten eres damb çò de sòn.

## Qué cau

**Ua maquina alugada de manèra establa.** Entà un hilat petit n’i a pro damb ua maquina modèsta; eth projècte non a publicat chifres de memòria ne de disc. Tie en compde dus limits actuaus: en aviar-se, eth nòde torne a executar tot eth libre, e sauve er istoric en memòria, atau qu’es besonhs creishen damb er usatge.

**Node.js 22.7 o posterior**, e eth programa deth repositòri.

**Connexion establa e ua adreça web qu’es auti i poguen arribar.** Un nòde escote per defècte en pòrt 8080. Entà un nòde public conven un domeni e connexion segura (HTTPS): eth programa demane e renauís es certificats solet (`webchain https tu-dominio.example`), un còp qu’eth domeni apunte ara maquina. Aguesta comanda passe eth nòde as pòrts 80 e 443, qu’ena majoritat de sistèmes exigissen permisi especiaus: tie-ac en compde en executar-lo damb un usuari dedicat.

**Stake.** Eth nòde valide quan amasse eth minim: ara madeish, {{tokens:minStake}}. Lo pòt méter qui lo mantie, d’autes persones o ua barreja. En aguest hilat, aguest stake lo met o lo cedís er autor.

**Sòlde liure ena wallet deth nòde.** Eth nòde signe peth sòn compde era comprovacion de domenis, que consumís comission (denonciar ua dobla signatura ei gratuït mentre i age penalizacion). Damb es ajustaments d’aué n’i a pro damb fòrça pòc: cada comprovacion a besonh de liures {{maxfee:transfer}}. Aguest sòlde l’envie ara adreça deth nòde qui lo mantie, o quinsevolh; i servís çò que liure er hilat damb **Demanar tokens**.

**Temps e talents de mantier-lo.** Ei un programa experimentau: calerà actualizar, guardar çò qu’eth nòde va anotant e reaccionar se quauquarren falhe.

## Qué recebes

- **Çò que non se destruís des comissions des blòcs que prepauses** (ara madeish se destruís eth {{param:burnPct}} %). Arribe ara wallet deth nòde. Prepauses en proporcion ar stake deth tòn nòde.
- **Eth rendiment der stake que tu madeish ages metut**, en percentatge que fixe un ajustament (ara madeish, eth {{pct:rewardBps}} % ar an), mentre eth tòn nòde valide e signe. Eth rendiment der stake que te meten d’auti ei d’eri.
- **Vòt**, en proporcion ath tòn pròpri stake.

Çò que se recep aciu ei pes en hilat e marge entà utilizar-lo, non sòs. Damb es ajustaments d’aué, çò que rendís er stake d’un validador da entà utilizar er hilat damb largor.

## Qué arrisques

**Er stake cedit.** S’er autor cedís stake a quauqu’un, ac hè sense arren a cambi, e qui lo recep decidís qué hèr-ne. Eth token cedit pòt portar ua restriccion tecnica («obligat a stake» enquia ua data): ei ua proprietat d’aqueri tokens. Damb era non se pòden trèir der stake enquia era data, mès òc mòir-se entà un aute nòde (çò de mogut demore un tèrme «en transit» abans de poder-se mòir un aute còp). Mentre siguen en un nòde amortat, compden entàs dus tèrci, non signen e non rendissen.

**Era dobla signatura.** Se eth tòn nòde signe, en madeish assag, dues versions diferentes deth madeish blòc, quinsevolh pòt presentar es dues signatures coma pròva, e se destruís ua part der stake deth nòde (ara madeish, eth {{param:slashPct}} %): deth tòn **e deth des que te lo meteren**. Non cau mala fe. Es causes abituaus son negligéncies:

- aviar dus nòdes damb era madeisha clau (`node.json`);
- restaurar ua còpia antica deth fichèr de signatures deth nòde (`votes.log`, en directòri deth nòde) en un validador en marcha.

**Era inactivitat.** Se eth tòn nòde non signe, non i a penalizacion e arrés l’aparte. Mès mentre non signe, eth sòn stake non rendís, tu non prepauses blòcs, e era web avise as que te meteren stake de qu’era sua part non ei en tot rénder. Se lo pòden emportar entà un aute nòde quan volguen.

I a ath delà un efècte sus toti: er stake d’un nòde queigut contunhe de compdar entàs dus tèrci que cau. Damb pro nòdes queiguts, er hilat s’arture.

**Era clau deth nòde.** A d’èster ena maquina, pr’amor qu’eth nòde signe damb era. Se se filtre, quauqu’un pòt signar en nòm deth tòn nòde e provocar ua penalizacion.

**Era actualizacion automatica.** Se la dèishes alugada (n’ei per defècte), qui contròtle era wallet publicadora execute còdi ena tua maquina. Lieg-ac abans en [Com foncione](11-como-funciona.md), e executa eth nòde damb un usuari deth sistèma dedicat.

**Era tua responsabilitat.** Ei eth risc mès seriós entà ua persona reau. Qui mantie un nòde autrege des dera sua maquina çò qu’aubèrgue er hilat, e ne respon segons era lei deth lòc a on viu. Entad aquerò as dus utisi:

- **Blocar un contengut en tòn nòde**, tu solet. Se hè en tot híger eth contengut ara lista `block` deth fichèr `config.json` deth nòde, damb ua d’aguestes formes: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` o `tx:<huella de la operación>`. Eth nòde lieg aguesta lista en aviar-se (cau reiniciar-lo entà qu’eth cambi age efècte), e la mòstre publicament.
- **Publicar era tua declaracion**: jos quina lei opères, a qué te comprometes e com avisar-te d’un contengut. Apareish ath començament dera pagina **Legau** entà qui entre peth tòn nòde. Se publique des d’aquera madeisha pagina damb era wallet deth nòde, o damb `webchain statement fichero.txt`. Ac pòt hèr un nòde qu’age prepausat aumens un blòc.

Com te’n sabes de que i a quauquarren entà blocar: perque quauqu’un t’avise peth contacte qu’ages publicat, o perque t’ac exigís ua autoritat. Eth programa non susvelhe eth contengut per tu.

## Com se monte, en resumit

Eth fichèr `README.md` deth repositòri a eth pas a pas. Era guida practica, comanda per comanda, ei en [Installar e mantier un nòde](24-operar-un-nodo.md). A grani trèts:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` te demane de causir ua contrasenha (protegís era clau deth nòde en disc) e te mòstre **era adreça deth nòde**. Eth nòde descargue eth libre, lo compròve en tot tornar-lo a executar e comence a servir. Entà que valide, quauqu’un a de méter stake en aquera adreça enquia arribar ath minim.

Entà un nòde estable, dèisha que l’avie eth sistèma (eth `README.md` pòrte un exemple). Tie present qu’un nòde que s’avie sense arrés ath dauant a besonh dera sua contrasenha de bèth lòc, e es claus son alavetz tan segures coma aqueth lòc.

## Com se mantie

- **Actualizar.** Per defècte eth nòde s’actualize solet damb çò que publique era wallet autorizada. Ac pòs veir e cambiar damb `webchain autoupdate status`, `off` e `on`. A man: `git pull && npm ci` e `webchain restart`.
- **Es versions de protocòl an data.** Quan se n’apròve ua, eth tòn nòde a d’èster actualizat abans dera ora que i entre en vigor: ara madeish, {{param:protocolHours}} ores dempús d’aprovar-se (s’aguest tèrme ei 0, de seguit). Se non, s’arture solet enquia que l’actualizes.
- **Còpies.** Sauva còpia deth directòri deth nòde, mès **non restaures jamès un fichèr de signatures antic** en un validador en marcha: poirie tornar a signar quauquarren que ja signèc.
- **Guardar.** `webchain status` mòstre eth numèro deth darrèr blòc e guairi validadors e nòdes coneishudi i a; `webchain logs`, çò qu’eth nòde va anotant. Ena web, **Hilat** mòstre s’eth tòn nòde ei en tot signar.
- **Repartir eth risc.** Non metes diuèrsi validadors ena madeisha maquina ne en madeish provedidor.

## Era fasa actuau

Ei un projècte personau. Er hilat comencèc damb un nòde, eth der autor. Non se cèrquen validadors: non i a convocatòria ne condicions publicades. Es nòdes que validen son der autor e de persones qu’eth coneish personaument e que hèn part deth projècte, que damb eres n’a parlat. Eth protocòl ei dubèrt: quinsevolh pòt montar un nòde damb eth programa, qu’ei liure. Repartir eth govèrn der hilat contunhe d’èster un objectiu, e se hè per aguesta via: en tot cedir stake a persones qu’er autor coneish.

Entà escríuer ar autor: per corrèu a `imoriol@duck.com`, o en `https://github.com/oegea/webchain` (aquerò darrèr ei public).

**Seguent:** [Seguretat deth projècte](14-seguridad-del-proyecto.md)

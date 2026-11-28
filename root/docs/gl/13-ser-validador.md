# Ser validador

**Para quen é:** para quen quere entender que é validar e que implica manter un nodo.

**Que convén ter lido antes:** [Como se obteñen os tokens](03-como-se-obtienen.md), [Como funciona a rede](11-como-funciona.md) e [Reparto e goberno](12-reparto-y-gobierno.md).

**Como está hoxe:** Non se buscan validadores: non hai convocatoria nin condicións publicadas. Os nodos que validan son do autor e de persoas que el coñece persoalmente e que forman parte do proxecto, coas que o falou. O protocolo é aberto: calquera pode montar un nodo co programa, que é libre. Montar un nodo propio, ou unha rede propia, non é recibir tokens nin stake desta.

## Que é validar

Un validador é un nodo con stake suficiente ao seu nome. Fai dúas cousas:

- **Propón bloques cando lle toca.** Toma operacións pendentes, execútaas e difunde o bloque.
- **Comproba e asina os bloques dos demais.** Executa cada bloque proposto pola súa conta e asínao só se obtén exactamente o mesmo resultado.

Un bloque é definitivo cando o asinan validadores con máis de dous terzos do stake que valida. Co stake repartido, ningún validador decide só. Ao empezar non é así: mentres un nodo reúna máis de dous terzos do stake que valida, as súas sinaturas abondan para confirmar un bloque, e sen el a rede detense.

Manter un nodo e gobernar a rede son cousas distintas. O voto teno quen **achega** o stake, non quen mantén a máquina. Se outras persoas achegan stake ao teu nodo, votan elas co seu.

## Que fai falta

**Unha máquina acesa de forma estable.** Para unha rede pequena abonda unha máquina modesta; o proxecto non publicou cifras de memoria nin de disco. Ten en conta dous límites actuais: ao arrincar, o nodo volve executar todo o libro, e garda o historial en memoria, así que as necesidades medran co uso.

**Node.js 22.7 ou posterior**, e o programa do repositorio.

**Conexión estable e un enderezo web ao que os demais poidan chegar.** Un nodo escoita por defecto no porto 8080. Para un nodo público convén un dominio e conexión segura (HTTPS): o programa pide e renova os certificados só (`webchain https tu-dominio.example`), unha vez que o dominio apunta á máquina. Esa orde pasa o nodo aos portos 80 e 443, que na maioría de sistemas esixen permisos especiais: teno en conta ao executalo cun usuario dedicado.

**Stake.** O nodo valida cando reúne o mínimo: agora mesmo, {{tokens:minStake}}. Pode achegalo quen o mantén, outras persoas ou unha mestura. Nesta rede, ese stake achégao ou cédeo o autor.

**Saldo libre na wallet do nodo.** O nodo asina pola súa conta a comprobación de dominios, que consome comisión (denunciar unha dobre sinatura é gratis mentres haxa penalización). Cos axustes de hoxe abonda moi pouco: cada comprobación precisa libres {{maxfee:transfer}}. Ese saldo envíallo ao enderezo do nodo quen o mantén, ou calquera; vale para iso o que entrega a rede con **Pedir tokens**.

**Tempo e ganas de mantelo.** É un programa experimental: haberá que actualizar, mirar o que o nodo vai anotando e reaccionar se algo falla.

## Que recibes

- **O que non se destrúe das comisións dos bloques que propós** (agora mesmo destrúese o {{param:burnPct}} %). Chega á wallet do nodo. Propós en proporción ao stake do teu nodo.
- **O rendemento do stake que ti mesmo achegases**, na porcentaxe que fixa un axuste (agora mesmo, o {{pct:rewardBps}} % ao ano), mentres o teu nodo valide e asine. O rendemento do stake que che acheguen outros é deles.
- **Voto**, en proporción ao teu propio stake.

O que se recibe aquí é peso na rede e marxe para usala, non diñeiro. Cos axustes de hoxe, o que rende o stake dun validador dá para usar a rede con folgura.

## Que arriscas

**O stake cedido.** Se o autor lle cede stake a alguén, faino sen nada a cambio, e quen o recibe decide que facer con el. O token cedido pode levar unha restrición técnica («obrigado a stake» ata unha data): é unha propiedade deses tokens. Con ela non poden sacarse do stake ata a data, pero si moverse a outro nodo (o movido queda un prazo «en tránsito» antes de poder moverse outra vez). Mentres estean nun nodo apagado, contan para os dous terzos, non asinan e non renden.

**A dobre sinatura.** Se o teu nodo asina, no mesmo intento, dúas versións distintas do mesmo bloque, calquera pode presentar as dúas sinaturas como proba, e destrúese unha parte do stake do nodo (agora mesmo, o {{param:slashPct}} %): do teu **e do dos que cho achegaron**. Non fai falta mala fe. As causas habituais son descoidos:

- arrincar dous nodos coa mesma chave (`node.json`);
- restaurar unha copia antiga do ficheiro de sinaturas do nodo (`votes.log`, no directorio do nodo) nun validador en marcha.

**A inactividade.** Se o teu nodo non asina, non hai penalización e ninguén o aparta. Pero mentres non asina, o seu stake non rende, ti non propós bloques, e a web avisa a quen che achegou stake de que a súa parte non está a render. Poden levalo a outro nodo cando queiran.

Hai ademais un efecto sobre todos: o stake dun nodo caído segue contando para os dous terzos que fan falta. Con bastantes nodos caídos, a rede detense.

**A chave do nodo.** Ten que estar na máquina, porque o nodo asina con ela. Se se filtra, alguén pode asinar en nome do teu nodo e provocar unha penalización.

**A actualización automática.** Se a deixas activada (estao por defecto), quen controle a wallet publicadora executa código na túa máquina. Leo antes en [Como funciona](11-como-funciona.md), e executa o nodo cun usuario do sistema dedicado.

**A túa responsabilidade.** É o risco máis serio para unha persoa real. Quen mantén un nodo entrega desde a súa máquina o que aloxa a rede, e responde diso segundo a lei do lugar onde vive. Para iso tes dúas ferramentas:

- **Bloquear un contido no teu nodo**, ti só. Faise engadindo o contido á lista `block` do ficheiro `config.json` do nodo, cunha destas formas: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` ou `tx:<huella de la operación>`. O nodo le esa lista ao arrincar (hai que reinicialo para que o cambio teña efecto), e móstraa publicamente.
- **Publicar a túa declaración**: baixo que lei operas, a que te comprometes e como avisarte dun contido. Aparece ao principio da páxina **Legal** para quen entra polo teu nodo. Publícase desde esa mesma páxina coa wallet do nodo, ou con `webchain statement fichero.txt`. Pode facelo un nodo que propuxese polo menos un bloque.

Como sabes que hai algo que bloquear: porque alguén te avisa polo contacto que publicases, ou porque cho esixe unha autoridade. O programa non vixía o contido por ti.

## Como se monta, en resumo

O ficheiro `README.md` do repositorio ten o paso a paso. A guía práctica, orde por orde, está en [Instalar e manter un nodo](24-operar-un-nodo.md). A grandes trazos:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` pídeche escoller un contrasinal (protexe a chave do nodo no disco) e móstrache **o enderezo do nodo**. O nodo descarga o libro, compróbao volvendo executalo e empeza a servir. Para que valide, alguén ten que achegar stake a ese enderezo ata chegar ao mínimo.

Para un nodo estable, deixa que o arrinque o sistema (o `README.md` trae un exemplo). Ten presente que un nodo que arrinca sen ninguén diante precisa o seu contrasinal dalgún sitio, e as chaves son entón tan seguras como ese sitio.

## Como se mantén

- **Actualizar.** Por defecto o nodo actualízase só co que publique a wallet autorizada. Podes velo e cambialo con `webchain autoupdate status`, `off` e `on`. Á man: `git pull && npm ci` e `webchain restart`.
- **As versións de protocolo teñen data.** Cando se aproba unha, o teu nodo ten que estar actualizado antes da hora en que entra en vigor: agora mesmo, {{param:protocolHours}} horas despois de aprobarse (se ese prazo é 0, no acto). Se non, detense só ata que o actualices.
- **Copias.** Garda copia do directorio do nodo, pero **nunca restaures un ficheiro de sinaturas antigo** nun validador en marcha: podería volver asinar algo que xa asinou.
- **Mirar.** `webchain status` mostra o número do último bloque e cantos validadores e nodos coñecidos hai; `webchain logs`, o que o nodo vai anotando. Na web, **Rede** mostra se o teu nodo está a asinar.
- **Repartir o risco.** Non poñas varios validadores na mesma máquina nin no mesmo provedor.

## A fase actual

É un proxecto persoal. A rede empezou cun nodo, o do autor. Non se buscan validadores: non hai convocatoria nin condicións publicadas. Os nodos que validan son do autor e de persoas que el coñece persoalmente e que forman parte do proxecto, coas que o falou. O protocolo é aberto: calquera pode montar un nodo co programa, que é libre. Repartir o goberno da rede segue a ser un obxectivo, e faise por esa vía: cedendo stake a persoas que o autor coñece.

Para escribirlle ao autor: por correo a `imoriol@duck.com`, ou en `https://github.com/oegea/webchain` (isto último é público).

**Seguinte:** [Seguridade do proxecto](14-seguridad-del-proyecto.md)

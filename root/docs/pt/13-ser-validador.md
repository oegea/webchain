# Ser validador

**Para quem é:** para quem quer perceber o que é validar e o que implica manter um nó.

**O que convém ter lido antes:** [Como se obtêm os tokens](03-como-se-obtienen.md), [Como funciona a rede](11-como-funciona.md) e [Repartição e governação](12-reparto-y-gobierno.md).

**Como está hoje:** Não se procuram validadores: não há convocatória nem condições publicadas. Os nós que validam são do autor e de pessoas que ele conhece pessoalmente e que fazem parte do projeto, com quem falou sobre isso. O protocolo é aberto: qualquer pessoa pode montar um nó com o programa, que é livre. Montar um nó próprio, ou uma rede própria, não é receber tokens nem stake desta.

## O que é validar

Um validador é um nó com stake suficiente em seu nome. Faz duas coisas:

- **Propõe blocos quando é a sua vez.** Pega em operações pendentes, executa-as e difunde o bloco.
- **Verifica e assina os blocos dos outros.** Executa por conta própria cada bloco proposto e só o assina se obtiver exatamente o mesmo resultado.

Um bloco é definitivo quando é assinado por validadores com mais de dois terços do stake que valida. Com o stake repartido, nenhum validador decide sozinho. No início não é assim: enquanto um nó reunir mais de dois terços do stake que valida, as suas assinaturas bastam para confirmar um bloco, e sem ele a rede para.

Manter um nó e governar a rede são coisas diferentes. O voto é de quem **coloca** o stake, não de quem mantém a máquina. Se outras pessoas colocarem stake no teu nó, são elas que votam com o que é delas.

## O que é preciso

**Uma máquina ligada de forma estável.** Para uma rede pequena basta uma máquina modesta; o projeto não publicou valores de memória nem de disco. Tem em conta dois limites atuais: ao arrancar, o nó volta a executar todo o livro, e guarda o histórico em memória, pelo que as necessidades crescem com o uso.

**Node.js 22.7 ou posterior**, e o programa do repositório.

**Ligação estável e um endereço web a que os outros consigam chegar.** Um nó escuta, por omissão, na porta 8080. Para um nó público convém um domínio e ligação segura (HTTPS): o programa pede e renova os certificados sozinho (`webchain https tu-dominio.example`), assim que o domínio apontar para a máquina. Esse comando passa o nó para as portas 80 e 443, que na maioria dos sistemas exigem permissões especiais: tem isso em conta ao executá-lo com um utilizador dedicado.

**Stake.** O nó valida quando reúne o mínimo: neste momento, {{tokens:minStake}}. Pode colocá-lo quem o mantém, outras pessoas ou uma mistura. Nesta rede, esse stake é colocado ou cedido pelo autor.

**Saldo livre na carteira do nó.** O nó assina por conta própria a verificação de domínios, que consome comissão (denunciar uma dupla assinatura é gratuito enquanto houver penalização). Com as definições de hoje basta muito pouco: cada verificação precisa de ter livres {{maxfee:transfer}}. Esse saldo é enviado para o endereço do nó por quem o mantém, ou por qualquer pessoa; serve para isso o que a rede entrega com **Pedir tokens**.

**Tempo e vontade de o manter.** É um programa experimental: será preciso atualizar, ver o que o nó vai registando e reagir se algo falhar.

## O que recebes

- **O que não é destruído das comissões dos blocos que propões** (neste momento são destruídos {{param:burnPct}} %). Chega à carteira do nó. Propões em proporção ao stake do teu nó.
- **O rendimento do stake que tu próprio tenhas colocado**, na percentagem fixada por uma definição (neste momento, {{pct:rewardBps}} % ao ano), enquanto o teu nó validar e assinar. O rendimento do stake que outros colocarem no teu nó é deles.
- **Voto**, em proporção ao teu próprio stake.

O que aqui se recebe é peso na rede e margem para a usar, não dinheiro. Com as definições de hoje, o que rende o stake de um validador dá para usar a rede com folga.

## O que arriscas

**O stake cedido.** Se o autor ceder stake a alguém, fá-lo sem nada em troca, e quem o recebe decide o que fazer com ele. O token cedido pode levar uma restrição técnica («obrigado a stake» até uma data): é uma propriedade desses tokens. Com ela, não podem ser tirados do stake até essa data, mas podem ser movidos para outro nó (o que foi movido fica durante um prazo «em trânsito» antes de poder ser movido outra vez). Enquanto estiverem num nó desligado, contam para os dois terços, não assinam e não rendem.

**A dupla assinatura.** Se o teu nó assinar, na mesma tentativa, duas versões diferentes do mesmo bloco, qualquer pessoa pode apresentar as duas assinaturas como prova, e é destruída uma parte do stake do nó (neste momento, {{param:slashPct}} %): do teu **e do de quem o colocou no teu nó**. Não é preciso má-fé. As causas habituais são descuidos:

- arrancar dois nós com a mesma chave (`node.json`);
- restaurar uma cópia antiga do ficheiro de assinaturas do nó (`votes.log`, no diretório do nó) num validador em funcionamento.

**A inatividade.** Se o teu nó não assinar, não há penalização e ninguém o afasta. Mas enquanto não assina, o seu stake não rende, tu não propões blocos, e o site avisa quem colocou stake no teu nó de que a sua parte não está a render. Podem levá-lo para outro nó quando quiserem.

Há ainda um efeito sobre todos: o stake de um nó em baixo continua a contar para os dois terços que são necessários. Com bastantes nós em baixo, a rede para.

**A chave do nó.** Tem de estar na máquina, porque o nó assina com ela. Se houver uma fuga, alguém pode assinar em nome do teu nó e provocar uma penalização.

**A atualização automática.** Se a deixares ligada (está-o por omissão), quem controlar a carteira publicadora executa código na tua máquina. Lê primeiro sobre isso em [Como funciona](11-como-funciona.md), e executa o nó com um utilizador do sistema dedicado.

**A tua responsabilidade.** É o risco mais sério para uma pessoa real. Quem mantém um nó entrega, a partir da sua máquina, o que a rede aloja, e responde por isso segundo a lei do lugar onde vive. Para isso tens duas ferramentas:

- **Bloquear um conteúdo no teu nó**, tu sozinho. Faz-se acrescentando o conteúdo à lista `block` do ficheiro `config.json` do nó, com uma destas formas: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` ou `tx:<huella de la operación>`. O nó lê essa lista ao arrancar (é preciso reiniciá-lo para que a alteração tenha efeito), e mostra-a publicamente.
- **Publicar a tua declaração**: ao abrigo de que lei operas, a que te comprometes e como te avisar de um conteúdo. Aparece no início da página **Legal** para quem entra pelo teu nó. Publica-se a partir dessa mesma página com a carteira do nó, ou com `webchain statement fichero.txt`. Pode fazê-lo um nó que tenha proposto pelo menos um bloco.

Como ficas a saber que há algo para bloquear: porque alguém te avisa pelo contacto que tenhas publicado, ou porque uma autoridade to exige. O programa não vigia o conteúdo por ti.

## Como se monta, em resumo

O ficheiro `README.md` do repositório tem o passo a passo. O guia prático, comando a comando, está em [Instalar e manter um nó](24-operar-un-nodo.md). Em traços gerais:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` pede-te que escolhas uma palavra-passe (protege a chave do nó no disco) e mostra-te **o endereço do nó**. O nó descarrega o livro, verifica-o voltando a executá-lo e começa a servir. Para que valide, alguém tem de colocar stake nesse endereço até chegar ao mínimo.

Para um nó estável, deixa que seja o sistema a arrancá-lo (o `README.md` traz um exemplo). Tem presente que um nó que arranca sem ninguém à frente precisa de ir buscar a sua palavra-passe a algum lado, e as chaves são então tão seguras quanto esse lado.

## Como se mantém

- **Atualizar.** Por omissão, o nó atualiza-se sozinho com o que a carteira autorizada publicar. Podes vê-lo e alterá-lo com `webchain autoupdate status`, `off` e `on`. À mão: `git pull && npm ci` e `webchain restart`.
- **As versões de protocolo têm data.** Quando uma é aprovada, o teu nó tem de estar atualizado antes da hora em que entra em vigor: neste momento, {{param:protocolHours}} horas depois de ser aprovada (se esse prazo for 0, de imediato). Caso contrário, para sozinho até o atualizares.
- **Cópias.** Guarda uma cópia do diretório do nó, mas **nunca restaures um ficheiro de assinaturas antigo** num validador em funcionamento: poderia voltar a assinar algo que já assinou.
- **Observar.** `webchain status` mostra o número do último bloco e quantos validadores e nós conhecidos há; `webchain logs`, o que o nó vai registando. No site, **Rede** mostra se o teu nó está a assinar.
- **Repartir o risco.** Não ponhas vários validadores na mesma máquina nem no mesmo fornecedor.

## A fase atual

É um projeto pessoal. A rede começou com um nó, o do autor. Não se procuram validadores: não há convocatória nem condições publicadas. Os nós que validam são do autor e de pessoas que ele conhece pessoalmente e que fazem parte do projeto, com quem falou sobre isso. O protocolo é aberto: qualquer pessoa pode montar um nó com o programa, que é livre. Repartir a governação da rede continua a ser um objetivo, e faz-se por essa via: cedendo stake a pessoas que o autor conhece.

Para escrever ao autor: por e-mail para `imoriol@duck.com`, ou em `https://github.com/oegea/webchain` (este último é público).

**Seguinte:** [Segurança do projeto](14-seguridad-del-proyecto.md)

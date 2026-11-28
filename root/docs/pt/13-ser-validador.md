# Ser validador

**Para quem é:** para quem pondera manter um nó que valide, ou quer saber o que isso implica antes de se oferecer.

**O que convém ter lido antes:** [Como se obtêm os tokens](03-como-se-obtienen.md), [Como funciona a rede](11-como-funciona.md) e [Repartição e governação](12-reparto-y-gobierno.md).

**Em que fase está isto:** uma rede pequena, em testes, quase de uso pessoal. Entra-se como validador por acordo com o autor, que cede o stake a pessoas da sua confiança. O contacto está no fim da página.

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

**Stake.** O nó valida quando reúne o mínimo: neste momento, {{tokens:minStake}}. Pode colocá-lo quem o mantém, outras pessoas ou uma mistura. Hoje, essa quantia só se consegue porque alguém ta cede.

**Saldo livre na carteira do nó.** O nó assina por conta própria a verificação de domínios, que consome comissão (denunciar uma dupla assinatura é gratuito). Com as definições de hoje basta muito pouco: cada verificação precisa de ter livres {{maxfee:transfer}}.

**Tempo e vontade de o manter.** É um programa experimental: será preciso atualizar, ver o que o nó vai registando e reagir se algo falhar.

## O que recebes

- **O que não é destruído das comissões dos blocos que propões** (neste momento são destruídos {{param:burnPct}} %). Chega à carteira do nó. Propões em proporção ao stake do teu nó.
- **O rendimento do stake que tu próprio tenhas colocado**, na percentagem fixada por uma definição (neste momento, {{pct:rewardBps}} % ao ano), enquanto o teu nó validar e assinar. O rendimento do stake que outros colocarem no teu nó é deles.
- **Voto**, em proporção ao teu próprio stake.

O que aqui se recebe é peso na rede e margem para a usar, não dinheiro. Com as definições de hoje, o que rende o stake de um validador dá para usar a rede com folga.

## O que arriscas e a que te comprometes

**O compromisso.** O stake de que precisas é-te cedido por alguém. Não há um valor fixado (no máximo, da ordem de 5 % ou 10 % do total de tokens, e conforme se for vendo); provavelmente como «obrigado a stake» e por tranches, consoante o caso. Ao aceitá-lo, esses tokens são teus e não podes tirá-los do stake até essa data. Se antes disso deixares de manter o nó, não os perdes: podes mover esse stake para outro nó (o que foi movido fica durante um prazo «em trânsito» antes de poder ser movido outra vez). Mas enquanto continuar num nó desligado, conta para os dois terços e não assina, e não rende.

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

O ficheiro `README.md` do repositório tem o passo a passo. Em traços gerais:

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
- **As versões de protocolo têm data.** Quando uma é aprovada, o teu nó tem de estar atualizado antes do bloco em que entra em vigor. Caso contrário, para sozinho até o atualizares.
- **Cópias.** Guarda uma cópia do diretório do nó, mas **nunca restaures um ficheiro de assinaturas antigo** num validador em funcionamento: poderia voltar a assinar algo que já assinou.
- **Observar.** `webchain status` mostra o número do último bloco e quantos validadores e nós conhecidos há; `webchain logs`, o que o nó vai registando. No site, **Rede** mostra se o teu nó está a assinar.
- **Repartir o risco.** Não ponhas vários validadores na mesma máquina nem no mesmo fornecedor.

## A fase atual

A rede começa pequena, e o que se procura é pô-la à prova em pequena escala. Começa com um nó, o do autor. Nesta fase, o autor decide caso a caso a quem dá tokens para a experimentar, e junta, sobretudo, nós de pessoas de confiança próxima. Não há um plano fechado sobre o que virá depois.

O autor está aberto a qualquer mensagem. Se quiseres colaborar ou ser validador, escreve-lhe: por correio eletrónico para `imoriol@duck.com`, ou em `https://github.com/oegea/webchain` (este último é público). Ajuda se contares quem és, onde estaria a máquina e durante quanto tempo a podes manter.

**Seguinte:** [Segurança do projeto](14-seguridad-del-proyecto.md)

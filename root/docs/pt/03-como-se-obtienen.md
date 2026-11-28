# Como se obtêm, se geram e se destroem os tokens

**Para quem é:** para quem quer saber de onde vêm os tokens, como pode chegar a tê-los e onde vão parar.

**O que convém ter lido antes:** [O que é a webchain](01-que-es.md) e [O token](02-el-token.md).

Nesta página há números que são **definições da rede**: quem tem stake pode alterá-los por votação. O site põe-nos com o valor em vigor no momento em que lês, e vão acompanhados de «neste momento» ou «hoje». Quando o texto diz «segundo as regras atuais», fala de algo que só muda se forem aprovadas umas regras novas.

## 1. Como se obtêm

Se não tens nenhum token, há duas maneiras de conseguir os primeiros: **pedi-los à rede** com o botão **Pedir tokens**, ou **que alguém tos envie** (as duas, na secção 1.1). Quando já tens, há duas maneiras de receber mais: **colocá-los como stake** num nó (1.2) ou **manteres tu um nó que valide** (1.3). Nenhuma é comprá-los.

### 1.1 Pedi-los à rede, ou recebê-los de outra pessoa

**Pedi-los à rede.** Quem quiser experimentar a rede carrega em **Pedir tokens** no site e recebe de imediato uma quantidade pequena, a mesma para qualquer pessoa que a peça. Neste momento, a rede entrega {{tokens:handoutAmount}}, e faz no máximo uma entrega a cada {{param:handoutHours}} horas para toda a rede; se a quantidade for 0, não entrega e o botão não aparece. É gratuito e sem condições: pedir não custa comissão, não se pede nenhum dado e não se espera nada em troca. Saem de um fundo de entregas que é dotado por quem quiser. Como funciona está em [O token](02-el-token.md), secção «Tokens para quem experimenta a rede».

**Recebê-los de outra pessoa.** Qualquer pessoa pode enviar-te tokens para o teu endereço. Há duas formas:

- **Um envio normal.** Chega ao teu saldo e podes usá-lo de imediato. Não tens de fazer nada.
- **Um envio com restrição** («não pode ser transferido» ou «obrigado a stake», até uma data). Fica pendente de aceitação: não é teu enquanto não o aceitares. Vais vê-lo no site, em **Cedências pendentes**, com os botões **Aceitar** e **Recusar**. Explica-o [O token](02-el-token.md).

### 1.2 Colocar o teu stake num nó

Podes colocar os teus tokens como stake no nó de outra pessoa.

**O que significa.** É dizer publicamente: «apoio este nó com esta quantidade». Os tokens saem do teu saldo e ficam registados como apoio a esse nó, em teu nome. Duas coisas importantes:

- **Continuam a ser teus.** Quem mantém o nó não pode gastá-los, movê-los nem recuperá-los por ti. Também não vota por ti: o voto desse stake é teu.
- **Enquanto lá estão não podes gastá-los.** Para voltares a usá-los tens de os recuperar, e isso leva um prazo.

**Porque é que a rede cria um rendimento.** Enquanto o nó que apoias valida e assina, a rede cria tokens novos para ti. É a forma de quem sustenta a rede (mantendo um nó que assina, ou apoiando quem o faz) receber tokens com que continuar a usá-la e de que possa dar a outros. Com as definições de hoje dá com folga para a usar (o exemplo do fim faz a conta). Quem não coloca stake não o recebe.

**Não é um juro.** Ninguém to paga com os seus ganhos: são tokens que antes não existiam, e são criados para todos os que têm stake em nós que assinam, na mesma percentagem. Pensa no caso extremo: se toda a gente tivesse todos os seus tokens em stake, todos receberiam o mesmo em proporção e ninguém teria ganho nada em relação a ninguém. O que o rendimento muda é a repartição entre quem coloca e quem não coloca: quem deixa os seus tokens soltos tem em cada ano uma parte um pouco menor do total. E como rende na proporção do que cada um tem, **quem tem mais stake recebe mais**. Enquanto quase todo o stake for do autor, quase todo o rendimento vai para ele, e quase todas as comissões para o nó que reúne esse stake, que é ele que mantém; como está em cada momento vê-se em **Rede**.

**Uma comparação, e onde deixa de valer.** Parece-se com deixar uma caução para afiançar quem trata das contas do condomínio. Enquanto o fizer bem, a tua caução está intacta e o condomínio reconhece-te alguma coisa por a teres posto. Se fizer batota, perdes a parte que a penalização fixar: por isso te convém escolher quem afianças. Deixa de valer em dois pontos:

- **Não é um depósito num banco.** Ninguém garante nada, não há um fundo que te cubra e não há a quem reclamar.
- **Não há dinheiro.** O token não se vende nem tem preço. Ter mais tokens é ter mais voto e mais margem para usar a rede.

**O mínimo.** Segundo as regras atuais, cada colocação é de 1 token no mínimo e um nó admite stake de até 100 carteiras diferentes; se estiver cheio, a tua operação falha (e paga a sua comissão). A rede admite stake num número limitado de nós (neste momento, {{param:maxValidators}}). Se o nó em que colocas não reunir o mínimo para validar, o teu stake vota mas não rende.

**O rendimento tem de ser cobrado.** Não aparece sozinho no teu saldo: vai-se acumulando em teu nome. Passa para o teu saldo quando carregas em **Cobrar** no site, ou automaticamente sempre que alteras essa colocação. Enquanto não o cobras continua a ser teu, mas não rende por sua vez. Se tens stake em vários nós, **Cobrar** assina uma operação por cada um.

**Não coloques todo o teu saldo.** Cobrar o rendimento, recuperar o teu stake e levantar o recuperado são operações, e para assinar uma operação é preciso ter livre o máximo que essa operação poderia chegar a consumir, mesmo que depois consuma muito menos e a diferença te seja devolvida. Neste momento esse máximo é de {{maxfee:stake}} para as operações de stake; o que de facto consomem ronda {{fee:1000}}. Quem coloca tudo não pode sequer cobrar o seu rendimento até receber mais alguma coisa. Como se calcula está em [Como funciona](11-como-funciona.md).

**Recuperar o teu stake tem um prazo.** (No site o botão chama-se **Retirar**.) Acontecem duas coisas diferentes:

1. De imediato, essa quantidade **deixa de contar**: não vota, não rende e não ajuda a validar.
2. Há um prazo de espera, que hoje é de {{param:unstakeDays}} dias. Se for maior do que zero, os tokens não voltam sozinhos quando termina: tens de os levantar com o botão **Levantar o disponível**.

O prazo existe para que quem fizer batota não possa tirar o seu stake antes de ser penalizado. O que conta é o que está em vigor no momento em que pedes para recuperar: uma votação posterior não alonga uma espera já começada.

Podes recuperar ou mover o teu stake mesmo que esse nó esteja desligado: a operação é atendida pelos outros. Há duas exceções. Se esse nó pesar tanto que sem ele a rede para, a tua operação espera que ele volte. E não podes tirar o stake do último validador que restar: a rede não se deixa ficar sem nenhum.

**Mover o stake para outro nó.** Podes levar o teu stake de um nó para outro sem o tirar: continua a votar e, se o nó novo validar, a render. O que moves fica «em trânsito» durante o mesmo prazo: nesse tempo não podes recuperá-lo nem voltar a movê-lo, e continua a responder por uma possível batota do nó que deixaste.

#### Que risco corres

**Se o nó fizer batota.** A única batota que a rede penaliza é a **dupla assinatura**: que um validador assine, na mesma tentativa, duas versões diferentes do mesmo bloco. É como assinar duas folhas 57 diferentes: se as duas circularem, ninguém sabe qual vale. As duas assinaturas são a prova, e qualquer pessoa pode apresentá-la. Quando é apresentada:

- é destruída uma parte do stake desse nó (neste momento, {{param:slashPct}} %), **de cada colocação, também da tua**;
- sofre-a também o stake que estiver em espera ou em trânsito a partir desse nó no momento em que a prova é apresentada;
- segundo as regras atuais, quem apresenta a prova recebe uma décima parte do que foi penalizado, com um limite de 1 token; o resto é destruído.

Essa percentagem é uma definição: uma votação pode alterá-la enquanto o teu stake está lá dentro, e aplica-se a que estiver em vigor quando a prova é apresentada.

Uma dupla assinatura pode vir de má-fé ou de um erro de quem mantém o nó (por exemplo, arrancar duas vezes o mesmo nó). A ti custa-te o mesmo. Por isso colocar stake num nó é confiar em quem o mantém.

**Se o nó não assinar** (está desligado, está lento ou perdeu a ligação). A rede não penaliza, não afasta o nó e não toca no teu stake. O que acontece é mais simples: o rendimento só é criado para os nós que assinam, pelo que enquanto o nó que apoias não assina, o teu stake nele não rende. O site avisa-te quando se cumprem duas condições ao mesmo tempo (neste momento, {{param:idleBlocks}} blocos seguidos sem assinar e {{param:idleHours}} horas assim). O que fazer decides tu: esperar, ou mover o teu stake para outro nó.

A rede penaliza a dupla assinatura porque é a única coisa que se pode demonstrar com uma prova que qualquer pessoa verifica. Para tudo o resto (um nó lento, desligado ou descuidado) não penaliza: avisa, e tu decides.

**Para que serve a penalização, se não há dinheiro.** Para que a batota fique provada no livro e custe a quem a faz, e a quem o apoiou, precisamente aquilo com que se decide: o seu peso. Não é um travão tão forte como numa rede cujo token se compra e se vende. No início valida um só nó, o do autor, e a rede sustenta-se no facto de quem a usa confiar nele.

### 1.3 Manter um nó que valida

Um nó é um computador com o programa da rede, ligado e com ligação à internet. Qualquer pessoa pode montar um, e desde o primeiro momento mostra o site e os dados a quem entrar por ele.

Para que, além disso, **valide**, o nó tem de reunir um mínimo de stake em seu nome: neste momento, {{tokens:minStake}}. Pode colocá-lo quem o mantém, outras pessoas, ou uma mistura. Começa a validar a partir do bloco seguinte àquele em que atinge o mínimo, e deixa de o fazer se descer abaixo dele (a rede não permite ficar sem nenhum validador).

**O que recebe quem mantém o nó.** Os blocos são escritos, à vez, por um dos validadores (que o «propõe»), e a cada um cabe a vez na proporção do seu stake. Quem propõe um bloco recebe, na carteira do nó, o que não é destruído das comissões desse bloco. Quem mantém um nó **não** cobra, por o manter, o rendimento do stake que outros lhe colocaram: esse rendimento é de quem colocou. Se colocou stake próprio, cobra o rendimento dessa parte, como qualquer pessoa.

Com as definições de hoje são quantidades pequenas. Ninguém mantém um nó pelo que recebe: faz-se para sustentar a rede e para pesar nela. Não se procuram validadores: os nós que validam são do autor e de pessoas que ele conhece. O pormenor está em [Ser validador](13-ser-validador.md).

## 2. Como se geram

**Os tokens novos só são criados como rendimento do stake.** Não há outra fonte com as regras e o programa atuais. Votar não cria tokens. Propor blocos não cria tokens (reparte comissões que já existiam). Publicar aplicações também não.

Como funciona:

- Cada bloco leva dentro as assinaturas dos validadores que deram como bom o bloco anterior.
- Por cada nó que assinou, o programa cria tokens novos: uma percentagem anual do stake desse nó, **na proporção do tempo decorrido** desde o bloco anterior. A percentagem é uma definição: neste momento, {{pct:rewardBps}} % ao ano. Se uma votação a pusesse a zero, não seria criado nenhum token.
- O que é criado reparte-se entre **quem colocou** stake nesse nó, segundo o que cada um colocou.
- Depende do tempo, não do número de blocos: fabricar muitos blocos não dá mais.
- Quando não há operações não se produzem blocos. Se passar muito tempo entre dois blocos, só conta uma parte desse tempo: há um máximo, que neste momento é de {{param:rewardMaxDays}} dias.

Um caso à parte, que não cria tokens: quem pede que um conteúdo seja retirado da rede (explica-o [Porque existe e o que defende](10-valores.md); não tem a ver com recuperar stake) deixa um depósito, e esse depósito reparte-se entre os primeiros que votam o seu pedido (também quem o fez, se tiver stake). São tokens que já existiam e mudam de mãos. O mesmo acontece com **Pedir tokens**: não cria nada, entrega tokens que alguém pôs antes no fundo de entregas.

## 3. Quando se destroem

Destruir um token (também se diz «queimá-lo») é ele deixar de existir: o total da rede desce.

**Em cada comissão.** Da comissão de cada operação é destruída a parte que uma definição fixa (neste momento, {{param:burnPct}} %; uma votação pode deixá-la em nada ou em tudo) e o resto vai para o nó que propôs o bloco. O mesmo acontece com o que se paga por publicar uma aplicação, alugar um nome ou um domínio, ou criar um armazém de dados adicional.

**Nas penalizações.** O que um nó perde por uma dupla assinatura é destruído, exceto a pequena parte que recebe quem apresentou a prova.

**Em restos menores.** O depósito de um pedido de retirada de conteúdo que ninguém vota é destruído, tal como as frações que sobram ao repartir.

**Porque é que o total não cresce sem travão.** O rendimento cria tokens; as comissões destroem tokens. Quanto mais se usa a rede, mais se destrói. Que o total suba ou desça depende de qual das duas coisas pesa mais em cada momento, e isso depende, por sua vez, de duas definições que se votam: a percentagem de rendimento e a parte das comissões que é destruída. O site mantém a conta à vista, em **Livro**: o que foi criado menos o que foi destruído é o que existe.

## Um exemplo com números

Este exemplo usa **números inventados**, escolhidos para que a conta seja fácil. Não são os da rede: os que vigoram hoje são os que aparecem acima com «neste momento».

*Supõe* que o rendimento fosse de 4 % ao ano, que de cada comissão fossem destruídos 40 % e que a penalização por dupla assinatura fosse de 10 %.

**O rendimento.** Colocas 1.000 tokens num nó que valida e assina todos os blocos durante um ano inteiro.

```
1.000 tokens × 4 % = 40 tokens por ano
40 tokens ÷ 365 dias ≈ 0,11 tokens por dia
```

Ao fim do ano terias acumulados uns 40 tokens, que passam para o teu saldo quando os cobras. Se o nó estivesse um mês inteiro sem assinar, esse mês não renderia: uns 36,7 em vez de 40.

**A comissão.** Envias tokens a alguém e, *supõe*, a operação consome 0,001 tokens.

```
0,001 tokens × 40 % = 0,0004 são destruídos
0,001 − 0,0004      = 0,0006 vão para o validador que propôs o bloco
```

Para ter uma ideia da escala: com essa comissão, os 40 tokens do ano dão para umas 40.000 operações. Com esses números dá com folga para usar a rede e para dar a outros.

**A penalização.** O nó onde tens os teus 1.000 tokens assina duas versões do mesmo bloco na mesma tentativa, e alguém apresenta a prova.

```
1.000 tokens × 10 % = 100 tokens que perdes
```

Ficam-te 900 em stake. O que já tinhas acumulado de rendimento continua a ser teu.

**Seguinte:** [Segurança prática](04-seguridad-practica.md)

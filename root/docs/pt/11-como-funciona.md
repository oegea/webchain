# Como funciona a rede

**Para quem é:** para quem quer compreender o mecanismo completo sem ler o código: como se decide um bloco, o que custa cada coisa, como se governa e onde estão os limites.

**O que convém ter lido antes:** as páginas da primeira parte, e [Porque existe e o que defende](10-valores.md).

Nesta página, quando um número é uma **definição** da rede (algo que uma votação pode mudar), aparece com o seu valor de hoje. Quando algo faz parte do **mecanismo** (é fixado pelo programa; mudá-lo exige aprovar um programa novo), é dito assim.

## As peças

Em [O que é a webchain](01-que-es.md) foram apresentadas três camadas que mudam de forma diferente. Aqui vão com o seu nome técnico:

| Camada | O que é | Como muda |
| --- | --- | --- |
| **Definições** | Os números da rede (comissões, prazos, preços). | Uma votação com mais de 2/3. Aplicam-se de imediato. |
| **Regras e site** (o serviço **root**) | Quem tem quanto, o stake, os nomes, a governação, e o próprio site. Estão guardadas na rede como mais uma aplicação, sem dono. | Uma votação com mais de 2/3 substitui-as por inteiro. Aplicam-se de imediato. |
| **Programa do nó** (o **núcleo**) | O que está instalado em cada máquina: verifica assinaturas, monta e valida blocos, põe-se de acordo com os outros, executa as regras e a lógica das aplicações, e cobra as comissões. | Cada nó instala o programa novo, e uma votação aprova que vigorem as suas regras novas (a «versão de protocolo»), passado um prazo. |

Por cima estão **as aplicações** que as pessoas publicam.

## Nós e validadores

Qualquer nó guarda uma cópia completa do livro e serve-a a quem entra por ele. Um nó é além disso **validador** quando o stake colocado em seu nome atinge o mínimo (neste momento, {{tokens:minStake}}). O conjunto de validadores é recalculado a cada bloco.

O peso de um validador é o seu stake. Todas as maiorias de que esta página fala são maiorias **de stake**, não de número de nós. Para confirmar um bloco conta o stake dos validadores; para uma votação de governação, todo o stake da rede.

## Como se decide um bloco

A rede usa um procedimento conhecido (o do Tendermint) que tem uma propriedade valiosa: um bloco confirmado é definitivo. Não há versões alternativas do livro em competição.

Para cada bloco:

1. **Proposta.** Cabe a um validador propor. A vez é rotativa e ponderada: a prazo, cada validador propõe na proporção do seu stake, e a ordem é pública. O proponente pega em operações das que esperam vez no seu nó, executa-as e difunde o bloco com o resultado.
2. **Primeira ronda (pré-voto).** Cada validador executa o bloco por conta própria. Se obtiver exatamente o mesmo resultado e o bloco cumprir as regras, assina um sim; se não, assina um «nenhum». (Isto não é a votação de governação, que é outra coisa e se explica mais abaixo.)
3. **Segunda ronda (pré-compromisso).** Se um validador vir que mais de dois terços do stake que valida disseram sim a esse bloco na primeira ronda, compromete-se com ele e assina-o outra vez.
4. **Confirmação.** Quando mais de dois terços do stake se comprometeram, o bloco é definitivo. Todos os nós aplicam o seu resultado.

Porquê duas rondas e não uma? Porque é a segunda que impede que dois blocos diferentes consigam maioria ao mesmo tempo: quem se comprometeu com um bloco não vota noutro nesse mesmo lugar do livro, a não ser que veja uma maioria nova numa tentativa posterior.

**Se o proponente não aparecer**, os outros esperam algum tempo e passam à tentativa seguinte, com outro proponente. Os tempos de espera crescem a cada tentativa.

**Se cair um nó**, a rede continua enquanto ficar em linha mais de dois terços do stake. Com menos, **para**: não confirma nada, mas também não se parte em dois. Quando o stake suficiente volta, continua. Daqui resulta uma consequência: quem mantiver validadores que somem um terço ou mais do stake que valida pode parar a rede, embora não possa falsear nada.

**Se não houver operações**, não se produzem blocos. O livro não cresce em repouso.

## Tipos de operação

| Família | O que faz | Quem pode |
| --- | --- | --- |
| Transferir | Envia tokens para outro endereço | Qualquer carteira com saldo |
| Stake | Colocar, recuperar, levantar o recuperado, mover para outro nó, cobrar o rendimento | Qualquer carteira |
| Denúncia de dupla assinatura | Apresenta duas assinaturas contraditórias de um validador | Qualquer pessoa; na prática fazem-no os nós sozinhos |
| Cedências com restrição | Enviar, aceitar, recusar ou anular uma cedência; colocar como stake o que está bloqueado; libertar o que venceu | Quem cede e quem recebe |
| Pedir tokens | Dotar o fundo de entregas; pedir a entrega do intervalo | Dotar, qualquer carteira com saldo; pedir, qualquer carteira, também sem saldo |
| Nomes | Alugar um nome por dias, apontá-lo para uma aplicação, ativar a renovação | Qualquer carteira |
| Domínios | Alugar um domínio próprio, apontá-lo, pedir que seja verificado | Qualquer carteira; a verificação é anotada pelos validadores |
| Publicar aplicações | Publicar uma aplicação ou uma versão nova; criar um armazém adicional | Qualquer carteira; uma versão nova, só o seu titular |
| Operações de uma aplicação | O que a lógica de cada aplicação permitir | Conforme essa lógica decidir |
| Governação | Propor, votar, encerrar uma proposta caducada | Propor e votar, quem tem stake; pedir a retirada de um conteúdo, qualquer pessoa |
| Declaração do operador (o operador é quem mantém um nó) | Publicar o texto legal de um nó | A carteira de um nó que tenha proposto algum bloco |
| Versão do programa | Assinalar uma versão nova do programa do nó | Só a carteira publicadora autorizada (explica-se mais abaixo) |

## Como se decide o que custa uma operação

### A comissão

Qualquer operação consome uma comissão com três partes: uma base fixa, a computação que gasta e o que ocupa no livro. Por isso uma operação grande custa mais do que uma pequena. Há duas exceções, que segundo o programa atual são gratuitas: o pedido de tokens que tem êxito e a denúncia válida de uma dupla assinatura (desde a versão 5 do protocolo, só se não trouxer nada a mais e a penalização não estiver a zero).

```
comissão = comissão base + computação usada × preço da computação + tamanho
tamanho  = KB que a operação ocupa no livro (arredondando para cima) × preço por KB
```

- **A comissão base** paga-se sempre. Neste momento é de {{tokens:baseFee}}.
- **A computação** mede o trabalho que a operação dá aos validadores, em unidades. Conta-se da mesma maneira em todos os nós. Neste momento cada unidade custa {{tokens:gasPrice}}.
- **O tamanho** é o que a operação ocupa no livro: o seu texto completo, com os seus dados e a sua assinatura, medido em bytes (o zip de uma aplicação vai à parte: explica-se mais abaixo). Paga-se por KB, arredondando para cima, ao mesmo preço que esse zip: neste momento, {{tokens:storagePerKb}} por KB. Uma operação corrente ocupa menos de 1 KB e paga 1 KB. Faz parte do mecanismo desde a versão 5 do protocolo; antes, o tamanho não era cobrado.

A forma de contar a computação faz parte do mecanismo (é fixada pelo programa):

| O quê | Unidades |
| --- | --- |
| Cada leitura no armazém | 5 |
| Cada escrita no armazém | 5, mais uma por cada carácter da chave completa (com o identificador do armazém à frente) e do valor tal como é guardado |
| Cada eliminação no armazém | 5, mais uma por cada carácter da chave completa (desde a versão 5 do protocolo; antes, 5) |
| Cada aviso público que a operação emite | 5, mais uma por cada carácter |
| Cada pagamento feito pela lógica de uma aplicação | 200 |
| O trabalho de executar a lógica | 250 por cada troço de processamento (uns milhares de instruções) |
| Procurar dentro de um texto, na lógica de uma aplicação | Além disso, conforme o tamanho do texto e do que se procura |
| O que a operação devolve, ou o erro e o seu detalhe se falhar | Uma por cada byte do que fica no recibo (desde a versão 5 do protocolo; antes, nada) |

Por isso **o tamanho importa**: guardar muito custa muito. Devolver muito, também: o que uma operação responde fica no livro tal como o que guarda. E o que viaja com a operação paga-se por KB, quer a lógica o use quer não.

Cada operação tem um **teto de computação**: o máximo que pode usar. Para as operações das aplicações é uma definição (neste momento, {{param:gasLimit}} unidades). As operações da própria rede têm um teto mínimo fixado pelo programa:

| Operações | Teto mínimo |
| --- | --- |
| Enviar, nomes, domínios, publicar, recusar ou anular uma cedência, dotar o fundo de entregas | 25.000 unidades |
| As de stake; enviar ou aceitar uma cedência | 50.000 unidades |
| Propor, votar e encerrar uma proposta | 150.000 unidades |
| Denunciar uma dupla assinatura | 400.000 unidades |

Se a definição geral for maior do que o teto da linha, vale a definição. Pedir tokens é à parte: o seu teto é fixo, de 5.000 unidades, e não depende de nenhuma definição, porque não paga comissão.

**Que saldo livre é preciso.** Para poderes assinar uma operação tens de ter livre o máximo que ela poderia chegar a consumir (o «pior caso» da sua comissão):

```
pior caso = comissão base + teto de computação dessa operação × preço da computação + tamanho
```

Essa quantia é-te posta de parte e a operação é executada. Da computação é-te devolvido o que não foi usado, que costuma ser quase tudo. O tamanho não é devolvido: é fixo e sabe-se antes de executar. Sem o pior caso livre, a operação nem sequer entra. Se a operação trouxer o zip de uma aplicação, é preciso ter livre, além disso, o que esse zip custa.

**Com as definições de hoje:**

| Operação | Unidades que costuma usar | O que consome | O que é preciso ter livre |
| --- | --- | --- | --- |
| Uma operação corrente de uma aplicação (a estimativa que o site usa) | 300 | {{fee:300}} | {{maxfee:app}} |
| Colocar stake (medido num teste: 1.146) | cerca de 1.200 | {{fee:1200}} | {{maxfee:stake}} |
| Cobrar o rendimento (medido: 735) | cerca de 800 | {{fee:800}} | {{maxfee:stake}} |
| Enviar tokens (não medido; da mesma ordem) | — | — | {{maxfee:transfer}} |
| Propor ou votar | — | — | {{maxfee:vote}} |

Os valores da tabela são os de uma operação de menos de 1 KB, que é o normal. Desde a versão 5 do protocolo, uma operação com muitos dados consome, e precisa de ter livres, {{tokens:storagePerKb}} a mais por cada KB adicional.

A janela de assinatura de uma aplicação mostra o máximo («nunca mais de…»). Nas operações do próprio site só se vê a comissão aproximada.


### Para onde vai

De cada comissão é destruída a parte fixada por uma definição (neste momento, {{param:burnPct}} %; pode ser nada ou tudo) e o resto vai para a carteira do nó que propôs o bloco.

### Alojar uma aplicação

Publicar uma aplicação é guardar o seu ficheiro comprimido (um zip) no livro de todos os nós. Paga-se pelo tamanho: neste momento, {{tokens:storagePerKb}} por cada KB, com um máximo de {{param:maxZipKb}} KB por aplicação. Uma versão nova paga-se por inteiro outra vez. É o mesmo preço por KB que paga o tamanho de qualquer operação. Criar um armazém de dados adicional custa, neste momento, {{tokens:storeCreate}}.

### Nomes e domínios

Alugam-se por dias (no máximo 365 de uma vez, segundo as regras atuais). Preços de hoje, por dia:

| O quê | Preço por dia |
| --- | --- |
| Nome de 3 ou 4 caracteres | {{tokens:nameShort}} |
| Nome de 5 a 7 caracteres | {{tokens:nameMid}} |
| Nome de 8 ou mais caracteres | {{tokens:nameLong}} |
| Domínio próprio | {{tokens:domainDay}} |
| Pedir que um domínio seja verificado | {{tokens:domainCheckFee}} (uma vez; é repartido pelos nós que respondem) |

Os alugueres são repartidos tal como uma comissão: é destruída a parte fixada por essa definição e o resto vai para o nó que propõe o bloco.

### Pagamentos a uma aplicação

Uma operação dirigida a uma aplicação pode levar um pagamento em anexo. Esse pagamento não é uma comissão: vai para o saldo da aplicação, e a lógica desta decide o que fazer com ele (explica-o o [guia para programadores](20-desarrolladores.md)).

## O que acontece se uma operação falhar ou esgotar o seu teto de computação

Uma operação pode falhar por três motivos: porque as regras a rejeitam (não tens saldo, o nome já está ocupado), porque a lógica de uma aplicação a rejeita, ou porque **esgota o seu teto de computação**.

Nos três casos acontece o mesmo:

- **É revertida por inteiro.** Nada do que tivesse escrito é guardado. Os pagamentos que tivesse feito não se concretizam. Se levava um pagamento em anexo, este não chega a ser feito. Nunca fica um estado a meio.
- **A comissão é cobrada na mesma**: a base, a computação que chegou a usar e o tamanho inteiro. Os validadores fizeram o trabalho de a executar e a operação ficou anotada no livro.
- **Se trazia um zip** (publicar uma aplicação), o alojamento desse zip é cobrado na mesma, porque o zip já viajou e ficou anotado no bloco.
- Fica anotada no livro como falhada, com o motivo.

**Visto do lado de quem usa uma aplicação.** Se uma operação esgotar o seu teto de computação, aparece como falhada com esse motivo. Não adianta repeti-la: voltaria a esgotá-lo. Quase sempre é um defeito da aplicação, que tenta fazer demasiado de uma vez, e não algo que tu tenhas feito mal.

Coisa diferente é uma operação **inválida**: mal assinada, sem saldo para o pior caso, ou fora de ordem (as operações de uma carteira vão numeradas, e uma que chegue com um número que não é o da vez é rejeitada). Essa não entra em nenhum bloco e não cobra nada.

## Pedir tokens

Para experimentar a rede são precisos uns poucos tokens. A rede entrega-os sozinha a quem os pede, a partir de um **fundo de entregas**. São duas operações.

**Dotar o fundo** (`handout_fund`). O fundo é um saldo guardado pelas regras, não a carteira de ninguém. Qualquer pessoa pode passar-lhe tokens do seu saldo livre com uma operação corrente, que paga a sua comissão. Segundo as regras atuais não há operação que retire o que foi dotado: só sai sendo entregue.

**Pedir** (`handout_claim`). Entrega a quem a assina a quantidade fixada por uma definição (`handoutAmount`; neste momento, {{tokens:handoutAmount}}) se se cumprirem três condições:

- essa definição é maior do que 0;
- passaram, desde a última entrega, as horas fixadas por outra definição (`handoutHours`; neste momento, {{param:handoutHours}}), medidas com a hora dos blocos;
- o fundo tem pelo menos essa quantidade.

**Uma entrega por intervalo, em toda a rede.** O limite não é por carteira, porque criar carteiras não custa nada e um limite assim não limitaria: é uma entrega para toda a rede em cada intervalo, e fica com ela o primeiro pedido que chega. Do fundo não sai mais do que essa quantidade por intervalo, peça quem pedir. As regras não olham a quem pede.

**Pedir é gratuito, e um pedido que não pode ter êxito não existe.** Isto faz parte do mecanismo (é fixado pelo programa, desde a versão 4 do protocolo). Um pedido só é válido se, nesse ponto do bloco, tiver êxito; nesse caso não paga comissão nem precisa de saldo, de modo que pode assiná-lo uma carteira acabada de criar. Se não tivesse êxito (a definição está a 0, não passou o intervalo, o fundo não tem o suficiente, a rede está em paragem de emergência), não é uma operação falhada: o nó não o admite, não entra em nenhum bloco e não deixa nada registado. Assim ninguém pode escrever no livro sem custo. Além disso, num bloco entra no máximo um pedido, que não leva argumentos, pagamento nem ficheiro, e a sua computação tem um teto fixo.

**As definições.** São as duas referidas, e votam-se como as restantes. O programa admite uma quantidade de 0 a 1.000 tokens e um intervalo de 1 a 8.760 horas. Com a quantidade a 0 não se pode pedir, e o site não mostra o botão **Pedir tokens**.

**À vista.** Cada dotação e cada entrega é um movimento do livro. No site, **Livro → Fornecimento** mostra o que há no fundo, o total entregue, o número de entregas e a última, e tem o botão **Dotar o fundo de entregas**.

Antes da versão 4 do protocolo estas duas operações não existem.

## A governação

### Quem pode propor

Propor uma alteração de regras exige ter stake, e um mínimo. O mínimo sobe quanto mais concentrado estiver o stake. Dois exemplos: se dez pessoas tiverem o mesmo, basta {{param:proposeShare}} % do que uma delas tem; se uma pessoa tiver quase tudo, é preciso {{param:proposeShare}} % do que ela tem. O site diz-te em **Rede → Governação** quanto é preciso e quanto tens.

Pedir a retirada de um conteúdo não exige stake: qualquer pessoa o pode fazer, deixando um depósito.

### Tipos de proposta, maiorias e prazos

As maiorias calculam-se sobre **todo o stake da rede**, não sobre os votos emitidos: não votar equivale a não apoiar. As maiorias são fixadas pelas regras atuais; mudá-las exige aprovar regras novas. Os prazos que trazem valor de hoje são definições.

| Proposta | O que decide | Maioria | Prazo para votar |
| --- | --- | --- | --- |
| Definições | Muda uma ou várias definições da rede | Mais de 2/3 | {{param:voteDays}} dias |
| Nome do token | Muda o nome e o símbolo | Mais de 2/3 | {{param:voteDays}} dias |
| Regras e site | Substitui o serviço root por uma versão nova | Mais de 2/3 | {{param:voteDays}} dias |
| Versão de protocolo | Aprova a passagem à versão seguinte das regras do núcleo, que entra em vigor passado um prazo | Mais de 2/3 (80 % se for urgente) | {{param:voteDays}} dias |
| Carteira publicadora | Autoriza, ou deixa de autorizar, a carteira que publica o programa do nó | Mais de 2/3 | {{param:voteDays}} dias |
| Retirar um conteúdo / voltar a mostrá-lo | Os nós deixam de o servir, ou voltam a fazê-lo | Mais de 2/3 | {{param:flagDays}} dias |
| Apagar um conteúdo | Os nós eliminam-no do seu disco | 80 % | {{param:flagDays}} dias |
| Paragem de emergência | Para a rede durante {{param:haltHours}} horas | Metade ou mais | 1 dia |
| Prorrogação da paragem | Prolonga-a por {{param:haltExtendHours}} horas, uma única vez | Mais de 2/3 | Enquanto durar a paragem |

### Como decorre uma votação

- **Propor é votar a favor.** Quem propõe com stake vota a favor na mesma operação.
- **Aplica-se de imediato.** Assim que os votos a favor atingem a maioria, a alteração entra em vigor nesse mesmo bloco, em todos os nós (salvo uma versão de protocolo, que espera pelo seu prazo). Não se espera pelo fim do prazo.
- Das duas coisas juntas resulta uma consequência importante: **se quem propõe tiver por si só a maioria necessária, a proposta é aprovada e aplicada no instante em que a apresenta**, sem que mais ninguém vote. Enquanto o autor tiver essa maioria, é isso que acontece com as suas propostas; como está em cada momento vê-se em **Rede**.
- **É rejeitada de imediato** quando os votos contra tornam impossível atingir a maioria (um terço ou mais contra, no caso geral).
- **Pode-se mudar o voto** enquanto a proposta continuar aberta.
- **O voto segue o stake.** Se recuperares stake com uma proposta aberta, o teu voto nela desce na mesma medida.
- Se o prazo acabar sem decisão, a proposta caduca.
- As regras atuais limitam a 8 as propostas abertas em que uma carteira pode ter voto ao mesmo tempo.

Que conteúdo pode ser retirado ou apagado, e porquê, está em [Porque existe e o que defende](10-valores.md).

### A paragem de emergência

Perante uma falha que está a ser explorada ou um ataque em curso, metade ou mais do stake pode parar a rede. Enquanto dura (neste momento, {{param:haltHours}} horas), só são admitidas operações de governação e denúncias de dupla assinatura; o que já foi publicado continua a poder ser lido. Termina sozinha. Pode ser prorrogada uma única vez (neste momento, mais {{param:haltExtendHours}} horas), e para isso são precisos mais de dois terços. Ao terminar, não pode ser ativada outra até que passe um tempo proporcional ao que durou (neste momento, {{param:haltCooldownFactor}} vezes). Esses limites existem para que a paragem não sirva para bloquear a rede. Não atua sobre nenhum conteúdo.

## Versões de protocolo

As regras do **núcleo** (como se calcula a computação, o que torna válido um bloco) não podem mudar de repente: todos os nós têm de aplicar as mesmas em cada bloco, e um bloco antigo tem de continuar a dar o mesmo resultado quando volta a ser executado. Por isso vão numeradas. A versão que vigora hoje, e até qual entende o programa do nó por onde entras, veem-se no site, em **Rede → Governação**. O programa atual entende até à versão 6. A 4 acrescentou o pedido gratuito de tokens e exige que toda a assinatura venha numa única forma exata; a 5 cobra a cada operação o que ocupa no livro e o que deixa no seu recibo, e mede em bytes o seu tamanho máximo; a 6 faz com que a passagem a uma versão nova dependa só da hora, com um prazo que é uma definição da rede.

Mudar de versão funciona assim:

1. É publicado um programa novo, que traz as regras novas mas continua a aplicar as de sempre.
2. Os operadores atualizam os seus nós.
3. Quem tem stake vota a passagem à versão seguinte. As versões vão uma de cada vez.
4. Aprovada, entra em vigor quando passa um prazo desde a aprovação (neste momento, {{param:protocolHours}} horas): no primeiro bloco cuja hora cumpre esse prazo. Entretanto há margem para reagir, e para a anular com outra votação. Não é preciso que a rede tenha atividade: se estiver em repouso, a versão nova aplica-se ao primeiro bloco que houver a partir dessa hora.
5. A partir desse bloco, todos os nós aplicam as regras novas ao mesmo tempo. **Um nó que não tenha sido atualizado para sozinho**, em vez de continuar com as regras velhas e ficar num livro diferente sem o saber.

Para uma correção que não pode esperar existe a variante **urgente**: tem um prazo próprio (neste momento, {{param:protocolUrgentHours}} horas), mas exige 80 % do stake.

Os dois prazos são definições da rede e alteram-se por votação. Alterá-los não afeta uma versão já aprovada: a sua hora ficou fixada quando foi aprovada.

**Os dois prazos podem valer 0.** Nesse caso a versão vigora a partir do bloco seguinte ao que a aprova: não há tempo para a anular, e um nó que não tenha já o programa novo para de imediato. É um risco que só faz sentido assumir enquanto a rede é pequena e os seus nós são atualizados ao mesmo tempo.

**Até à versão 5** era diferente. A proposta fixava além disso um bloco, com 20 de margem no mínimo, e o prazo era fixo: um dia, ou uma hora se fosse urgente. A versão entrava em vigor quando se cumpriam as duas condições; como a rede não produz blocos enquanto está em repouso, esse bloco podia não chegar até que alguém enviasse operações. A passagem da versão 5 para a 6 ainda se faz assim.

## Atualização automática do programa

O programa do nó pode atualizar-se sozinho. É cómodo, e é também **o maior poder que existe no projeto**, pelo que convém compreendê-lo por inteiro.

**Como funciona.**

- O stake não vota cada versão. Autoriza **uma carteira publicadora**: uma proposta de governação, aprovada por mais de dois terços, nomeia uma carteira e quantas horas os nós esperam antes de instalar o que ela publicar (segundo as regras atuais, de 0 a 720; se não for indicado, 0). Sem carteira autorizada não há atualizações automáticas.
- **Quem a controla.** A carteira publicadora é posta pelo autor. Autoriza-a, e pode retirá-la quando quiser, quem tiver o stake: no início, ele próprio. Qual é em cada momento e com que prazo vê-se no site, em **Rede → Governação**, na secção **Software dos nós**.
- Uma versão é um zip guardado no livro mais uma operação que o assinala. As regras só aceitam essa operação da carteira autorizada, e só com um número de versão maior do que o anterior.
- **Cada nó decide por conta própria.** Um nó com a opção ativada instala uma versão quando, segundo o livro que ele próprio validou, quem a publicou continua a ser a carteira autorizada, a versão é mais nova do que a sua e o prazo já passou. O operador pode desativá-lo quando quiser (`webchain autoupdate off`). Os nós novos nascem com a opção **ativada**.
- A carteira publicadora só publica o programa. Não propõe nem aplica nada: as regras da rede e as versões de protocolo continuam a exigir uma votação.
- Se uma versão instalada não chegar a arrancar (morre três vezes seguidas no seu primeiro minuto), o nó volta à anterior.

**Os riscos.**

- **Quem controla a carteira publicadora executa código em todos os nós que se atualizam sozinhos**, com as permissões do utilizador que executa o nó, e portanto pode ler a chave desse nó. É um poder diferente do que o stake dá: dois terços do stake podem mudar as regras da rede, mas não executar um programa na máquina de quem mantém um nó. A carteira publicadora pode.
- **Esse poder depende de uma única chave.** Se a publicação for automatizada (que cada alteração do programa seja publicada sozinha), essa chave tem de estar guardada no serviço externo que o faz, e é tão segura como esse serviço.
- **Com prazo zero, o que é publicado instala-se logo**, sem revisão intermédia. Um erro, ou uma alteração maliciosa que chegue a ser publicada, instala-se tal como qualquer outra versão. Retirar a autorização não desinstala o que já está instalado; com um prazo maior do que zero, retirá-la a tempo anula, sim, uma versão.
- **Todos os nós executam a mesma versão ao mesmo tempo.** O regresso à versão anterior cobre o «não arranca»; não cobre o «arranca e comporta-se mal».
- As dependências do programa não viajam no zip: o seu conteúdo está fixado, mas instalá-las precisa de um serviço externo de pacotes.
- **É a peça mais recente e a menos rodada.** Duas rondas de ataque (o que são explica-se em [Segurança do projeto](14-seguridad-del-proyecto.md)) reviram-na sem encontrar nada de grave; uma delas, em boa parte lendo o código, o que não é uma confirmação. Ainda assim, o documento que regista essa decisão pede uma ronda própria antes de a usar numa rede com mais operadores do que o autor, parte do que foi acrescentado depois não teve ronda, e a publicação automática a partir do repositório nunca foi executada.

O que o programa não pode impor e cada operador decide: executar o nó com um utilizador do sistema dedicado, pedir um prazo maior do que zero assim que houver mais operadores do que o autor, e desativar a atualização automática se preferir rever cada versão.

## Limites conhecidos

Resumo do que o próprio projeto tem anotado como não resolvido. Segundo essa lista, nenhum dos problemas de conceção conhecidos permite a alguém sem maioria de stake criar, roubar nem congelar tokens.

**De conceção, adiados para a próxima versão grande:**

- **Lugares de nó por ordem de chegada.** A rede admite stake num número limitado de nós (neste momento, {{param:maxValidators}}) e conta qualquer endereço com stake, valide ou não. Alguém poderia ocupar os lugares com muito pouco para que não entrem validadores novos, até que uma votação suba o máximo.
- **Máximo de 100 carteiras com stake por nó.** Com pouco, podem encher-se os lugares de um nó alheio.
- **A computação conta instruções, não tempo.** Há operações que demoram mais do que a sua computação sugere. Cada nó defende-se com limites de tempo real ao propor e ao votar, mas não é uma medida exata.
- **Arrancar um nó volta a executar todo o livro**, e o histórico é guardado em memória: com um livro comprido, demora e ocupa espaço.
- **Um apagão simultâneo de todos os validadores** mesmo no momento de confirmar um bloco pode deixar o livro bifurcado. O nó afetado repara-se sozinho ao reiniciar, mas a bifurcação pode acontecer. Por isso convém que os validadores estejam em máquinas e fornecedores diferentes.
- **Regras novas mal feitas**, aprovadas por engano, poderiam deixar a falhar todas as operações da rede, incluindo a votação que as corrigiria. Hoje não está prevista uma saída dentro da própria rede para esse caso.
- **Uma aplicação pode mudar o seu código** entre o momento em que alguém prepara uma operação e o momento em que esta é executada.

**De confiança:**

- **O teu navegador confia no nó por onde entras.** Um nó desonesto pode servir-te um site manipulado (ver [Segurança prática](04-seguridad-practica.md)).
- **Não uses a mesma chave noutra rede.** Uma rede criada com o mesmo identificador que esta aceita as mesmas assinaturas.
- **Só a dupla assinatura é penalizada.** Um validador que não participa não perde nada, salvo o que deixa de ganhar.

**Não testado:**

- Máquinas de tipos diferentes a executar o mesmo livro: quase tudo foi testado numa só máquina.
- Cortes de rede que dividam os validadores em duas metades; um disco realmente cheio; emissão real de certificados HTTPS.
- Uso real com muitas pessoas.

A lista completa, com a correção de fundo prevista para cada ponto, está no ficheiro `PENDIENTES.md` do repositório.

**Seguinte:** [Repartição e governação](12-reparto-y-gobierno.md)

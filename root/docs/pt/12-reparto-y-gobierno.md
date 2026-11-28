# Repartição e governação: como passaria a rede para outras mãos

**Para quem é:** para quem quer saber com precisão quem decide, o que teria de acontecer para isso mudar e o que sucede em cada passo.

**O que convém ter lido antes:** [O token](02-el-token.md). A paragem de emergência e a carteira publicadora, que aqui são mencionadas, estão explicadas em [Como funciona a rede](11-como-funciona.md).

**Enquanto o autor tiver mais de dois terços do stake, decide ele.** É assim que a rede começa. Esta página explica o que permite cada parte do stake e o que mudaria se fosse repartido. Não prevê que isso vá acontecer: não há um plano com datas.

## O que conta é o stake, não os tokens

Quantos tokens existem é apenas uma escala. O que decide é **quanto stake há e de quem é**. Os tokens soltos numa carteira não votam.

Segundo as regras atuais, é isto que cada parte do stake permite. Nas votações, mede-se sobre todo o stake da rede:

| Parte do stake | O que permite |
| --- | --- |
| Um terço ou mais | **Bloquear**: sem ti não se pode aprovar nada que exija mais de dois terços. |
| Metade ou mais | Ativar uma **paragem de emergência**. |
| Mais de dois terços | **Decidir**: definições, regras, versões de protocolo, a carteira publicadora, retirar conteúdo. |
| 80 % ou mais | **Apagar** conteúdo e aprovar uma versão de protocolo urgente. |

Estas frações fazem parte das regras, não são definições. Alterá-las exige aprovar umas regras novas, o que, por sua vez, pede mais de dois terços.

Entre as definições que essa maioria decide estão as duas de **Pedir tokens**: quanto a rede entrega a quem pede e de quantas em quantas horas (neste momento, {{tokens:handoutAmount}} a cada {{param:handoutHours}} horas; com a quantidade a 0, a rede não entrega). O que já está no fundo de entregas não pode ser retirado: segundo as regras atuais, só sai sendo entregue. O mecanismo está em [Como funciona a rede](11-como-funciona.md).

Há um segundo limiar, diferente: para confirmar blocos é preciso mais de dois terços do stake **dos validadores**. Quem mantém validadores que somem um terço ou mais desse stake pode travar a confirmação de blocos deixando de assinar. Esse poder é de quem mantém os nós, não de quem colocou o stake.

## O que pode fazer quem tem mais de dois terços

Alterar qualquer regra. Umas regras novas são código novo e podem mudar qualquer coisa daí em diante: as definições, as maiorias, a forma como se criam os tokens e até o saldo de uma carteira ou uma cedência já aceite. Não há uma impossibilidade técnica que o impeça.

O que não pode é fazê-lo às escondidas nem alterar o que já aconteceu: a proposta, o código das regras e os votos ficam no livro, e o passado do livro não se reescreve.

O que protege os outros são, portanto, duas coisas: ser necessária essa maioria e toda a alteração ficar escrita e à vista. A proteção que falta é o stake estar repartido, e no início não está.

## Como começa

Uma rede nasce com todos os seus tokens na carteira de quem a cria. O programa, se não lhe for indicada outra coisa, põe em stake apenas o mínimo para que o primeiro nó valide e deixa o resto livre. Enquanto o stake for tão pouco, bastaria que outra pessoa colocasse um pouco mais do dobro para ser ela a decidir: por isso, quem cria uma rede tem de colocar o seu antes de repartir.

Daí em diante não há um plano fechado. É um projeto pessoal. Não se procuram validadores: não há convocatória nem condições publicadas. Os nós que validam são do autor e de pessoas que ele conhece pessoalmente e que fazem parte do projeto, com quem falou sobre isso. O protocolo é aberto: qualquer pessoa pode montar um nó com o programa, que é livre. Repartir a governação da rede continua a ser um objetivo, e faz-se por essa via: cedendo stake a pessoas que o autor conhece.

## O orçamento e o que implicaria para o controlo

O orçamento está em [O token](02-el-token.md), com a sua tabela e com o cálculo completo. É a orientação de partida do autor: não é uma regra, nem um compromisso, nem um plano com datas. As percentagens são do total de tokens: 60 % para o autor em stake, 10 % de reserva, 3 % para o fundo de onde saem os tokens para experimentar a rede e 2 % livre para o autor. O stake para pessoas que o autor conhece não leva número.

Em resumo: o autor **continua a decidir sozinho** enquanto tiver mais de dois terços do stake, ou seja, enquanto o stake de todas as outras pessoas juntas não chegar a metade do seu. Com 60 milhões seus em stake, as outras teriam de reunir 30 milhões.

Três coisas que pesam nesse cálculo:

- **A reserva é do autor e é ele que a gere.** Os seus tokens têm a restrição «não pode ser transferido» durante anos: não pode gastá-los nem enviá-los antes do tempo. Essa restrição não impede que os coloque como stake, e nesse caso votam com ele: com 70 milhões em stake, as outras pessoas teriam de reunir 35.
- **O rendimento.** O stake num nó que valida produz tokens novos para quem o coloca, na percentagem fixada por uma definição (neste momento, {{pct:rewardBps}} % ao ano), e esse rendimento é livre. Quem tem mais stake recebe mais. Se voltar a colocá-lo, a sua parte não diminui com o tempo.
- **As comissões.** Os blocos são propostos em proporção ao stake de cada validador, pelo que aquilo que não é destruído das comissões vai, sobretudo, para os nós com mais stake.

**O stake que se cede a outras pessoas.** Cede-se a pessoas que o autor conhece pessoalmente e que fazem parte do projeto, falando com elas. Não há convocatória, nem condições nem quantidades publicadas. Quem o recebe não dá nada em troca e decide o que fazer com ele. O token cedido pode levar uma restrição técnica («não pode ser transferido», ou «obrigado a stake» durante um prazo): é uma propriedade desses tokens.

## Como passaria a governação para outras mãos

Não há um ato de transmissão. O mecanismo é o de sempre:

1. O autor cede tokens a outra pessoa, normalmente como «obrigado a stake» até uma data e em vários envios com datas diferentes.
2. Essa pessoa aceita cada cedência. A partir desse instante, esses tokens são dela, estão em stake e votam com ela.
3. O livro reflete-o: qualquer pessoa pode ver quanto stake tem cada endereço e que prazos o prendem.

Duas propriedades das regras atuais dão peso a isto:

- **Não existe nenhuma operação que desfaça uma cedência aceite.** Enquanto alguém reunir mais de dois terços pode alterar essas regras; quanto mais repartido estiver o stake, mais acordo será preciso para o fazer.
- **O autor pode impor a si próprio a mesma restrição** sobre os seus tokens livres, que entram assim em stake até uma data. (O que já tem em stake teria de o recuperar antes e esperar o prazo.) Não perde voto, mas deixa de poder tirá-los do stake. Tem um custo: o que tem restrição também não pode ser cedido até vencer. Por isso o orçamento fala de vencimentos anuais: em cada ano fica livre uma parcela que pode ser cedida.

As restrições não são uma forma de reter o controlo para sempre: as parcelas vão deixando os tokens livres, e ceder stake é precisamente a forma como a governação passa para outros. Para que mais servem está em [O token](02-el-token.md).

## O que aconteceria se o autor deixasse de ter mais de dois terços

**Nas votações:**

- Já não poderia aprovar sozinho nenhuma proposta que exija mais de dois terços: nem definições, nem regras novas, nem uma retirada de conteúdo, nem mudar a carteira publicadora. Precisaria que outros votassem a favor.
- As suas propostas deixariam de ser aplicadas no instante em que as apresenta.
- Enquanto conservasse um terço ou mais, **nada seria aprovado sem ele**: continuaria a poder bloquear.
- Enquanto conservasse metade ou mais, poderia ativar sozinho uma paragem de emergência.
- Só ao descer abaixo de um terço poderiam os outros decidir sem contar com ele, se reunirem mais de dois terços entre si.

Há, portanto, um intervalo intermédio, entre dois terços e um terço, em que ninguém decide sozinho e o autor conserva o veto. É o que resulta do cálculo.

**No que não depende do stake:**

- **A carteira publicadora.** Quem a controla publica o programa que os nós com atualização automática instalam (ver [Como funciona](11-como-funciona.md)). É o autor que a indica. Quem a autoriza, e pode retirá-la quando quiser, é quem tiver o stake: enquanto o autor decidir sozinho, ele; depois, quem reunir mais de dois terços. Cada pessoa que mantém um nó pode desligar a atualização automática no seu.
- **O repositório.** O código é aberto e qualquer pessoa pode copiá-lo, mas o repositório de referência é mantido pelo autor.

**Na posição do autor.** A página **Legal** do site diz que, quando o autor deixar de ter mais de dois terços, não responderá pelo que a rede decidir, porque já não poderá impor nem impedir nada. A segunda parte não é exata: com um terço ou mais ainda pode impedir, e enquanto controlar a carteira publicadora conserva esse outro poder. A posição do autor sobre o token e a norma europeia está em [O token e a lei](15-el-token-y-la-ley.md).

**E a rede poderia tomar outro rumo.** É uma hipótese, não um plano: com a governação repartida, outros poderiam decidir coisas que o autor não decidiria, incluindo o que se faz com o token. Está explicado em [O token](02-el-token.md).

## O que esta página não pode garantir

- Que a repartição venha a ser a do orçamento. É uma orientação de partida.
- Quando se cruzaria cada limiar, ou se chegará a cruzar-se. Não há calendário: não se procuram validadores, e depende do que se for vendo.
- Que a governação chegue a repartir-se. A rede pode ficar pequena.

Como está a repartição em cada momento, isso sim, pode ver-se: em **Rede** e em **Livro**.

**Seguinte:** [Ser validador](13-ser-validador.md)

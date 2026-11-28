# O token

**Para quem é:** para quem já sabe, em traços gerais, o que é a rede e quer compreender para que serve o seu token, como está distribuído e quem decide.

**O que convém ter lido antes:** [O que é a webchain](01-que-es.md).

## O que é: um mecanismo para regular o uso da rede

O token desta rede chama-se hoje **{{token:name}}** ({{token:symbol}}). Não é dinheiro. É a peça que permite que uma rede sem dono não se encha de lixo e que quem a sustenta possa decidir sobre ela. O raciocínio tem quatro passos.

**1. Alguma coisa tem de limitar quanto cada um escreve.** Numa rede aberta onde publicar não custasse nada, bastaria um robô para a encher numa tarde e saturar os computadores que a sustentam.

**2. O programa não tem um dono que dê permissões.** Um serviço corrente resolve isso com permissões e quotas: «a ti deixo-te publicar tanto». Aqui o limite é algo que cada pessoa pode ter, gastar e passar a outra sem pedir autorização. Isso é o token. No início, quase todos estão com uma pessoa, o autor, e por isso hoje é preciso pedi-los a ele; à medida que os for cedendo, haverá mais pessoas que possam dar.

**3. Por isso usar a rede consome tokens.** Cada operação que se anota no livro consome a comissão que as definições fixam, e dela é destruída a parte que outra definição fixa. Publicar uma aplicação, ou alugar um nome para que seja fácil de encontrar, também consome tokens. Quem quiser inundar a rede fica sem eles.

**4. Quem sustenta a rede recebe tokens por o fazer.** Quem apoia com stake um nó que assina recebe tokens novos, na percentagem que uma definição fixa: com eles pode continuar a usar a rede e tem de onde dar a outros. Quem mantém um nó recebe o que não é destruído das comissões dos blocos que propõe. Quem não coloca stake nem mantém um nó não recebe nada disto.

Daí vem o segundo trabalho do token, que é o importante: **decidir**. Os tokens colocados como stake determinam:

- **que nós validam** (os que reúnem um mínimo de stake, que neste momento é de {{tokens:minStake}});
- **como funciona a rede**: as definições, as regras, a partir de que bloco vigora uma versão nova do programa do nó e que carteira pode publicá-lo, o próprio nome do token;
- **que conteúdo é retirado** da rede, quando alguém o pede.

Cada pessoa vota com o peso do que tem **em stake**. Os tokens que estão soltos numa carteira, sem colocar, não votam.

Portanto, **distribuir tokens é distribuir a governação**. Dar a alguém uma quantidade grande é dar-lhe voz e voto na forma como a rede funciona.

O que cada parte do stake permite, segundo as regras atuais: um terço ou mais bloqueia; metade ou mais pode ativar uma paragem de emergência; mais de dois terços decide; 80 % ou mais pode apagar conteúdo. O pormenor está em [Repartição e governação](12-reparto-y-gobierno.md).

## O que «vale» um token

O que vale é o que permite: **usar a rede** e **pesar nas suas decisões**. É com isso que se deve ler tudo o resto:

- O que **arrisca** quem coloca stake num nó que faz batota não é dinheiro: é uma parte da sua capacidade de usar a rede e do seu voto.
- O que **recebe** quem coloca stake, o mesmo: mais voto e, com as definições de hoje, margem folgada para usar a rede.
- O que **recebe** quem experimenta a rede é o que precisa para a poder usar.

## Preço, venda, e se isto é um negócio

Esta é a pergunta que faz qualquer pessoa que leia com atenção, por isso vai inteira.

**O que o autor afirma de si mesmo.** Os tokens que tem dá-os sem pedir nada em troca. No estado inicial da rede, ele não vende tokens. Para ele é um projeto pessoal, não profissional, e não recebe nada em troca. A quem enviou tokens, quantos e com que restrição está no livro. Que não recebeu nada em troca é o que ele afirma: um pagamento feito fora da rede não deixa rasto nela.

**O que o autor não controla.** Com as regras atuais, só quem tem um token pode movê-lo, e o que combinar com outra pessoa fora da rede ninguém o vê nem o pode desfazer. Se alguém decidir vender os seus, a decisão é sua, e pode ter consequências legais para essa pessoa: quem oferecer o token ao público tem de cumprir a lei que lhe couber ([O token e a lei](15-el-token-y-la-ley.md)). Por isso «o token não tem preço» descreve o presente e não é uma promessa: não depende do autor. Se alguém te propuser comprar ou vender tokens desta rede, ou te prometer uma rentabilidade, não age em nome do autor.

**Uma hipótese.** Não é um plano nem uma declaração de intenções; é o que decorre de distribuir a governação. Se a rede crescesse e o stake se distribuísse até o autor já não decidir sozinho, a rede poderia tomar outro rumo: que haja quem ofereça o token em troca de dinheiro, que os nós executem versões do programa que não sejam as do autor, que a manutenção passe para outra pessoa. Seria uma decisão de quem então governasse, não do autor, e quem oferecesse o token teria de cumprir a lei que lhe coubesse. Distribuir a governação para que a rede seja mais robusta implica aceitar que outros decidam outra coisa. Nesse cenário o autor já não decidiria sozinho; enquanto conservasse um terço ou mais do stake, também não se decidiria sem ele ([Repartição e governação](12-reparto-y-gobierno.md)).

## Quantos tokens nasceram e para quem foram

Uma rede deste tipo cria-se de uma vez. Nesse instante o programa põe todos os tokens iniciais numa só carteira: a de quem cria a rede, que se chama **carteira fundadora**. Nesta rede, quem a criou é o autor, Oriol Egea.

O programa, se não lhe for indicada outra coisa, cria **100.000.000** de tokens. Quem cria a rede pode escolher outro número nesse momento. Esse número inicial fica escrito no primeiro bloco; a partir daí o total sobe com o rendimento e desce com o que é destruído.

Quantos existem hoje, quantos estão em stake e de quem muda a cada bloco, e por isso não está escrito aqui. Está no site: **Livro** mostra de onde saíram e para onde foram os tokens, e **Rede** mostra cada nó com quem lhe colocou stake e quanto.

Explica-o em pormenor [Como se obtêm, se geram e se destroem](03-como-se-obtienen.md).

## Quem decide

**Enquanto o autor tiver mais de dois terços do stake, decide ele.** Pode mudar qualquer regra sem perguntar a ninguém, e as suas propostas aplicam-se no momento em que as apresenta. Ao princípio é ele que vota. Porque começa assim está em [O que é a webchain](01-que-es.md).

Duas consequências:

- **Quase todo o rendimento vai para quem tem quase todo o stake, e quase todas as comissões para o nó que o reúne.** No início, as duas coisas são do autor. Isso muda na mesma medida em que o stake for cedido e outros nós validarem.
- **O rendimento não distribui a governação: conserva-a.** Como rende na proporção do que cada um tem, quem tem mais recebe mais. Para que a governação mude de mãos é preciso ceder stake; não acontece sozinho.

A forma de ele deixar de decidir sozinho não precisa de nenhum mecanismo especial: consiste em ceder tokens a outras pessoas para que os coloquem como stake. Cada cedência fica anotada no livro.

Há ainda um poder que não depende do stake: **a carteira publicadora**, a que publica o programa que os nós instalam sozinhos. É o autor que a põe, e uma votação de quem tiver o stake pode retirá-la. Explica-se em [O que é a webchain](01-que-es.md) e, com os seus riscos, em [Como funciona](11-como-funciona.md).

## Não há um plano fechado

Ninguém sabe como isto será daqui a uns anos, e esta página não o prevê. O que se pode dizer é como começa: com pouco uso, quase de uso pessoal, aberta a conhecidos. Pode ficar assim. Ou crescer, se alguém quiser juntar-se voluntariamente como validador. Ou o que se for vendo.

O que se segue (as restrições e o orçamento) são as ferramentas e a orientação com que se começa.

## Tokens com restrição: uma ferramenta com vários usos

A rede permite enviar tokens **com uma restrição** que as próprias regras fazem cumprir. Há duas, e cada envio leva uma só. Chamam-se como no site:

- **«Não pode ser transferido»**, até uma data. Os tokens são de quem os recebe, mas até essa data não pode enviá-los nem gastá-los. **Pode, sim, colocá-los como stake**, e então votam.
- **«Obrigado a stake»**, até uma data. Os tokens chegam já em stake, no nó indicado por quem os cede, e votam desde que são aceites. Quem os recebe pode levá-los para outro nó (o que é movido fica um prazo «em trânsito» antes de poder ser movido outra vez), mas não pode tirá-los do stake até à data. Enquanto estiverem num nó correm o risco dele: se esse nó fizer batota, perde-se a parte que a penalização fixar.

**Para que serve.** Não há um só motivo; é um conjunto. Alguns:

- **Ceder a um validador por parcelas**: uma parte vence em cada ano, em vez de tudo de uma vez.
- **Pôr de parte um fundo para o futuro** (a reserva) que, com as regras atuais, ninguém pode gastar antes do tempo, nem o autor.
- **Comprometer-se a si próprio à vista de todos**: qualquer pessoa pode verificar no livro que esses tokens não podem ser movidos até uma data.
- **Segurança**: se te roubarem a chave, os tokens com restrição não podem ser enviados para outra carteira enquanto durar o prazo.
- **Manter a rede pequena ao princípio**: que não mude de mãos mais depressa do que é possível acompanhar. Dois casos que o autor tem presentes. Um: cede peso a pessoas de confiança e estas passam-no logo a desconhecidos com outra ideia da rede; estariam no seu direito, mas seria prematuro enquanto o projeto é pequeno. Outro: alguém com tokens livres começa a vendê-los, ou publica uma aplicação para os vender, enquanto o autor ainda decide sozinho. Isso afetá-lo-ia a ele: uma venda feita por outro poderia ser-lhe atribuída, e poria em dúvida a gratuitidade em que assenta a sua posição legal ([O token e a lei](15-el-token-y-la-ley.md)).
- **Que o token continue a servir para o que serve**: se de repente circulassem muitos tokens livres, deixariam de limitar o uso.

As quantidades pequenas para usar e experimentar a rede não levam restrição.

Uma restrição não é uma forma de reter para sempre: cada parcela que vence deixa esses tokens livres, e ceder stake é precisamente a maneira de a governação passar para outros.

**Como funciona**, segundo as regras atuais:

- **Ninguém te pode impor uma restrição.** Um envio com restrição é uma oferta: os tokens saem de quem cede e ficam postos de parte até que tu a aceites (e então começa a contar o prazo), a recuses, ou quem a fez a anule. Aceitar é uma operação: precisas de saldo livre para a sua comissão.
- **Uma vez aceite, não existe nenhuma operação que a desfaça.** Nem quem cedeu nem ninguém pode recuperar os tokens, nem encurtar ou alongar o prazo. Mudar isso exigiria aprovar umas regras novas, com mais de dois terços do stake e à vista de todos.
- **O que tem restrição não está no teu saldo.** Guarda-se à parte, de modo que nem uma comissão nem um pagamento lhe podem tocar.
- **O rendimento é livre.** O que esses tokens renderem estando em stake vai para o teu saldo normal.
- **Ao vencer o prazo** deixam de estar sujeitos à condição: o que estiver em stake passa a ser stake corrente, e o que estiver parado passa para o teu saldo com o botão **Libertar o que já venceu**.
- As regras atuais fixam um mínimo de 100 tokens por envio com restrição e um prazo máximo de 3.650 dias (dez anos).

A garantia que isto dá aos outros é tão forte quanto for difícil mudar as regras, e isso depende de como o stake estiver distribuído.

## O orçamento: uma orientação de partida

Isto **não é uma regra, nem um compromisso, nem um plano com datas**. É a orientação com que o autor começa a distribuir os tokens iniciais, e pode mudar conforme se for vendo. O que ele de facto fizer fica no livro.

As percentagens são sempre **do total de tokens**: 5 % são 5 milhões.

| Parte do total | Tokens | Para quê | Como |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | O autor, em stake no primeiro nó | Com restrição «obrigado a stake», em vários envios que vencem em anos diferentes. |
| 20 % | 20.000.000 | Validadores iniciais | Em stake nos seus próprios nós; provavelmente com restrição e por parcelas, conforme o caso. |
| 10 % | 10.000.000 | Reserva | Numa carteira à parte do autor, «não pode ser transferido» durante anos. |
| 5 % | 5.000.000 | Validadores que cheguem mais tarde | Do mesmo modo. |
| 3 % | 3.000.000 | Quem experimentar a rede | Quantidades pequenas, livres, em troca de nada. |
| 2 % | 2.000.000 | O autor, livres | Comissões e o dia a dia. |

**O que um validador receberia.** Não há um número fixado: no máximo, da ordem de 5 % ou 10 % do total, e conforme se for vendo; provavelmente com restrição e por parcelas. Não é uma oferta: fala-se caso a caso. Com as definições de hoje, o que um stake assim rende dá para usar a rede com folga.

**O equilíbrio.** O que se cede a quem valida é uma quantidade grande, com restrição. O que se dá a quem experimenta é pouco, e livre.

**A reserva é do autor e é ele que a gere.** A restrição «não pode ser transferido» impede-o de a gastar ou enviar antes do tempo. Não o impede de a colocar como stake, e então vota com ela.

### Cuidado ao ler a tabela: são percentagens de tokens, não de votos

É fácil ver «60 %», lembrar que são precisos mais de dois terços (66,7 %) para decidir, e concluir que com esta distribuição o autor deixa de decidir sozinho. **Não é assim.** Só votam os tokens que estão em stake. O cálculo, supondo que a distribuição fosse exatamente a da tabela:

```
Tokens no total:                       100.000.000

Em stake, do autor:                     60.000.000
Em stake, dos validadores iniciais:     20.000.000
Em stake, no total:                     80.000.000   ← é sobre isto que se vota

Não estão em stake e não votam:         20.000.000   (reserva, validadores posteriores,
                                                      utilizadores, e o que o autor tem livre)

Parte do voto do autor:     60 de 80 = 75 %   → mais de dois terços: continua a decidir sozinho
Parte dos validadores:      20 de 80 = 25 %   → menos de um terço: juntos não o podem travar
```

Quando, além disso, os validadores posteriores colocarem stake: 60 de 85, 70,6 %. Continua a ser mais de dois terços. E se o autor colocar a reserva: 70 de 90, 77,8 %.

**O que teria de acontecer para que deixasse de decidir sozinho?** Que a sua parte do stake desça para dois terços ou menos. Com 80 milhões em stake, teria de passar a outras pessoas, para que sejam elas a colocá-los, um pouco mais de 6,66 milhões (6.666.667 tokens) **dos seus próprios 60**. Não há data para isso, nem se promete.

O que acontece em cada passo está em [Repartição e governação](12-reparto-y-gobierno.md).

## Tokens para quem experimenta a rede

Uma parte do orçamento é para dar quantidades pequenas e livres a quem experimentar a rede: publicar uma aplicação, alugar um nome, fazer umas quantas operações. A rede começa com pouco uso, quase pessoal, aberta a conhecidos; quem quiser experimentá-la pode escrever ao autor, e ele decide caso a caso.

São dados **em troca de nada**: sem pedir dinheiro e sem prometer dinheiro. Não são um pagamento por um trabalho. Para os receber só é preciso um endereço: a rede não pede e-mail, nome nem qualquer outro dado.

**A quem pedi-los:** ao autor, por e-mail para `imoriol@duck.com` ou em `https://github.com/oegea/webchain`. Basta enviares o teu endereço, o que começa por `w`. Como criá-lo, e o que ter em conta ao pedi-los, está em [Primeiros passos](05-primeros-pasos.md).

A quem gostar do projeto e quiser manter um nó pode ser oferecida a participação como validador. O autor também não o apresenta como um pagamento: é stake, que serve para que o nó valide (o mínimo é hoje de {{tokens:minStake}}) e, sobretudo, dá voto na rede (ver [Ser validador](13-ser-validador.md)).

**Seguinte:** [Como se obtêm, se geram e se destroem](03-como-se-obtienen.md)

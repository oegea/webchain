# O token

**Para quem é:** para quem já sabe, em traços gerais, o que é a rede e quer compreender para que serve o seu token, como está distribuído e quem decide.

**O que convém ter lido antes:** [O que é a webchain](01-que-es.md).

## O que é: um mecanismo para regular o uso da rede

O token desta rede chama-se hoje **{{token:name}}** ({{token:symbol}}). Não é dinheiro. É a peça que permite que uma rede sem dono não se encha de lixo e que quem a sustenta possa decidir sobre ela. O raciocínio tem quatro passos.

**1. Alguma coisa tem de limitar quanto cada um escreve.** Numa rede aberta onde publicar não custasse nada, bastaria um robô para a encher numa tarde e saturar os computadores que a sustentam.

**2. O programa não tem um dono que dê permissões.** Um serviço corrente resolve isso com permissões e quotas: «a ti deixo-te publicar tanto». Aqui o limite é algo que cada pessoa pode ter, gastar e passar a outra sem pedir autorização. Isso é o token. No início, quase todos estão com uma pessoa, o autor. Dão-se gratuitamente: quem quer experimentar a rede pede-os com o botão **Pedir tokens**.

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

## O token não se vende: dá-se gratuitamente

**Não se vende.** Ninguém o oferece em troca de dinheiro nem de qualquer outra contrapartida, e não tem preço. Para o autor é um projeto pessoal, não profissional: os tokens que tem dá-os gratuitamente, com os mecanismos que esta página descreve (quantidades pequenas para experimentar, que a rede entrega sozinha a quem as pede; restrições técnicas nas cedências de stake).

**O que está à vista.** A quem o autor enviou tokens, quantos e com que restrição está no livro.

**O token é de quem o tem.** Com as regras atuais, só quem tem um token pode movê-lo. Se um terceiro oferecesse o token por conta própria, fá-lo-ia sem relação com este projeto, e as obrigações que a norma impõe por o fazer seriam suas. Como se situa o token perante a norma europeia está em [O token e a lei](15-el-token-y-la-ley.md).

**Se a governação se repartisse.** Se o stake se repartisse até o autor já não decidir sozinho, as decisões sobre a rede seriam de quem então governasse. Repartir a governação para que a rede seja mais robusta implica aceitar que outros decidam outra coisa. Enquanto o autor conservasse um terço ou mais do stake, também não se decidiria sem ele ([Repartição e governação](12-reparto-y-gobierno.md)).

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

Ninguém sabe como isto será daqui a uns anos, e esta página não o prevê. O que se pode dizer é como é: um projeto pessoal. Não se procuram validadores: não há convocatória nem condições publicadas. Os nós que validam são do autor e de pessoas que ele conhece pessoalmente e que fazem parte do projeto, com quem falou sobre isso. O protocolo é aberto: qualquer pessoa pode montar um nó com o programa, que é livre. Repartir a governação da rede continua a ser um objetivo, e faz-se por essa via: cedendo stake a pessoas que o autor conhece.

O que se segue (as restrições e o orçamento) são as ferramentas e a orientação com que se começa.

## Tokens com restrição: uma ferramenta com vários usos

A rede permite enviar tokens **com uma restrição** que as próprias regras fazem cumprir. Há duas, e cada envio leva uma só. Chamam-se como no site:

- **«Não pode ser transferido»**, até uma data. Os tokens são de quem os recebe, mas até essa data não pode enviá-los nem gastá-los. **Pode, sim, colocá-los como stake**, e então votam.
- **«Obrigado a stake»**, até uma data. Os tokens chegam já em stake, no nó indicado por quem os cede, e votam desde que são aceites. Quem os recebe pode levá-los para outro nó (o que é movido fica um prazo «em trânsito» antes de poder ser movido outra vez), mas não pode tirá-los do stake até à data. Enquanto estiverem num nó correm o risco dele: se esse nó fizer batota, perde-se a parte que a penalização fixar.

**Para que serve.** Não há um só motivo; é um conjunto. Alguns:

- **Ceder stake por parcelas**: uma parte vence em cada ano, em vez de tudo de uma vez.
- **Pôr de parte um fundo para o futuro** (a reserva) que, com as regras atuais, ninguém pode gastar antes do tempo, nem o autor.
- **Comprometer-se a si próprio à vista de todos**: qualquer pessoa pode verificar no livro que esses tokens não podem ser movidos até uma data.
- **Segurança**: se te roubarem a chave, os tokens com restrição não podem ser enviados para outra carteira enquanto durar o prazo.
- **Manter a rede pequena ao princípio**: que o peso nas decisões não mude de mãos mais depressa do que é possível acompanhar. Por exemplo: o autor cede stake a pessoas que conhece e estas passam-no logo a desconhecidos com outra ideia da rede. Estariam no seu direito, mas seria prematuro enquanto o projeto é pequeno.
- **Que o token continue a servir para o que serve**: se de repente circulassem muitos tokens livres, deixariam de limitar o uso.

As quantidades pequenas para usar e experimentar a rede não levam restrição.

Uma restrição não é uma forma de reter para sempre: cada parcela que vence deixa esses tokens livres, e ceder stake é precisamente a maneira de a governação passar para outros.

**Como funciona**, segundo as regras atuais:

- **Ninguém te pode impor uma restrição.** Uma cedência com restrição fica pendente de que a aceites (o site mostra-a em **Cedências pendentes**): os tokens saem de quem cede e ficam postos de parte até que tu a aceites (e então começa a contar o prazo), a recuses, ou quem a fez a anule. Aceitar é uma operação: precisas de saldo livre para a sua comissão.
- **Uma vez aceite, não existe nenhuma operação que a desfaça.** Nem quem cedeu nem ninguém pode recuperar os tokens, nem encurtar ou alongar o prazo. Mudar isso exigiria aprovar umas regras novas, com mais de dois terços do stake e à vista de todos.
- **O que tem restrição não está no teu saldo.** Guarda-se à parte, de modo que nem uma comissão nem um pagamento lhe podem tocar.
- **O rendimento é livre.** O que esses tokens renderem estando em stake vai para o teu saldo normal.
- **Ao vencer o prazo** deixam de estar sujeitos à condição: o que estiver em stake passa a ser stake corrente, e o que estiver parado passa para o teu saldo com o botão **Libertar o que já venceu**.
- As regras atuais fixam um mínimo de 100 tokens por envio com restrição e um prazo máximo de 3.650 dias (dez anos).

A garantia que isto dá aos outros é tão forte quanto for difícil mudar as regras, e isso depende de como o stake estiver distribuído.

## O orçamento: uma orientação de partida

Isto **não é uma regra, nem um compromisso, nem um plano com datas**. É a orientação com que o autor começa a distribuir os tokens iniciais, e pode mudar conforme se for vendo. O que ele de facto fizer fica no livro.

As percentagens são sempre **do total de tokens**: 10 % são 10 milhões. O stake para outras pessoas não leva número: não é uma quota nem uma convocatória. É para pessoas que o autor conhece pessoalmente, e fala-se com cada uma.

| Parte do total | Tokens | Para quê | Como |
| --- | --- | --- | --- |
| 60 % | 60.000.000 | O autor, em stake no primeiro nó | Com restrição «obrigado a stake», em vários envios que vencem em anos diferentes. |
| 10 % | 10.000.000 | Reserva | Numa carteira à parte do autor, «não pode ser transferido» durante anos. |
| 3 % | 3.000.000 | Tokens para experimentar a rede | Quantidades pequenas, livres, gratuitas: vão para o fundo de entregas, de onde saem com o botão **Pedir tokens**. |
| 2 % | 2.000.000 | O autor, livres | Comissões e o dia a dia. |
| Sem número | — | Stake para pessoas que o autor conhece | Em stake; normalmente com uma restrição técnica e por parcelas. |

**O stake que se cede a outras pessoas.** Cede-se a pessoas que o autor conhece pessoalmente e que fazem parte do projeto, falando com elas. Não há convocatória, nem condições nem quantidades publicadas. Quem o recebe não dá nada em troca e decide o que fazer com ele. O token cedido pode levar uma restrição técnica («não pode ser transferido», ou «obrigado a stake» durante um prazo): é uma propriedade desses tokens.

**A reserva é do autor e é ele que a gere.** A restrição «não pode ser transferido» impede-o de a gastar ou enviar antes do tempo. Não o impede de a colocar como stake, e então vota com ela.

### Cuidado ao ler a tabela: são percentagens de tokens, não de votos

É fácil ver «60 %», lembrar que são precisos mais de dois terços (66,7 %) para decidir, e concluir que com esta distribuição o autor deixa de decidir sozinho. **Não é assim.** Só votam os tokens que estão em stake: a reserva (enquanto não for colocada em stake), o que se dá para experimentar a rede e o que o autor tem livre não votam. O que conta é que parte **do stake** tem cada um.

A conta é simples. O autor decide sozinho enquanto tiver mais de dois terços do stake, ou seja, enquanto o stake de todas as outras pessoas juntas não chegar a metade do seu:

```
Em stake, do autor:                               60.000.000

Stake das outras pessoas, juntas:
  menos de 30.000.000   → o autor tem mais de dois terços: continua a decidir sozinho,
                          e as outras, juntas, não o podem travar
  30.000.000 ou mais    → 60 de 90 = 66,7 %: já não é «mais de dois terços».
                          O autor deixa de decidir sozinho, e as outras, juntas, podem bloquear
```

Se o autor colocar também a reserva em stake, vota com 70 milhões, e as outras pessoas teriam de reunir 35.

**O que teria de acontecer para que deixasse de decidir sozinho?** Que a sua parte do stake desça para dois terços ou menos: que o stake que ceder a outras pessoas, para que sejam elas a colocá-lo, chegue a metade do que ele conservar. Não há data para isso, nem se promete.

O que acontece em cada passo está em [Repartição e governação](12-reparto-y-gobierno.md).

## Tokens para quem experimenta a rede

Os tokens podem, sim, obter-se, e sem falar com ninguém. Quem quiser experimentar a rede pede-os com o botão **Pedir tokens** do site, e a rede entrega-lhos de imediato: uma quantidade pequena, a mesma para qualquer pessoa que a peça. É gratuito e sem condições: pedir não custa comissão, não se pede nenhum dado, não se pergunta para que se querem e não se espera nada em troca.

Não são um pagamento por um trabalho nem levam restrição. Servem para experimentar: publicar uma aplicação, alugar um nome, fazer umas quantas operações.

**Como funciona:**

- **Saem de um fundo de entregas**, não da carteira de ninguém. Dota-o quem quiser, com uma operação corrente (no site, **Livro → Fornecimento → Dotar o fundo de entregas**). Segundo as regras atuais, o que foi dotado não se recupera.
- **Quanto e de quanto em quanto tempo são duas definições** votadas pelo stake. Neste momento, a rede entrega {{tokens:handoutAmount}} a cada {{param:handoutHours}} horas. Se a quantidade for 0, a rede não entrega e o botão não aparece.
- **É uma entrega por intervalo para toda a rede**, não uma por carteira: fica com ela o primeiro pedido que chega. Se a deste intervalo já tiver sido feita, ou se o fundo não tiver o suficiente, o botão fica desativado e o site diz porquê e, no primeiro caso, a partir de quando se pode voltar a pedir.
- **A rede não olha a quem pede** nem escolhe a quem entrega.
- **Fica à vista.** Cada dotação e cada entrega é um movimento do livro, e **Livro → Fornecimento** mostra quanto há no fundo, quanto foi entregue e em quantas vezes.

**Como se pedem:** cria uma carteira (explica-o [Primeiros passos](05-primeros-pasos.md)) e carrega em **Pedir tokens** em **Início**. A quem cria a sua primeira carteira, o site propõe-lho no fim.

Não se procuram validadores: não há convocatória nem condições publicadas. Os nós que validam são do autor e de pessoas que ele conhece pessoalmente e que fazem parte do projeto, com quem falou sobre isso. O protocolo é aberto: qualquer pessoa pode montar um nó com o programa, que é livre. O autor pode ceder stake a essas pessoas, normalmente com uma restrição técnica. O que é validar e o que implica está em [Ser validador](13-ser-validador.md).

**Seguinte:** [Como se obtêm, se geram e se destroem](03-como-se-obtienen.md)

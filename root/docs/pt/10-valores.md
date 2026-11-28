# Porque existe e o que defende

**Para quem é:** para quem quer compreender o porquê do projeto antes de o usar, de o sustentar ou de o criticar.

**O que convém ter lido antes:** as páginas da primeira parte, sobretudo [O que é a webchain](01-que-es.md) e [O token](02-el-token.md).

## De onde parte

Durante algum tempo, qualquer pessoa pôde pôr de pé um site próprio. Hoje, publicar depende, quase sempre, de umas poucas plataformas que decidem o que se vê e o que desaparece, e que podem mudar as suas condições quando quiserem.

Este projeto parte de uma convicção do seu autor: publicar sem pedir autorização —um texto, uma ferramenta, o trabalho de um grupo— é valioso, e convém que exista uma forma de o fazer que não dependa da vontade de uma empresa.

No início, isso é um objetivo e não um facto. Para publicar são precisos tokens, e quase todos estão com o autor; dão-se gratuitamente a quem os pede. Enquanto assim for, publicar aqui depende de uma pessoa. Deixaria de depender dela na medida em que os tokens estivessem em mais mãos.

Foi pensado para quem aprende por conta própria, para quem ensina, para um grupo de investigação, uma associação ou um meio de comunicação pequeno.

Por isso a rede está construída para não ter uma empresa que a controle, as suas regras são públicas e só mudam por votação. No início, essa votação é decidida por uma pessoa, o autor. O final desta página volta a esse ponto.

## O que se tenta e o que não se tenta

**Tenta-se** pôr em marcha uma rede repartida por várias pessoas que funcione e que qualquer um possa usar: verificar se uma rede assim pode ser útil e compreensível.

**Não se tenta** fazer negócio. Para o autor, Oriol Egea, que a idealizou e programou, é um projeto pessoal e não profissional: os tokens que tem, dá-os gratuitamente e não os vende. O programa é de código aberto: qualquer pessoa pode lê-lo, usá-lo, modificá-lo ou montar a sua própria rede.

Não há um plano fechado. É um projeto pessoal. Não se procuram validadores: não há convocatória nem condições publicadas. Os nós que validam são do autor e de pessoas que ele conhece pessoalmente e que fazem parte do projeto, com quem falou sobre isso. O protocolo é aberto: qualquer pessoa pode montar um nó com o programa, que é livre. Repartir a governação da rede continua a ser um objetivo, e faz-se por essa via: cedendo stake a pessoas que o autor conhece. O que implicaria que o stake se repartisse está em [O token](02-el-token.md).

## Porque é que nesta rede se pode retirar material

Seria cómodo dizer que numa rede como esta «nada se pode apagar». Aqui decidiu-se o contrário, por duas razões.

**Primeira: quem sustenta a rede são pessoas, e respondem pelo que fazem.** Quem mantém um nó entrega a partir da sua máquina o que a rede aloja, vive em algum lugar e está sujeito às leis desse lugar. Se não pudesse deixar de servir um conteúdo, a única forma de cumprir uma ordem seria desligar o nó. Uma rede assim só poderia ser sustentada por quem estivesse disposto a infringir a lei.

**Segunda: há conteúdos que prejudicam pessoas concretas**, e esse dano dura enquanto o conteúdo for servido: uma usurpação de identidade, uma campanha de assédio, dados pessoais publicados sem autorização. Poder deixar de o servir é a única coisa que o trava.

E não é um caso teórico: hoje qualquer pessoa gera uma aplicação em minutos, e uma burla publica-se com a mesma facilidade que um blogue.

O custo desta decisão é real: o mesmo mecanismo que retira uma burla pode retirar algo legítimo se uma maioria suficiente o votar. O resto da página explica o que foi feito para que isso seja difícil e fique à vista.

## Quem o pode fazer: três vias

O importante não é só que se possa, mas **quem** pode e **com quanto acordo**. Há três vias. Cada uma chega mais longe do que a anterior e exige, por isso, um acordo mais amplo. Nenhuma está nas mãos de um utilizador isolado: um utilizador não pode retirar nada; pode pedi-lo.

### Via 1: quem mantém um nó, no seu nó

Quem mantém um nó pode fazer com que o seu nó deixe de servir um conteúdo concreto. Decide-o sozinho, sob a sua responsabilidade, sem esperar por nenhuma votação: porque uma autoridade do seu país lho exige, porque alguém o avisou ou porque foi ele próprio a vê-lo.

Tem de o acrescentar a uma lista e reiniciar o nó. O efeito limita-se ao seu nó. Os outros continuam a servir esse conteúdo enquanto quem os mantém, ou a rede, não decidir outra coisa. E é público: cada nó mostra a lista do que bloqueou por conta própria (em **Rede → Retiradas**).

### Via 2: a rede retira um conteúdo, por votação

Qualquer pessoa com uma carteira pode pedir que algo seja retirado de **toda** a rede: uma aplicação, um dado que uma aplicação guardou, um nome, um domínio ou o conteúdo de uma operação. Tem de explicar o motivo por escrito, e deixa o depósito fixado por uma definição (neste momento, {{tokens:reportDeposit}}), pensado para travar os pedidos em massa. Quem publicou o conteúdo não é avisado de forma especial: o pedido é público, como tudo.

**O depósito não volta para quem pede sem ter stake**, quer o pedido vingue quer não. Segundo as regras atuais, é repartido pelos primeiros vinte que votarem, na proporção do seu stake e seja qual for o seu voto. Quem pede tendo stake vota ao apresentá-lo e entra nessa repartição; se mais ninguém votar, recupera-o por inteiro. Enquanto uma pessoa decidir sozinha, a essa pessoa pedir uma retirada não custa o depósito.

Quem tem stake vota durante um prazo (neste momento, {{param:flagDays}} dias). A retirada é aprovada com mais de dois terços de todo o stake a favor: a mesma maioria que é precisa para mudar uma regra. Se for aprovada, nenhum nó volta a servir esse conteúdo.

Três precisões:

- **Retirar não é apagar.** O conteúdo deixa de ser mostrado no site e nas consultas normais, mas continua na cópia do livro de cada nó, e essa cópia é entregue inteira a quem a pede para se pôr em dia. Quem descarregar o livro continua a vê-lo. O mesmo vale para o que alguém bloqueia no seu nó.
- **Uma retirada pode ser desfeita** com outra votação, que qualquer pessoa pode pedir e que também deixa depósito. Há uma exceção: um nome retirado é tirado a quem o tinha, e desfazer a retirada deixa-o livre para ser alugado outra vez; não lho devolve.
- **Retirar não toca no saldo de nenhuma carteira.** Se for retirada uma operação que moveu tokens, o seu conteúdo deixa de se ver; o movimento mantém-se.

### Via 3: a rede apaga um conteúdo

Para o que não deve continuar a existir em nenhum disco existe o apagamento. Ao contrário da retirada, só o pode propor quem tem stake suficiente para propor. As regras atuais exigem 80 % de todo o stake a favor, com o motivo por escrito. Quando é aprovado, cada nó elimina esse conteúdo do seu disco e conserva apenas o seu hash, que serve para verificar que o resto do livro não mudou. Fica além disso à vista que endereço o escreveu, em que aplicação e quando. E o hash, para um dado curto e fácil de adivinhar como um número de telefone, permite a quem suspeitar dele verificar qual era ([Dados pessoais](16-datos-personales.md)). É irreversível, e por isso é o mais difícil de aprovar.

Só abrange conteúdo de aplicações: o seu código, um dado ou todos os dados que guarda. Um nome, um domínio ou o texto de uma operação da própria rede só podem ser retirados. E tem um limite prático: não pode eliminar as cópias que alguém tenha feito antes, nem garantir o que faz um nó com um programa modificado.

### Se não usas a rede e algo nela te prejudica

Tens dois caminhos que não exigem carteira nem tokens:

- **Escrever a quem mantém o nó** por onde o viste. Pode deixar de o servir no seu nó sem esperar por ninguém. Se publicou uma declaração com a sua forma de contacto, está no início da página **Legal** desse nó.
- **Abrir um aviso no repositório do projeto** (`https://github.com/oegea/webchain`) ou escrever para `imoriol@duck.com`, descrevendo o conteúdo e o motivo. O repositório é público: não incluas aí dados pessoais.

Pedir a retirada em toda a rede, isso sim, exige uma carteira e o depósito.

### À parte: a paragem de emergência

Há um quarto mecanismo que não atua sobre conteúdos: perante uma falha que está a ser explorada ou um ataque em curso, metade ou mais do stake pode parar a rede por um tempo limitado (neste momento, {{param:haltHours}} horas). Está explicado em [Como funciona](11-como-funciona.md).

## Até onde não chegam retirar nem apagar

Retirar, apagar ou parar não podem criar tokens nem tirar a uma carteira o seu saldo, o seu stake ou o seu voto. Duas precisões: se for apagada uma aplicação, os tokens que tivesse passam para quem a publicou; e durante uma paragem ninguém pode mover nada. E nenhum deles pode reescrever o passado. Cada nó verifica a cópia do livro que recebe. Rejeita-a se lhe faltar um saldo, um voto ou uma operação da própria rede. E, se lhe faltar um conteúdo, só a aceita quando o próprio livro traz a ordem de o apagar. Apagar também não é substituir: um conteúdo pode desaparecer, mas ninguém pode pôr outro no seu lugar.

Outra coisa são as próprias regras. **Quem reúne mais de dois terços do stake pode aprovar regras novas, e regras novas podem mudar qualquer coisa daí em diante**, incluindo a forma como os tokens são criados ou movidos. Não há uma impossibilidade técnica que o impeça. O que protege os outros são duas coisas: que seja precisa essa maioria e que qualquer alteração fique escrita e à vista. A proteção que falta é que o stake esteja repartido, e no início não está.

## Quando as leis não coincidem

Os nós podem estar em países diferentes, e as leis não dizem o mesmo em todos. O que um tribunal manda retirar num país pode ser uma publicação legítima noutro.

A rede não resolve esse desacordo impondo a todos a lei mais restritiva, nem ignorando-as todas. Resolve-o separando as vias. Quem mantém um nó sujeito a essa lei bloqueia o conteúdo no seu nó e cumpre. O resto da rede decide à parte: se não houver um acordo amplo, o conteúdo continua disponível através dos outros nós.

É uma consequência procurada. Protege quem mantém o nó, que pode cumprir a sua lei sem abandonar a rede. E protege quem publica, porque a decisão de um só país não basta para que algo desapareça em todo o lado.

## A posição sobre a censura

Censurar é impedir que alguém publique porque quem tem o poder não gosta do que essa pessoa diz. O autor é contra. A conceção dificulta-o de três maneiras: retirar algo de toda a rede exige mais de dois terços do stake; quanto mais grave é a medida, mais acordo pede; e tudo fica à vista. Essas barreiras valem quando o stake está repartido. No início não está: mais abaixo diz-se o que isso implica.

**O mecanismo não fixa que motivos são válidos.** Decide-o em cada caso quem vota, com o motivo por escrito. Dois terços do stake podem retirar qualquer conteúdo por qualquer motivo.

O que há, além do mecanismo, é um critério que o autor declara para os seus próprios votos: retirar o que quase todos os ordenamentos jurídicos perseguem, como o terrorismo e a violência organizada, o dano a menores, o assédio, a fraude e a exposição de dados pessoais de quem não o consentiu. No discurso de ódio as leis não coincidem entre países, mas o critério do autor está decidido: enquanto tiver stake, votará por retirá-lo. É um critério, não uma regra, e não obriga mais ninguém.

O que o autor pensa destes limites, e o que não está disposto a sustentar, está em [Liberdades e limites](10b-libertades-y-limites.md).

O que limita o abuso destes mecanismos:

- **Tudo é público.** Cada pedido, o seu motivo, quem o apresentou, quem votou e o quê: fica no livro.
- **Mais gravidade, mais acordo.** Mais de dois terços para retirar; 80 % para apagar.
- **O que é reversível pode ser revertido.** Uma retirada desfaz-se com outra votação (com a exceção dos nomes).
- **Nenhum tira a uma carteira o seu saldo, o seu stake nem o seu voto.**

**O limite do início.** Enquanto o autor tiver mais de dois terços do stake, pode aprovar uma retirada sozinho e de imediato; com 80 %, um apagamento. O que ficou dito continua a valer —tudo fica à vista, e retirar não toca no saldo de ninguém—, mas o contrapeso chega quando o stake está repartido. O que teria de acontecer para isso está em [Repartição e governação](12-reparto-y-gobierno.md).

**Seguinte:** [Liberdades e limites](10b-libertades-y-limites.md)

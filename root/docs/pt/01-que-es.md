# O que é a webchain

**Para quem é:** para qualquer pessoa que chegue de novo. Não é preciso saber programar nem ter usado alguma vez uma criptomoeda.

**O que convém ter lido antes:** nada. Esta é a primeira página.

Se só queres usar a rede, basta-te ler até «Carteira e endereço» e saltar para [Primeiros passos](05-primeros-pasos.md). O resto explica como se sustenta e quem decide.

## O problema de partida

Quando abres uma página web, o teu navegador pede-a a um computador concreto, que está nalgum sítio e pertence a alguém: quase sempre a uma empresa. Essa empresa guarda a página, guarda o que nela escreves e decide o que acontece com tudo isso. Pode mudar as condições, subir o preço, tirar a página ou fechar. Não é preciso que aja de má-fé: basta que deixe de lhe interessar.

Para a maior parte das coisas isso funciona bem. O inconveniente aparece quando te importa **quem decide**. Se publicas algo no computador de outro, quem decide é o outro.

## A ideia

A webchain experimenta uma resposta diferente: que a página não viva no computador de uma só empresa, mas nos computadores de várias pessoas ao mesmo tempo, e que essas pessoas tenham de se pôr de acordo para mudar alguma coisa.

Pensa num condomínio que mantém um livro de atas. Se o livro for guardado só pelo administrador, é preciso confiar nele. Se cada condómino guardar uma cópia idêntica e uma anotação nova só valer quando for assinada por uma maioria alargada, já não é preciso confiar em ninguém em particular: para falsificar o livro seria preciso convencer quase todos.

Como num condomínio, além disso, a assinatura de cada condómino não pesa o mesmo: pesa segundo a sua permilagem. Aqui também há uma permilagem, e mais abaixo explica-se de onde vem.

Isso é, no essencial, o que esta rede faz. Foi pensada para quem quer publicar algo pequeno —uns apontamentos, um inquérito, o mural de uma associação— sem depender de uma plataforma.

## Aonde ir e como está organizada esta documentação

**A rede usa-se a partir de um navegador normal, num endereço web: {{site:url}}.** Esse é o endereço web do computador da rede a partir do qual estás a ler isto. Há outros, cada um com o seu próprio endereço web, e todos mostram o mesmo site e os mesmos dados (exceto o que cada um tenha decidido não mostrar no seu).

Esta documentação tem três partes:

- **Para quem chega de novo**: o que é, o token, como se conseguem tokens, como cuidar da tua carteira e os primeiros passos.
- **Para quem quer compreender ou sustentar o projeto**: valores, funcionamento, distribuição da governação, ser validador, segurança, [o token e a lei](15-el-token-y-la-ley.md) e [dados pessoais](16-datos-personales.md).
- **Para programadores**.

Se só fores ler mais uma, que seja [O token](02-el-token.md).

## Porque é preciso um token

Imagina uma rede aberta onde publicar não custasse nada. Encher-se-ia num instante: robôs a publicar lixo sem parar, e os computadores que a sustentam, saturados. Alguma coisa tem de limitar quanto cada um pode escrever.

Um sistema com dono resolveria isso com permissões: «a ti deixo-te publicar tanto». O programa desta rede não tem um dono que dê permissões. O limite é algo que cada pessoa pode **ter, gastar e passar a outra sem pedir autorização a ninguém**. Isso é o token: uma unidade que mede quanto podes usar a rede. Funciona como um passe de viagens pré-compradas: cada coisa que escreves gasta um pouco.

No início, quase todos os tokens estão com uma pessoa, o autor, e por isso hoje é preciso pedi-los a ele. À medida que os for cedendo, haverá mais pessoas que possam dar.

O token desta rede **não é dinheiro**. O autor não o vende: para o obteres dele não pões euros. O que «vale» é o que permite fazer: usar a rede e pesar nas suas decisões.

## Os conceitos, um a um

Cada palavra apoia-se nas anteriores. No fim da página há um glossário com todas.

### Rede

Um conjunto de computadores ligados entre si que executam o mesmo programa e falam uns com os outros pela internet. Aqui «a rede» é esse conjunto, não uma empresa nem um sítio.

### Nó

Cada um desses computadores. Um nó é mantido por uma pessoa (ou uma organização) que decidiu instalar o programa da rede e deixá-lo ligado. Todos os nós guardam o mesmo e mostram o mesmo, exceto o que quem mantém um nó tenha decidido não mostrar no seu (ver [Porque existe e o que defende](10-valores.md)).

*Exemplo:* se o nó da Ana se desligar, entras pelo endereço web do nó do Luís e encontras a mesma rede, com os mesmos dados e os mesmos saldos. (A tua carteira, que se explica já a seguir, fica guardada no teu navegador para cada endereço web: no nó do Luís terás de a trazer. Explica-o [Segurança prática](04-seguridad-practica.md).)

### Livro e bloco

O **livro** é a lista ordenada de tudo o que aconteceu na rede: quem enviou o quê a quem, quem publicou o quê, quem votou o quê. Cada nó guarda uma cópia completa. Vai-se escrevendo por folhas, que se chamam **blocos**: um bloco é um grupo de anotações que são dadas como boas ao mesmo tempo, e cada um tem o seu número. Como cada bloco se apoia no anterior, a esta estrutura chama-se «cadeia de blocos». No site vais vê-lo como **Livro**.

O que se anota no livro é público: qualquer pessoa pode lê-lo.

### Aplicação

Uma página web que, além disso, guarda dados na rede: um livro de visitas, um inquérito, um mural, um blogue. Publica-as quem quer, e qualquer nó as serve. No site estão em **Apps**.

### Token

A unidade que mede o uso da rede, como se explicou acima. No livro é um número anotado junto de cada pessoa: «tem tantos». Nesta rede chama-se hoje **{{token:name}}** e abrevia-se **{{token:symbol}}**. Serve para duas coisas: cobrir a **comissão** de cada operação e, posto em **stake**, dar peso ao decidir. As duas explicam-se a seguir.

### Operação

Cada coisa que alguém pede que seja anotada no livro. Enviar tokens a outra pessoa é uma operação; escrever uma mensagem numa aplicação é outra; votar uma proposta, outra. Ler não é uma operação: ler não muda nada, não se anota e não consome nada.

### Comissão

Os tokens que cada operação consome. Não é um pagamento em dinheiro: é o gasto do passe. É fixada por umas definições da rede, e é o limite de que falávamos: quem quiser encher o livro de lixo tem de gastar tokens para o fazer, e eles acabam-se. De cada comissão é destruída a parte que outra definição fixa (neste momento, {{param:burnPct}} %) e o resto vai para o nó que escreveu o bloco. O porquê está em [Como se obtêm](03-como-se-obtienen.md).

### Carteira e endereço

Para pedir uma operação tens de demonstrar que és tu. Aqui não há um utilizador e uma palavra-passe guardados no computador de uma empresa: há uma **carteira**, que no fundo é um segredo que só tu tens (a sua **chave**). Dessa chave sai, através de um cálculo, o teu **endereço**: um texto longo que começa por `w` e que podes dar a qualquer pessoa, como darias o teu número de telefone para que te liguem.

*Exemplo:* o endereço é uma caixa de correio de vidro; a chave é a chave que a abre. Qualquer pessoa pode pôr algo na caixa e qualquer pessoa pode ver o que está lá dentro; só quem tem a chave pode tirar.

Nesta documentação, «endereço» sem mais é sempre o de uma carteira. O de um nó chama-se «endereço web».

### Assinar

Usar a tua chave para marcar uma operação de forma que qualquer pessoa possa verificar que foste tu a pedi-la, sem que ninguém chegue a ver a chave. É o equivalente à tua assinatura num papel, com uma diferença: não se pode imitar sem a chave. Cada operação do livro vai assinada. Os nós também têm a sua chave, e com ela assinam os blocos que dão como bons.

### Stake

«Stake» significa, mais ou menos, «o que se põe em jogo». **Colocar stake** é pôr de parte tokens teus e registá-los como apoio a um nó, como quem diz: «apoio este nó». Continuam em teu nome: quem mantém o nó não pode tocar-lhes nem decide com eles. Mas enquanto lá estão não podes gastá-los, recuperá-los pode levar um prazo (fixado por uma definição), e podes perder uma parte se esse nó fizer batota (explica-se um pouco mais abaixo).

Para quê? Nesta rede é preciso decidir coisas: que anotações valem e com que regras se funciona. Para isso é preciso saber quanto pesa cada participante, e a rede não pode contar pessoas (uma pessoa pode criar mil endereços num minuto). Conta stake. **O stake é a permilagem** do condomínio.

Enquanto o nó que apoias faz o seu trabalho, a rede cria tokens novos para ti, na percentagem anual que uma definição fixa (pode ser zero). A isso chama-se **rendimento**. Ninguém to paga: são tokens que antes não existiam. É a forma de quem sustenta a rede (mantendo um nó que assina, ou apoiando quem o faz) receber tokens com que continuar a usá-la e de que possa dar a outros. Quem não coloca stake não o recebe. Não é o «juro» de um investimento; a diferença explica-se com calma em [Como se obtêm](03-como-se-obtienen.md).

### Validar

Os blocos são escritos, à vez, por um dos nós (diz-se que o **propõe**). Os outros verificam-no: que cada operação está bem assinada, que quem a pede tem saldo, que as regras são cumpridas. Se estiver bem, assinam-no. A isso chama-se **validar**.

Nem todos os nós validam: validam os que reúnem stake suficiente como apoio, colocado por quem mantém o nó ou por outras pessoas. A esses nós chama-se **validadores**. Um bloco é dado como definitivo quando o assinam validadores que somam **mais de dois terços** do stake dos validadores.

Porquê dois terços e não metade? Imagina nove condóminos com a mesma permilagem: um bloco vale com sete assinaturas. Para que valessem duas versões diferentes do bloco 57 seriam precisas sete assinaturas em cada uma, catorze no total, e só há nove condóminos: pelo menos cinco teriam de ter assinado as duas. Essas assinaturas duplas ficam à vista de todos. Se bastasse metade mais um (cinco de nove), bastaria que um só condómino assinasse as duas para já haver dois blocos 57 válidos.

Assinar duas versões diferentes do mesmo bloco na mesma tentativa é **a batota** que a rede penaliza. As duas assinaturas são a prova. Ao nó que o faz é destruída uma parte do seu stake, também do que outras pessoas lhe colocaram. Quanto, é uma definição que o fixa. («Tentativa» é cada vez que cabe a um validador propor esse bloco; se falhar, cabe a outro.)

A esta forma de decidir quem valida chama-se «prova de participação» (em inglês, *proof of stake*).

**E o que se perde, se o token não tem preço?** O que o token dá aqui: margem para usar a rede e peso nas suas decisões. Não se arrisca dinheiro. Convém dizer o que isso significa. Numa rede cujo token se compra e se vende, perder stake é perder dinheiro, e esse medo é o que trava quem valida. Aqui esse travão é fraco. A penalização serve para outra coisa: para que a batota fique provada no livro e custe a quem a faz precisamente aquilo com que a poderia repetir, o seu peso. No início valida um só nó, o do autor, e a rede sustenta-se no facto de quem a usa confiar nele. Se outros validadores se juntarem, serão ao princípio poucas pessoas que se conhecem. O stake serve hoje para saber quanto pesa cada um.

**Se conheces outras redes deste tipo:** isto é uma cadeia de blocos com prova de participação. Não há mineração: os blocos são escritos à vez pelos nós que têm stake. «Colocar stake» é o que noutras redes se chama *staking* ou delegar, e o «rendimento», o que lá chamam recompensa. A diferença não está no mecanismo, mas naquilo que o token é.

### Votar

Como funciona a rede (quanto consome uma operação, com que regras se anota um bloco) e que conteúdo deixa de ser mostrado não é uma empresa que o fixa. Decide-se por **votação**: alguém apresenta uma proposta e cada um vota-a com o peso do seu stake. Os tokens que tens soltos, sem colocar, não votam. Votar uma proposta é uma operação como as outras: consome a sua comissão e não cria tokens.

## O que lês aqui é «como é hoje»

Esta rede pode mudar. Convém saber o que pode mudar, quem o muda e como, porque nem tudo muda da mesma maneira. Há três camadas:

- **As definições.** Números: quanto é uma comissão, quantos dias dura um prazo, que parte de cada comissão é destruída. São alteradas por uma votação, com mais de dois terços de todo o stake, em qualquer dia. Por isso nestas páginas esses números não estão escritos à mão: o site põe o valor em vigor no momento em que lês, e o texto diz «neste momento» ou «hoje». Alguns podem valer zero: se as comissões fossem zero, por exemplo, deixaria de valer o que se disse sobre o limite ao uso.
- **As regras.** Como funciona o stake, que maiorias são necessárias, como é o próprio site. Estão guardadas na rede, como mais uma aplicação, e são substituídas por inteiro por votação, com mais de dois terços. Quando esta documentação diz «as regras atuais», fala desta camada.
- **O programa do nó.** O que cada pessoa instala no seu computador: verifica as assinaturas, executa os blocos e rejeita o que não bate certo. Este não se vota versão a versão. Instala-o quem mantém cada nó. Só se vota uma coisa: quando uma versão nova muda a forma de calcular um bloco, a partir de que bloco todos começam a aplicá-la.

E mais uma peça, que convém conhecer desde o início: **a carteira publicadora**. Para que os nós não tenham de ser atualizados à mão, podem instalar sozinhos o programa que uma carteira concreta publique, se uma votação a tiver autorizado. Quem controla essa carteira decide que programa executam os nós que se atualizam sozinhos, sem uma votação por cada versão. É um poder grande, diferente do que o stake dá. Existe porque numa rede pequena é a forma prática de manter os nós em dia. Nesta rede é o autor que a põe; pode ser retirada por uma votação de quem tiver o stake, e cada pessoa que mantém um nó pode desativar no seu a atualização automática. Explica-o [Como funciona](11-como-funciona.md).

Há uma quarta classe de frase nesta documentação, que não é de nenhuma camada: **o que o autor diz de si mesmo**. Apresenta-se como aquilo que é.

**O que não se pode mudar votando:** o passado. O programa de cada nó volta a verificar o livro inteiro e rejeita qualquer cópia em que falte ou esteja alterada uma transferência, um voto ou uma decisão já anotados.

**O que se pode mudar votando:** tudo o resto, daí em diante. Quem reúne mais de dois terços do stake pode aprovar umas regras novas, e umas regras novas podem mudar qualquer coisa: também criar tokens ou esvaziar um saldo. Não há uma impossibilidade técnica que o impeça. O que protege os outros são duas coisas: que seja precisa essa maioria, e que qualquer alteração fique escrita no livro, à vista de qualquer pessoa. A proteção que falta é que o stake esteja distribuído. No início não está.

## Quem decide

**Enquanto o autor tiver mais de dois terços do stake, decide ele.** Uma proposta sua é aprovada e aplicada no mesmo instante em que a apresenta. Começa assim porque é preciso um primeiro validador e alguém que tome as primeiras decisões, porque é assim que o programa cria a rede se não lhe for indicada outra coisa, e porque assim o escolheu o autor. É um facto de como começa.

Como está em cada momento não é preciso acreditar: no site, a secção **Rede** mostra cada nó, quem lhe colocou stake e quanto.

Não há um plano fechado sobre como vai continuar. O que se pode dizer é como começa: com pouco uso, quase de uso pessoal, aberta a conhecidos. Pode ficar assim, ou crescer se outras pessoas quiserem juntar-se como validadores. [O token](02-el-token.md) explica o que teria de acontecer para que o autor deixasse de decidir sozinho, e faz o cálculo.

## O que se fez de diferente de outras redes deste tipo

- **Entra-se com um navegador normal.** Não é preciso instalar nada.
- **A carteira cria-se no próprio site**, num minuto.
- **Ler é livre.** Podes abrir qualquer aplicação sem carteira e sem tokens. Só precisas deles para o que tenha de ser anotado: enviar, escrever numa aplicação, publicar, votar uma proposta.
- **Não há nada para comprar.** Os primeiros tokens pedem-se: explica-o [Como se obtêm](03-como-se-obtienen.md).
- **A rede aloja o site inteiro**, não só os saldos: as páginas das aplicações também estão no livro.
- **Pode deixar-se de mostrar um conteúdo**, por decisão de quem sustenta a rede. O porquê está em [Porque existe e o que defende](10-valores.md).

## O que não é

**Não é um investimento nem um negócio.** Para o autor é um projeto pessoal, não profissional. Os tokens que tem dá-os sem pedir nada em troca; ele não os vende. O que não controla é o que cada um faça com os seus: o token é de quem o tem. Que «não tenha preço» descreve o presente e não é uma promessa, porque não depende dele. [O token](02-el-token.md) explica-o por inteiro.

**Não é uma empresa nem um serviço com garantias.** É uma experiência técnica cujo programa qualquer pessoa pode ler e copiar, idealizada e desenvolvida por uma pessoa, Oriol Egea. Pode falhar, mudar ou recomeçar do zero, e o que nela está guardado, também os tokens, pode perder-se.

**Não é anónima.** O teu endereço não leva o teu nome, mas tudo o que fazes com ele é público e fica ligado a ele. Quem chegar a saber que esse endereço é teu verá toda a sua atividade. E o nó por onde entras, como qualquer site, vê de que ligação chegas.

**Não é privada.** O que uma aplicação guarda na rede pode ser lido por qualquer pessoa.

**Não é uma rede onde «nada se pode tirar».** Quem a sustenta pode deixar de mostrar um conteúdo e, em casos graves, apagá-lo.

O site tem ainda uma página **Legal** (no rodapé de todas as páginas) com a posição do autor sobre responsabilidade e dados pessoais.

## Estado atual

É um programa experimental e uma rede pequena. Foi posto à prova com rondas de ataque (ver [Segurança do projeto](14-seguridad-del-proyecto.md)), mas não foi revisto por nenhuma empresa ou pessoa externa e quase tudo foi testado numa só máquina. Não lhe confies nada que não possas permitir-te perder.

## Glossário

Pela ordem em que foram apresentadas. Quando uma palavra tem dois usos, dizem-se os dois.

| Palavra | O que é |
| --- | --- |
| **Rede** | O conjunto de computadores que executam o mesmo programa. |
| **Nó** | Cada um desses computadores. |
| **Endereço web** | O que escreves no navegador para entrar por um nó. |
| **Livro** | A lista de tudo o que aconteceu, que todos os nós guardam. |
| **Bloco** | Uma folha numerada do livro. |
| **Aplicação** | Uma página web que guarda dados na rede. |
| **Token** | A unidade que mede o uso da rede. Não é dinheiro. |
| **Operação** | Cada coisa que se pede para anotar no livro. |
| **Comissão** | Os tokens que uma operação consome. |
| **Carteira** | A tua chave e o que ela te permite fazer. O site por vezes chama-lhe «conta»: é o mesmo. |
| **Chave** | O segredo de uma carteira. Não é uma palavra-passe que tu escolhes; [Segurança prática](04-seguridad-practica.md) separa as duas coisas. |
| **Endereço** | O texto público, que começa por `w`, que identifica uma carteira. |
| **Assinar** | Marcar algo com uma chave. Tu assinas as tuas operações; os validadores assinam os blocos que dão como bons. |
| **Stake** | Tokens teus postos de parte como apoio a um nó. Dão peso ao decidir. |
| **Colocar stake** | Pôr tokens em stake. O contrário é **recuperar** o teu stake. |
| **Rendimento** | Os tokens novos que a rede cria para quem tem stake num nó que valida. Passam para o teu saldo quando os **cobras**. |
| **Propor** | Dois usos: um validador propõe (escreve) um bloco; uma pessoa propõe uma alteração para que seja votada. |
| **Validar** | Verificar um bloco e assiná-lo. |
| **Validador** | Um nó com stake suficiente para validar. |
| **Penalização** | A destruição de parte do stake de um nó que assina em duplicado. |
| **Votar** | Decidir sobre uma proposta, com o peso do stake. |
| **Definições** | Os números da rede. São alterados por votação em qualquer dia. |
| **Regras** | O funcionamento da rede e do seu site. São substituídas por votação. |
| **Programa do nó** | O que instala quem mantém um nó. |
| **Carteira publicadora** | A carteira autorizada, por votação, a publicar o programa que os nós instalam sozinhos. |
| **Retirar um conteúdo** | Que os nós deixem de o mostrar. Nesta documentação «retirar» usa-se só para isto, embora no site o botão para recuperar stake se chame **Retirar**. |
| **Orçamento** | A orientação de partida do autor sobre como distribuir os tokens. Não é uma regra nem um plano com datas. |

**Seguinte:** [O token](02-el-token.md)

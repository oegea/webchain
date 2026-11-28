# Dados pessoais: o que é público, o que não escrever e como pedir que algo seja retirado

**Para quem é:** para qualquer pessoa que use a rede ou publique nela uma aplicação, e para quem tenha encontrado na rede um dado seu que não deveria lá estar.

**O que convém ter lido antes:** [O que é a webchain](01-que-es.md) e [Segurança prática](04-seguridad-practica.md). A página **Legal** do site (no rodapé de todas as páginas) explica, com as suas citações, como entende o autor o enquadramento da rede no Regulamento Geral sobre a Proteção de Dados (RGPD).

## Antes de mais: o que escreves na rede é público

Tudo o que se guarda na rede pode ser lido por qualquer pessoa, e é copiado para os nós de pessoas diferentes. Não há mensagens privadas nem dados «só para os meus contactos».

Por isso, o pedido mais importante desta página:

- **Não escrevas dados pessoais na rede**: nem teus que não queiras ver públicos, nem de outras pessoas. Um nome com apelidos, um telefone, uma morada, um documento, uma fotografia de alguém, dados de saúde: nada disso deveria entrar.
- **Se publicares uma aplicação, não a concebas para que as pessoas escrevam nela dados pessoais.** O autor entende que quem decide que um dado pessoal seja escrito na rede é quem responde por o ter publicado.

Publicar dados de outra pessoa sem a sua autorização não é um assunto privado teu: a lei, regra geral, trata-o como um tratamento de dados pelo qual respondes tu.

Este pedido é a medida que protege. Como se vê mais abaixo, o que se pode fazer depois com um dado já escrito é limitado.

## O que a rede guarda e o que não guarda

| | Guarda-se? | Quem o vê? |
| --- | --- | --- |
| As tuas chaves e as tuas 24 palavras | A rede não as recebe nem as guarda: estão no teu navegador, cifradas com a tua palavra-passe enquanto a carteira está bloqueada | Mais ninguém, se o nó por onde entras for honesto ([Segurança prática](04-seguridad-practica.md)) |
| O teu nome, correio eletrónico ou telefone | A rede não os pede nem os guarda | — |
| Cookies de rastreio ou de análise | Não se usam | — |
| O endereço de rede (IP) a partir do qual te ligas | O programa do nó não o guarda em disco nem mantém registo de visitas; tem-no em memória enquanto dura a tua ligação e, para limitar abusos, durante uns segundos e transformado. O que fizer a máquina ou o fornecedor de quem mantém o nó não depende do programa | O nó por onde entras conhece-o enquanto te atende, como qualquer site |
| Os endereços de carteira e os movimentos de tokens | Sim, sempre | Qualquer pessoa |
| Nomes, domínios e os textos das operações da própria rede (o motivo de um pedido, uma proposta, a declaração de quem mantém um nó) | Sim. Podem ser retirados, mas não apagados | Qualquer pessoa, enquanto não forem retirados |
| As aplicações e o que nelas se escreve | Sim, enquanto a rede não o apagar | Qualquer pessoa, enquanto não for retirado |

Um endereço de carteira não diz quem és. Mas tudo o que fazes com ela fica ligado a esse endereço e à vista: quem chegar a relacioná-lo contigo poderá ver toda a sua atividade. Se pedires tokens por um canal em que és conhecido, és tu que estás a fazer essa relação perante quem tos envia.

As aplicações alojadas funcionam isoladas da tua carteira, mas esse isolamento não impede que uma aplicação te leve a outro site ou te abra um formulário externo: explica-o [Segurança prática](04-seguridad-practica.md).

## Se na rede houver um dado teu que não deveria lá estar

Podes pedir que deixe de ser mostrado. Há três caminhos. Nenhum depende de uma empresa. **No início, os três dependem, na prática, de uma pessoa, o autor**, que mantém o primeiro nó e tem quase todo o stake ([Porque existe e o que defende](10-valores.md)).

**1. Escrever a quem mantém o nó por onde o viste.** Pode fazer com que o seu nó deixe de mostrar um conteúdo, sem esperar por ninguém (tem de o acrescentar a uma lista e reiniciar o nó). Se publicou a sua declaração, ela está no início da página **Legal** desse nó e diz como o contactar. Se não, escreve ao autor. **Este é o caminho se não tiveres carteira nem tokens.**

**2. Pedir a retirada a toda a rede.** Faz-se a partir da ficha do conteúdo: procura-o (em **Rede → Retiradas**, o botão **Pedir uma retirada** leva à pesquisa), abre a sua ficha e carrega em **Pedir que esta app seja retirada** (ou **este dado**, ou **o conteúdo desta operação**, ou **este domínio**). É preciso:

- uma carteira;
- tokens para o depósito (neste momento, {{tokens:reportDeposit}}) e para a comissão da operação;
- escolher um motivo («Dados pessoais» é um deles) e explicá-lo por escrito. **Essa explicação fica à vista de todos para sempre: não repitas nela o dado que queres retirar.**

Os pedidos veem-se e votam-se em **Rede → Retiradas**. Se for aprovado por quem tem stake, com mais de dois terços, todos os nós deixam de mostrar esse conteúdo.

**3. O apagamento.** Para os casos graves, as regras permitem eliminar do disco de todos os nós o que uma aplicação guarda, com 80 % do stake. Só o pode propor quem tem stake suficiente para propor.

Como funciona cada um, as suas maiorias e os seus prazos está em [Porque existe e o que defende](10-valores.md) e em [Como funciona a rede](11-como-funciona.md).

## O que cada coisa realmente alcança

Convém sabê-lo antes de usar a rede, não depois.

**Retirar (num nó ou em toda a rede) tira o conteúdo do site e das consultas normais. Não o tira do livro.** Cada nó entrega o livro inteiro a quem lho pedir, que é a forma como os nós se põem em dia uns com os outros. Quem descarregar o livro continua a ver o que foi retirado.

**Apagar elimina o que as aplicações guardam** (o seu código, um dado, todos os seus dados) do disco dos nós. Tem três limites:

- **Não abrange nomes, domínios nem os textos das operações da própria rede.** Esses só podem ser retirados.
- **Do que foi apagado fica rasto:** que endereço o escreveu, em que aplicação, com que operação e quando, e um hash do conteúdo. Um hash é um número que se calcula a partir do conteúdo e não permite reconstruí-lo; mas, para um dado curto e adivinhável, como um telefone ou um número de documento, quem suspeitar de qual era pode testá-lo contra o hash e confirmá-lo.
- **Não abrange as cópias que alguém tenha feito antes**, nem o que fizer um nó com um programa modificado.

**Os endereços de carteira e os movimentos de tokens não podem ser apagados.** São a contabilidade da rede.

**Nada disto é imediato.** Quem mantém um nó tem de o reiniciar, e a votação da rede tem o seu prazo (salvo se quem decide tiver a maioria sozinho).

É uma limitação desta tecnologia. Por isso, o que protege é não escrever o dado.

## Como se enquadra isto no RGPD

O que se segue é a posição do autor, fundamentada na página Legal com os acórdãos e as diretrizes em que se apoia. Não é uma decisão: nenhum tribunal nem autoridade se pronunciou sobre esta rede.

- **Minimização dos dados e proteção de dados desde a conceção.** A rede está feita para não precisar de dados pessoais, e o programa do nó não conserva endereços IP em disco.
- **Quem responde por cada coisa.** O autor entende que quem escreve um dado pessoal na rede decide esse tratamento e responde por ele. Quem mantém um nó conserva e entrega uma cópia do que foi publicado sem o escolher nem o conhecer, e responde pelo que decide: por isso pode deixar de mostrar um conteúdo no seu nó e pode publicar como o avisar.
- **Direito ao apagamento.** É onde estas redes se enquadram pior na norma, e a impossibilidade técnica não serve de desculpa. Aqui é atendido de três maneiras: não pedindo dados, deixando de mostrar (num nó ou em toda a rede) e apagando, com os limites acima referidos.

O que esta página **não** afirma: que exista uma decisão que declare esta rede conforme com o RGPD. As autoridades europeias desaconselham guardar dados pessoais em redes deste tipo; é essa a razão do pedido com que esta página começa.

## A quem te dirigires

- **Para exercer um direito sobre os teus dados, ou avisar de um conteúdo sem teres carteira:** a quem mantém o nó por onde acedes, se tiver publicado a sua declaração na página **Legal**; se não, ao autor.
- **Para pedir a retirada em toda a rede:** a partir da ficha do conteúdo, como se explica acima.
- **Para escrever ao autor:** pelo [repositório do projeto no GitHub](https://github.com/oegea/webchain) (é público: não ponhas lá o dado) ou por correio eletrónico para [imoriol@duck.com](mailto:imoriol@duck.com).

**Seguinte:** [Guia para programadores](20-desarrolladores.md)

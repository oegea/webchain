# Primeiros passos

**Para quem é:** para quem quer usar a rede pela primeira vez: criar uma carteira, obter tokens, usar uma aplicação, enviar, colocar stake, cobrar o rendimento e votar.

**O que convém ter lido antes:** [Segurança prática](04-seguridad-practica.md). Para colocar stake e votar, também [Como se obtêm os tokens](03-como-se-obtienen.md).

Os nomes em **negrito** são os que aparecem no site em português quando esta página foi escrita. O site muda com o tempo (os seus textos também são aprovados por votação), pelo que algum botão pode ter outro nome quando leres isto; o percurso é o mesmo.

## Aonde ir

O site da rede está em **{{site:url}}**. Se estás a ler isto dentro desse site, já lá estás: é o endereço web que vês na barra do navegador.

Esse é o endereço web de um nó. Há outros, e qualquer um deles mostra o mesmo site e os mesmos dados (salvo o que cada um tenha decidido não mostrar no seu).

Não é preciso instalar nada. Em cima verás o menu **Início · Apps · Nomes · Livro · Rede**.

Podes ver sem carteira: abrir aplicações, consultar o **Livro**, ver os validadores em **Rede**. A carteira é precisa quando quiseres que alguma coisa fique anotada.

## 1. Criar uma carteira

1. Em **Início**, carrega em **Criar a minha carteira · 1 minuto**.
2. **A tua frase de recuperação.** Aparecem 24 palavras. Anota-as em papel, por ordem. Marca **Já as anotei. Sei que ninguém legítimo mas vai pedir, nunca.** e carrega em **Já as tenho**.
3. **Vamos confirmar que as tens.** O site pede-te duas das palavras, pelo seu número. Escreve-as e carrega em **Verificar**.
4. **Cria a tua palavra-passe mestra.** Escreve-a duas vezes (mínimo de 8 caracteres). Nesse mesmo ecrã aparecem três símbolos: é o teu **selo**. Memoriza-os: vão aparecer sempre que o site te pedir a palavra-passe.
5. **A tua carteira está pronta.** Vês o teu endereço: um texto que começa por `w`. Carrega em **Começar**.

Se já tens uma carteira desta rede, no primeiro passo carrega em **Já tenho uma** e escolhe como trazê-la: **As minhas 24 palavras de recuperação**, **Uma chave privada**, **Um ficheiro de cópia (.json)** ou **Um Ledger (Nano S Plus)**.

## 2. Obter os teus primeiros tokens

Uma carteira acabada de criar está vazia. O token não se vende: dá-se gratuitamente. Há duas maneiras de conseguir os primeiros.

**Pedi-los à rede.** É gratuito e sem condições: não custa comissão, não há nada para preencher e não se espera nada em troca.

1. Em **Início**, procura a caixa **Pedir tokens**. Diz quanto a rede entrega e de quanto em quanto tempo (neste momento, {{tokens:handoutAmount}} a cada {{param:handoutHours}} horas, no máximo, entre todas as carteiras). Se acabaste de criar a tua primeira carteira, o site propõe-to aí mesmo, no ecrã **A tua carteira está pronta**.
2. Carrega em **Pedir tokens**. O pedido é assinado pela tua carteira.
3. Em poucos segundos verás o aviso do que recebeste, o saldo em **A tua carteira** e o movimento em **A tua atividade**.

A rede faz uma entrega por intervalo para todas as carteiras, e fica com ela o primeiro pedido que chega. Se o botão estiver desativado, a caixa diz porquê: a entrega deste intervalo já foi feita (e a partir de quando se pode voltar a pedir), ou o fundo de entregas não tem tokens suficientes. Se a quantidade que a rede entrega for 0, a caixa não aparece: o site diz-te **A tua carteira está vazia.** e propõe-te **Ver o meu endereço**. Como funciona está em [O token](02-el-token.md).

**Que tos envie alguém que já os tenha.**

1. Em **Início**, na caixa **A tua carteira**, carrega em **Receber**.
2. Copia o endereço que aparece. É público: não dá acesso a nada.
3. Dá-o a quem te for enviar tokens. Quando chegarem, verás o saldo em **A tua carteira** e o movimento em **A tua atividade**.

Tem em conta:

- **Quem te envia tokens sabe que esse endereço é teu**, e tudo o que esse endereço fizer é público. Se isso te importa, recebe com uma carteira e usa depois outra.
- **Sem tokens** podes fazer tudo o que não precisa deles: abrir aplicações e consultar o **Livro** e a **Rede**.

**Se te enviarem tokens com uma restrição**, não chegam ao teu saldo: aparecem em **Cedências pendentes**, com a condição, o prazo e os botões **Aceitar** e **Recusar**. Lê a condição e o prazo antes de aceitar. Para aceitar precisas de algum saldo livre, porque é uma operação e paga comissão.

## 3. Usar uma aplicação

1. Vai a **Apps** e abre uma. Também podes escrever o nome dela no campo de pesquisa de **Início**. Ler não precisa de carteira nem de tokens.
2. Quando fizeres algo que a aplicação tenha de guardar (deixar uma mensagem, responder a um inquérito), abre-se uma janela. Essa janela é da rede, não da aplicação, e traz o teu **selo**. Mostra-te a que aplicação se destina a operação, o que vais assinar, com que dados e quanto consome. Se houver um pagamento, aparece em destaque.
3. Escolhe a carteira, escreve a tua palavra-passe e carrega em **Assinar** (ou **Pagar e assinar**). Se não quiseres, **Não assinar**.
4. Em poucos segundos fica anotado e a aplicação mostra-o.

O que escreves numa aplicação é público. E nunca escrevas a tua palavra-passe nem as tuas 24 palavras dentro de uma aplicação: o único ecrã que as pede é o da rede, o que traz o teu selo.

## 4. Enviar tokens

1. Em **A tua carteira**, carrega em **Enviar**.
2. Em **Para**, cola o endereço de destino (começa por `w` e tem 65 caracteres).
3. Em **Quantia**, escreve quanto. As casas decimais escrevem-se com ponto ou com vírgula (1.5 ou 1,5). Não ponhas separador de milhares: tanto «1.000» como «1,000» são lidos como 1. (Esta documentação escreve «1.000 tokens» com ponto de milhar, como é costume em espanhol; no campo, escreve 1000.)
4. Carrega em **Rever**. O site mostra-te um resumo sob o título **Está tudo certo?**
5. Verifica o endereço e a quantia, e carrega em **Enviar agora**.

Os envios são definitivos.

Para enviares com uma restrição, marca **Aplicar restrições** nesse mesmo formulário e escolhe a condição (**Não pode ser transferido** ou **Obrigado a stake**) e os dias.

### Quanto saldo livre é preciso

Cada operação consome uma comissão, que as definições fixam e que tem três partes: uma base fixa, a computação que gasta e o que ocupa no livro. Por isso uma operação grande custa mais do que uma pequena; as desta tabela são pequenas. Mas, para a poderes assinar, tens de ter livre o máximo que essa operação poderia chegar a consumir, mesmo que depois consuma muito menos e a diferença te seja devolvida. Com as definições de hoje:

| Para | Tens de ter livres | O que costuma consumir |
| --- | --- | --- |
| Enviar tokens | {{maxfee:transfer}} | na ordem de {{fee:1000}} |
| Colocar ou recuperar stake, cobrar o rendimento, aceitar uma cedência | {{maxfee:stake}} | na ordem de {{fee:1000}} |
| Pedir tokens | nada | nada: não paga comissão |
| Propor ou votar | {{maxfee:vote}} | um pouco mais |
| Assinar uma operação de uma aplicação | {{maxfee:app}} | na ordem de {{fee:300}} |

Sem essa margem a operação não entra. Por isso convém nunca deixar a carteira a zero nem colocar tudo como stake. Ao enviar ou ao colocar stake, o site já conta com essa margem: não te deixa passar do teu saldo menos o que é preciso ter livre para essa operação, e o que não chega a ser consumido fica na tua carteira. A janela de assinatura de uma aplicação mostra-te esse máximo («nunca mais de…»); nas operações do próprio site só verás a comissão aproximada. Como se calcula está em [Como funciona](11-como-funciona.md).

## 5. Colocar stake

Não é preciso para usar a rede. Serve para apoiar um nó e para votar; enquanto o nó validar, além disso rende.

1. Vai a **Rede**. No separador **Validadores** há um cartão por cada nó.
2. Escolhe um nó. Colocar stake nele é confiar em quem o mantém: se esse nó fizer batota, perdes uma parte (neste momento, {{param:slashPct}} %). O que ver no cartão: se **valida** (ou **falta-lhe stake**), se aparece como **não está a assinar**, e **quem o apoia**. A página **Legal** mostra, se tiver sido publicada, a declaração de quem mantém o nó por onde entras.
3. Carrega em **Colocar stake**, escreve a quantia (segundo as regras atuais, 1 token no mínimo) e confirma.

A partir desse momento esses tokens votam, e rendem enquanto o nó validar e assinar. Em **Início**, a caixa **A tua carteira** resume-os numa linha; o detalhe, nó a nó, está na página das carteiras (botão **Ver todas as minhas carteiras**), na secção **Detalhe** da carteira em uso.

**Para recuperares o teu stake**, no nó carrega em **Retirar** (é assim que se chama o botão). A quantia deixa de contar de imediato. Há um prazo de espera, que hoje é de {{param:unstakeDays}} dias. Se esse prazo for maior do que zero, depois de passar aparece como **já disponível** em **O teu stake à espera de retirada** e levanta-la com **Levantar o disponível**; se for zero, volta ao teu saldo de imediato.

**Para mudares de nó sem tirar o stake**, usa **Mover o meu stake para outro nó**.

## 6. Cobrar o rendimento

O rendimento acumula-se em teu nome, mas não passa sozinho para o teu saldo.

1. Em **Início**, na caixa **A tua carteira**, carrega em **Ver todas as minhas carteiras** e procura **Rendimento por cobrar**.
2. Carrega em **Cobrar**. Assina-se ao carregar, sem passo intermédio: uma operação, com a sua comissão, por cada nó em que tenhas rendimento pendente.

Também é cobrado automaticamente sempre que colocas mais, recuperas ou moves esse stake. Cobrar o rendimento é uma operação e consome a sua comissão, pelo que não compensa fazê-lo por quantias minúsculas.

## 7. Votar

Só vota quem tem stake.

1. Vai a **Rede → Governação**. Se houver propostas à espera do teu voto, **Início** avisa-te com o botão **Rever e votar**.
2. Cada proposta diz o que muda, quem a apresentou, quanto stake há a favor e contra, e até quando se pode votar.
3. Carrega em **Votar a favor** ou **Votar contra**.
4. Nas propostas de maior alcance, ou se o teu voto for o que decide, o site mostra-te antes que percentagem ficaria a favor e avisa-te de que a alteração seria aplicada nesse mesmo momento; confirmas com **Assinar o meu voto**. Nas restantes, o voto é assinado ao carregar.

O teu voto é público e fica no livro. Podes mudá-lo enquanto a proposta continuar aberta. Votar não cria tokens.

Os pedidos para retirar um conteúdo da rede são votados da mesma maneira, em **Rede → Retiradas**. (Neles, o depósito de quem fez o pedido é repartido pelos primeiros vinte que votam, seja qual for o seu voto, incluindo quem o fez, se tiver stake.)

## Se quiseres ir um passo mais além

- **Ver as tuas carteiras, guardar uma cópia ou usar um Ledger:** carrega na tua carteira, em cima, para abrir a página **As tuas carteiras**. Aí estão **Cópia de segurança → Exportar cópia cifrada** e **Usar um Ledger**.
- **Publicar uma aplicação:** [Guia para programadores](20-desarrolladores.md).
- **Compreender o que está por trás:** [Porque existe e o que defende](10-valores.md) e [Como funciona](11-como-funciona.md).

## Contacto

O autor é Oriol Egea. E-mail: `imoriol@duck.com`. Repositório: `https://github.com/oegea/webchain`.

**Seguinte:** [Porque existe e o que defende](10-valores.md)

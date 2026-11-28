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

Uma carteira acabada de criar está vazia. O site diz-to (**A tua carteira está vazia.**) e oferece-te **Ver o meu endereço**.

1. Em **Início**, na caixa **A tua carteira**, carrega em **Receber**.
2. Copia o endereço que aparece. É público: não dá acesso a nada.
3. Envia-o a alguém que tenha tokens e queira ceder-te alguns. No arranque da rede, na prática, é o autor.

O autor não vende tokens. A rede começa com pouco uso, aberta a conhecidos; quem a quiser experimentar pode escrever-lhe, e ele decide caso a caso se lhe dá uma quantidade pequena e livre, sem pedir nada em troca. Para lha pedires, escreve para `imoriol@duck.com` ou em `https://github.com/oegea/webchain` com o teu endereço. Não é preciso mais nada. Tem em conta três coisas:

- **É uma pessoa, não um serviço.** Não há um prazo de resposta nem uma quantidade fixa. Com muito poucos tokens fazem-se muitas operações; convém dizeres para que os queres (experimentar, publicar uma aplicação).
- **Ao pedi-los ligas a tua identidade ao teu endereço.** Quem receber o teu e-mail ficará a saber que esse endereço é teu; se escreveres no GitHub, ficará a sabê-lo qualquer pessoa. E tudo o que esse endereço fizer é público. Se isso te importa, escreve a partir de um contacto que não te identifique, ou pede com uma carteira e usa depois outra.
- **Enquanto esperas** podes fazer tudo o que não precisa de tokens: abrir aplicações e consultar o **Livro** e a **Rede**.

Quando chegarem, verás o saldo em **A tua carteira** e o movimento em **A tua atividade**.

**Se te enviarem tokens com uma restrição**, não chegam ao teu saldo: aparecem em **Ofertas pendentes**, com o que te oferecem e os botões **Aceitar** e **Recusar**. Lê a condição e o prazo antes de aceitar. Para aceitar precisas de algum saldo livre, porque é uma operação e paga comissão.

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

Cada operação consome a comissão fixada pelas definições. Mas, para a poderes assinar, tens de ter livre o máximo que essa operação poderia chegar a consumir, mesmo que depois consuma muito menos e a diferença te seja devolvida. Com as definições de hoje:

| Para | Tens de ter livres | O que costuma consumir |
| --- | --- | --- |
| Enviar tokens | {{maxfee:transfer}} | na ordem de {{fee:1000}} |
| Colocar ou recuperar stake, cobrar o rendimento, aceitar uma oferta | {{maxfee:stake}} | na ordem de {{fee:1000}} |
| Propor ou votar | {{maxfee:vote}} | um pouco mais |
| Assinar uma operação de uma aplicação | {{maxfee:app}} | na ordem de {{fee:300}} |

Sem essa margem a operação não entra. Por isso convém nunca deixar a carteira a zero nem colocar tudo como stake. A janela de assinatura de uma aplicação mostra-te esse máximo («nunca mais de…»); nas operações do próprio site só verás a comissão aproximada. Como se calcula está em [Como funciona](11-como-funciona.md).

## 5. Colocar stake

Não é preciso para usar a rede. Serve para apoiar um nó e para votar; enquanto o nó validar, além disso rende.

1. Vai a **Rede**. No separador **Validadores** há um cartão por cada nó.
2. Escolhe um nó. Colocar stake nele é confiar em quem o mantém: se esse nó fizer batota, perdes uma parte (neste momento, {{param:slashPct}} %). O que ver no cartão: se **valida** (ou **falta-lhe stake**), se aparece como **não está a assinar**, e **quem o apoia**. A página **Legal** mostra, se tiver sido publicada, a declaração de quem mantém o nó por onde entras.
3. Carrega em **Colocar stake**, escreve a quantia (segundo as regras atuais, 1 token no mínimo) e confirma.

A partir desse momento esses tokens votam, e rendem enquanto o nó validar e assinar. Em **Início** aparecem na secção **O teu stake**.

**Para recuperares o teu stake**, no nó carrega em **Retirar** (é assim que se chama o botão). A quantia deixa de contar de imediato. Há um prazo de espera, que hoje é de {{param:unstakeDays}} dias. Se esse prazo for maior do que zero, depois de passar aparece como **já disponível** em **O teu stake à espera de retirada** e levanta-la com **Levantar o disponível**; se for zero, volta ao teu saldo de imediato.

**Para mudares de nó sem tirar o stake**, usa **Mover o meu stake para outro nó**.

## 6. Cobrar o rendimento

O rendimento acumula-se em teu nome, mas não passa sozinho para o teu saldo.

1. Em **Início**, por baixo de **A tua carteira**, procura **Rendimento por cobrar**.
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

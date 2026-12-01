# O site, a assinatura e a API

**Para quem é:** para quem vai escrever a página de uma aplicação, publicá-la, ou falar com um nó a partir de um programa.

**O que convém ter lido antes:** [O modelo](20-desarrolladores.md) e [A lógica](21-la-logica.md).

## O ambiente em que corre a tua página

A página escreve-se como qualquer outra, à mão ou com o framework que preferires, desde que o resultado sejam ficheiros estáticos. O que muda é o ambiente: a rede restringe-o de propósito para que uma aplicação não possa prejudicar quem a visita nem as outras.

- **É servida dentro de um caminho** (`nodo/tu-app/`), não na raiz. Liga os teus ficheiros com caminhos relativos (`./style.css`). Um caminho que comece por `/` aponta para o nó, não para a tua aplicação.
- **O navegador executa-a isolada**, como se viesse de uma origem diferente. Por isso **não tem `localStorage` nem cookies**: é o que impede que uma aplicação leia as carteiras ou os dados de outra. O que tiver de ser lembrado entre visitas vai para o armazém da rede.
- **Só pode fazer pedidos ao nó que a serve.** Não pode carregar scripts, tipos de letra nem imagens de outros servidores, nem fazer-lhes pedidos. Põe na pasta tudo o que usares. Um `fetch` a um ficheiro teu que não existe não dá um 404: rejeita com `TypeError`. O que o isolamento **não** impede: ligar para outro site ou abri-lo, ou enviar-lhe um formulário (e, com isso, passar-lhe dados). Não é, portanto, uma garantia de que uma aplicação não consiga levar dados para fora.
- **Não pode ser incorporada numa moldura** de outra página.
- Um caminho sem extensão que não exista como ficheiro devolve `index.html`, pelo que as aplicações de uma só página com caminhos próprios funcionam. Atenção ao Safari: como a página corre isolada, não deixa mudar o **caminho** com `history.pushState` ou `replaceState` (lança `SecurityError`); mudar só o `#fragmento` ou os parâmetros `?…` funciona. Usa rotas com `#`, ou apanha o erro e navega a sério com `location.assign(caminho)`.

## A biblioteca cliente

Cada nó serve uma biblioteca pequena em `/_/client.js`. Não é preciso incluí-la na tua pasta.

```js
import * as wc from '/_/client.js';
```

| Chamada | O que faz |
| --- | --- |
| `wc.get(key, store?)` | Lê uma chave do armazém da tua aplicação. Devolve o valor, ou `null` se não existir. |
| `wc.list(prefix, store?, limit?)` | Devolve `[{ key, value }]` com as entradas cuja chave começa pelo prefixo, por ordem alfabética. Por predefinição, 200; no máximo, 1.000. |
| `wc.request(method, args, { value })` | Pede à carteira de quem visita que assine uma operação da tua lógica, com um pagamento em anexo opcional. Devolve o recibo. |
| `wc.requestAll(ops)` | Pede para assinar várias operações de uma vez: uma só janela e uma só palavra-passe, com todas à vista e o que consomem no total (até 512). `ops` é uma lista de `{ method, args, value }`; são enviadas por essa ordem. Devolve `{ from, receipts, error }`: os recibos das confirmadas, na sua posição, e o motivo se parou antes de terminar. |
| `wc.account()` | Pede à pessoa que indique que carteira usa. Devolve `{ address }`. Não assina nada nem custa nada. |
| `wc.tokens(2.5)` | Converte tokens em unidades mínimas: `2500000`. |
| `wc.UNIT` | `1000000`: unidades por token. |
| `wc.balance(account?)` | O saldo, em unidades, de uma carteira ou de uma aplicação. Sem argumento, o da tua aplicação. |
| `wc.info()` | `{ service, store, name }`: o identificador da tua aplicação, o do seu armazém e o nome com que foi aberta. |
| `wc.status()` | O estado da rede: altura, token, definições em vigor (`params`), comissão máxima de uma operação de aplicação sem contar o seu tamanho (`maxFee`) e as comissões máximas e o preço por KB que o nó aplica (`fees`). |

Para ler outro armazém, passa-o como segundo argumento. O da própria rede chama-se `'root'`: `wc.get('params', 'root')`.

### Ler

```js
import * as wc from '/_/client.js';

const total = await wc.get('total');          // one value (undefined → null if it does not exist)
const posts = await wc.list('post:');         // [{ key, value }, ...] every key starting with "post:", in key order
const some  = await wc.list('post:', undefined, 20);   // at most 20 (default 200, maximum 1000)
```

Ler não passa pelos validadores: a página pergunta ao nó que a serve e este responde com o que tem. É imediato, não consome tokens e não é precisa carteira.

`wc.get` devolve `null` tanto se a chave não existir como se o dado estiver retirado. Ler o armazém de uma aplicação retirada lança um erro com `code: 'hidden'`.

**O que lês foi escrito por desconhecidos: nunca o metas em `innerHTML`.** Usa `textContent`.

**A rede não avisa quando um dado muda.** Não há ligações abertas nem subscrições. A forma simples de manter a vista atualizada é perguntar de poucos em poucos segundos pela altura da rede e voltar a ler só quando avança:

```js
let seen = 0;
setInterval(async () => {
  const { height } = await wc.status();
  if (height !== seen) { seen = height; render(); }
}, 4000);
```

## Como é que uma aplicação pede para assinar

```js
button.onclick = async () => {                   // must start from a click: it opens a window
  try {
    const receipt = await wc.request('post', { text: field.value });
    if (!receipt.ok) return alert(receipt.error);       // your logic said no: fail('...') text arrives here
    console.log(receipt.result.n, receipt.from);        // what your function returned, and who signed
  } catch (e) {
    if (e.code === 'cancelled') return;                 // the user closed the window
    if (e.code === 'popup_blocked') alert('Allow pop-ups for this site.');
  }
};
```

O que acontece por dentro:

1. `wc.request` abre uma **janela da carteira**. Essa janela é do nó, não da tua aplicação: a tua página não pode ver nem tocar no que está lá dentro.
2. A janela mostra **a que aplicação se dirige** a operação (com o seu identificador, que não pode ser falsificado; não consegue saber que página a abriu), que operação é, com que dados, o pagamento em anexo, se o houver, e a comissão aproximada e máxima dessa operação, com o seu tamanho incluído.
3. A pessoa escolhe com que carteira assina e escreve a sua palavra-passe; nesta janela é sempre pedida (com uma carteira de Ledger, confirma no aparelho). A tua página nunca vê a chave.
4. A operação é enviada. Quando o bloco é definitivo, a janela fecha-se e `wc.request` devolve o recibo.

Quatro coisas a ter em conta:

- **Tem de ser chamada a partir de um clique.** Os navegadores bloqueiam as janelas que se abrem sozinhas. Se, antes de chamares `wc.request`, esperares por outra coisa, pode falhar com `popup_blocked`.
- **Uma aplicação só pode pedir operações de aplicações**, não da própria rede. Não pode pedir que alguém envie tokens, coloque stake ou vote: a janela rejeita-o com `root_not_allowed`. Se quiseres cobrar, pede um pagamento em anexo para a tua própria aplicação.
- **Podes pedir uma operação de outra aplicação** com `wc.request(method, args, { service: 's…' })`. A janela mostrará essa outra aplicação como destino.
- **O nome da tua aplicação nessa janela** sai do teu `app.json` (ou, se não tiver título, de um nome que aponte para ela), e é mostrado entre aspas junto ao identificador.

### O recibo

`wc.request` devolve o recibo da operação, mais `from` (a carteira que assinou):

| Campo | O que é |
| --- | --- |
| `ok` | `true` se a lógica aceitou a operação |
| `result` | O que a tua função devolveu (só se `ok`) |
| `events` | Os avisos emitidos e os movimentos de tokens (só se `ok`) |
| `error`, `detail` | O motivo da rejeição (só se não `ok`) |
| `gas`, `fee`, `burned`, `tip` | A computação usada, a comissão cobrada, a parte destruída e a que foi para o proponente |
| `op` | Desde a versão 7 do protocolo: de quem é a operação (`from`, `service`, `method`, `nonce` e, se houve, `value`). Vai assinado com o bloco e conserva-se mesmo que a operação seja apagada |
| `from` | O endereço que assinou |

### Com um pagamento em anexo

```js
const receipt = await wc.request('join', { name: field.value }, { value: wc.tokens(2) });
if (!receipt.ok) return alert(receipt.error);           // rejected → nothing was charged
```

«Nothing was charged» refere-se ao pagamento: se a lógica rejeitar, o pagamento não é feito. A comissão da operação, essa, é cobrada.

`value` tem de ser um inteiro positivo, em unidades. Verifica-o antes de chamar: com `NaN` a biblioteca descarta-o e o pedido sai **sem pagamento**; com um decimal, a janela da carteira ignora o pedido. Usa `wc.tokens(…)`.

### Saber quem é o visitante

```js
const { address } = await wc.account();                  // the user picks a wallet; nothing is signed
const member = await wc.get('member:' + address);         // what does your app know about that wallet?
```

Serve para personalizar a vista. Não prova nada: qualquer pessoa pode dizer que é outra carteira.

### Mais de 1.000 entradas

`wc.list` devolve, no máximo, 1.000 entradas por chamada e não tem «página seguinte». Para percorrer mais, pede intervalos com prefixos mais longos: com chaves como `post:00001234`, o prefixo `post:00001` traz as entradas 1000 a 1999. É mais uma razão para preencher os números com zeros.

## Conteúdo retirado ou apagado

Quem tem stake pode votar que algo deixe de ser servido e, em casos graves, que seja apagado. O operador de um nó pode ainda bloquear conteúdo no seu nó. A tua aplicação tem de contar com isso:

- **Uma entrada retirada continua a aparecer nas listas** com a sua chave, com `hidden: true` e com o valor a `null`. Se o teu código partir do princípio de que todos os valores existem, vai falhar.

  ```js
  const posts = await wc.list('post:');
  list.replaceChildren(...posts.reverse().map(({ key, value, hidden }) => {
    const li = document.createElement('li');
    if (hidden) li.textContent = '(withdrawn by the validators)';
    else li.textContent = value.text;                               // textContent: no HTML is ever executed
    return li;
  }));
  ```

- **A retirada afeta o que os nós servem, não o que a tua lógica vê.** Para a lógica, o dado continua a existir: as contagens e as regras do tipo «já votaste» comportam-se da mesma maneira. O apagamento, esse, elimina-o.
- **Se a aplicação inteira for retirada**, os nós deixam de servir a sua página e o seu armazém (respondem com o código HTTP 451).
- **Uma aplicação apagada não pode voltar a ser publicada**, e as suas operações falham com `erased`. Os tokens que tivesse voltam para quem a publicou.

A melhor prevenção é que quem administra a aplicação possa apagar o que lá não deva estar, e que haja uma forma visível de o avisar.

## Publicar e atualizar

**A partir do site.** Com a tua carteira aberta, em **Apps**, arrasta a pasta (ou um `.zip`). O navegador empacota-a e, antes de te pedir a assinatura, mostra que ficheiros contém, se inclui lógica e quanto vai consumir. Para uma versão nova, larga a pasta na ficha da aplicação.

**A partir do terminal.**

```sh
# Any machine with Node 22.7 or later
npm install -g github:oegea/webchain

webchain wallet new deploy                 # a wallet just for publishing; prints its address
#   send it a few tokens from your own wallet, then:
webchain deploy ./my-app --from deploy --node https://your-node.example
#   → prints the app id (s1f…). Keep it.
webchain deploy ./my-app --from deploy --node https://your-node.example --update s1f…   # a new version
```

Para o automatizar (por exemplo, num sistema de integração contínua), a chave pode chegar na variável de ambiente `WEBCHAIN_KEY` em vez de estar num ficheiro. Usa para isso uma carteira dedicada com pouco saldo: um segredo num serviço externo é tão seguro quanto esse serviço.

O que é preciso saber:

- **Publicar é uma operação** (`deploy`), assinada pela tua carteira, que fica como titular. Só ela pode publicar versões novas.
- **O custo depende do tamanho comprimido**: neste momento, {{tokens:storagePerKb}} por KB, com um máximo de {{param:maxZipKb}} KB. Cada versão nova é paga por inteiro.
- **O identificador** da aplicação começa por `s` e sai da operação que a criou. O seu armazém principal começa por `d`.
- Assim que o bloco é definitivo, a aplicação responde em `nodo/<identificador>/` em todos os nós.
- Uma versão nova substitui a página e a lógica. **O armazém, o identificador, os nomes e o saldo mantêm-se.**
- Ao empacotar uma pasta a partir do terminal, omitem-se os ficheiros e as pastas cujo nome começa por ponto, e `node_modules`.

## Nomes e domínios

**Um nome** é um endereço curto: `nodo/mi-app/` em vez de `nodo/s1f…/`.

- Segundo as regras atuais, de 3 a 32 caracteres: letras minúsculas, números e hífenes, a começar por uma letra. Há nomes reservados (`root`, `www`, `api`, `admin`, `wallet`…).
- Aluga-se por dias (segundo as regras atuais, até 365 de uma vez), com renovação automática opcional. Se a renovação estiver ativada e houver saldo, renova-se sozinho pelo mesmo período; se não houver saldo, a renovação é desativada e o nome caduca.
- O preço por dia depende do comprimento. Hoje: {{tokens:nameShort}} os de 3 ou 4 caracteres, {{tokens:nameMid}} os de 5 a 7 e {{tokens:nameLong}} os de 8 ou mais.
- Um nome caducado fica livre, e outra pessoa pode alugá-lo e apontá-lo para outra aplicação. A tua continua acessível pelo seu identificador.

```sh
webchain name rent my-app --days 30 --auto
webchain name point my-app s1f…
```

**Um domínio próprio** (`shop.example.com`) pode abrir diretamente a tua aplicação. São três passos:

```sh
# 1. Rent it and point it at your app
webchain domain rent shop.example.com --days 30 --auto --target s1f… --from deploy

# 2. In your DNS provider
_webchain.shop.example.com   TXT     webchain=w3f9a…        (the wallet that rented it)
shop.example.com             CNAME   your-node.example

# 3. Check
webchain domain check shop.example.com
```

- A entrada TXT do DNS prova que o domínio é teu. Ao pedir a verificação (custa, neste momento, {{tokens:domainCheckFee}}), dois validadores consultam o DNS e registam no livro o que viram; com dois de acordo, fica verificado. Segundo as regras atuais, são precisos dois para que nenhum o possa falsificar sozinho (um, se a rede só tiver um validador).
- O CNAME encaminha os visitantes para um nó. **O domínio depende do nó para o qual o apontares**; o caminho na rede funciona em todos.
- O aluguer custa, neste momento, {{tokens:domainDay}} por dia.
- A tua aplicação não precisa de alterações: a biblioteca deteta que está num domínio próprio e sabe onde abrir a carteira.

## A API HTTP do nó

Tudo o que o site mostra sai daqui, em JSON e sem autenticação. A base é `https://<nodo>/_/api/`. Os montantes vão sempre em unidades mínimas. Os erros são códigos estáveis (`{ "error": "codigo", "detail": {…} }`), não frases.

### Leitura (GET)

| Caminho | Devolve |
| --- | --- |
| `status` | O estado da rede: identificador (`chain`), token, altura, validadores, versão de protocolo, fornecimento, **definições em vigor (`params`)**, comissão máxima de uma operação de aplicação sem contar o seu tamanho (`maxFee`), comissões (`fees`: `perKb`, o que paga cada KB de operação, 0 antes da versão 5 do protocolo; `app` e `root`, a comissão máxima sem tamanho de uma operação de aplicação e de uma da rede; `methods`, a de cada operação da rede que tem limite próprio), a última paragem (`halt`; está em curso se `halt.until` for posterior à hora atual), software do nó. |
| `supply` | Quanto existe, quanto está em stake, quanto foi criado e quanto foi destruído. |
| `account/<dirección>` | `{ address, balance, staked, nonce, next }`. `next` é o número que a operação seguinte dessa carteira tem de levar. Não valida o endereço: com qualquer texto responde 200 com zeros. |
| `stake?address=<dirección>` | O stake por nó, quem o colocou e, para esse endereço, o rendimento por cobrar. |
| `apps` | As aplicações publicadas, com a sua ficha. |
| `resolve/<nombre o identificador>` | `{ service, store }`: a que aplicação leva um nome. |
| `store/<almacén>?prefix=…&limit=…` | `{ items: [{ key, value }] }`. Limite por predefinição 200, máximo 1.000. Se a aplicação desse armazém estiver retirada, responde HTTP 451 com o erro `hidden`. |
| `store/<almacén>/<clave>` | `{ value }`; `{ value: null }` se não existir; `{ value: null, hidden: true }` se for uma entrada retirada. |
| `tx/<huella>` | Uma operação com o seu recibo e os tokens que moveu. |
| `block/<altura>` | Um bloco: quem o propôs, as suas operações e movimentos. |
| `blocks?limit=…&before=…` | Lista de blocos, do mais recente para o mais antigo. |
| `activity`, `activity?address=…`, `activity?service=…` | As últimas operações: de toda a rede, de uma carteira ou de uma aplicação. No máximo 50, sem paginação. |
| `ledger?account=…&limit=…&before=…` | Movimentos de tokens, de toda a rede ou de uma conta. |
| `domain/<dominio>` | Quem alugou um domínio e se está verificado. |
| `nodes` | Os nós que este conhece. |
| `hidden` | O que foi retirado: por votação e por decisão deste nó. |

```sh
curl https://your-node.example/_/api/status                         # the network right now
curl https://your-node.example/_/api/resolve/my-app                 # name → { service, store }
curl "https://your-node.example/_/api/store/d1f…?prefix=post:&limit=20"
curl https://your-node.example/_/api/store/d1f…/total               # one value
curl https://your-node.example/_/api/account/w3f9a…                 # balance, stake, next nonce
curl https://your-node.example/_/api/tx/9c1e…                       # an operation and its receipt
curl "https://your-node.example/_/api/activity?service=s1f…"        # the latest operations of an app
```

### Escrita (POST)

Só há um caminho de escrita: `POST /_/api/tx` com o corpo `{ "tx": { … } }`. Responde quando o bloco é definitivo, com a operação e o seu recibo. Se passarem 20 segundos sem ser confirmada, responde `{ hash, pending: true }`, e podes consultar depois `tx/<huella>`. Reenviar a mesma operação assinada não a duplica.

Uma operação tem esta forma:

```json
{
  "service": "s1f…",
  "method": "post",
  "args": { "text": "Hello" },
  "from": "w3f9a…",
  "nonce": 7,
  "sig": "…",
  "value": 2000000
}
```

- `from` é o endereço: um `w` seguido da chave pública (ed25519) em hexadecimal.
- `nonce` é o valor `next` devolvido por `account/<dirección>`. Evita que uma operação possa ser repetida.
- `value` é opcional: o pagamento em anexo, em unidades.
- `sig` é a assinatura ed25519, em hexadecimal, do texto canónico de `{ chain, service, method, args, from, nonce, value }`, em que `chain` é o identificador da rede devolvido por `status`. «Canónico» significa JSON com as chaves de cada objeto por ordem alfabética e sem espaços.

Não é preciso implementá-lo à mão. A mesma biblioteca funciona em Node:

```js
// From Node (a bot, a script, a server): the same library, signing with a key you hold.
import * as wc from 'webchain/src/client.js';

const node = wc.connect('https://your-node.example');
const wallet = await wc.walletFromSecret(process.env.WEBCHAIN_KEY);
const out = await node.call(wallet, 's1f…', 'post', { text: 'Hello from a script' });
console.log(out.receipt.ok, out.receipt.result);
```

(Este fragmento é o do guia do site. Não faz parte dos testes automáticos tal como está; a bateria do projeto usa essas mesmas funções.)

A partir do Node, passa sempre o armazém a `node.get` e `node.list`: sem ele leem o armazém `root`, não o da tua aplicação.

A partir do terminal, `webchain call <identificador> <operación> '<json>'` faz o mesmo.

### Erros ao enviar

Estes são devolvidos pelo nó sem que a operação chegue a entrar num bloco (não é cobrado nada):

| Código | O que significa |
| --- | --- |
| `bad_tx` | A operação está mal formada: por exemplo, o nome da operação não começa por minúscula. (Os campos que não lhe pertencem são descartados.) |
| `bad_json` | O corpo do pedido não é JSON válido. |
| `blob_too_big`, `blob_mismatch` | O zip ultrapassa o tamanho máximo, ou não coincide com o hash e o tamanho assinados. |
| `bad_signature` | A assinatura não corresponde. |
| `bad_nonce` | Chegou fora de ordem. Volta a ler `next` e tenta de novo. |
| `cannot_pay_fee` | Não há saldo livre para o que a operação pode chegar a consumir. `detail.need` é tudo o que é preciso ter: o pior caso da comissão, o tamanho da operação, o alojamento do zip se o trouxer, o pagamento em anexo e o que precisam as tuas outras operações em espera nesse nó. |
| `tx_too_big` | A operação, com os seus dados e a sua assinatura, ultrapassa o máximo: 32.768 bytes sem contar o zip (antes da versão 5 do protocolo, 32.768 caracteres). |
| `too_many_pending` | Essa carteira tem demasiadas operações em espera (HTTP 429). |
| `too_slow` | Uma operação anterior dessa aplicação demorou demasiado neste nó; as seguintes esperam uns minutos (HTTP 429). (A operação lenta não recebe este erro: fica em `pending`.) |
| `queue_full` | A fila do nó está cheia (HTTP 503). |
| `body_too_big` (HTTP 413), `bad_request`, `not_found` (404) | O pedido é demasiado grande, está mal construído ou pede algo que não existe. |
| `slow_down` | Demasiados pedidos seguidos a partir da tua ligação (HTTP 429). Espera uns segundos. |

E estes chegam no recibo, com `ok: false` (a operação entrou num bloco e pagou a sua comissão):

| Código | O que significa |
| --- | --- |
| o texto ou código do teu `fail(...)` | A tua lógica rejeitou-a. |
| `out_of_gas` | Esgotou a computação: pelo que fez, pelo que guardou ou, desde a versão 5 do protocolo, pelo que tentava devolver (o resultado, ou o detalhe de um erro, também consomem). Reparte o trabalho por operações mais pequenas e devolve menos. |
| `out_of_memory`, ou o texto `out of memory` | Usou demasiada memória (o interpretador cresceu acima de 64 MB, ou uma única reserva passou de 1 MB). |
| `unsupported keyword: export` (ou outro erro de sintaxe) | Há na lógica um `export` que não é `export function` no início da linha, ou um `import`. Falham todas as operações. |
| `no_method` | A tua lógica não tem essa operação (ou não está exportada como `export function`). |
| `no_service`, `no_logic` | A aplicação não existe, ou não tem lógica. |
| `insufficient_funds` | A tua aplicação quis pagar mais do que tem (ou, raramente, o saldo para o pagamento em anexo foi gasto antes no mesmo bloco). |
| `value_too_big`, `bad_key`, `bad_result`, `too_many_events` | Um valor, uma chave, o resultado ou os avisos saem dos limites. |
| `foreign_store` | A tua lógica quis escrever num armazém que não é seu, ou ler um que não é seu nem `root`. |
| `reserved_event`, `bad_amount`, `bad_recipient` | Um aviso do tipo `move`, ou um `pay` com um montante ou um destino inválidos. |
| `async_logic` | A função devolveu uma promessa. |
| `halted` | A rede está numa paragem de emergência e, de momento, não admite operações. |
| `erased` | A aplicação foi apagada por votação. |

**Seguinte:** [Um exemplo completo, erros frequentes e lista de verificação](23-ejemplo-y-buenas-practicas.md)

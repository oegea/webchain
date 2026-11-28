# A lógica: o código que os validadores executam

**Para quem é:** para quem vai escrever o `logic.js` de uma aplicação.

**O que convém ter lido antes:** [O modelo](20-desarrolladores.md).

Quase todas as regras desta página decorrem de uma única exigência: **todos os validadores têm de obter exatamente o mesmo resultado, cada um por si**. Por isso a lógica corre num interpretador fechado, sem rede, sem relógio próprio e sem acaso real. A secção «Determinismo» explica-o em pormenor.

## O que é uma operação da tua lógica

Cada `export function` do teu `logic.js` é uma operação que pode ser pedida de fora pelo nome.

```js
// logic.js
export function post({ text }) {
  if (typeof text !== 'string' || !text.trim()) fail('Write something.');   // rejected: nothing is saved
  if (text.length > 500) fail('Too long (max 500).');
  const n = (db.get('posts') ?? 0) + 1;
  db.set('posts', n);
  db.set('post:' + String(n).padStart(8, '0'), { text: text.trim(), by: ctx.sender, time: ctx.time });
  return { n };
}
```

(Este exemplo é do guia do site e é executado nos testes do projeto.)

As regras de forma, fixadas pelo programa:

- Tem de ser uma **declaração** `export function nombre(...)` no início de uma linha, sem indentação.
- O nome começa por uma letra **minúscula** e só leva letras, números e `_` (até 64 caracteres). Uma operação cujo nome não cumpra isso (ou comece por `_`) não pode ser pedida de fora: o nó rejeita o pedido com `bad_tx`.
- Recebe **um único argumento**: o objeto de dados enviado por quem assina. É sempre um objeto, nunca uma lista.
- O que devolve viaja de volta no recibo e fica no livro. Tem de poder escrever-se como JSON e ocupar, no máximo, 16 KB; e desde a versão 5 do protocolo consome computação, uma unidade por byte, pelo que não cabem mais bytes do que as unidades de computação que restarem à operação (o limite é, neste momento, de {{param:gasLimit}}). Devolve identificadores e números, e deixa que a página leia os dados.
- É **síncrona**. Se devolver uma promessa, a operação falha com `async_logic`. Não há nada por que esperar: tudo o que a função pode consultar já está disponível.
- As funções sem `export` são auxiliares.
- Com uma pasta `logic/`, os ficheiros são unidos uns a seguir aos outros por ordem alfabética e partilham tudo.
- O código que estiver fora das funções é executado por inteiro em cada operação: não guardes aí nada que tenha de durar. Entre uma operação e a seguinte só persiste o armazém.

**Aviso: um `export` mal colocado estraga a aplicação inteira, e publicar não avisa.** O único `export` admitido é `export function nombre(…)` no início de uma linha. Com `export const`, `export async function`, `export default` ou um `export function` com indentação, **todas** as operações falham com `unsupported keyword: export`; com um `import`, com `could not load module`. Com `export { a }` ou `export function* a()` a operação dá `no_method`. E uma linha `export function x` dentro de um comentário de bloco ou de um texto fica registada como uma operação que não existe (ao pedi-la, falha com `'x' is not defined`). O zip é publicado sem erro e é cobrado. **Testa sempre uma operação depois de publicar.**

**Não declares no nível superior nada que se chame `ctx`, `db`, `fail`, `pay`, `balanceOf` ou `emit`.** Consoante o caso, substitui em silêncio o que a rede dá ou estraga todas as operações (`redeclaration of 'ctx'`).

## O que tens à mão

Dentro da lógica não se importa nada. O interpretador dá-te um objeto `ctx`, um objeto `db` e quatro funções.

### `ctx`: os dados da operação

| Campo | O que é |
| --- | --- |
| `ctx.sender` | O endereço da carteira que assinou. É calculado pela rede a partir da assinatura: não pode ser falsificado. |
| `ctx.value` | O pagamento em anexo à operação, em unidades mínimas. `0` se não houver pagamento. |
| `ctx.owner` | O endereço da carteira que publicou a aplicação. |
| `ctx.time` | A hora do bloco, em milissegundos. Igual em todos os validadores. |
| `ctx.height` | O número do bloco. |
| `ctx.tx` | O hash da operação: 64 caracteres, único. Serve de identificador se não quiseres manter um contador. |
| `ctx.service` | O identificador da tua aplicação (começa por `s`). |
| `ctx.store` | O identificador do seu armazém principal (começa por `d`). |
| `ctx.stores` | Todos os armazéns em que a tua aplicação pode escrever. |
| `ctx.proposer` | O endereço do validador que propôs o bloco. |
| `ctx.seed` | A semente de `Math.random()` para esta operação. |
| `ctx.protocol` | A versão de protocolo em vigor. |

`ctx` é só de leitura.

Os montantes vão **sempre em unidades mínimas**: 1 token = 1.000.000 unidades. Faz parte do mecanismo.

### `db`: o armazém

```js
db.get(key)          // o valor guardado, ou undefined se não existir
db.set(key, value)   // guarda um valor (qualquer coisa que se possa escrever como JSON)
db.del(key)          // apaga a chave
```

- Uma chave é um texto de 1 a 256 caracteres.
- Um valor ocupa, no máximo, 64 KB, já escrito como JSON (na prática, o limite de computação impõe-se antes).
- **Não há forma de listar chaves a partir da lógica.** O que precisares de percorrer, guarda-o com um contador (`post:00000001`, `post:00000002`…) e mantém a contagem noutra chave.
- As três admitem um último argumento opcional com o identificador de outro armazém: `db.get(key, store)`. Só podes ler os teus armazéns e `'root'`; o de outra aplicação dá `foreign_store`.

- `db.set(clave, undefined)` apaga a chave; `db.set(clave, null)` guarda `null`. Se o argumento do armazém chegar como `undefined`, escreve-se no armazém principal sem erro.

### Como depurar

- **Não há `console.log`** nem nenhuma saída própria: o interpretador não oferece nada além do que está nesta página.
- **Um erro que não seja um `fail`** (uma variável que não existe, uma falha de sintaxe) também rejeita a operação, e o seu texto chega em `receipt.error`. É a primeira pista.
- **Para ver um valor intermédio**, devolve-o no resultado ou deixa-o num aviso com `emit('debug', { … })`: ambos chegam no recibo **se a operação terminar bem**. Se falhar, o recibo só traz o erro: para tirar um valor de uma operação que falha, passa-o na própria falha, `fail('debug', { valor })`, e chega em `receipt.detail` (se for pequeno: desde a versão 5 do protocolo o erro e o seu detalhe também consomem computação, e se não restar o suficiente a operação falha com `out_of_gas` e o detalhe perde-se).
- **Para chamar uma operação sem página**: `webchain call <identificador> <operación> '<datos en JSON>'` imprime o resultado, ou apenas o código do erro se a operação for rejeitada (não o `detail`, nem os avisos: esses veem-se no Livro ou no caminho `tx/<huella>` da API). É preciso publicar antes; não há forma de executar a lógica sem a publicar. `webchain call` não pode anexar um pagamento: `ctx.value` só se testa a partir da página ou de um guião.
- **Cada operação fica no Livro** do site, com o seu recibo.

### `fail(mensaje)`

Rejeita a operação. A função para, **nada do que tivesse escrito é guardado**, e o texto chega à página em `receipt.error`.

`fail` é uma exceção corrente de JavaScript. Se a envolveres num `try { … } catch {}`, a operação continua e pode terminar bem. O mesmo acontece com os erros `foreign_store` e `bad_key`. Não captures o que não tenciones tratar.

```js
if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
```

Podes passar uma frase, como acima, ou um código estável com dados: `fail('too_long', { max: 500 })`. Se o primeiro argumento for um identificador em minúsculas (letras, números e `_`), chega como `receipt.error`, e os dados, que têm de ser um objeto, como `receipt.detail`; assim a tua página pode traduzi-lo. Uma mensagem com mais de 300 caracteres é cortada.

### `pay(to, amount)`

Envia tokens **do saldo da aplicação** para uma carteira ou para outra aplicação. `amount` vai em unidades e tem de ser um inteiro positivo. Falha se a aplicação não tiver o suficiente.

`pay` só verifica a forma do destino, não que essa aplicação exista: um pagamento para um identificador mal copiado perde-se. Aceita o montante como texto (`"5"`). E uma aplicação só recebe tokens por um pagamento em anexo ou pelo `pay` de outra aplicação: um envio normal para uma aplicação é rejeitado com `bad_recipient`.

### `balanceOf(account)`

O saldo, em unidades, de uma carteira ou de uma aplicação. Sem argumento, o da tua aplicação.

### `emit(type, data)`

Deixa um aviso público no recibo da operação. Não modifica o armazém. Serve para que quem consultar o livro veja o que aconteceu. Uma operação pode emitir até 64 avisos de até 1.024 caracteres cada um. Ultrapassar qualquer um dos dois limites dá o mesmo erro, `too_many_events`. Se `data` levar um campo `type`, este sobrepõe-se ao primeiro argumento. O tipo `move` está reservado à rede.

## Armazéns de dados

Cada aplicação nasce com um armazém próprio: uma lista de pares chave–valor guardada por todos os nós. Qualquer pessoa o pode ler; só a tua lógica pode escrever nele.

**Não é uma base de dados com consultas.** A partir da página só se pode pedir uma chave exata, ou todas as chaves que começam por um mesmo prefixo, por ordem alfabética. Por isso, as perguntas que a tua página vai precisar de fazer decidem-se ao escolher os nomes das chaves:

```
count                       um valor solto
post:00000042               números preenchidos com zeros, para que a lista saia por ordem
comment:00000042:00000003   aninhado: os comentários da entrada 42 começam por "comment:00000042:"
member:w3f9a…               uma entrada por carteira
vote:7:w3f9a…               «esta carteira já o fez?» numa única leitura
```

Duas regras práticas. Como a ordem é alfabética, preenche os números com zeros: caso contrário, «10» fica antes de «9». E se precisares de chegar ao mesmo dado por dois caminhos, guarda duas chaves na mesma operação.

**Armazéns adicionais.** Podes criar armazéns partilhados entre várias aplicações tuas (segundo as regras atuais, até 8 aplicações por armazém e 8 armazéns por aplicação) com a operação `store_create`; a partir do terminal, `webchain store-create <app> [<app>…]`. Paga-se à parte da comissão: neste momento, {{tokens:storeCreate}}. Aparecem em `ctx.stores`.

**Ler o estado da rede.** A tua lógica pode **ler** (não escrever) o armazém da própria rede, passando `'root'` como armazém. Assim, uma aplicação pode, por exemplo, deixar votar de acordo com o stake. O blogue de novidades do repositório (`examples/blog`) fá-lo assim:

```js
const root = (key) => db.get(key, 'root');
const power = (wallet) => root('staked:' + wallet) ?? 0;   // o que essa carteira tem em stake
const totalStake = () => root('staked_total') ?? 0;
```

Tem presente que os nomes dessas chaves são um pormenor interno das regras da rede, e umas regras novas poderiam alterá-los.

## Identidade e permissões

Um site tradicional decide quem pode fazer o quê a partir de uma sessão. Aqui a rede garante um único facto, de forma absoluta: que carteira assinou. Todas as permissões resultam de comparar esse dado com outros que a tua lógica conhece.

- **De quem é cada coisa:** guarda `ctx.sender` junto de cada dado que alguém cria.
- **Ações do administrador:** compara `ctx.sender` com `ctx.owner`.

  ```js
  if (ctx.sender !== ctx.owner) fail('Only the publisher can open a poll.');
  ```

- **Que cada um mexa só no que é seu:** o mais robusto é que a carteira faça parte da chave. Não há nada para verificar: ninguém consegue construir a chave de outra pessoa.

  ```js
  const key = (wallet, id) => 'note:' + wallet + ':' + String(id).padStart(6, '0');
  db.set(key(ctx.sender, id), { text: text.trim(), updated: ctx.time });
  ```

- **Nada secreto.** O armazém é público. Não guardes palavras-passe, chaves nem dados pessoais. Sobre os dados pessoais, ver [Dados pessoais](16-datos-personales.md).

A página pode perguntar ao visitante que carteira usa (`wc.account()`), mas isso é o que a pessoa diz, não algo que tenha demonstrado. Serve para personalizar a vista, não para proteger nada. As permissões a sério verificam-se na lógica.

## Pagamentos

Uma operação pode levar tokens em anexo. A ordem é esta:

1. Quem assina vê o montante na janela da sua carteira, em destaque, antes de assinar.
2. A rede move esse montante para o saldo da tua aplicação **antes** de executar a tua lógica.
3. A tua lógica vê-o em `ctx.value` e decide.
4. Se a tua lógica rejeitar a operação (ou falhar por qualquer motivo), **o pagamento não é feito**. Não existe «cobrado mas não entregue».
5. Se a aceitar, o pagamento fica no saldo da aplicação até a tua lógica o enviar com `pay`.

Um clube com quota de entrada (é `examples/club/logic.js`, que é testado na rede de vários nós do projeto):

```js
const PRICE = 2_000_000; // 2 tokens, em unidades mínimas

export function join({ name }) {
  if (db.get('member:' + ctx.sender)) fail('Ya eres socio.');
  if (ctx.value < PRICE) fail('La cuota son 2 tokens.');
  pay(ctx.owner, ctx.value); // a quota vai para a carteira de quem publicou a app
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('member:' + ctx.sender, { n, name: String(name ?? '').slice(0, 30) || 'socio', since: ctx.time });
  return { member: n };
}
```

O que não enviares com `pay` fica na aplicação. Pode ser exatamente o que queres: uma loja que retém o pagamento até o vendedor confirmar o envio, ou o devolve.

Um pagamento de uma aplicação a outra apenas lhe credita saldo: não executa nada na outra.

## Determinismo: o que não se pode usar

Todos os validadores têm de obter exatamente o mesmo resultado, cada um por si. Para o garantir, a tua lógica corre num interpretador de JavaScript fechado, idêntico em todos os nós, do qual se retirou tudo o que poderia dar um resultado diferente em cada máquina.

- **Não há rede.** Não existe `fetch`. Se precisares de um dado de fora (um preço, um resultado), alguém tem de o escrever no armazém com uma operação assinada.
- **Não há ficheiros, temporizadores nem módulos.**

- **Faltam coisas que um navegador tem:** não há `Intl`, `TextEncoder`, `crypto`, `URL` nem `atob`. `toLocaleString()` existe, mas sem dados de idioma: devolve o número sem formatação.
- **Não há relógio próprio.** `Date.now()` e `new Date()` devolvem a hora do bloco, a mesma que `ctx.time`. Avança de bloco em bloco, não de forma contínua. O fuso horário é sempre UTC.
- **Não há acaso real.** `Math.random()` funciona, mas a sua semente sai do bloco: todos os validadores obtêm a mesma sequência. Pior: a semente é calculada a partir do bloco anterior e da própria operação, pelo que **quem envia a operação pode calcular o resultado de antemão** e escolher quando e como a enviar; quem propõe o bloco pode, além disso, atrasá-la. Serve para um jogo em que não há nada em jogo; não serve quando alguém tem interesse no resultado.
- **Uma operação aplica-se inteira ou não se aplica.** Se a função chamar `fail`, lançar um erro ou esgotar a sua computação, nenhuma das suas alterações é guardada e nenhum pagamento é feito.

## Limites e custos

Há duas classes de limite. Os que são **definições da rede** aparecem aqui com o seu valor de hoje e podem mudar por votação. Os restantes são fixados pelo programa.

### A computação

Cada operação dispõe de um máximo de unidades de computação (neste momento, {{param:gasLimit}}). Se as esgotar, falha com `out_of_gas`. A forma como se consomem é fixada pelo programa:

| O quê | Unidades |
| --- | --- |
| `db.get`, `balanceOf` | 5 cada uma |
| `db.del` | 5, mais uma por cada carácter da chave completa (desde a versão 5 do protocolo; antes, 5) |
| `db.set` | 5, mais uma por cada carácter da chave completa (inclui o identificador do armazém) e do valor escrito como JSON |
| `emit` | 5, mais uma por cada carácter do aviso |
| `pay` | 200 |
| O trabalho do interpretador | 250 por cada fatia de processamento (uns milhares de instruções) |
| Procurar em textos (`indexOf`, `includes`, `split`, `replace`, `match`…) | Além disso, consoante o tamanho do texto e do que se procura |
| `return …`, `fail(código, detalle)` | Uma por cada byte do que fica no recibo (desde a versão 5 do protocolo; antes, nada). Se não restar computação para o pagar, a operação falha com `out_of_gas` e o detalhe perde-se |

A consequência para o desenho é clara: **guarda e devolve pouco em cada operação**. Uma operação não pode escrever, somando tudo, mais caracteres do que as unidades do limite (neste momento, {{param:gasLimit}}), menos o que gastar no resto. Não acumules uma lista dentro de uma única chave (reescrevê-la custaria cada vez mais) e reparte o que for grande por várias operações.

### A comissão paga por quem assina

```
comissão = comissão base + computação usada × preço da computação + tamanho
tamanho  = KB que a operação ocupa (arredondando para cima) × preço por KB
```

Hoje: a base é {{tokens:baseFee}}, cada unidade de computação custa {{tokens:gasPrice}} e cada KB de operação, {{tokens:storagePerKb}} (desde a versão 5 do protocolo; o mesmo preço que o zip). O tamanho é o da operação inteira tal como é assinada: o nome da função, os dados que lhe passas e a assinatura, em bytes. Não depende do que a tua lógica fizer nem sai do seu limite de computação. É tudo cobrado **também quando a tua lógica rejeita** a operação, porque os validadores fizeram o trabalho e a operação ficou no livro. Por isso convém verificar na página o que é evidente (campos vazios, textos longos) antes de pedir a assinatura, e não enviar em cada operação mais dados do que os necessários.

Quem assina precisa de saldo para o pior caso (a base, o limite inteiro de computação e o tamanho), embora da computação só pague o que for usado.

### Outros limites fixados pelo programa

| Limite | Valor |
| --- | --- |
| Comprimento de uma chave | 256 caracteres |
| Tamanho de um valor | 64 KB |
| Tamanho do resultado de uma função | 16 KB (e o que a computação permitir: desde a versão 5 do protocolo, uma unidade por byte) |
| Avisos por operação | 64, de 1.024 caracteres |
| Uma operação inteira, com os seus dados e a sua assinatura (sem contar o zip) | 32 KB (32.768 bytes desde a versão 5 do protocolo; antes, caracteres) |
| Níveis de aninhamento nos dados de entrada e no resultado | 32 |
| Memória | Uma reserva isolada de mais de 1 MB falha com o texto `out of memory`; se o interpretador crescer acima de 64 MB, a operação falha com `out_of_memory` (uma operação assim costuma ser, além disso, demasiado lenta: ver a defesa de tempo, abaixo) |
| Operações de uma mesma carteira à espera de confirmação | 16 |
| Operações por bloco | 100 |

Há ainda uma defesa que não é uma regra da rede, mas de cada nó: se uma operação da tua aplicação demorar demasiado tempo real a ser executada, o nó que propõe não a inclui e põe a tua aplicação de parte durante uns minutos. Essa operação não chega a ser confirmada (quem a enviou recebe `pending`), e as seguintes da tua aplicação recebem `too_slow` nesse nó durante esse tempo.

## Lógica em vários ficheiros

```
my-app/
  logic/
    00-helpers.js     ← são unidos por ordem alfabética
    orders.js
    catalogue.js
```

Só contam os `.js` que estão diretamente em `logic/`, não em subpastas. Se houver também um `logic.js` na raiz, é unido a eles.

## Publicar uma versão nova da lógica

Uma versão nova substitui a página e a lógica e **deixa o armazém intacto**. Não há um passo de migração: o que a versão anterior guardou continua lá com a forma que tinha, e a lógica nova tem de saber lê-la. O padrão habitual é converter cada dado da primeira vez que se lhe toca. (Este fragmento vem do guia do site; ao contrário dos anteriores, não faz parte dos testes automáticos do projeto.)

```js
// A new version keeps the same data. Read old shapes and write the new one as you go.
export function rename({ name }) {
  const me = db.get('member:' + ctx.sender);
  if (!me) fail('You are not a member.');
  const v2 = typeof me === 'number' ? { since: me, name: '' } : me;      // version 1 stored just a date
  db.set('member:' + ctx.sender, { ...v2, name: String(name).slice(0, 40) });
}
```

Um limite conhecido que afeta quem usa a tua aplicação: uma operação não fixa a versão do código a que se dirige. A titular de uma aplicação pode alterar o código entre o momento em que alguém prepara uma operação e o momento em que esta é executada.

**Seguinte:** [O site, a assinatura e a API](22-la-web-y-la-api.md)

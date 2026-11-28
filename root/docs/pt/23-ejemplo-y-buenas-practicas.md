# Um exemplo completo, erros frequentes e lista de verificação

**Para quem é:** para quem já leu como funciona uma aplicação e quer vê-la inteira, do princípio ao fim, antes de escrever a sua.

**O que convém ter lido antes:** [O modelo](20-desarrolladores.md), [A lógica](21-la-logica.md) e [O site, a assinatura e a API](22-la-web-y-la-api.md).

## Um livro de visitas, inteiro

É a aplicação `examples/guestbook` do repositório, tal como está. A bateria de testes do projeto publica-a numa rede real de quatro nós, dá-lhe um nome e verifica que todos os nós a servem da mesma maneira.

Faz uma única coisa: cada carteira pode deixar uma assinatura, uma única vez.

### `app.json`

```json
{
  "title": "Libro de visitas",
  "description": "Deja tu firma. Una por wallet, y queda para siempre.",
  "icon": "icon.svg",
  "color": "#4f46e5"
}
```

É a ficha com que a aplicação aparece no diretório e na janela de assinatura. `icon.svg` é mais um ficheiro da pasta.

Uma nota sobre a descrição: «queda para siempre» («fica para sempre») é o que diz este exemplo, mas não é exato. Quem tem stake pode retirar ou apagar um dado. Quando escreveres a tua, não prometas permanência.

### `logic.js`

```js
// Lógica do livro de visitas. É executada por todos os validadores a cada assinatura;
// se lançar um erro, não se escreve nada. ctx.sender é a carteira que assina.
export function sign({ name, msg }) {
  if (typeof msg !== 'string' || !msg.trim()) fail('el mensaje no puede estar vacío');
  if (msg.length > 280) fail('mensaje demasiado largo (máx. 280)');
  if (db.get('by:' + ctx.sender)) fail('esta wallet ya ha firmado el libro');
  const n = (db.get('count') ?? 0) + 1;
  db.set('count', n);
  db.set('entry:' + String(n).padStart(8, '0'), { name: String(name ?? 'anónimo').slice(0, 40), msg: msg.trim(), wallet: ctx.sender, time: ctx.time });
  db.set('by:' + ctx.sender, n);
  return { entry: n };
}
```

Linha a linha:

- **As duas primeiras verificações** validam o tipo e o tamanho do que chega. Os dados vêm de fora e podem ser qualquer coisa; a página também limita o comprimento, mas a página pode ser modificada por qualquer pessoa. A barreira a sério é esta.
- **`db.get('by:' + ctx.sender)`** responde a «esta carteira já assinou?» com uma única leitura, porque a carteira faz parte da chave. Não é preciso percorrer nada.
- **`count`** é o contador. Como a lógica não pode listar chaves, mantém a contagem numa chave à parte.
- **`'entry:' + String(n).padStart(8, '0')`** preenche o número com zeros para que a lista saia por ordem: `entry:00000001`, `entry:00000002`…
- **`String(name ?? 'anónimo').slice(0, 40)`** aceita que não venha nome e corta-o.
- **`time: ctx.time`** guarda a hora do bloco. Não há outro relógio.
- **`return { entry: n }`** chega à página em `receipt.result`.

No total, escreve três chaves pequenas: muito abaixo do limite de computação.

### `index.html`

```html
<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Libro de visitas</title>
<link rel="icon" href="data:,">
<style>
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 560px; margin: 48px auto; padding: 0 16px; color: #16181d; background: #f6f7f9; }
  form { display: flex; gap: 8px; flex-wrap: wrap; }
  input { flex: 1; min-width: 140px; padding: 10px 12px; border: 1px solid #d0d5dd; border-radius: 8px; font: inherit; }
  button { padding: 10px 16px; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font: inherit; cursor: pointer; }
  ul { list-style: none; padding: 0; }
  li { background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; padding: 10px 12px; margin: 8px 0; }
  small { color: #667085; display: block; }
  #status { color: #667085; min-height: 1.5em; }
</style>
<h1>Libro de visitas</h1>
<p>Esta web se ejecuta en tu navegador, aislada de tu wallet. Cada firma es una escritura validada por la red: una por wallet.</p>
<form id="form">
  <input name="name" placeholder="Tu nombre" maxlength="40">
  <input name="msg" placeholder="Mensaje" maxlength="280" required>
  <button>Firmar</button>
</form>
<p id="status"></p>
<ul id="list"></ul>
<script type="module">
  import * as wc from '/_/client.js';

  const $ = (id) => document.getElementById(id);

  async function load() {
    const items = await wc.list('entry:');
    $('list').replaceChildren(...items.reverse().map(({ value }) => {
      const li = document.createElement('li');
      const who = document.createElement('small');
      li.textContent = value.msg;
      who.textContent = `${value.name} · ${new Date(value.time).toLocaleString('es-ES')} · ${value.wallet.slice(0, 10)}…`;
      li.append(who);
      return li;
    }));
    if (!items.length) $('list').innerHTML = '<li>Aún no hay firmas.</li>';
  }

  $('form').onsubmit = async (ev) => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.target));
    $('status').textContent = 'Confirma la firma en la ventana de tu wallet…';
    try {
      const receipt = await wc.request('sign', data); // a lógica (logic.js) decide se é aceite
      if (!receipt.ok) throw new Error(receipt.error);
      ev.target.reset();
      $('status').textContent = 'Firmado.';
      load();
    } catch (e) {
      $('status').textContent = 'No se pudo firmar: ' + e.message;
    }
  };

  load();
</script>
</html>
```

O que é preciso observar:

- **Está tudo num ficheiro**: os estilos e o script vão lá dentro. Podiam ir em ficheiros à parte da mesma pasta; o que a página não pode é carregar nada de fora da rede.
- **`import * as wc from '/_/client.js'`** é o único caminho que começa por `/`: é a biblioteca servida pelo nó.
- **`load()`** lê com `wc.list('entry:')`. É grátis e funciona sem carteira.
- **Os dados são inseridos com `textContent`**, nunca como HTML. O único `innerHTML` é um texto fixo escrito pelo autor.
- **`wc.request('sign', data)`** é chamado diretamente a partir do envio do formulário, que é uma ação do utilizador: assim o navegador deixa abrir a janela.
- **`if (!receipt.ok) throw new Error(receipt.error)`**: o texto que a lógica passou a `fail` chega em `receipt.error`.
- **O `catch`** apanha também o caso de a pessoa fechar a janela ou de o navegador a bloquear.

**O exemplo do repositório não cumpre um ponto da lista de verificação do fim: não trata as entradas retiradas.** Se copiares o exemplo, substitui `load()` por esta versão, que o faz. É uma correção escrita para este guia: não está no repositório nem nos seus testes.

```js
  async function load() {
    const items = await wc.list('entry:');
    $('list').replaceChildren(...items.reverse().map(({ value, hidden }) => {
      const li = document.createElement('li');
      if (hidden || !value) { li.textContent = '(retirado)'; return li; }
      const who = document.createElement('small');
      li.textContent = value.msg;
      who.textContent = `${value.name} · ${new Date(value.time).toLocaleString('es-ES')} · ${value.wallet.slice(0, 10)}…`;
      li.append(who);
      return li;
    }));
    if (!items.length) $('list').innerHTML = '<li>Aún no hay firmas.</li>';
  }
```

**Outras duas coisas que o exemplo original não faz:**

- **Não trata as entradas retiradas.** Se quem tem stake retirar uma assinatura, ela chegará com `value: null` e `value.msg` dará um erro. O correto é verificar `hidden` antes, como se explica em [O site, a assinatura e a API](22-la-web-y-la-api.md).
- **Só lê as primeiras 200 entradas** (o limite por predefinição de `wc.list`). Com mais assinaturas seria preciso pedir mais ou paginar com prefixos.

### Publicá-la

```sh
webchain deploy examples/guestbook
webchain name rent guestbook --days 30 --auto
webchain name point guestbook s1f…        # o identificador que o deploy imprimiu
```

E abre-se em `nodo/guestbook/`.

## Erros frequentes

Os erros de envio (`bad_tx`, `cannot_pay_fee`, `bad_nonce`…) são vistos pela pessoa na janela da carteira se usares `wc.request`; a tua página só recebe o recibo, `cancelled`, `not_signed`, `popup_blocked` ou `root_not_allowed`. Chegam-te como exceção se usares a API, `node.call` ou o terminal.

**A janela da carteira não se abre (`popup_blocked`).** `wc.request` não foi chamado diretamente a partir de um clique. Costuma acontecer quando antes se espera por outra operação (`await` de outra coisa). Chama primeiro `wc.request` e faz o resto depois.

**Todas as operações falham com `unsupported keyword: export`** (ou outro erro de sintaxe). Há na lógica um `export` que não é `export function nombre(…)` no início de uma linha e sem indentação (`export const`, `export async function`, `export default`), ou um `import`. Publicar não o deteta: o zip é publicado e cobrado, e depois falha tudo. Testa sempre uma operação depois de publicar.

**`no_method`.** A lógica não tem uma `export function` com esse nome.

**`bad_tx` ao pedir uma operação.** O nome da operação não começa por minúscula, ou começa por `_`: o nó rejeita-a antes de a executar.

**`async_logic`.** A função devolveu uma promessa. A lógica é síncrona.

**`out_of_gas`.** A operação guarda demasiado de uma vez, ou percorre ou reescreve uma lista longa. O mais habitual é uma lista que cresce dentro de uma única chave: cada operação reescreve-a inteira e custa cada vez mais. Usa uma chave por elemento. Também acontece se a operação devolver muito: desde a versão 5 do protocolo, o resultado consome uma unidade de computação por byte.

**A lista sai desordenada.** Os números das chaves não estão preenchidos com zeros.

**Um caminho não carrega.** Começa por `/` e aponta para o nó em vez de apontar para a tua aplicação. Usa caminhos relativos.

**Uma imagem, um tipo de letra ou um script externo não carrega.** A página só pode falar com o nó. Põe-no na pasta.

**`localStorage` falha.** Não está disponível: a página corre isolada. Guarda no armazém da rede o que tiver de durar, e em memória o resto.

**«Cobrei e não entreguei».** Não pode acontecer dentro de uma operação: cobrança e entrega são a mesma operação e, se a lógica rejeitar, o pagamento não é feito. O que pode acontecer é a tua lógica aceitar o pagamento e **esquecer-se de o enviar** com `pay`: nesse caso fica no saldo da aplicação. Escreve uma operação para que o titular o possa levantar.

**A pessoa carrega em «Não assinar» ou fecha a janela.** `wc.request` rejeita com `not_signed` ou com `cancelled`. Quase sempre significa que não aconteceu nada na rede, e o normal é não mostrar nenhum erro. Há uma exceção: se a pessoa assinou e o nó não confirmou em 20 segundos, a janela mostra o erro e continua aberta; ao fechá-la, a tua página recebe `cancelled`, mas a operação já foi enviada e pode ser confirmada depois. Depois de um `cancelled`, volta a ler os dados antes de dares alguma coisa por não feita.

**`cannot_pay_fee` com saldo «suficiente».** É preciso saldo para o pior caso da comissão (com o tamanho da operação), mais o pagamento em anexo, embora depois se cobre menos. `detail.need` diz quanto.

**`bad_nonce`.** Duas operações da mesma carteira cruzaram-se. Tenta de novo.

**O dado que escrevi não aparece.** Vê `receipt.ok`. Uma operação falhada também devolve um recibo.

**A minha lógica nova não entende os dados antigos.** Publicar uma versão não migra nada. Lê as formas antigas e converte-as quando lhes tocares.

## Boas práticas de segurança

**Na lógica:**

- **Valida tudo o que entra**: tipo, tamanho e intervalo, em cada função. É a única barreira que ninguém consegue contornar.
- **As permissões, com `ctx.sender`.** Nunca com um dado enviado pela página.
- **Põe a carteira na chave** quando um dado é de uma pessoa. É mais difícil errar assim do que verificando depois.
- **Nada secreto no armazém.** É público, e também o são os dados de cada operação.
- **Limita tudo o que cresce.** Um máximo de elementos por carteira, um tamanho máximo por texto. O que uma pessoa pode fazer crescer sem limite, alguém o usará para que as operações dos outros fiquem sem computação. Nunca faças um ciclo sobre uma coleção cujo tamanho é decidido por outra pessoa.
- **Se cobrares, verifica `ctx.value`** contra o preço dentro da lógica, e decide o que acontece se chegar a mais.
- **Não uses `Math.random()` onde houver algo em jogo.** Quem assina a operação pode calcular o resultado antes de a enviar.
- **Põe travão ao que se pode repetir.** A comissão já trava, mas hoje é pequena. Um pagamento em anexo mínimo ou um tempo de espera por carteira ajudam.
- **Dá ao titular uma forma de tirar conteúdo da sua aplicação.** É a melhor maneira de não depender de uma votação da rede.

**Na página:**

- **Insere sempre como texto** (`textContent`), nunca como HTML. O que lês foi escrito por desconhecidos.
- **Tolera entradas com `hidden: true` e `value: null`.**
- **Não peças as 24 palavras nem a palavra-passe.** A tua página não precisa delas para nada: a assinatura acontece na janela da carteira. Uma aplicação que as pede está a tentar roubá-las.
- **Verifica o que é evidente antes de pedir a assinatura**, para não fazer pagar uma comissão por uma operação que vai falhar.

**Ao publicar:**

- **Usa uma carteira dedicada** para publicar, com pouco saldo, diferente da que guarda os teus tokens.
- **Guarda bem a sua chave.** Quem a tiver pode publicar uma versão nova da tua aplicação, com outra lógica, e mover o saldo que a aplicação tiver.
- **Lembra-te de que os teus utilizadores confiam em ti.** O código é público e qualquer pessoa o pode ler, mas podes alterá-lo quando quiseres. Di-lo se a tua aplicação lidar com pagamentos.

## Lista de verificação antes de publicar

- Cada função verifica o tipo e o tamanho de todos os dados que recebe.
- Todas as permissões são verificadas na lógica com `ctx.sender`.
- Não se guarda nada secreto nem pessoal.
- A página insere os dados como texto e tolera entradas retiradas.
- Nenhuma operação guarda muito, e nenhuma lista cresce dentro de uma única chave.
- Se a aplicação cobra, testaste o caso em que a lógica rejeita e viste que o pagamento não é feito.
- Não há valores de definições da rede escritos à mão: leem-se de `wc.status()`.
- Traz um `app.json` com título, descrição e ícone.
- Testaste-a numa rede local antes de a publicares na rede em funcionamento.

**Seguinte:** [Instalar e manter um nó](24-operar-un-nodo.md)

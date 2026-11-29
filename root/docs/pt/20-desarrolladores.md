# Guia para programadores: o modelo

**Para quem é:** para quem sabe fazer uma página web com HTML e JavaScript e quer publicar uma aplicação na rede.

**O que convém ter lido antes:** [O que é a webchain](01-que-es.md). Se te interessa o porquê dos custos, [Como funciona a rede](11-como-funciona.md).

O guia tem quatro páginas:

1. **O modelo** (esta): o que é uma aplicação aqui, o que leva dentro e como testá-la.
2. [A lógica](21-la-logica.md): o código que os validadores executam.
3. [O site, a assinatura e a API](22-la-web-y-la-api.md): a página, como pede para assinar, a API HTTP, nomes, domínios e publicar.
4. [Um exemplo completo, erros frequentes e lista de verificação](23-ejemplo-y-buenas-practicas.md).

Há ainda um resumo compacto em inglês, pensado para agentes de IA: [`llms.txt`](../llms.txt).

Os exemplos retirados do guia do site vão em inglês; os da pasta `examples/` do repositório (o clube, o livro de visitas), em espanhol, tal como lá estão. Nestas páginas, «aplicação» e «serviço» são a mesma coisa, tal como «operação» e «método».

## Cinco palavras antes de começar

| Palavra | O que é |
| --- | --- |
| **Armazém** | A lista de pares chave–valor onde uma aplicação guarda os seus dados. É pública. |
| **Identificador** | O de uma aplicação começa por `s`; o do seu armazém, por `d`. |
| **Titular** | A carteira que publicou a aplicação. |
| **Recibo** | O que a rede devolve depois de executar uma operação: se correu bem, o resultado, e quanto custou. |
| **Unidades mínimas** | Os montantes vão sempre em inteiros: 1 token = 1.000.000 unidades. |

## O modelo mental

Se vens de fazer sites com um servidor por trás, há três ideias que tens de mudar.

**Não há servidor teu.** Uma aplicação é um ficheiro zip que se guarda no livro da rede. Lá dentro leva duas coisas:

- **Páginas**: HTML, CSS, JavaScript, imagens. Os nós entregam-nas tal como estão ao navegador de quem visita. Não executam nada da tua página.
- **Lógica** (opcional): um ficheiro JavaScript com as regras da tua aplicação. Este, sim, é executado pelos nós, mas dentro de uma caixa fechada: sem rede, sem ficheiros, sem relógio próprio. A única coisa que pode fazer é ler e escrever no armazém de dados da tua aplicação e mover os tokens que a aplicação tiver.

**Não há sessões nem contas de utilizador.** Quem usa a tua aplicação identifica-se com a sua carteira, que é a mesma em todas as aplicações. Não guardas palavras-passe nem e-mails. A única coisa que a rede te garante é **que carteira assinou cada operação**, e é com isso que se constrói tudo o resto.

**Ler e escrever são coisas muito diferentes.**

| | Ler | Escrever |
| --- | --- | --- |
| Quem o faz | A tua página, perguntando ao nó | A tua lógica, executada por todos os validadores |
| Custa | Nada | Uma comissão, paga por quem assina |
| Demora | O mesmo que um pedido web | Até o bloco ser definitivo |
| É precisa carteira | Não | Sim |

A tua página não pode escrever no armazém. Só pode pedir, em nome de quem assina, que seja executada uma função da tua lógica. Essa função decide.

É isto que torna os dados fiáveis: qualquer pessoa pode modificar a tua página no seu navegador, mas ninguém pode modificar a lógica que os validadores executam, exceto o seu titular, e só publicando uma versão nova, que fica à vista.

**Tudo é público.** O armazém pode ser lido por qualquer pessoa. Não guardes nada secreto nem pessoal.

## O que leva o zip

```
my-app/
  index.html      ← a página
  logic.js        ← as regras (opcional)
  app.json        ← título, descrição, ícone e cor (opcional)
  app.js, style.css, logo.svg ...
```

- **`index.html`** é o que se entrega a quem abre a aplicação. Pode vir acompanhado de todos os ficheiros de que precisar.
- **`logic.js`** contém as funções que podem ser pedidas de fora. Em vez de um único ficheiro, podes usar uma pasta `logic/` com vários `.js`: são unidos por ordem alfabética do nome.
- **`app.json`** só serve para a apresentar. Admite `title` (até 40 caracteres), `description` (até 160), `icon` (um ficheiro de imagem do próprio zip) e `color` (`#rrggbb`). Tudo é opcional.

O zip tem de trazer `index.html`, lógica, ou as duas coisas. Uma aplicação pode ser só página (um site estático) ou só lógica (um serviço usado por outros sites ou programas).

Limites do zip: no máximo 500 ficheiros; o tamanho comprimido máximo é uma definição da rede (neste momento, {{param:maxZipKb}} KB); e não pode descomprimir-se para mais de vinte vezes o seu tamanho comprimido (mais 1 MB), nem para mais de 64 MB no total.

## A aplicação mais pequena

Um contador que qualquer pessoa pode aumentar. São dois ficheiros. Este exemplo é o do guia que o próprio site traz, e a sua lógica é executada na bateria de testes do projeto.

`my-app/index.html`:

```html
<!doctype html>
<meta charset="utf-8">
<title>Counter</title>
<h1 id="total">…</h1>
<button id="plus">+1</button>
<p id="msg"></p>

<script type="module">
  import * as wc from '/_/client.js';                     // every node serves this library

  const show = async () => { total.textContent = (await wc.get('total')) ?? 0; };   // reading is free
  show();

  plus.onclick = async () => {
    try {
      const receipt = await wc.request('add', { by: 1 }); // opens the user's wallet to sign
      msg.textContent = receipt.ok ? 'Saved by ' + receipt.from.slice(0, 8) : receipt.error;
      show();
    } catch (e) {
      msg.textContent = e.code === 'cancelled' ? 'Cancelled.' : 'Could not open the wallet.';
    }
  };
</script>
```

`my-app/logic.js`:

```js
// logic.js — runs on every validator. Same input, same result, everywhere.
export function add({ by }) {
  if (!Number.isInteger(by) || by < 1 || by > 10) fail('Pick a number from 1 to 10.');
  const total = (db.get('total') ?? 0) + by;
  db.set('total', total);
  db.set('last', { wallet: ctx.sender, by, time: ctx.time });
  return { total };                       // comes back to your page in the receipt
}
```

O que acontece quando alguém carrega no botão:

1. A página chama `wc.request('add', { by: 1 })`.
2. Abre-se uma janela da carteira, que é do nó e não da tua aplicação. A pessoa vê o que lhe é pedido e assina.
3. A operação viaja para a rede. Um validador mete-a num bloco; todos executam `add({ by: 1 })` e verificam que lhes dá o mesmo.
4. Quando o bloco é definitivo, `wc.request` devolve o **recibo**: se correu bem, o que a tua função devolveu e quem assinou.
5. A página volta a ler o total.

## Testá-la na tua máquina

Não é preciso gastar tokens da rede real para desenvolver. Podes pôr a funcionar no teu computador uma rede completa de um único nó, cujos tokens são todos teus.

Requisito: Node.js 22.7 ou posterior.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain init            # uma rede nova na tua máquina; pede-te que escolhas uma palavra-passe
webchain start           # abre http://localhost:8080
```

Depois, por esta ordem:

**1. Publica a tua pasta.** Abre outro terminal, entra na pasta `webchain` e repete a linha do `alias` (só vale no terminal onde foi escrita). Os comandos que assinam pedem-te a palavra-passe que escolheste em `init`. A aplicação responde logo em `http://localhost:8080/<identificador>/`; dar-lhe um nome é opcional. Também podes publicar sem terminal: em `http://localhost:8080`, em **Apps**, arrasta a pasta.

```sh
webchain deploy ../my-app                # imprime o identificador da aplicação (começa por s)
webchain name rent my-app --days 30
webchain name point my-app s1f…          # o identificador que o deploy imprimiu
```

Os comandos assinam com a carteira fundadora dessa rede local se não indicares outra com `--from`.

**2. Tem no navegador uma carteira com saldo.** Sem isto, ao carregares no botão da tua aplicação abre-se a janela de assinatura e não há com que assinar. No terminal, `webchain wallet export founder` mostra a chave privada da carteira fundadora. Em `http://localhost:8080`, carrega em **Já tenho uma → Uma chave privada** e cola-a. (Se esse navegador já tiver carteiras: carrega na tua carteira, em cima, para abrir **As tuas carteiras**, e usa **Adicionar com chave privada**.)

**3. Abre a aplicação**: `http://localhost:8080/my-app/`, e carrega no botão.

**4. Altera e volta a publicar.** Cada alteração, também da página ou dos estilos, é uma publicação nova:

```sh
webchain deploy ../my-app --update s1f…
```

E recarregas. Os dados que a aplicação já tivesse guardado mantêm-se entre versões.

Não podes abrir `index.html` diretamente do disco para testar: a página importa `/_/client.js`, que só existe quando é servido por um nó. Para trabalhares o aspeto sem publicar de cada vez, usa dados de teste e deixa a importação para o fim.

## Os teus utilizadores precisam de tokens

É a primeira pergunta de quem vem de fazer sites correntes, e a resposta condiciona o desenho:

- **Ler é livre.** Quem visita a tua aplicação vê-a inteira sem carteira e sem tokens.
- **Escrever é pago por quem assina.** A comissão sai sempre da carteira que assina a operação. A tua aplicação não a pode pagar pelos seus utilizadores.
- **Quem não tem carteira** e carrega num botão que pede assinatura vê a janela da rede a dizer-lhe que ainda não tem carteira, com uma ligação para a criar.
- **De onde vêm os tokens:** de alguém que lhos envie. Tu próprio podes enviar-lhos, e a tua lógica pode pagar a uma carteira com `pay` a partir do saldo da aplicação. O token não se vende: dá-se gratuitamente a quem o pede para experimentar a rede ([Primeiros passos](05-primeros-pasos.md)).

Desenha a pensar que a maioria dos teus visitantes só vai ler.

**Quanto consome na rede em funcionamento, com as definições de hoje:** publicar custa {{tokens:storagePerKb}} por cada KB do zip (o contador acima ocupa menos de 1 KB); um nome de 5 a 7 caracteres, {{tokens:nameMid}} por dia; e cada clique no botão, na ordem de {{fee:300}}, tendo livres {{maxfee:app}}. Para publicar é preciso ter livres, além disso, {{maxfee:transfer}}. Esses valores são os de uma operação de menos de 1 KB; desde a versão 5 do protocolo, se a tua aplicação enviar muitos dados numa operação, cada KB adicional consome {{tokens:storagePerKb}} a mais.

**Se usares um empacotador** (Vite e semelhantes), marca `/_/client.js` como externo: é servido pelo nó e não deve entrar no teu pacote.

## O que convém saber antes de continuar

- **O código de uma aplicação publicada é público** e fica no livro com o seu hash. Qualquer pessoa pode verificar que código exato a rede executa.
- **Só a carteira que publicou uma aplicação pode publicar uma versão nova.**
- **Não existe uma operação para despublicar.** Podes publicar uma versão nova vazia de conteúdo e deixar de apontar o nome para ela, mas as versões anteriores continuam no livro. Os nós conservam o zip da versão em vigor e o da anterior; das mais antigas guardam só a impressão digital. Não o tomes como um apagamento: quem copiou o livro antes pode tê-las guardado.
- **A rede pode retirar ou apagar conteúdo.** Quem tem stake pode votar que uma aplicação ou um dado seu deixe de ser servido e, em casos graves, que seja apagado. A tua aplicação tem de o tolerar; explica-se em [O site, a assinatura e a API](22-la-web-y-la-api.md). O porquê está em [Porque existe e o que defende](10-valores.md).
- **As definições da rede mudam.** As comissões, os preços e vários limites podem ser alterados por uma votação. Não os escrevas à mão no teu código: lê-os do nó (`wc.status()` devolve os que estão em vigor em `params`).
- **É software experimental.** Não construas sobre ele nada que não possas permitir-te perder.

**Seguinte:** [A lógica](21-la-logica.md)

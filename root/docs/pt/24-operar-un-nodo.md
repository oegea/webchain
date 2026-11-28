# Instalar e manter um nó

**Para quem é:** para quem vai instalar um nó numa máquina e mantê-lo em funcionamento: os comandos exatos, o que fica no disco e o que fazer quando algo muda.

**O que convém ter lido antes:** [Ser validador](13-ser-validador.md), que explica o que é validar, o que se recebe e o que se arrisca. Esta página não o repete: é a parte prática. Para perceber o que o nó faz por dentro, [Como funciona a rede](11-como-funciona.md).

Tudo o que se segue faz-se com o programa `webchain` a partir de um terminal. `webchain --help` mostra todos os comandos, e `--lang` muda a língua das mensagens.

## O que é preciso

- **Uma máquina ligada de forma estável**, com ligação à Internet. O projeto não publicou números de memória nem de disco. Ao arrancar, o nó volta a executar o livro inteiro, pelo que as necessidades crescem com o uso da rede.
- **Node.js 22.7 ou posterior**, com `npm`.
- **`git`**, para descarregar o programa e para o atualizar à mão.
- **Uma porta a que os outros possam chegar.** Por omissão, o nó escuta na 8080.
- **Um domínio**, se quiseres ligação segura (HTTPS). Nesse caso o nó usa as portas 80 e 443.
- **Um utilizador do sistema só para o nó.** Não é obrigatório, mas é o prudente: o programa atualiza-se sozinho (mais abaixo), e o que instala executa-se com as permissões desse utilizador.

## Obter o programa

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Descarrega o repositório inteiro, sem `--depth`. A versão de uma cópia de git calcula-se com o número de alterações do repositório, e uma cópia truncada conta a menos.

Duas coisas que convém saber desde o início:

- **O diretório do nó.** Tudo o que o nó guarda (chaves, configuração, livro) está num diretório. Por omissão é `.webchain`, dentro da pasta a partir da qual executas o comando. Se o quiseres noutro sítio, acrescenta `--dir <ruta>` a **todos** os comandos. Nesta página omite-se.
- **O `alias` de cima** só vale dentro da pasta do programa e nessa sessão do terminal.

## Juntar-se a uma rede que já existe

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` pede a esse nó os dados de início da rede, cria a chave do teu nó e deixa o diretório preparado. Não arranca nada. Ao terminar mostra **o endereço do nó** (começa por `w`): é a sua identidade, e é nesse endereço que se coloca stake.

| Opção | Para quê |
| --- | --- |
| `--url <dirección>` | O endereço público pelo qual os outros chegarão ao teu nó. Se não o indicares, fica `http://localhost:<puerto>`, que só serve para testes na mesma máquina. |
| `--port <número>` | A porta em que escuta. Por omissão, 8080. |
| `--dir <ruta>` | O diretório do nó. Por omissão, `.webchain`. |

## Criar uma rede nova

Só se o que queres é uma rede **tua**, à parte, por exemplo para testar. Criar uma rede própria não dá tokens nem stake de nenhuma outra.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` cria o início da rede, o primeiro nó (que já valida) e a **carteira fundadora**, que nasce com todos os tokens.

| Opção | Para quê |
| --- | --- |
| `--token "<nombre>"` | Nome do token. |
| `--symbol <SÍMBOLO>` | O seu símbolo: de 2 a 8 letras ou algarismos. |
| `--supply <cantidad>` | Com quantos tokens nasce a rede. Por omissão, 100000000. |
| `--stake <cantidad>` | Quantos deles nascem em stake no primeiro nó. Por omissão, o mínimo para validar com que a rede nasce. |
| `--port`, `--url`, `--dir` | Como em `join`. |

No início, a carteira fundadora decide sozinha: todo o stake inicial é dela. Depois de a rede arrancar, o nó não precisa dela. Guarda a sua chave fora da máquina (`webchain wallet export founder`) e retira dela o ficheiro `wallets/founder.json`.

## O que fica no diretório do nó

| Ficheiro ou pasta | O que é |
| --- | --- |
| `node.json` | A chave do nó, cifrada com a tua palavra-passe. É com ela que assina os blocos. |
| `wallets/` | Outras carteiras guardadas neste diretório, cifradas da mesma forma. Com `init`, está aqui `founder.json`. |
| `config.json` | A configuração **deste** nó: porta, endereço, nós que conhece, atualização automática, HTTPS e lista local de bloqueio. |
| `genesis.json` | O início da rede. É igual em todos os nós da mesma rede. |
| `blocks.jsonl` | O livro: um bloco por linha, com as suas assinaturas. |
| `blobs/` | Os ficheiros das aplicações publicadas. |
| `votes.log` | O que este nó assinou. Impede-o de assinar duas vezes a mesma coisa. |
| `lock.<n>` | Assinala que há um nó em funcionamento com este diretório. É gerido pelo programa. |
| `node.log` | O registo do nó quando corre em segundo plano. |
| `software/` | As versões instaladas pela atualização automática. |
| `certs/` | Os certificados de HTTPS, se o ativares. |
| `repair.json` | Só se o nó teve de se reparar depois de ficar sozinho num ramo. |

As chaves, a configuração e o livro são criados legíveis apenas para o utilizador que executa o nó.

## A palavra-passe das chaves

Da primeira vez que crias uma chave num diretório (`init`, `join` ou `wallet new`), o programa pede-te que **escolhas uma palavra-passe**: duas vezes, sem mostrar o que escreves, e com 8 caracteres ou mais. Com ela cifram-se todas as chaves privadas desse diretório. No disco só fica legível o endereço.

Volta a ser pedida sempre que é precisa uma chave: para arrancar o nó, para assinar uma operação e para exportar uma chave. O nó só tem a sua chave em memória enquanto está em funcionamento.

**Uma palavra-passe esquecida não se pode recuperar.** Guarda-a num sítio seguro, fora da máquina.

O programa procura-a por esta ordem:

1. no ficheiro que indicares com `--password-file <fichero>`;
2. na variável de ambiente `WEBCHAIN_PASSWORD`;
3. perguntando-a no terminal.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Arrancar sem ninguém à frente.** Um nó que arranca sozinho (depois de a máquina reiniciar, por exemplo) precisa de ir buscar a palavra-passe a algum lado, e só há essas duas formas: o ficheiro ou a variável. As chaves são então tão seguras quanto esse lado. Que só o possa ler o utilizador do nó ou o administrador, e antes o cofre de segredos do teu sistema do que um ficheiro ao lado das chaves.

**Alterá-la:**

```sh
webchain password
```

Pede a atual e a nova (duas vezes). Volta a cifrar todas as chaves do diretório, todas ou nenhuma: se for interrompido, o comando seguinte termina a alteração ou deixa todas com a palavra-passe anterior. Para o fazer sem terminal, a nova passa-se na variável `WEBCHAIN_NEW_PASSWORD`. Um nó em funcionamento continua a funcionar; a palavra-passe nova será precisa da próxima vez que arrancar, por isso altera-a também onde a tiveres guardada para o arranque.

## Arrancar, parar e observar

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** deixa o nó em primeiro plano e escreve no terminal o que vai registando. Com `--port` ou `--url` muda a porta ou o endereço, e a alteração fica guardada.
- **`start --detach`** deixa-o em segundo plano. A palavra-passe passa para o nó em memória: não se escreve no disco. O que regista vai para `node.log`.
- **`stop` e `restart` pedem ao nó que pare**; não matam nenhum processo. Se no diretório houver um processo que poderia ser o nó mas não responde como tal, não param nada, não arrancam nada e dizem-to. `restart` verifica a palavra-passe antes de parar, e se o nó não estava em funcionamento, arranca-o.
- **`status`** pergunta ao nó deste diretório. Com `--node <dirección>` pergunta a outro.
- **Enquanto recarrega o livro, o nó ainda não responde.** Logo depois de arrancar, `status` pode dizer que não há ligação, e `stop` que o processo não responde. Espera e repete.

Só pode haver um nó em funcionamento por diretório. Um segundo arranque é recusado, e o programa di-lo.

### O que é o lançador

`webchain start` não é o nó: é um **lançador** pequeno que arranca o nó como processo filho. Faz quatro coisas:

1. Escolhe que programa arrancar: a versão instalada pela atualização automática, se for mais nova do que o programa a partir do qual o lanças; se não, esse.
2. Passa a palavra-passe ao nó em cada arranque, sem a deixar no disco nem à vista de outros processos.
3. Volta a arrancá-lo quando o nó termina a pedi-lo: porque instalou uma versão nova, ou porque se reparou depois de ficar sozinho num ramo.
4. Volta à versão anterior se uma versão instalada não arrancar (mais abaixo).

**Não é um supervisor.** Se o nó morrer por si, o lançador termina com ele e ninguém o volta a arrancar.

### Depois de um corte ou de um reinício da máquina

Um nó arrancado à mão (`start` ou `start --detach`) **não volta sozinho**. É preciso arrancá-lo outra vez e dar a palavra-passe.

Ao arrancar, o nó volta a executar o livro que tem no disco, pede aos outros os blocos que lhe faltam e continua. O que já tinha assinado está em `votes.log`, e não o assina duas vezes. Se `votes.log` existir e não puder ser lido, o nó não arranca: não o apagues sem saber até que bloco assinou.

Um caso raro: depois de um apagão, o sistema pode ter dado o número de processo do nó morto a outro programa. O nó, na dúvida, não arranca, e diz-te que ficheiro `lock.<n>` apagar. Apaga-o só se tiveres a certeza de que não há nenhum nó em funcionamento com esse diretório.

O nó também para de propósito em alguns casos, e regista-o: se não conseguir escrever no disco, ou se a rede tiver passado para uma versão de protocolo que o teu programa não conhece (nesse caso deixa de propor e de assinar até o atualizares).

### Que seja o sistema a arrancá-lo

Para um nó estável, deixa que seja o sistema a arrancá-lo e a vigiá-lo. Com systemd:

```ini
# /etc/systemd/system/webchain.service
[Unit]
Description=webchain node
After=network-online.target

[Service]
User=webchain
WorkingDirectory=/home/webchain/webchain
ExecStart=/usr/bin/node bin/webchain.js start --dir /home/webchain/.webchain
EnvironmentFile=/etc/webchain/password.env
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl enable --now webchain     # start now and at every boot
sudo systemctl restart webchain
sudo systemctl stop webchain
journalctl -u webchain -f                # follow the log
```

`/etc/webchain/password.env` tem uma só linha, `WEBCHAIN_PASSWORD=…`, e só o administrador a deve poder ler (`chmod 600`).

Para um mesmo diretório, usa systemd **ou** `--detach`, não os dois. Com systemd, para parar e reiniciar usa `systemctl`, e para ler o registo, `journalctl`.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

O primeiro comando só altera a configuração; vale a partir do arranque seguinte. A partir daí o nó escuta na porta 80 (HTTP) e na 443 (HTTPS), o seu endereço passa a ser `https://your-node.example`, e pede e renova sozinho os certificados à Let’s Encrypt. Ao ativá-lo aceitas as condições da Let’s Encrypt.

O que é preciso **antes**:

- **DNS.** O domínio tem de apontar para a máquina do nó. A autoridade de certificação verifica o nome chegando ao nó pela porta 80.
- **Portas.** A 80 e a 443 têm de estar abertas a partir da Internet. Na maioria dos sistemas, as portas abaixo da 1024 exigem permissões especiais: tem isso em conta se o nó correr com um utilizador dedicado.

Variantes:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- Com vários nomes, todos têm de apontar para a máquina. Repetir o comando substitui a lista.
- Com `--proxy` o nó não pede certificados: o comando escreve um ficheiro `Caddyfile` no diretório do nó, e é o Caddy, posto à frente, quem atende as portas 80 e 443.

O nó pede além disso o certificado de cada domínio próprio que alguém tenha alugado na rede, que esteja verificado e que aponte por DNS para o teu nó. Não tens de fazer nada para isso.

## Validar

O teu nó serve a rede desde que arranca. Para que além disso **valide**, o seu endereço tem de reunir o mínimo de stake: neste momento, {{tokens:minStake}}.

Colocar stake é uma operação assinada por **quem tem os tokens**, não pelo nó. Faz-se a partir do site, ou de um terminal com uma carteira guardada nesse diretório:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

O segundo comando envia saldo livre para a carteira do nó. Precisa dele para o que assina por conta própria (cada verificação de um domínio precisa de ter livres {{maxfee:transfer}}) e para publicar a sua declaração.

Três coisas que quem mantém um validador tem de ter presentes. O pormenor está em [Ser validador](13-ser-validador.md):

- **Se o nó não assinar**, não há penalização e ninguém o afasta. Mas o seu stake não rende, não propõe blocos, e continua a contar para os dois terços que são necessários: com bastantes nós em baixo, a rede para. O site mostra-o em **Rede**, e avisa quem colocou stake nele.
- **A dupla assinatura é penalizada**: é destruída uma parte do stake do nó (neste momento, {{param:slashPct}} %), também do que outros colocaram. Quase sempre é um descuido, e há dois a evitar:
  - **Nunca dois nós com a mesma chave.** Não arranques uma cópia do diretório noutra máquina enquanto o original continua em funcionamento. Para mudar um nó de máquina: para o antigo, copia o diretório inteiro, confirma que o antigo não vai voltar a arrancar sozinho, e arranca o novo.
  - **Nunca restaures um `votes.log` antigo** num validador. O nó poderia voltar a assinar algo que já assinou.
- **A chave do nó está na máquina**, porque assina com ela. Protege a máquina e a palavra-passe.

## Atualizações

### Automática

`init` e `join` deixam-na **ligada**. O nó instala sozinho as versões publicadas pela carteira que o stake tenha autorizado por votação. Se a rede não autorizou nenhuma, ninguém pode publicar e cada nó atualiza-se à mão.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` e `off` valem de imediato, também com o nó em funcionamento, sem o reiniciar. É uma definição do teu nó: mais ninguém a decide.

Como acontece:

1. O nó vê no livro uma versão mais nova do que a sua, assinada pela carteira autorizada, e espera o prazo que a rede tenha fixado.
2. Instala-a numa pasta própria, `software/<huella>/`, dentro do diretório do nó. Não toca no programa em funcionamento nem na tua cópia de git.
3. Verifica que a versão nova arranca o mínimo, espera um tempo ao acaso (para que não reiniciem todos os nós ao mesmo tempo) e termina. O lançador arranca a nova.

O que a máquina precisa:

- **Que o nó tenha sido arrancado com `webchain start`** (diretamente, com `--detach` ou a partir do systemd): é o lançador quem arranca a versão nova.
- **`npm` e acesso ao registo de pacotes**, quando uma versão muda as suas dependências.
- **Espaço em disco** para duas versões: conservam-se a vigente e a anterior, e as mais antigas são apagadas.

**Antes de a deixares ligada**, lê o risco em [Como funciona a rede](11-como-funciona.md) e em [Ser validador](13-ser-validador.md): quem controlar a carteira autorizada executa código na tua máquina, com as permissões do utilizador do nó.

### Voltar atrás

É automático e cobre um só caso: que a versão nova **não arranque**. Se uma versão instalada morrer três vezes seguidas antes de estar um minuto em funcionamento, o lançador aponta-a como falhada (`software/bad.json`), volta à anterior e continua. Esse nó não a instala outra vez.

Se a anterior também não arrancar, a falha não é da versão (uma porta ocupada, o disco cheio): o lançador retira a marca, regista-o e termina, para que sejas tu a ver.

Não cobre uma versão que arranca e se comporta mal. E `autoupdate off` evita que se instalem versões novas, mas não desinstala a que já está: continua a ser a que arranca enquanto for mais nova do que a tua cópia do programa.

### À mão

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Se mantiveres vários nós, atualiza-os um a um. O lançador é a única peça que não se atualiza sozinha: muda quando atualizas à mão.

### As versões de protocolo têm data

Quando a rede aprova uma versão de protocolo nova, esta entra em vigor passado um prazo desde a aprovação: neste momento, {{param:protocolHours}} horas, ou {{param:protocolUrgentHours}} se foi aprovada como urgente. São definições da rede e podem valer 0; nesse caso vigora a partir do bloco seguinte. A data exata vê-se em **Rede → Governação**. O teu nó tem de estar atualizado antes. Caso contrário, deixa de propor e de assinar até o atualizares, e anota-o no seu registo.

## A tua declaração

Quem mantém um nó entrega, a partir da sua máquina, o que a rede aloja. A declaração é um texto teu, público, que diz **ao abrigo de que lei operas, a que te comprometes e como te avisar de um conteúdo**. Serve para que quem encontrar algo ilícito saiba a quem escrever.

Escreve-se num ficheiro de texto, com os parágrafos separados por uma linha em branco, e publica-se com:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- É assinada pela carteira do nó, que paga a comissão: precisa de saldo livre.
- Só a pode publicar um nó que tenha proposto pelo menos um bloco.
- Com as regras atuais, o texto tem de ter pelo menos 40 caracteres. Um texto longo publica-se em várias operações, até 8, e cada uma paga a sua comissão, que inclui o que esse pedaço de texto ocupa.
- Publicar outra vez substitui a anterior.

Também se pode publicar a partir do site, na página **Legal**, com a carteira do nó.

**Onde se vê:** no início da página **Legal**, para quem entra pelo teu nó.

## Retirar um conteúdo só no teu nó

Podes fazer com que o **teu** nó deixe de servir um conteúdo concreto, tu sozinho e sem esperar por nenhuma votação: porque uma autoridade to exige, porque alguém te avisou ou porque o viste tu. Quando se justifica e porque existe esta via está em [Porque existe e o que defende](10-valores.md) e em [Liberdades e limites](10b-libertades-y-limites.md).

**Como se acrescenta.** Edita `config.json`, no diretório do nó, e acrescenta a lista `block`:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Cada entrada tem uma dessas cinco formas: uma aplicação, um dado de um armazém, um nome, um domínio ou o conteúdo de uma operação. Põe só as que precisares. O ficheiro tem de continuar a ser JSON válido: se não o for, o nó não arranca e regista porquê.

**É preciso reiniciar.** O nó lê a lista ao arrancar:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**O que alcança:**

- O teu nó deixa de servir esse conteúdo no site e nas consultas normais. Uma aplicação bloqueada responde com uma página que diz que foi retirada; um dado bloqueado chega sem valor.
- É público: a lista vê-se em **Rede → Retiradas**, no teu nó, como bloqueado só nesse nó.

**O que não alcança:**

- **Os outros nós continuam a servi-lo.** Para o retirar de toda a rede é precisa uma votação.
- **Não apaga nada.** O conteúdo continua na tua cópia do livro, e essa cópia é entregue inteira a qualquer nó que a peça para se pôr em dia.
- **O programa não vigia o conteúdo por ti.** Ficas a saber porque alguém te avisa ou porque uma autoridade to exige.

Se o que há a retirar são dados pessoais, os limites do apagamento estão em [Dados pessoais](16-datos-personales.md).

## Cópias de segurança

**O que guardar:**

| O quê | Porquê |
| --- | --- |
| `node.json` e a palavra-passe (em separado) | É a identidade do nó. Sem ela, o stake colocado nesse endereço fica num nó que não pode assinar. |
| `wallets/` | As restantes chaves do diretório. |
| `config.json` | A tua configuração: endereço, HTTPS, lista de bloqueio. |
| `genesis.json` | O início da rede. Também se pode voltar a pedir a outro nó com `join`. |

O livro (`blocks.jsonl`, `blobs/`) pode voltar a ser descarregado dos outros nós, se os houver. Numa rede de um só nó, a única cópia é a tua. `certs/`, `software/`, `node.log` e `lock.<n>` não é preciso guardá-los.

**O que não fazer:**

- **Não copies o diretório com o nó em funcionamento.** O livro e `votes.log` estão a ser escritos, e a cópia pode ficar a meio. Para o nó, copia e arranca.
- **Não restaures um `votes.log` antigo** num validador, nem arranques a cópia enquanto o original funciona. As duas coisas levam à dupla assinatura.
- **Não guardes a palavra-passe junto da cópia.** As chaves vão cifradas: quem conseguir a cópia sem a palavra-passe não as tem.

## As carteiras do nó

O diretório do nó pode guardar mais carteiras, além da do nó. Servem para assinar operações a partir do terminal com `--from <alias>`.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- O alias admite letras, algarismos, `-` e `_`.
- `wallet import` nunca recebe a chave como argumento: ficaria à vista no histórico e na lista de processos. Lê-a da entrada padrão ou da variável `WEBCHAIN_IMPORT_KEY`.
- `wallet export` mostra a chave no ecrã. Quem a tiver controla a carteira. Fá-lo numa máquina de confiança e limpa o terminal depois.
- Se não indicares `--from`, os comandos que assinam usam a carteira `founder`, que só existe no diretório onde a rede foi criada.
- `wallet list` precisa de que o nó esteja em funcionamento, porque lhe pergunta os saldos.

Não deixes no servidor mais chaves do que as que o nó precisa.

## Comandos úteis

| Comando | Para quê |
| --- | --- |
| `webchain join <url>` | Preparar um nó para uma rede que já existe. |
| `webchain init` | Criar uma rede nova. |
| `webchain start` | Arrancar o nó em primeiro plano. |
| `webchain start --detach` | Arrancá-lo em segundo plano. |
| `webchain stop` | Pedir-lhe que pare. |
| `webchain restart` | Pará-lo e arrancá-lo outra vez em segundo plano. |
| `webchain logs --lines 200` | Ver as últimas linhas do registo. |
| `webchain status` | Ver o último bloco e quantos validadores e nós conhecidos há. |
| `webchain password` | Alterar a palavra-passe das chaves. |
| `webchain https <dominio>` | Ativar HTTPS com certificados automáticos. |
| `webchain stake <nodo> <cantidad>` | Colocar stake num nó. |
| `webchain transfer <dirección> <cantidad>` | Enviar tokens, por exemplo saldo livre para o nó. |
| `webchain autoupdate status` | Ver a versão em funcionamento e se a atualização automática está ligada. |
| `webchain autoupdate on` / `off` | Ligá-la ou desligá-la neste nó. |
| `webchain statement <fichero>` | Publicar a tua declaração. |
| `webchain wallet new` / `list` / `export` / `import` | Gerir as carteiras do diretório. |
| `webchain --version` | Ver a versão do programa. |
| `webchain --help` | Ver todos os comandos. |

**Seguinte:** [`llms.txt`](../llms.txt), o resumo compacto em inglês para agentes de IA. E se quiseres voltar ao princípio: [O que é a webchain](01-que-es.md).

# 安装并维护节点

**适合谁读：**适合要在一台机器上安装节点并让它持续运行的人：确切的命令、磁盘上会留下什么，以及情况变化时该怎么做。

**建议先读：**[成为验证者](13-ser-validador.md)，它解释了什么是验证、能得到什么、要承担什么风险。本页不再重复：这里是实际操作的部分。想了解节点内部在做什么，请看[网络如何运作](11-como-funciona.md)。

下面的一切都是在终端里用 `webchain` 程序完成的。`webchain --help` 会列出所有命令，`--lang` 可以更改消息的语言。

## 需要什么

- **一台稳定开机的机器**，并且连着互联网。项目没有公布过内存或磁盘方面的数字。节点启动时会把整本账本重新执行一遍，所以需求会随网络的使用而增长。
- **Node.js 22.7 或更高版本**，带 `npm`。
- **`git`**，用来下载程序，也用来手动更新它。
- **一个别人能连得上的端口。**默认情况下节点监听 8080 端口。
- **一个域名**，如果你想要安全连接（HTTPS）。这时节点使用 80 和 443 端口。
- **一个只给节点用的系统用户。**这不是必须的，但这样做比较稳妥：程序会自行更新（见下文），它安装的东西是以这个用户的权限运行的。

## 获取程序

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

请下载完整的仓库，不要加 `--depth`。git 副本的版本是按仓库的变更次数算出来的，裁剪过的副本会少算。

有两件事最好一开始就知道：

- **节点目录。**节点保存的一切（密钥、配置、账本）都在一个目录里。默认是 `.webchain`，位于你执行命令时所在的文件夹之内。如果你想把它放在别处，就给**所有**命令加上 `--dir <ruta>`。本页省略了它。
- **上面的 `alias`** 只在程序所在的文件夹内、并且只在终端的那一次会话里有效。

## 加入一个已有的网络

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` 向那个节点请求网络的起始数据，创建你的节点的密钥，并把目录准备好。它不启动任何东西。结束时它会显示**节点的地址**（以 `w` 开头）：这是节点的身份，质押就是质押给这个地址。

| 选项 | 用途 |
| --- | --- |
| `--url <dirección>` | 别人连到你的节点所用的公开地址。如果不给，就会是 `http://localhost:<puerto>`，它只能用于在同一台机器上做测试。 |
| `--port <número>` | 节点监听的端口。默认是 8080。 |
| `--dir <ruta>` | 节点目录。默认是 `.webchain`。 |

## 创建一个新网络

只有当你想要的是一个**你自己的**、独立的网络时才需要，比如用来测试。创建自己的网络并不会带来任何其他网络的代币或质押。

```sh
webchain init --token "Credit" --symbol CRED
```

`init` 会创建网络的起点、第一个节点（它一开始就在验证）和**创始钱包**，网络诞生时所有代币都在这个钱包里。

| 选项 | 用途 |
| --- | --- |
| `--token "<nombre>"` | 代币的名称。 |
| `--symbol <SÍMBOLO>` | 它的符号：2 到 8 个字母或数字。 |
| `--supply <cantidad>` | 网络诞生时有多少代币。默认是 100000000。 |
| `--stake <cantidad>` | 其中有多少在诞生时就质押在第一个节点上。默认是网络诞生时的最低验证质押。 |
| `--port`、`--url`、`--dir` | 与 `join` 中相同。 |

一开始由创始钱包独自决定：全部初始质押都是它的。网络启动之后，节点就不再需要它。请把它的密钥保存到机器之外（`webchain wallet export founder`），并把 `wallets/founder.json` 文件从机器上移走。

## 节点目录里会留下什么

| 文件或文件夹 | 是什么 |
| --- | --- |
| `node.json` | 节点的密钥，用你的密码加密。节点用它给区块签名。 |
| `wallets/` | 保存在这个目录里的其他钱包，加密方式相同。用了 `init` 的话，`founder.json` 就在这里。 |
| `config.json` | **这个**节点的配置：端口、地址、它知道的节点、自动更新、HTTPS 和本地屏蔽列表。 |
| `genesis.json` | 网络的起点。同一网络的所有节点上都一样。 |
| `blocks.jsonl` | 账本：每行一个区块，带着它的签名。 |
| `blobs/` | 已发布应用的文件。 |
| `votes.log` | 这个节点签过的东西。它防止节点把同一样东西签两次。 |
| `lock.<n>` | 表示有一个节点正在用这个目录运行。由程序管理。 |
| `node.log` | 节点在后台运行时的日志。 |
| `software/` | 自动更新安装的各个版本。 |
| `certs/` | HTTPS 的证书，如果你启用了它。 |
| `repair.json` | 只有当节点独自留在一条分叉上、因而不得不自我修复之后才会有。 |

密钥、配置和账本在创建时只有运行节点的那个用户可以读取。

## 密钥的密码

第一次在一个目录里创建密钥时（`init`、`join` 或 `wallet new`），程序会要求你**选一个密码**：输入两次，不显示你敲的内容，长度不少于 8 个字符。这个目录里的所有私钥都用它加密。磁盘上只有地址是可读的。

每次需要用到密钥时都会再问一次：启动节点、给一笔操作签名、导出密钥。节点只在运行期间把自己的密钥放在内存里。

**忘记的密码无法找回。**请把它保存在安全的地方，放在机器之外。

程序按以下顺序寻找密码：

1. 在你用 `--password-file <fichero>` 指定的文件里；
2. 在环境变量 `WEBCHAIN_PASSWORD` 里；
3. 在终端里向你询问。

```sh
webchain start --password-file /etc/webchain/password.txt
```

**无人值守启动。**一个自行启动的节点（例如在机器重启之后）需要从某个地方取得密码，而办法只有这两种：文件或变量。这样一来，密钥的安全程度就与那个地方相同。请让它只能被节点的用户或管理员读取；与其用一个放在密钥旁边的文件，不如用你系统的机密存储。

**更改密码：**

```sh
webchain password
```

它会询问当前密码和新密码（新密码两次）。它会把目录里的所有密钥重新加密，要么全部，要么一个都不改：如果中途被打断，下一条命令会把更改做完，或者让所有密钥都保持原来的密码。要在没有终端的情况下进行，就把新密码放在变量 `WEBCHAIN_NEW_PASSWORD` 里传入。运行中的节点会继续工作；新密码要到它下次启动时才用得上，所以也请在你为启动而保存密码的地方把它改掉。

## 启动、停止与查看

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** 让节点在前台运行，并把它记录的内容写到终端。加上 `--port` 或 `--url` 可以更改端口或地址，更改会被保存下来。
- **`start --detach`** 让它在后台运行。密码在内存中传给节点：不会写到磁盘上。它记录的内容写入 `node.log`。
- **`stop` 和 `restart` 是请节点停下**；它们不杀任何进程。如果目录里有一个可能是节点、却不像节点那样应答的进程，它们什么都不停、什么都不启动，并且会告诉你。`restart` 在停止之前先检查密码；如果节点原本没有在运行，就把它启动。
- **`status`** 询问这个目录的节点。加上 `--node <dirección>` 则询问另一个节点。
- **节点在重新加载账本期间还不会应答。**刚启动时，`status` 可能说没有连接，`stop` 可能说进程没有应答。等一等再试。

每个目录只能有一个节点在运行。第二次启动会被拒绝，并且会说明原因。

### 什么是启动器

`webchain start` 并不是节点：它是一个小小的**启动器**，把节点作为子进程启动。它做四件事：

1. 选择要启动哪个程序：如果自动更新安装的版本比你用来启动的程序更新，就用那个版本；否则就用你的这个程序。
2. 每次启动时把密码传给节点，既不留在磁盘上，也不让其他进程看到。
3. 当节点结束并要求重新启动时，再次启动它：因为它安装了新版本，或者因为它独自留在一条分叉上之后完成了自我修复。
4. 如果某个已安装的版本启动不了，就退回到上一个版本（见下文）。

**它不是进程监管器。**如果节点自己死掉了，启动器会随它一起结束，没有人会再把它启动起来。

### 断电或机器重启之后

手动启动的节点（`start` 或 `start --detach`）**不会自己回来**。必须再启动一次，并输入密码。

启动时，节点会把磁盘上的账本重新执行一遍，向其他节点请求它缺少的区块，然后继续运行。它已经签过的东西都在 `votes.log` 里，不会签第二次。如果 `votes.log` 存在却无法读取，节点就不会启动：在不清楚它签到了哪个区块之前，不要删除这个文件。

一种少见的情况：停电之后，系统可能已经把那个死掉的节点的进程号分配给了别的程序。节点拿不准时就不启动，并告诉你该删除哪个 `lock.<n>` 文件。只有在你确定没有任何节点正在用这个目录运行时，才删除它。

在某些情况下节点也会有意停下，并把这件事记录下来：当它无法写入磁盘时，或者当网络已经转到一个你的程序不认识的协议版本时（这时它会停止提议和签名，直到你更新它）。

### 让系统来启动它

对于要稳定运行的节点，让系统来启动并看护它。使用 systemd：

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

`/etc/webchain/password.env` 只有一行，`WEBCHAIN_PASSWORD=…`，并且应当只有管理员可以读取（`chmod 600`）。

对同一个目录，请使用 systemd **或者** `--detach`，不要两者并用。使用 systemd 时，停止和重启用 `systemctl`，查看日志用 `journalctl`。

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

第一条命令只更改配置；从下一次启动起生效。从那以后，节点监听 80 端口（HTTP）和 443 端口（HTTPS），它的地址变为 `https://your-node.example`，并且会自行向 Let’s Encrypt 申请和续期证书。启用它就表示你接受 Let’s Encrypt 的条款。

**事先**需要什么：

- **DNS。**域名必须指向节点所在的机器。证书颁发机构通过 80 端口连到节点来核实这个名称。
- **端口。**80 和 443 端口必须对互联网开放。在大多数系统上，1024 以下的端口需要特殊权限：如果节点以专用用户运行，请把这一点考虑进去。

几种变体：

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- 有多个名称时，它们全都必须指向这台机器。再次执行这条命令会替换整个列表。
- 加上 `--proxy` 时，节点不申请证书：这条命令会在节点目录里写出一个 `Caddyfile` 文件，由放在前面的 Caddy 来处理 80 和 443 端口。

此外，对于有人在网络上租用的每一个自有域名，只要它已通过核实并且 DNS 指向你的节点，节点也会为它申请证书。你不需要为此做任何事。

## 验证

你的节点从启动起就在为网络提供服务。要让它还能**验证**，它的地址必须凑够最低质押：目前是 {{tokens:minStake}}。

质押是一笔由**持有代币的人**签名的操作，而不是由节点签名。可以在网页上进行，也可以在终端里用保存在那个目录中的钱包进行：

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

第二条命令把自由余额发送到节点的钱包。节点自己签名的事情需要它（每次核实一个域名都需要有 {{maxfee:transfer}} 的自由余额），发布它的声明也需要它。

维护验证者的人必须记住三件事。详情见[成为验证者](13-ser-validador.md)：

- **如果节点不签名**，不会受罚，也没有人会把它排除在外。但它的质押不产生收益，它不提议区块，却仍然计入所需的三分之二：宕机的节点足够多时，网络就会停下。网页在**网络**中显示这一点，并通知向它质押的人。
- **双重签名会受到罚没**：节点的一部分质押会被销毁（目前是 {{param:slashPct}} %），其他人质押给它的也包括在内。这几乎总是出于疏忽，有两种疏忽要避免：
  - **绝不要让两个节点使用同一个密钥。**原来的节点还在运行时，不要在另一台机器上启动这个目录的副本。要迁移节点：停掉旧的，复制整个目录，确认旧的不会再自行启动，然后启动新的。
  - **绝不要**在验证者上**恢复旧的 `votes.log`**。节点可能把已经签过的东西再签一次。
- **节点的密钥就在机器上**，因为节点要用它签名。请保护好机器和密码。

## 更新

### 自动更新

`init` 和 `join` 会让它处于**开启**状态。节点会自行安装由质押通过投票授权的那个钱包所发布的版本。如果网络没有授权任何钱包，就没有人能发布，每个节点都靠手动更新。

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` 和 `off` 立即生效，节点正在运行时也一样，不需要重启。这是你的节点的一项设置：别人不能替你决定。

过程是这样的：

1. 节点在账本里看到一个比自己更新的版本，由获授权的钱包签名，然后等待网络设定的期限。
2. 把它安装到节点目录内一个单独的文件夹 `software/<huella>/` 里。它不碰正在运行的程序，也不碰你的 git 副本。
3. 检查新版本至少能启动起来，再等待一段随机的时间（以免所有节点同时重启），然后结束。启动器会启动新版本。

机器需要具备什么：

- **节点是用 `webchain start` 启动的**（直接启动、加 `--detach` 或由 systemd 启动）：启动新版本的正是启动器。
- **`npm` 以及对软件包仓库的访问**，当某个版本更改了它的依赖时需要。
- **磁盘空间**，够放两个版本：当前版本和上一个版本会保留，更旧的会被删除。

**在让它保持开启之前**，请阅读[网络如何运作](11-como-funciona.md)和[成为验证者](13-ser-validador.md)中讲到的风险：谁控制了获授权的钱包，谁就能以节点用户的权限在你的机器上执行代码。

### 回退

回退是自动的，只涵盖一种情况：新版本**启动不了**。如果一个已安装的版本连续三次在运行不满一分钟时就死掉，启动器会把它记为失败（`software/bad.json`），退回到上一个版本并继续运行。这个节点不会再安装它。

如果上一个版本也启动不了，那问题就不在版本上（端口被占用、磁盘已满）：启动器会撤掉这个标记，把情况记录下来，然后结束，留给你来查看。

它不涵盖能启动但行为不正常的版本。另外，`autoupdate off` 会阻止安装新版本，但不会卸载已经装上的那个：只要它比你的程序副本更新，启动的就仍然是它。

### 手动更新

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

如果你维护着多个节点，请一个一个地更新。启动器是唯一不会自行更新的部分：它在你手动更新时才会改变。

### 协议版本是有日期的

网络通过一个新的协议版本后，它会在自通过起经过一段期限后生效：目前是 {{param:protocolHours}} 小时，如果以紧急方式通过，则是 {{param:protocolUrgentHours}} 小时。它们是网络的设置，可以为 0；那样的话，版本从下一个区块起生效。确切的日期可以在**网络 → 治理**里看到。你的节点必须在此之前完成更新。否则它会停止提议和签名，直到你更新它，并把这件事写进自己的日志。

## 你的声明

维护节点的人，是从自己的机器上把网络所托管的内容交付出去的。声明是一段属于你的公开文字，说明**你依据哪国法律运营，你承诺什么，以及如何就某项内容通知你**。它的作用是让发现违法内容的人知道该写信给谁。

把它写在一个文本文件里，段落之间用一个空行隔开，然后这样发布：

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- 它由节点的钱包签名，手续费也由这个钱包支付：钱包需要有自由余额。
- 只有提议过至少一个区块的节点才能发布。
- 按照目前的规则，文字至少要有 40 个字符。较长的文字会分成多笔操作发布，最多 8 笔，每一笔都支付自己的手续费，其中包含这段文字所占用的空间。
- 再次发布会替换之前的声明。

也可以在网页上的**法律**页面用节点的钱包发布。

**在哪里能看到：**在**法律**页面的开头，显示给经由你的节点进入的人。

## 仅在你的节点上下架一项内容

你可以让**你的**节点不再提供某一项具体内容，由你独自完成，不必等待任何投票：因为某个机关要求你这样做，因为有人通知了你，或者因为你自己看到了。什么时候适用、这条途径为什么存在，见[它为什么存在，又坚持什么](10-valores.md)和[自由与界限](10b-libertades-y-limites.md)。

**如何添加。**编辑节点目录里的 `config.json`，加入 `block` 列表：

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

每个条目采用这五种形式之一：一个应用、某个存储里的一条数据、一个名称、一个域名，或一笔操作的内容。只写你需要的那些。这个文件必须仍然是合法的 JSON：如果不是，节点不会启动，并会记录原因。

**需要重启。**节点在启动时读取这个列表：

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**它管得到什么：**

- 你的节点不再在网页上和普通查询中提供这项内容。被屏蔽的应用会返回一个页面，说明它已被下架；被屏蔽的数据返回时不带值。
- 这是公开的：这个列表可以在你的节点的**网络 → 下架**中看到，标为仅在该节点被屏蔽。

**它管不到什么：**

- **其他节点仍然在提供它。**要把它从整个网络下架，需要一次投票。
- **它不删除任何东西。**内容仍然在你的账本副本里，而任何节点为了跟上进度来请求这份副本时，都会完整地拿到它。
- **程序不会替你监视内容。**你之所以得知，是因为有人通知你，或者因为某个机关要求你这样做。

如果要下架的是个人数据，删除的界限见[个人数据](16-datos-personales.md)。

## 备份

**要保存什么：**

| 什么 | 为什么 |
| --- | --- |
| `node.json` 和密码（分开保存） | 这是节点的身份。没有它，质押给那个地址的质押就留在了一个无法签名的节点上。 |
| `wallets/` | 目录里的其他密钥。 |
| `config.json` | 你的配置：地址、HTTPS、屏蔽列表。 |
| `genesis.json` | 网络的起点。也可以用 `join` 向另一个节点重新请求。 |

账本（`blocks.jsonl`、`blobs/`）可以从其他节点重新下载，如果有其他节点的话。在只有一个节点的网络里，唯一的一份就是你的。`certs/`、`software/`、`node.log` 和 `lock.<n>` 不需要保存。

**不要做什么：**

- **不要在节点运行时复制目录。**账本和 `votes.log` 正在被写入，副本可能只写了一半。先停掉节点，复制，再启动。
- **不要**在验证者上**恢复旧的 `votes.log`**，也不要在原来的节点还在运行时启动副本。这两件事都会导致双重签名。
- **不要把密码和备份放在一起。**密钥是加密的：拿到备份却没有密码的人，并没有拿到密钥。

## 节点的钱包

除了节点自己的钱包，节点目录还可以保存更多钱包。它们用来在终端里通过 `--from <alias>` 给操作签名。

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- 别名可以使用字母、数字、`-` 和 `_`。
- `wallet import` 从不以参数形式接收密钥：那样它会暴露在命令历史和进程列表里。它从标准输入或变量 `WEBCHAIN_IMPORT_KEY` 读取密钥。
- `wallet export` 会把密钥显示在屏幕上。谁拿到它，谁就控制这个钱包。请在可信的机器上操作，之后清空终端。
- 如果不指定 `--from`，需要签名的命令会使用 `founder` 钱包，它只存在于创建网络的那个目录里。
- `wallet list` 需要节点正在运行，因为它要向节点查询余额。

不要在服务器上留下超出节点所需的密钥。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `webchain join <url>` | 为加入一个已有的网络准备节点。 |
| `webchain init` | 创建一个新网络。 |
| `webchain start` | 在前台启动节点。 |
| `webchain start --detach` | 在后台启动它。 |
| `webchain stop` | 请它停下。 |
| `webchain restart` | 停掉它，再在后台重新启动。 |
| `webchain logs --lines 200` | 查看日志的最后几行。 |
| `webchain status` | 查看最新区块，以及已知的验证者和节点有多少。 |
| `webchain password` | 更改密钥的密码。 |
| `webchain https <dominio>` | 启用带自动证书的 HTTPS。 |
| `webchain stake <nodo> <cantidad>` | 向一个节点质押。 |
| `webchain transfer <dirección> <cantidad>` | 发送代币，例如给节点发送自由余额。 |
| `webchain autoupdate status` | 查看正在运行的版本，以及自动更新是否开启。 |
| `webchain autoupdate on` / `off` | 在这个节点上开启或关闭它。 |
| `webchain statement <fichero>` | 发布你的声明。 |
| `webchain wallet new` / `list` / `export` / `import` | 管理目录里的钱包。 |
| `webchain --version` | 查看程序的版本。 |
| `webchain --help` | 查看所有命令。 |

**下一页：**[`llms.txt`](../llms.txt)，为 AI 代理准备的英文精简摘要。如果你想回到开头：[什么是 webchain](01-que-es.md)。

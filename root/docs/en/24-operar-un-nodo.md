# Installing and maintaining a node

**Who this is for:** those who are going to install a node on a machine and keep it running: the exact commands, what is left on disk and what to do when something changes.

**What to read first:** [Being a validator](13-ser-validador.md), which explains what validating is, what you receive and what you risk. This page does not repeat it: it is the practical part. To understand what the node does inside, [How the network works](11-como-funciona.md).

Everything that follows is done with the `webchain` program from a terminal. `webchain --help` shows all the commands, and `--lang` changes the language of the messages.

## What is needed

- **A machine that stays switched on reliably**, with an Internet connection. The project has not published memory or disk figures. On starting, the node executes the whole ledger again, so the requirements grow with the use of the network.
- **Node.js 22.7 or later**, with `npm`.
- **`git`**, to download the program and to update it by hand.
- **A port the others can reach.** By default the node listens on 8080.
- **A domain**, if you want a secure connection (HTTPS). The node then uses ports 80 and 443.
- **A system user just for the node.** It is not compulsory, but it is the prudent thing: the program updates itself (further down), and what it installs runs with that user’s permissions.

## Getting the program

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain --version
```

Download the whole repository, without `--depth`. The version of a git copy is worked out from the number of changes in the repository, and a truncated copy counts too few.

Two things worth knowing from the start:

- **The node’s directory.** Everything the node keeps (keys, configuration, ledger) is in one directory. By default it is `.webchain`, inside the folder from which you run the command. If you want it somewhere else, add `--dir <ruta>` to **all** the commands. It is left out on this page.
- **The `alias` above** only holds inside the program’s folder and in that terminal session.

## Joining a network that already exists

```sh
webchain join https://a-node-of-the-network.example --url https://your-node.example
```

`join` asks that node for the network’s starting data, creates your node’s key and leaves the directory ready. It does not start anything. When it finishes it shows **the node’s address** (it begins with `w`): it is its identity, and it is to that address that stake is added.

| Option | What it is for |
| --- | --- |
| `--url <dirección>` | The public address through which the others will reach your node. If you do not give it, it stays as `http://localhost:<puerto>`, which is only good for tests on the same machine. |
| `--port <número>` | The port it listens on. By default, 8080. |
| `--dir <ruta>` | The node’s directory. By default, `.webchain`. |

## Creating a new network

Only if what you want is a network **of your own**, a separate one, for example for testing. Creating a network of your own gives no tokens or stake of any other.

```sh
webchain init --token "Credit" --symbol CRED
```

`init` creates the start of the network, the first node (which already validates) and the **founding wallet**, which is born with all the tokens.

| Option | What it is for |
| --- | --- |
| `--token "<nombre>"` | The token’s name. |
| `--symbol <SÍMBOLO>` | Its symbol: 2 to 8 letters or digits. |
| `--supply <cantidad>` | How many tokens the network is born with. By default, 100000000. |
| `--stake <cantidad>` | How many of them are born in stake on the first node. By default, the minimum for validating that the network is born with. |
| `--port`, `--url`, `--dir` | The same as in `join`. |

The founding wallet decides alone at the start: all the initial stake is its own. Once the network is running, the node does not need it. Keep its key off the machine (`webchain wallet export founder`) and remove the file `wallets/founder.json` from it.

## What is left in the node’s directory

| File or folder | What it is |
| --- | --- |
| `node.json` | The node’s key, encrypted with your password. It signs the blocks with it. |
| `wallets/` | Other wallets kept in this directory, encrypted in the same way. With `init`, `founder.json` is here. |
| `config.json` | The configuration of **this** node: port, address, the nodes it knows, automatic updating, HTTPS and the local block list. |
| `genesis.json` | The start of the network. It is the same on every node of the same network. |
| `blocks.jsonl` | The ledger: one block per line, with its signatures. |
| `blobs/` | The files of the published applications. |
| `votes.log` | What this node has signed. It stops it signing the same thing twice. |
| `lock.<n>` | It marks that a node is running with this directory. The program manages it. |
| `node.log` | The node’s log when it runs in the background. |
| `software/` | The versions installed by automatic updating. |
| `certs/` | The HTTPS certificates, if you turn it on. |
| `repair.json` | Only if the node had to repair itself after being left alone on a branch. |

The keys, the configuration and the ledger are created readable only by the user that runs the node.

## The password for the keys

The first time you create a key in a directory (`init`, `join` or `wallet new`), the program asks you to **choose a password**: twice, without showing what you type, and of 8 characters or more. All the private keys in that directory are encrypted with it. On disk only the address stays readable.

It is asked for again every time a key is needed: to start the node, to sign an operation and to export a key. The node has its key in memory only while it is running.

**A forgotten password cannot be recovered.** Keep it in a safe place, off the machine.

The program looks for it in this order:

1. in the file you indicate with `--password-file <fichero>`;
2. in the environment variable `WEBCHAIN_PASSWORD`;
3. by asking for it in the terminal.

```sh
webchain start --password-file /etc/webchain/password.txt
```

**Starting with nobody in front of it.** A node that starts by itself (after the machine restarts, for example) needs the password from somewhere, and there are only those two ways: the file or the variable. The keys are then as secure as that place. Let only the node’s user or the administrator be able to read it, and better your system’s secrets store than a file next to the keys.

**Changing it:**

```sh
webchain password
```

It asks for the current one and the new one (twice). It encrypts all the keys in the directory again, all or none: if it is interrupted, the next command finishes the change or leaves them all with the previous password. To do it without a terminal, the new one is passed in the variable `WEBCHAIN_NEW_PASSWORD`. A running node keeps working; the new password will be needed the next time it starts, so change it too wherever you keep it for starting.

## Starting, stopping and looking

```sh
webchain start               # foreground: stops with Ctrl+C or when you close the terminal
webchain start --detach      # background: asks for the password, starts the node and returns
webchain stop                # asks the background node to stop
webchain restart             # stops it and starts it again in the background
webchain logs                # the last 40 lines of <dir>/node.log
webchain logs --lines 200
webchain status              # chain, last block, validators, known nodes, token
```

- **`start`** leaves the node in the foreground and writes to the terminal what it is logging. With `--port` or `--url` it changes the port or the address, and the change is saved.
- **`start --detach`** leaves it in the background. The password goes to the node in memory: it is not written to disk. What it logs goes to `node.log`.
- **`stop` and `restart` ask the node to stop**; they kill no process. If in the directory there is a process that could be the node but does not answer as such, they stop nothing, start nothing and tell you so. `restart` checks the password before stopping, and if the node was not running, it starts it.
- **`status`** asks the node of this directory. With `--node <dirección>` it asks another one.
- **While it reloads the ledger, the node does not answer yet.** Right after starting, `status` may say there is no connection, and `stop` that the process does not answer. Wait and try again.

There can only be one running node per directory. A second start is refused and says so.

### What the launcher is

`webchain start` is not the node: it is a small **launcher** that starts the node as a child process. It does four things:

1. It chooses which program to start: the version installed by automatic updating, if it is newer than the program you launch it from; if not, that one.
2. It passes the password to the node on every start, without leaving it on disk or in sight of other processes.
3. It starts it again when the node ends asking for that: because it has installed a new version, or because it has repaired itself after being left alone on a branch.
4. It goes back to the previous version if an installed version does not start (further down).

**It is not a supervisor.** If the node dies on its own, the launcher ends with it and nobody starts it again.

### After an outage or a restart of the machine

A node started by hand (`start` or `start --detach`) **does not come back by itself**. It has to be started again and given the password.

On starting, the node executes again the ledger it has on disk, asks the others for the blocks it is missing and carries on. What it had already signed is in `votes.log`, and it does not sign it twice. If `votes.log` exists and cannot be read, the node does not start: do not delete it without knowing up to which block it signed.

A rare case: after a power cut, the system may have given the dead node’s process number to another program. The node, when in doubt, does not start, and tells you which `lock.<n>` file to delete. Delete it only if you are sure that no node is running with that directory.

The node also stops on purpose in some cases, and logs it: if it cannot write to disk, or if the network has moved to a protocol version your program does not know (it then stops proposing and signing until you update it).

### Letting the system start it

For a stable node, let the system start it and watch over it. With systemd:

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

`/etc/webchain/password.env` has a single line, `WEBCHAIN_PASSWORD=…`, and only the administrator should be able to read it (`chmod 600`).

For one and the same directory, use systemd **or** `--detach`, not both. With systemd, use `systemctl` to stop and restart, and `journalctl` to read the log.

## HTTPS

```sh
webchain https your-node.example
webchain restart
```

The first command only changes the configuration; it holds from the next start. From then on the node listens on port 80 (HTTP) and on 443 (HTTPS), its address becomes `https://your-node.example`, and it requests and renews the certificates from Let’s Encrypt by itself. By turning it on you accept Let’s Encrypt’s terms.

What is needed **beforehand**:

- **DNS.** The domain has to point to the node’s machine. The certificate authority checks the name by reaching the node on port 80.
- **Ports.** 80 and 443 have to be open from the Internet. On most systems, ports below 1024 require special permissions: bear this in mind if the node runs under a dedicated user.

Variants:

```sh
webchain https www.example.com example.com             # several names: the first is the main address
webchain https your-node.example --email you@example.com   # contact address for the certificate authority
webchain https your-node.example --proxy               # keep the node on its port, behind a reverse proxy (Caddy)
```

- With several names, all of them have to point to the machine. Repeating the command replaces the list.
- With `--proxy` the node does not request certificates: the command writes a `Caddyfile` file in the node’s directory, and it is Caddy, placed in front, that serves ports 80 and 443.

The node also requests the certificate of every custom domain that someone has rented on the network, that is checked and that points by DNS to your node. You do not have to do anything for that.

## Validating

Your node serves the network from the moment it starts. For it to **validate** as well, its address has to gather the minimum stake: right now, {{tokens:minStake}}.

Adding stake is an operation signed by **whoever has the tokens**, not by the node. It is done from the web, or from a terminal with a wallet kept in that directory:

```sh
webchain stake <node-address> <amount> --from <alias>
webchain transfer <node-address> <amount> --from <alias>     # a small free balance for the node's own fees
```

The second command sends free balance to the node’s wallet. It needs it for what it signs on its own account (each check of a domain needs {{maxfee:transfer}} free) and to publish its statement.

Three things that whoever maintains a validator has to keep in mind. The detail is in [Being a validator](13-ser-validador.md):

- **If the node does not sign**, there is no penalty and nobody sets it aside. But its stake does not yield, it does not propose blocks, and it still counts towards the two thirds that are needed: with enough nodes down, the network stops. The web shows it in **Network**, and warns those who added stake to it.
- **Double-signing is penalised**: part of the node’s stake is destroyed (right now, {{param:slashPct}}%), including what others added. It is almost always an oversight, and there are two to avoid:
  - **Never two nodes with the same key.** Do not start a copy of the directory on another machine while the original is still running. To move a node: stop the old one, copy the whole directory, check that the old one is not going to start again by itself, and start the new one.
  - **Never restore an old `votes.log`** on a validator. The node could sign again something it already signed.
- **The node’s key is on the machine**, because it signs with it. Protect the machine and the password.

## Updates

### Automatic

`init` and `join` leave it **turned on**. The node installs by itself the versions published by the wallet that the stake has authorised by vote. If the network has authorised none, nobody can publish and each node is updated by hand.

```sh
webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
webchain autoupdate off        # this node is updated by hand from now on
webchain autoupdate on
```

`on` and `off` take effect at once, also with the node running, without restarting it. It is a setting of your node: nobody else decides it.

How it happens:

1. The node sees in the ledger a version newer than its own, signed by the authorised wallet, and waits for the period the network has set.
2. It installs it in a folder of its own, `software/<huella>/`, inside the node’s directory. It does not touch the running program or your git copy.
3. It checks that the new version starts at the most basic level, waits a random time (so that the nodes do not all restart at once) and ends. The launcher starts the new one.

What the machine needs:

- **That the node was started with `webchain start`** (directly, with `--detach` or from systemd): it is the launcher that starts the new version.
- **`npm` and access to the package registry**, when a version changes its dependencies.
- **Disk space** for two versions: the current one and the previous one are kept, and the older ones are deleted.

**Before leaving it turned on**, read about the risk in [How the network works](11-como-funciona.md) and in [Being a validator](13-ser-validador.md): whoever controls the authorised wallet runs code on your machine, with the permissions of the node’s user.

### Rolling back

It is automatic and covers a single case: that the new version **does not start**. If an installed version dies three times in a row before it has been running for a minute, the launcher notes it down as failed (`software/bad.json`), goes back to the previous one and carries on. That node does not install it again.

If the previous one does not start either, the fault is not in the version (a port in use, the disk full): the launcher removes the mark, logs it and ends, for you to look at it.

It does not cover a version that starts and misbehaves. And `autoupdate off` prevents new versions from being installed, but does not uninstall the one already there: it is still the one that starts as long as it is newer than your copy of the program.

### By hand

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

If you maintain several nodes, update them one at a time. The launcher is the only piece that does not update itself: it changes when you update by hand.

### Protocol versions have a date

When the network approves a new protocol version, it comes into force once a period has passed since approval: right now, {{param:protocolHours}} hours, or {{param:protocolUrgentHours}} if it was approved as urgent. They are network settings and can be 0; then it applies from the next block. The exact date can be seen under **Network → Governance**. Your node has to be updated before then. If not, it stops proposing and signing until you update it, and notes it in its log.

## Your statement

Whoever maintains a node delivers from their machine what the network hosts. The statement is a text of yours, public, that says **under which law you operate, what you commit to and how to notify you of a piece of content**. Its purpose is that whoever finds something unlawful knows whom to write to.

It is written in a text file, with the paragraphs separated by a blank line, and is published with:

```sh
webchain statement statement.txt
webchain statement --remove          # withdraws it
```

- The node’s wallet signs it, and pays the fee: it needs free balance.
- Only a node that has proposed at least one block can publish it.
- With the current rules, the text has to have at least 40 characters. A long one is published in several operations, up to 8, and each one pays its fee, which includes the space that piece of text takes up.
- Publishing again replaces the previous one.

It can also be published from the web, on the **Legal** page, with the node’s wallet.

**Where it is seen:** at the top of the **Legal** page, for whoever comes in through your node.

## Withdrawing a piece of content on your node only

You can make **your** node stop serving a specific piece of content, by yourself and without waiting for any vote: because an authority requires it of you, because someone has notified you or because you have seen it yourself. When it is appropriate and why this route exists is in [Why it exists and what it stands for](10-valores.md) and in [Freedoms and limits](10b-libertades-y-limites.md).

**How it is added.** Edit `config.json`, in the node’s directory, and add the `block` list:

```json
"block": [
  "service:<app id>",
  "record:<store id>:<key>",
  "name:<name>",
  "domain:<domain>",
  "tx:<operation hash>"
]
```

Each entry has one of those five forms: an application, an entry in a data store, a name, a domain or the content of an operation. Put in only the ones you need. The file has to remain valid JSON: if it is not, the node does not start and logs why.

**It has to be restarted.** The node reads the list on starting:

```sh
webchain restart
curl http://localhost:8080/_/api/hidden      # "local" lists what this node blocks on its own
```

**What it reaches:**

- Your node stops serving that content on the web and in normal queries. A blocked application answers with a page saying it has been withdrawn; a blocked entry arrives without a value.
- It is public: the list is seen in **Network → Withdrawals**, on your node, as blocked on that node only.

**What it does not reach:**

- **The other nodes keep serving it.** To withdraw it from the whole network a vote is needed.
- **It erases nothing.** The content is still in your copy of the ledger, and that copy is delivered whole to any node that asks for it in order to catch up.
- **The program does not monitor content for you.** You find out because someone notifies you or because an authority requires it of you.

If what has to be withdrawn is personal data, the limits of erasure are in [Personal data](16-datos-personales.md).

## Backups

**What to keep:**

| What | Why |
| --- | --- |
| `node.json` and the password (separately) | It is the node’s identity. Without it, the stake added to that address is left on a node that cannot sign. |
| `wallets/` | The other keys in the directory. |
| `config.json` | Your configuration: address, HTTPS, block list. |
| `genesis.json` | The start of the network. It can also be requested again from another node with `join`. |

The ledger (`blocks.jsonl`, `blobs/`) can be downloaded again from the other nodes, if there are any. On a network with a single node, the only copy is yours. `certs/`, `software/`, `node.log` and `lock.<n>` do not need to be kept.

**What not to do:**

- **Do not copy the directory with the node running.** The ledger and `votes.log` are being written, and the copy may be left half done. Stop the node, copy and start.
- **Do not restore an old `votes.log`** on a validator, and do not start the copy while the original is working. Both things lead to double-signing.
- **Do not keep the password together with the backup.** The keys are encrypted: whoever gets hold of the backup without the password does not have them.

## The node’s wallets

The node’s directory can hold more wallets, besides the node’s own. They are for signing operations from the terminal with `--from <alias>`.

```sh
webchain wallet new <alias>          # creates a wallet and prints its address
webchain wallet list                 # every wallet in this directory, with balance and stake
webchain wallet export <alias>       # prints the private key (asks for the password)
webchain wallet export node          # this node's key
webchain wallet import <alias>       # stores an existing private key, read from standard input
```

- The alias accepts letters, digits, `-` and `_`.
- `wallet import` never receives the key as an argument: it would be left in sight in the history and in the process list. It reads it from standard input or from the variable `WEBCHAIN_IMPORT_KEY`.
- `wallet export` shows the key on screen. Whoever has it controls the wallet. Do it on a machine you trust and clear the terminal afterwards.
- If you do not indicate `--from`, the commands that sign use the `founder` wallet, which only exists in the directory where the network was created.
- `wallet list` needs the node to be running, because it asks it for the balances.

Do not leave more keys on the server than the node needs.

## Useful commands

| Command | What it is for |
| --- | --- |
| `webchain join <url>` | Preparing a node for a network that already exists. |
| `webchain init` | Creating a new network. |
| `webchain start` | Starting the node in the foreground. |
| `webchain start --detach` | Starting it in the background. |
| `webchain stop` | Asking it to stop. |
| `webchain restart` | Stopping it and starting it again in the background. |
| `webchain logs --lines 200` | Seeing the last lines of the log. |
| `webchain status` | Seeing the last block and how many validators and known nodes there are. |
| `webchain password` | Changing the password for the keys. |
| `webchain https <dominio>` | Turning on HTTPS with automatic certificates. |
| `webchain stake <nodo> <cantidad>` | Adding stake to a node. |
| `webchain transfer <dirección> <cantidad>` | Sending tokens, for example free balance to the node. |
| `webchain autoupdate status` | Seeing the running version and whether automatic updating is turned on. |
| `webchain autoupdate on` / `off` | Turning it on or off on this node. |
| `webchain statement <fichero>` | Publishing your statement. |
| `webchain wallet new` / `list` / `export` / `import` | Managing the directory’s wallets. |
| `webchain --version` | Seeing the program’s version. |
| `webchain --help` | Seeing all the commands. |

**Next:** [`llms.txt`](../llms.txt), the compact summary in English for AI agents. And if you want to go back to the beginning: [What webchain is](01-que-es.md).

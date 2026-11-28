<p align="center"><img src="root/logo.svg" width="96" alt="webchain"></p>

# webchain

A collaborative, decentralized network for serving websites and web apps. Every node answers over plain HTTP and
serves the same thing: the network's own web interface (wallet, apps, public ledger and governance), the apps
people publish, and an API. Everything a person needs to do can be done from the web.

**This is a personal, technical experiment, not a financial product.** Its tokens are not sold: they are given
free. They meter usage so nobody can flood the network, and they decide who validates and who votes. Anyone who
wants to try the network asks for them with the **Request tokens** button in the web: the network hands out a
small amount from a voluntarily funded pool, asks for no data and expects nothing in return (how much and how
often are settings voted by the stake). Validators are not being sought: the nodes that validate belong to the
author and to people he knows personally. The protocol is open, and anyone can run a node.

Designed and built by [Oriol Egea](https://github.com/oegea). The goal is for governance and ownership of the
network to pass gradually to other people, following the network's own rules.

> Most of the documentation is in Spanish, including [the original README](README.es.md), the architecture
> decisions in [`docs/adr/`](docs/adr/) and the code comments. The web interface and the CLI are available in
> 13 languages (`webchain --lang en …`).

## How it works, in one minute

- **Proof of stake**, Tendermint-style: a block is final once validators holding more than 2/3 of the stake sign it.
- **Apps are static sites plus deterministic logic.** Each app is a zip: its web files, and an optional `logic.js`
  that every node runs in a sandbox to decide what gets written to the app's store. Reads are free; writes are
  signed operations that pay a small fee.
- **The network's own rules are an app too** (the *root* service): tokens, stake, governance, names, domains.
  Stakers upgrade it by vote.
- **Governance by stake.** Changes need more than 2/3 of the stake; an emergency halt needs 50 %; irreversible
  things (erasing content, urgent protocol upgrades) need 80 %.
- **Nothing coercive.** The network does not eject or fine idle nodes; it shows who is not signing and lets each
  person move their stake.

## Quick start: run your own network

Requirements: Node.js ≥ 22.7.

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"
```

### 1. Create the network and start the first node

```sh
webchain init --token "Credit" --symbol CRED      # genesis, first validator node and founder wallet
webchain start                                    # http://localhost:8080
```

`init` asks you to **choose a password** (twice; what you type is not shown). It protects the private keys it is
about to create. `start` asks for it again. Details in [Keys and password](#keys-and-password).

`init` creates a `.webchain/` directory with the genesis, the node's key and the founder wallet. Open
`http://localhost:8080`: from the web you can create wallets, send tokens, publish apps, rent names and domains,
stake, and propose and vote on changes.

### 2. Use the founder wallet from the web

The founder wallet owns every token at birth. To manage it from the web interface, export its private key and add
it in the web (**Wallets → Add with a private key**):

```sh
webchain wallet export founder
```

### 3. Add more nodes

On each additional machine (or in another directory, for local testing):

```sh
webchain join http://first-node:8080 --dir .node2 --port 8081 --url http://this-node:8081
webchain start --dir .node2
```

The new node downloads the chain, verifies it by re-executing it, and starts serving immediately. To make it a
**validator**, stake on its address (printed by `join`) until it reaches the minimum:

```sh
webchain stake <node-address> 1000000
webchain transfer <node-address> 100       # a small balance so the node can pay its own fees
```

### 4. Check it

```sh
webchain status          # height, validators, peers, supply
webchain proposals       # open and past governance proposals
```

That is a working network on your machine. The next section is what you need to run a node for real.

## Operating a node

Everything here is configuration of **one node**. It lives in that node's directory (`.webchain/` by default,
or the one you pass with `--dir`) and does not involve the network.

### Keys and password

Two kinds of wallet are created for you as files inside the node's directory:

| Wallet | Created by | File | What it is for |
| --- | --- | --- | --- |
| **Founder** | `init` (once per network) | `wallets/founder.json` | Owns every token at birth: the free supply and the initial stake. Whoever holds it governs the network at the start. |
| **Node** | `init` and every `join` | `node.json` | The node's identity: it signs blocks. People stake *on* this address. It needs a small balance for its own fees. |

**They are encrypted on disk with a password.** The first time you create a network, join one or create a wallet,
the CLI asks you to choose it and encrypts every private key in that directory. Only the address stays readable.
The password is asked again whenever a key is needed: to sign an operation, to export a key, and to start the
node, which keeps its key in memory only while it runs.

```sh
webchain wallet list                         # every wallet in this directory, with balance and stake
webchain wallet export founder               # show a private key (asks for the password)
webchain wallet export node                  # this node's key
webchain wallet export node --dir .node2     # another node's key
webchain wallet new savings                  # another wallet in this directory
webchain password                            # change the password (or set one on keys from an older version)
```

Changing the password re-encrypts every key in the directory **all or nothing**: if it is interrupted (power cut,
full disk), the next command either finishes the change or leaves every key under the old password. Key files are
always written whole and readable only by their owner.

To use any of those wallets from the web, export its key and add it with **Wallets → Add with a private key**.

There is **no way to recover a forgotten password**. Keep the password, or the exported keys, somewhere safe.

Precautions:

- **Whoever has a private key controls that wallet. There is no recovery and no way to change the key.** The
  export prints it on screen: do it on a machine you trust, and clear the terminal afterwards.
- **Treat the founder key as the keys to the whole network.** At the start it controls more than 2/3 of the stake:
  it can change any rule on its own. Keep an offline copy in at least two places. Do not leave it on a server:
  once the network is running, the node does not need it — move `wallets/founder.json` off the machine.
- **The web encrypts wallets in the browser** with the password you choose there, and lets you export an encrypted
  backup. Use a long password; the backup is only as strong as it is.
- **A node's key must stay on its server** (the node signs with it), so protect the server. If that key leaks,
  someone can sign blocks in the node's name and get its stakers penalised. Never run two nodes with the same
  `node.json`: signing two different blocks at the same height is exactly what gets penalised.
- **Use separate wallets for separate jobs**: day-to-day spending from an ordinary wallet, not from the founder one.
- **Back up each node's directory** (`node.json`, `votes.log`), but never restore an *old* `votes.log` on a running
  validator: it could sign again something it already signed.

### Address: port, domains and HTTPS

A node listens on **port 8080** unless told otherwise. That is on purpose: ports below 1024 need administrator
rights on most systems, so the default is one that always works. A public node wants a domain and the standard
web ports:

```sh
webchain https node.example.com     # once: the node will serve https://node.example.com on ports 80 and 443
webchain restart                    # or start it, if it was not running
```

**Several names for the same node.** If it should answer under more than one name — typically with and without
`www` — list them all. The first is its main address; the rest are extra names:

```sh
webchain https www.example.com example.com
```

Before running it, point the DNS of **every** name to the server. Running the command again replaces the list.

**Certificates are automatic.** The node requests and renews them by itself (Let's Encrypt). It does so for
exactly two kinds of name, and for nothing else:

| Name | Where it is set | Who gets the certificate |
| --- | --- | --- |
| The node's own names | `webchain https …` on that node. Node configuration, outside the network. | That node. |
| A domain someone rented on the network, verified, pointing to an app | On the network, from the web or with `webchain domain …`. | Whichever node the domain's DNS points to, the first time a visit arrives there. |

A domain rented on the network is not tied to a node in the ledger: its owner chooses the entry node with DNS.

Other options:

```sh
webchain start --port 9000 --url http://node.example.com    # plain HTTP on another port or address (remembered)
webchain https node.example.com --proxy                     # keep the node on 8080 behind a reverse proxy (Caddy)
webchain https node.example.com --email you@example.com     # contact address for the certificate authority
```

### Running it: foreground, background, supervisor

```sh
webchain start               # foreground: stops when you close the terminal or press Ctrl+C
webchain start --detach      # background: asks for the password, starts the node and returns
webchain logs                # the last lines of its log (<dir>/node.log); --lines 200 for more
webchain restart             # stop it and start it again in the background
webchain stop
```

With `--detach` the password is asked in the terminal and handed to the node through a pipe: it is not written to
disk and it is not left in the process environment.

`stop` and `restart` **ask the node to stop**; they never kill a process by number. While it runs, a node listens on
a private local port and proves who it is with a random secret kept in `<dir>/lock.<n>` (the secret itself is
never sent). If nothing there can prove it is the node, there is no node, whatever the file says. If the file points at a live process that does not answer as a node (a node still
loading its ledger, a node started by an older version, or an unrelated program that got the same process number),
the CLI stops nothing, starts nothing, and tells you. `restart` checks your password before stopping anything.

`--detach` is enough to try things out, but it is **not a supervisor**: if the process dies or the machine
reboots, the node does not come back. And a node stops on purpose in a few situations:

- it cannot write to disk;
- the network moved to a protocol version this software does not know (update it);
- it found itself alone on a branch after a general outage and needs one restart to repair itself.

**For a real node, let the system run it.** With systemd:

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

`/etc/webchain/password.env` holds one line, `WEBCHAIN_PASSWORD=…`, readable only by root (`chmod 600`).
`--password-file <file>` is the alternative. **Be aware of what this means:** an unattended node needs its password
from somewhere, and the keys are then exactly as safe as that place. Prefer your supervisor's secret store over a
file next to the keys.

Use either systemd or `--detach` for a given directory, not both: only one process can run per node directory.

### Updating a node

By default a node updates **by itself** (next section). To update it by hand:

```sh
git pull && npm ci
webchain restart                 # or: sudo systemctl restart webchain
```

Update one node at a time so the network keeps running. Whether the release also needs a vote is explained in
[Upgrading to a new version](#upgrading-to-a-new-version). Use a full clone, not a shallow one (`--depth`): the
version of a git checkout is `major.minor` from `package.json` plus the number of commits, and a shallow clone
counts too few.

### Automatic updates

The node software (kernel, consensus, networking) can update itself **from the network's own ledger**, not from
GitHub. The decision and its risks are in
[docs/adr/0047](docs/adr/0047-actualizacion-automatica-del-software.md). In short:

- **The stake authorises one publishing wallet; it does not vote each version.** A governance proposal, approved
  by more than 2/3 like any rule change, names the wallet and how many hours nodes wait before installing:

  ```sh
  webchain propose publisher <wallet> [--delay-hours N]    # N from 0 to 720; 0 if omitted
  webchain propose publisher none                          # withdraw the authorisation
  ```

  It can also be proposed from the web (Network → Governance), and signed with a Ledger. With no authorised wallet
  there are no automatic updates: nobody can publish. The publishing wallet needs no stake, only balance to pay
  for what it publishes.
- **A version is a zip in the ledger plus one operation that points at it.** The publishing wallet runs
  `webchain release` from a git checkout: it packs the commit (the program, `package.json` stamped with the
  version, and `package-lock.json`; no dependencies, tests, docs or Ledger app), publishes it as an app of its own
  and signs `release`. The version is `major.minor.N`, where `N` is the number of commits: nobody numbers versions
  by hand, and the rules only accept a version strictly higher than the last one.
- **Nothing is published when nothing changed.** The version number goes up with every commit, so `webchain
  release` compares *contents*, not numbers: it records with each release a fingerprint of what the zip carries
  (`tree`, independent of the version stamp) and, if a commit only touched files that do not travel (docs, tests),
  it says so, publishes nothing and ends well. No node reinstalls or restarts for that commit.
- **The publishing wallet only publishes. It proposes nothing and applies nothing.** Each release also carries the
  network rules and web of that commit — the very zip `webchain propose upgrade root` would build, as `root.zip`
  inside the release zip — and records its fingerprint (`release.root`). Whether those rules ever apply is still a
  vote of the stake, proposed by someone who has stake (see *The whole flow* below).
- **Each node decides for itself.** A node with the setting on installs a version when, according to the state it
  has validated itself: there is a release; whoever signed it is *still* the authorised wallet; it is higher than
  the version the node runs; the delay has passed (measured with block times); and the node has not marked it as
  failed.

  ```sh
  webchain autoupdate status     # the setting, the running version, the authorised wallet, the latest release
                                 # and whether the rules and web it carries are the ones in force
  webchain autoupdate off        # this node is updated by hand from now on (no restart needed)
  webchain autoupdate on
  ```

  `init` and `join` leave it **on**. `/_/api/status` shows `software` (the version that node runs).
- **Installing never touches the running program or your checkout.** Each version goes to its own folder,
  `<dir>/software/<fingerprint>/`: the zip is read from the node's own store and checked against the fingerprint in
  the state, unpacked (any path leaving the folder is refused), given its dependencies (copied from the running
  version when `package-lock.json` is identical; otherwise `npm ci --omit=dev --ignore-scripts`, which needs `npm`
  and the package registry), and asked for its `--version`. Only then is it noted as current and the node
  restarts, after a random wait so that not all nodes restart at once. The current version and the previous one
  are kept; older ones are deleted.
- **`webchain start` is a small launcher**, not the node. It starts the newest of *the installed version* and
  *the program it was launched from* as a child process, hands it the password through a pipe, and starts it again
  when it asks to (new version installed, or a branch repair). **Rollback:** if an installed version dies three
  times in a row within a minute of starting, the launcher marks it as failed (`<dir>/software/bad.json`), goes
  back to the previous one and carries on; that node will not install it again. The launcher itself is the one
  piece that only changes when you update by hand. It is still not a supervisor: use systemd as above (the unit
  does not change).

**Publishing on every push.** `.github/workflows/publish.yml` publishes each change to `main` as a version. It
needs two repository settings, and does nothing (successfully) if either is missing, so forks do not publish:

| Setting | Kind | What |
| --- | --- | --- |
| `MAINNET_ENTRY_POINT` | Actions variable | URL of a node of the network |
| `PUBLISH_WALLET_PRIVATE_KEY` | Actions secret | Private key of the authorised publishing wallet |

To do the same from any other machine: `WEBCHAIN_IMPORT_KEY=… webchain wallet import <alias>` (the key is read
from that variable or from standard input, never from an argument) and `webchain release --from <alias> --node <url>`.
`webchain release` must run from a clean checkout: it refuses to publish if the `root/` folder is not exactly the
one in the commit.

**The whole flow, from a change in `main` to the network using it.** Software, rules-and-web and protocol are three
independent pieces; only the *latest* release counts.

1. **A change enters `main`.** The action runs `webchain release`. If the contents are the same as the last release
   (only docs or tests changed), nothing is published and nothing else happens.
2. **The version is published**: the zip of the program (with `root.zip` inside) and the `release` operation, with
   the fingerprints of the contents and of the rules and web.
3. **Nodes install it** by themselves after the delay and restart. This happens for any change in the zip — also
   when only the rules or the web changed, because they travel inside it. A change that is *only* software ends
   here: the web offers nothing to propose.
4. **If the rules or the web changed**, *Network → Governance* shows **“Propose the rules and web of the published
   version”** to wallets with stake (the same notice appears in `webchain autoupdate status`). The button appears
   only if the release was signed by the wallet authorised *today*, under today's authorisation, its rules are not
   the ones in force, and there is no open proposal with them already. Pressing it makes the browser download
   `root.zip` from the node, compute its SHA-256 and go on **only if it is exactly the fingerprint recorded in the
   state**; then it sends an ordinary `upgrade` proposal signed by the active wallet (a Ledger works). If the node,
   or anything in between, serves other bytes, nothing is proposed. Two releases in a row without applying the
   first: the button offers the last one, never the first.
5. **If the software understands a newer protocol** than the network uses, the same page says so (“this node's
   software understands protocol N and the network uses M”) and offers **“Propose the move to protocol N”**, which
   opens the usual protocol form. Propose it once the nodes have updated: a node that does not understand the new
   protocol stops when it activates. While that notice is there, the rules button waits: the new rules may need
   the new protocol (the same order the CLI enforces).
6. **Whoever has stake votes**, as always: more than 2/3. Proposing still requires stake, for everyone — the
   publishing wallet included.

A network whose rules predate this (they do not record `release.root`) needs one manual
`webchain propose upgrade root`; `webchain release` warns when that is the case.

**What this means — read it before leaving it on.**

- **Whoever controls the publishing wallet runs code on every node that updates itself**, with the permissions of
  the user running the node, and can therefore read that node's key. Until now 2/3 of the stake could break the
  network but could not run anything on an operator's machine. It is the greatest power in the project and it
  fits in a secret of an external service.
- **Everything that reaches `main` runs on those nodes within minutes**, with no review in between: one version
  per push, and a delay of **0 by default**. A mistake, or a malicious change that reaches that branch, is a
  version. Withdrawing the authorisation does not undo what is already installed; with a delay greater than
  zero, withdrawing it in time cancels a version.
- Dependencies do not travel in the zip: their content is pinned by hash, but installing them needs the external
  package registry.
- All nodes run the same version at once. Rollback covers "does not start"; it does not cover "starts and
  misbehaves".

What the software cannot enforce and you should do: **run the node as a dedicated system user**; keep the
publishing key only where versions are published; set a delay as soon as there are more operators than the
author; and turn automatic updates off on any node whose operator would rather review each version.

### Command summary

| | |
| --- | --- |
| `webchain init` · `webchain join <node-url>` | Create a network · join an existing one |
| `webchain start [--detach]` · `stop` · `restart` · `logs` | Run the node (`start` is the launcher) |
| `webchain autoupdate on\|off\|status` · `webchain --version` | Automatic updates on this node · the program's version |
| `webchain release [--service <id>]` | Publish this checkout's commit as a software version (authorised wallet only) |
| `webchain status` · `webchain proposals` | Look at the network |
| `webchain https <name> [more names…] [--proxy]` | The node's own names and HTTPS |
| `webchain password` | Change the password of this directory's keys |
| `webchain wallet list` · `new <alias>` · `import <alias>` · `export <alias\|node>` | Wallets kept in this directory |
| `webchain transfer` · `stake` · `unstake` · `withdraw` · `restake` · `claim` | Tokens and stake |
| `webchain grant` · `grant-accept` · `grant-decline` · `grant-cancel` · `unlock` | Transfers with a restriction |
| `webchain handout` · `handout fund <amount>` · `handout claim` | Requesting tokens: state of the handout fund · contribute to it · ask |
| `webchain propose …` · `webchain vote <id> yes\|no` | Governance |
| `webchain deploy <folder>` · `webchain name …` · `webchain domain …` | Apps, names and domains |

Every command accepts `--dir <directory>` (which node), `--node <url>` (talk to another node), `--from <alias>`
(which wallet signs; the founder by default) and `--lang <code>`. `webchain --help` lists them all.

## Token supply: defaults and how to distribute

A new network is born with **100,000,000 tokens**:

| | Default | Why |
| --- | --- | --- |
| Staked on the first node | **10,000** | The minimum for a node to validate: just enough for the network to produce blocks. |
| Free in the founder wallet | **99,990,000** | Everything else. **You** decide how much to stake, from which wallet, and what to hand out. |

The network is born with almost nothing staked on purpose: the founder key lives in a file on a server, and stake
is what governs. Stake the real amount yourself right after creation, from a wallet you keep safer — ideally a
hardware wallet (see [Using a Ledger](#using-a-ledger-unofficial-app)) — **before giving tokens to anyone**.

Change them at creation with `webchain init --supply <total> --stake <staked>`. They cannot be changed afterwards
(new tokens only come from staking yield, 3 % a year by default; a share of every fee is burned).

What matters is **how much is staked and by whom**, not how many tokens exist:

| Share of the stake | What it allows |
| --- | --- |
| More than 1/3 | Blocking: nothing can be decided without you. |
| 50 % | Triggering an emergency halt. |
| More than 2/3 | Deciding: parameters, upgrades, who validates. |
| 80 % | Erasing content, urgent protocol upgrades. |

### A way to distribute them

There is no right answer, but there are ways to do it badly. What follows is guidance for whoever founds their own network with this software. It is not an offer of tokens or stake to anyone: how the token of the author's network stands is explained in its documentation (*The token and the law*).

**Principles**

- **Cede stake to people you know personally, not to wallets.** Talk it over with each of them. Do not publish
  amounts or conditions and do not make it an exchange: whoever receives stake gives nothing in return and
  decides what to do with it.
- **Know which threshold you are crossing.** With the defaults the founder holds 100 % of the stake at birth.
  Below 2/3 you can no longer decide alone; below 1/2 you cannot call an emergency halt alone; below 1/3 you
  cannot even block. Decide *when* it is the right moment to lose each of those, and do not cross them by accident.
- **Make sure the others can actually act.** A network where one wallet holds 95 % is not shared governance. Check
  that, together, the people you chose could approve or block something without you.
- **Do it gradually, never all at once.** If you agree 10 % with someone serious, do not transfer 10 % on day one.
  Send part now and part later, and make each part unlock over time (below).
- **Keep a locked reserve** for the future: people who will join later, things you cannot foresee.
- **Give small free amounts**, about the same for everyone, to whoever asks for tokens to try the network. A hundred 10 MB apps cost about 1,000 tokens. The network can do this by itself, without anyone having to ask you: see [Requesting tokens](#requesting-tokens-the-handout-fund).

**The tool: transfers with a restriction.** When you send tokens (web: *Send → Apply restrictions*; CLI:
`webchain grant`) you can attach **one** restriction per transfer, and the recipient has to accept it:

- *Non-transferable until a date*: they hold it and can stake it, but cannot send or spend it.
- *Must stay staked until a date*: it is born staked on the node you choose, counts for validating and voting
  from the first moment, earns yield, and cannot be withdrawn. The owner can move it to another node.

One restriction per transfer, from 100 tokens, up to 10 years. To release an amount **in tranches**, send several
transfers with different dates:

```sh
# an amount released over four years, in four equal parts, staked on their own node
webchain grant <their-wallet> <part> --days 365  --stake --on <their-node>
webchain grant <their-wallet> <part> --days 730  --stake --on <their-node>
webchain grant <their-wallet> <part> --days 1095 --stake --on <their-node>
webchain grant <their-wallet> <part> --days 1460 --stake --on <their-node>
```

Until they accept, you can withdraw it (`webchain grant-cancel <their-wallet>`). Once accepted it cannot be
revoked: that is the point.

**What distribution does to control**

Only staked tokens vote. The founder decides alone while holding more than 2/3 of the stake, that is, while
everybody else's stake together is less than half of the founder's. From there on the others, together, can block.
Choose that moment on purpose.

**Locking the founder's own stake**

Whoever holds the founder's share can also tie their own hands: lock it as *must stay staked* until a date. It is the
strongest signal you can give — anyone can check on the ledger that those tokens cannot be withdrawn or sold, and
nobody can undo it. It keeps validating, voting and earning yield.

Do it **in staggered tranches, not all until the same date** — for example an equal slice expiring each
year for several years. What is locked cannot be handed over either, and handing stake over is how governance passes to others. If
you lock everything for ten years you keep a majority you cannot give away. With yearly tranches you can never
flood the network at once, and every year a slice becomes free to hand over, or to lock again.

Keep in mind:

- Locking does not reduce your voting power; it guarantees you will not sell or withdraw.
- Yield is not locked: what the stake earns (3 % a year by default) arrives as free tokens.

**Right after creating the network: stake your share yourself, before giving anything to anyone.** Nobody else has
tokens until the founder hands them out, so there is no risk in the network being born with just the minimum
staked — as long as this is the first thing you do. Two ways:

*From a hardware wallet (recommended).* Add a Ledger account in the web, then send it the tokens already staked and
locked in dated tranches. The Ledger account accepts each one from the web (*Wallets* lists them as pending, to accept or decline):

```sh
webchain init                                     # 100 million tokens; 10,000 staked, the rest free in the founder wallet
webchain start
# right away, before any other transfer: your share into stake for your Ledger account, one slice expiring each year
webchain grant <your-ledger-address> <slice> --days 365  --stake --on node
webchain grant <your-ledger-address> <slice> --days 730  --stake --on node
webchain grant <your-ledger-address> <slice> --days 1095 --stake --on node
```

From then on that stake votes, validates and earns yield, and can only be moved with the device. To stake without a
lock instead, send the tokens (`webchain transfer <your-ledger-address> <amount>`) and stake them from the web.

*From the founder wallet itself.* Same commands with `<founder-address>`: sending to yourself with a restriction
takes effect at once (there is nobody to accept it).

Either way, from that moment the ledger shows your share staked, which cannot be withdrawn before each date. **Do this
first.** With a low stake and tokens already given away, whoever received more than you have staked could stake it
and outvote you.

If the network already exists with its initial stake unlocked, the only way is the long one: withdraw a slice
(`webchain unstake node <amount>`), wait the unstaking period (7 days by default, during which that slice does not
vote or validate), collect it (`webchain withdraw`) and stake it again with `webchain grant` as above. Do it slice
by slice, once other validators exist.

**Also**

- Give every node a small balance (a hundred tokens is plenty) for its own fees.
- Spread validators across machines and providers. If all of them lose power at the same instant, a node can end
  up on a fork and need a restart to repair itself (see [PENDIENTES.md](PENDIENTES.md)).
- Start small. The first version supports up to 50 nodes and 100 stakers per node; lifting those limits is the
  first goal of the next major version, by protocol upgrade, without recreating the network.

The reasoning behind the defaults is in [docs/adr/0034](docs/adr/0034-valores-de-fabrica.md).

## Requesting tokens: the handout fund

Someone who wants to try the network needs a few tokens, and should not have to ask a person for them. The network
can hand them out itself: a **Request tokens** button in the web (and `webchain handout claim`) gives a small
amount to whoever asks. It is free for the person asking, who needs no balance and gives no data.

It is **off by default**. To turn it on (protocol version 4):

```sh
webchain handout fund 500                                              # 1. put tokens into the handout fund
webchain propose params '{"handoutAmount":2000000,"handoutHours":24}'  # 2. vote how much, and how often
webchain handout                                                       # the fund, what has been handed out, and when the next one is due
```

- **The tokens come out of a fund, not out of anybody's wallet.** Anyone can contribute to it (`handout fund`, or
  *Ledger → Supply → Contribute to the handout fund* in the web). It is an ordinary, paid operation. What goes in
  cannot be taken back. When the fund holds less than one handout, nothing is handed out.
- **Two network settings**, voted like any other (more than 2/3 of the stake): `handoutAmount`, in minimum units
  (1 token = 1,000,000; `0` turns it off and the button disappears; at most 1,000 tokens) and `handoutHours`
  (at least 1).
- **One handout per interval for the whole network**, not one per wallet: wallets are free to create, so a
  per-wallet limit would limit nothing. Whatever happens, the fund loses at most `handoutAmount` every
  `handoutHours`. The first valid request gets it. Nothing is asked or checked about who is asking — which also
  means a program can take every handout; it costs the fund exactly that rate and no more.
- **A request that would not deliver does not exist.** Requesting pays no fee, so a request is only valid in a
  block if it actually delivers at that point: nodes do not queue it otherwise, an honest proposer does not include
  it, and a block that carries one is rejected. Asking too early costs nothing to anyone and leaves no trace.
- **There is a public record**: `webchain handout`, `/_/api/status` (`handout`), and *Ledger → Supply* in the web
  show the fund's balance, the total handed out, how many handouts and the last one; each contribution and each
  handout is a movement in the ledger (`webchain ledger handout`).

On an existing network both pieces are needed: the protocol version (step 2 below) and the new rules (step 3).
Until both are in place, the two operations simply do not exist. Signing them with a Ledger is not supported yet.
The design and its limits are in [`docs/adr/0049-pedir-tokens.md`](docs/adr/0049-pedir-tokens.md).

## Upgrading to a new version

There are three different things that can change, and the order matters.

| What | Where it lives | How it changes |
| --- | --- | --- |
| **Node software** | Each machine | Nodes with [automatic updates](#automatic-updates) install what the authorised wallet publishes; the rest are updated by hand and restarted. |
| **Protocol version** (kernel rules: what makes a block valid) | Agreed on-chain | Stakers vote the block from which the new version applies. |
| **Network rules and web** (the *root* service) | On-chain | Stakers vote the new package. |

### Step 1 — Update the software on every node

Nodes with [automatic updates](#automatic-updates) on do this by themselves once the version is published (after
the delay the stake has set, each at a slightly different moment). By hand:

```sh
git pull && npm ci
# restart the node (one node at a time, so the network keeps running)
webchain restart
```

New software always understands the older protocol versions, so updated and non-updated nodes keep working
together until the new version is activated. A node that has **not** been updated when a new protocol version
activates stops by itself instead of diverging.

With automatic updates, steps 2 and 3 are also offered as buttons in *Network → Governance* to anyone with stake
(see [the whole flow](#automatic-updates)); the commands below do the same by hand.

### Step 2 — If the release brings a new protocol version, vote it

`webchain status` shows the version in force and the one the software supports.

```sh
webchain propose protocol 7            # from protocol 6 on: no block; it applies once the delay has passed
webchain propose protocol 6 12000      # up to protocol 5: version 6 applies from block 12000 onwards
webchain vote <id> yes                 # other stakers vote, from the CLI or the web
```

From protocol 6 on, an approved version activates by time alone: at the first block whose time is at least the
approval time plus a delay. The delay is a network setting, `protocolHours` (24 by default); the network does not
need to be busy for it to pass. Versions go one at a time. An approved version that is not yet in force can be
cancelled with `webchain propose protocol cancel`.

For security fixes that cannot wait, `--urgent` requires 80 % of the stake and uses its own delay,
`protocolUrgentHours` (1 by default). Both delays are changed by vote (`webchain propose params
'{"protocolHours":0}'`) and may be 0: the version then applies from the block after the one that approves it, with
no time to cancel it, and a node that has not been updated stops at once. Changing a delay does not move a version
that is already approved.

Up to protocol 5 (so, for the step from 5 to 6) the proposal also names a block, at least 20 ahead; the version
activates at the first block at or after that height **and** at least one day after approval (one hour if urgent).
An idle network produces no blocks, so that block only arrives when someone sends operations.

### Step 3 — Upgrade the network rules and the web

```sh
webchain propose upgrade root          # packages ./root and proposes it
webchain vote <id> yes
```

This builds the same zip, byte for byte, that `webchain release` records for that commit, so proposing by hand
and with the web button are the same proposal. The CLI refuses this step while the network is still on an older
protocol version than the software needs: the new rules may depend on it. When the proposal passes, every node switches to the new rules at the same block;
existing data is migrated automatically, a few records per block.

### Before upgrading a real network

- Read the release notes and [`docs/seguridad-lecciones.md`](docs/seguridad-lecciones.md).
- Run the test suites (below) on the new version.
- Try the upgrade on a throw-away copy of your network first.

## Using a Ledger (unofficial app)

The web can sign with a **Ledger Nano S Plus** instead of a key kept in the browser: *Wallets → Use a Ledger*. A
step-by-step assistant checks your browser (Chrome, Edge, Brave or Opera on a computer), asks which model you have,
explains what you are installing, **installs the app from the page itself with one button**, and makes you confirm
your address on the device. With the same 24-word phrase, the Ledger gives the same addresses as the web. Before
signing, the device shows the operation and the web tells you what you should be seeing.

How the installation works: the page talks to the device over USB and does what Ledger's own loader does. Nothing
is installed unless you accept it **on the device**: it asks whether you allow this installer, shows the app and its
identifier, and asks for your PIN. If your browser cannot do it, the assistant also gives the equivalent commands of
Ledger's official tool for a terminal. The network never asks you to run a script.

Read this first:

- **The app is not official and has not been reviewed by Ledger.** It is installed by sideloading, and the device
  warns about it. It is tested on Ledger's emulator and against a simulated device, and it has been used on **one
  physical Nano S Plus**: installed with the button from the web (no developer mode needed), an account added and a
  transfer signed and accepted by the network. The less common paths (text shown simplified, rejecting on the
  device, removing the app, the terminal alternative) and other firmware versions have not been tried on hardware.
- **Compare the identifier.** The device shows the app's identifier before installing. The assistant shows the one
  it expects, and it is also published in [`ledger/README.md`](ledger/README.md): compare it there if you do not
  want to rely on the node you are connected to.
- Only the Nano S Plus is supported. The Nano X cannot install apps from outside Ledger's catalogue; Stax and Flex
  are not supported yet.
- The page must be served over HTTPS (or `localhost`): browsers only let secure pages talk to USB devices.
- **Everything the web lets you do can be signed with the Ledger**, and for operations of the network itself (send,
  stake, vote, names, domains…) the device always shows a readable review: it never signs them blind, and it refuses
  anything with data it does not expect. The screen cannot draw accents or other symbols, so free text that has no
  effect (a node statement, the reason of a proposal) is shown *simplified* — `declaración` as `declaracion`, `?`
  where there is no equivalent — after a screen that says so. What you sign is always the original text. Anything
  that has an effect (addresses, amounts, names, domains) must match exactly or the device will not sign.
- A backup does not carry Ledger accounts: after importing one, add them again with the assistant.

The device app, its protocol and how to build and install it by hand are in [`ledger/`](ledger/README.md).

## Tests

```sh
npm test            # unit, Ledger installer, operator commands, rules, worst-case compute, languages, automatic updates and a real 4-node network
npm run test:web    # the web interface in a real browser (do not run both at once)
```

## Security

The network has been through fourteen rounds of independent attack, each by a fresh reviewer. The last one found
no way for someone without stake to create or steal tokens, halt the network, or write to the ledger without
paying for it. A fifteenth round covered what was added afterwards (encrypted keys, background commands, the Ledger
app and its web integration): it found three serious problems in the operator tooling and none in what the device
signs. A sixteenth, aimed at those fixes, found that the new directory lock let two nodes start with the same key;
the lock was redesigned (numbered lock files that are created, never replaced) and is now tested with many
processes at once. A seventeenth found no serious problem in the automatic updates (largely by reading the code,
so it is not a confirmation), one more gap in that lock for a late starter, and a case where the Ledger showed a
value with an effect in simplified form; both were fixed. An eighteenth, this time attacking with real processes (killing
nodes and launchers at every stage of an installation, tampering with what the node serves to the web), found
nothing serious in the automatic updates or in the web's "propose the published rules" button. Five more rounds
followed, twenty-three in all (nineteen found something serious; four came out clean: 11, 14, 18 and 20). The
nineteenth found that the free "claim tokens" operation let anyone write to the ledger for free through the signature
field; the twentieth confirmed the fix. The twenty-first attacked the new charge by size, which held, and found that
a client with no stake could slow the network to 5 % with 25 MB request bodies that the node parsed before rejecting.
The twenty-second found that the fix for that had left new nodes unable to sync after a single oddly-written block.
The twenty-third confirmed that fix and found, in older code, that a server with no stake answering differently to
two requests could leave a syncing node with a ledger copy missing content; the node now checks exactly the bytes it
stores. A summary by family of failure is in [`SECURITY.md`](SECURITY.md). What was found, why it
could be abused and how it could happen again is written down in
[`docs/seguridad-lecciones.md`](docs/seguridad-lecciones.md); the method is in
[`COMO_PROBAR_SEGURIDAD.md`](COMO_PROBAR_SEGURIDAD.md); and what is known and not yet done is in
[`PENDIENTES.md`](PENDIENTES.md). That is not proof of the absence of bugs: everything has been tested on a single
machine, with no real-world usage and no external audit. Treat this as experimental software — reasonable for a
small network whose tokens have no monetary value, not for real money yet.

## Where things are

| Part | Path |
| --- | --- |
| Kernel (state, block execution, protocol versions) | `src/kernel.js`, `src/params.js` |
| App sandbox and its host thread | `src/vm.js`, `src/vmhost.js`, `src/vmworker.js` |
| Consensus | `src/consensus.js` |
| Node: HTTP, peer network, sync | `src/node.js` |
| Software version, self-update, launcher, release packaging | `src/version.js`, `src/update.js`, `src/launcher.js`, `src/release.js` |
| Network rules (root service) | `root/logic/` |
| Web interface and translations | `root/`, `root/i18n/` |
| CLI | `bin/webchain.js` |
| Example apps | `examples/` |
| Architecture decisions | `docs/adr/` |
| Working guide for contributors | `CLAUDE.md` |

## License

[MIT](LICENSE). You may use, modify and redistribute the software, including to run your own node or your own
network.

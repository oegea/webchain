<p align="center"><img src="root/logo.svg" width="96" alt="webchain"></p>

# webchain

A collaborative, decentralized network for serving websites and web apps. Every node answers over plain HTTP and
serves the same thing: the network's own web interface (wallet, apps, public ledger and governance), the apps
people publish, and an API. Everything a person needs to do can be done from the web.

**This is a technical experiment, not a financial product.** As of today its tokens are not sold or given in
exchange for anything: they meter usage so nobody can flood the network, and they decide who validates and who
votes. You get them by collaborating as a validator or by receiving them from the community.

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

`init` creates a `.webchain/` directory with the genesis, the node's key and the founder wallet. Keep that
directory safe: it holds private keys.

To use the founder wallet from the web interface:

```sh
webchain wallet export founder     # prints the private key; add the wallet in the web with it
```

Open `http://localhost:8080`. From there you can create wallets, send tokens, publish apps, rent names and
domains, stake, and propose and vote on changes.

### 2. Add more nodes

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

In production, always start each node with its public address (`--url https://node.example.com`).
Run it under a process supervisor (systemd, pm2, a container restart policy) so it comes back by itself: a node
stops on purpose in a few situations — it cannot write to disk, the network moved to a protocol version it does
not know, or it found itself alone on a branch and needs to restart to repair it.

### 3. HTTPS

```sh
webchain https node.example.com     # once; the node will use ports 80 and 443
webchain start
```

The node requests and renews its own certificates, and those of every verified domain pointing to an app. Use
`--proxy` instead to generate the configuration for a reverse proxy (Caddy) in front of it.

### 4. Check it

```sh
webchain status          # height, validators, peers, supply
webchain proposals       # open and past governance proposals
```

## Token supply: defaults and how to distribute

A new network is born with **100,000,000 tokens**:

| | Default | Why |
| --- | --- | --- |
| Staked on the first node | **60,000,000** | Stake is what decides. Nobody can reach 1/3 without receiving 30 million. |
| Free in the founder wallet | **40,000,000** | To publish, to hand out, and to fund future validators. |

Change them at creation with `webchain init --supply <total> --stake <staked>`. They cannot be changed afterwards
(new tokens only come from staking yield, 3 % a year by default; a share of every fee is burned).

What matters is **how much is staked and by whom**, not how many tokens exist:

| Share of the stake | What it allows |
| --- | --- |
| More than 1/3 | Blocking: nothing can be decided without you. |
| 50 % | Triggering an emergency halt. |
| More than 2/3 | Deciding: parameters, upgrades, who validates. |
| 80 % | Erasing content, urgent protocol upgrades. |

Recommendations for distributing tokens:

- **Start with a majority and give it away deliberately.** With the defaults, the founder keeps the deciding
  majority until more than half of the initial stake has been handed over. Decide when you want to cross each
  threshold; do not cross it by accident.
- **Never give a single party enough to reach 1/3** unless you mean to give them a veto.
- **Fund validators with conditions.** When sending tokens you can attach one restriction: *non-transferable until
  a date*, or *must stay staked until a date* (the recipient has to accept it). Use "must stay staked" for new
  validators: the tokens secure the network instead of being sold or idle. The stake remains theirs and they can
  move it between nodes.
- **Give publishers small free amounts.** Publishing a hundred 10 MB apps costs about 1,000 tokens, and one
  operation about 0.0005.
- **Give every node a small balance** (a hundred tokens is plenty) for its own fees.
- **Spread validators across machines and providers.** If all of them lose power at the same instant, a node can
  end up on a fork and need manual repair (see [PENDIENTES.md](PENDIENTES.md)).
- **Start small.** The first version supports up to 50 nodes and 100 stakers per node. Those limits can be lifted
  later by a protocol upgrade, without recreating the network.

The reasoning behind the defaults is in [docs/adr/0034](docs/adr/0034-valores-de-fabrica.md).

## Upgrading to a new version

There are three different things that can change, and the order matters.

| What | Where it lives | How it changes |
| --- | --- | --- |
| **Node software** | Each machine | Each operator updates and restarts. |
| **Protocol version** (kernel rules: what makes a block valid) | Agreed on-chain | Stakers vote the block from which the new version applies. |
| **Network rules and web** (the *root* service) | On-chain | Stakers vote the new package. |

### Step 1 — Update the software on every node

```sh
git pull && npm install
# restart the node (one node at a time, so the network keeps running)
webchain start
```

New software always understands the older protocol versions, so updated and non-updated nodes keep working
together until the new version is activated. A node that has **not** been updated when a new protocol version
activates stops by itself instead of diverging.

### Step 2 — If the release brings a new protocol version, vote it

`webchain status` shows the version in force and the one the software supports.

```sh
webchain propose protocol 3 12000      # version 3 applies from block 12000 onwards
webchain vote <id> yes                 # other stakers vote, from the CLI or the web
```

Choose a block far enough ahead for every operator to update. Once approved, the version activates at the first
block at or after that height **and** at least one day after approval. Versions go one at a time. An approved
version that is not yet in force can be cancelled with `webchain propose protocol cancel`.

For security fixes that cannot wait, `--urgent` shortens the delay to one hour and requires 80 % of the stake.

### Step 3 — Upgrade the network rules and the web

```sh
webchain propose upgrade root          # packages ./root and proposes it
webchain vote <id> yes
```

The CLI refuses this step while the network is still on an older protocol version than the software needs: the
new rules may depend on it. When the proposal passes, every node switches to the new rules at the same block;
existing data is migrated automatically, a few records per block.

### Before upgrading a real network

- Read the release notes and [`docs/seguridad-lecciones.md`](docs/seguridad-lecciones.md).
- Run the test suites (below) on the new version.
- Try the upgrade on a throw-away copy of your network first.

## Tests

```sh
npm test            # unit, rules, worst-case compute, languages and a real 4-node network
npm run test:web    # the web interface in a real browser (do not run both at once)
```

## Security

The network has been through fourteen rounds of independent attack, each by a fresh reviewer. The last one found
no way for someone without stake to create or steal tokens, halt the network, or write to the ledger without
paying for it. What was found, why it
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
| Network rules (root service) | `root/logic/` |
| Web interface and translations | `root/`, `root/i18n/` |
| CLI | `bin/webchain.js` |
| Example apps | `examples/` |
| Architecture decisions | `docs/adr/` |
| Working guide for contributors | `CLAUDE.md` |

## License

[MIT](LICENSE). You may use, modify and redistribute the software, including to run your own node or your own
network.

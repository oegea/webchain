# Being a validator

**Who this is for:** those who want to understand what validating is and what running a node involves.

**What to read first:** [How tokens are obtained](03-como-se-obtienen.md), [How the network works](11-como-funciona.md) and [Distribution and governance](12-reparto-y-gobierno.md).

**How things stand today:** Validators are not being sought: there is no call and there are no published conditions. The nodes that validate belong to the author and to people he knows personally and who are part of the project, with whom he has discussed it. The protocol is open: anyone can set up a node with the software, which is free software. Setting up a node of your own, or a network of your own, is not receiving tokens or stake from this one.

## What validating is

A validator is a node with enough stake in its name. It does two things:

- **It proposes blocks when its turn comes.** It takes pending operations, executes them and broadcasts the block.
- **It checks and signs the others’ blocks.** It executes each proposed block for itself and signs it only if it obtains exactly the same result.

A block is final when it is signed by validators with more than two thirds of the validating stake. With the stake spread out, no validator decides alone. At the start that is not so: as long as one node gathers more than two thirds of the validating stake, its signatures are enough to confirm a block, and without it the network stops.

Running a node and governing the network are different things. The vote belongs to whoever **adds** the stake, not to whoever runs the machine. If other people add stake to your node, they vote with what is theirs.

## What is needed

**A machine that stays switched on reliably.** For a small network a modest machine is enough; the project has not published memory or disk figures. Bear in mind two current limits: on starting, the node executes the whole ledger again, and it keeps the history in memory, so the requirements grow with use.

**Node.js 22.7 or later**, and the software from the repository.

**A stable connection and a web address the others can reach.** A node listens by default on port 8080. For a public node a domain and a secure connection (HTTPS) are advisable: the software requests and renews the certificates by itself (`webchain https tu-dominio.example`), once the domain points to the machine. That command moves the node to ports 80 and 443, which on most systems require special permissions: bear this in mind when running it under a dedicated user.

**Stake.** The node validates when it gathers the minimum: right now, {{tokens:minStake}}. It can be added by whoever runs it, by other people or a mixture. On this network, that stake is added or handed over by the author.

**Free balance in the node’s wallet.** The node signs on its own account the checking of domains, which uses up a fee (reporting double-signing is free as long as there is a penalty). With today’s settings very little is enough: each check needs {{maxfee:transfer}} free. That balance is sent to the node’s address by whoever runs it, or by anyone; what the network hands out with **Request tokens** will do for it.

**Time and the will to maintain it.** It is experimental software: you will have to update, look at what the node is logging and react if something fails.

## What you receive

- **What is not destroyed of the fees of the blocks you propose** (right now {{param:burnPct}}% is destroyed). It reaches the node’s wallet. You propose in proportion to your node’s stake.
- **The yield on the stake you yourself have added**, at the percentage set by a setting (right now, {{pct:rewardBps}}% a year), while your node validates and signs. The yield on the stake others add to you is theirs.
- **A vote**, in proportion to your own stake.

What is received here is weight on the network and room to use it, not money. With today’s settings, what a validator’s stake yields is ample for using the network.

## What you risk

**Stake handed over.** If the author hands stake over to someone, he does so with nothing in exchange, and whoever receives it decides what to do with it. The token handed over may carry a technical restriction (“must stay in stake” until a date): it is a property of those tokens. With it they cannot be taken out of stake until the date, but they can be moved to another node (what is moved stays “in transit” for a period before it can be moved again). While they are on a switched-off node, they count towards the two thirds, do not sign and do not yield.

**Double-signing.** If your node signs, in the same attempt, two different versions of the same block, anyone can submit the two signatures as proof, and part of the node’s stake is destroyed (right now, {{param:slashPct}}%): of yours **and of those who added it to you**. Bad faith is not required. The usual causes are oversights:

- starting two nodes with the same key (`node.json`);
- restoring an old copy of the node’s signature file (`votes.log`, in the node’s directory) on a running validator.

**Inactivity.** If your node does not sign, there is no penalty and nobody sets it aside. But while it is not signing, its stake does not yield, you do not propose blocks, and the web warns those who added stake to you that their part is not yielding. They can take it to another node whenever they like.

There is also an effect on everyone: the stake of a node that is down still counts towards the two thirds that are needed. With enough nodes down, the network stops.

**The node’s key.** It has to be on the machine, because the node signs with it. If it leaks, someone can sign in your node’s name and cause a penalty.

**Automatic updating.** If you leave it turned on (it is by default), whoever controls the publishing wallet runs code on your machine. Read about it first in [How it works](11-como-funciona.md), and run the node under a dedicated system user.

**Your liability.** It is the most serious risk for a real person. Whoever runs a node delivers from their machine what the network hosts, and answers for it under the law of the place where they live. For that you have two tools:

- **Blocking a piece of content on your node**, by yourself. It is done by adding the content to the `block` list in the node’s `config.json` file, in one of these forms: `service:<identificador de la aplicación>`, `record:<almacén>:<clave>`, `name:<nombre>`, `domain:<dominio>` or `tx:<huella de la operación>`. The node reads that list on starting (it has to be restarted for the change to take effect), and shows it publicly.
- **Publishing your statement**: under which law you operate, what you commit to and how to notify you of a piece of content. It appears at the top of the **Legal** page for whoever comes in through your node. It is published from that same page with the node’s wallet, or with `webchain statement fichero.txt`. A node that has proposed at least one block can do so.

How you find out that there is something to block: because someone notifies you through the contact you have published, or because an authority requires it of you. The software does not monitor content for you.

## How it is set up, in brief

The repository’s `README.md` file has the step-by-step. The practical guide, command by command, is in [Installing and maintaining a node](24-operar-un-nodo.md). In broad terms:

```sh
git clone https://github.com/oegea/webchain.git && cd webchain
npm install
alias webchain="node bin/webchain.js"

webchain join https://un-nodo-de-la-red.example --url https://tu-nodo.example
webchain start
```

`join` asks you to choose a password (it protects the node’s key on disk) and shows you **the node’s address**. The node downloads the ledger, checks it by executing it again and starts serving. For it to validate, someone has to add stake to that address until the minimum is reached.

For a stable node, let the system start it (the `README.md` has an example). Bear in mind that a node that starts with nobody in front of it needs its password from somewhere, and the keys are then as secure as that place.

## How it is maintained

- **Updating.** By default the node updates itself with what the authorised wallet publishes. You can see and change this with `webchain autoupdate status`, `off` and `on`. By hand: `git pull && npm ci` and `webchain restart`.
- **Protocol versions have a date.** When one is approved, your node has to be updated before the time at which it comes into force: right now, {{param:protocolHours}} hours after it is approved (if that period is 0, at once). If not, it stops by itself until you update it.
- **Backups.** Keep a backup of the node’s directory, but **never restore an old signature file** on a running validator: it could sign again something it already signed.
- **Watching.** `webchain status` shows the number of the last block and how many validators and known nodes there are; `webchain logs`, what the node is logging. On the web, **Network** shows whether your node is signing.
- **Spreading the risk.** Do not put several validators on the same machine or with the same provider.

## The current stage

It is a personal project. The network started with one node, the author’s. Validators are not being sought: there is no call and there are no published conditions. The nodes that validate belong to the author and to people he knows personally and who are part of the project, with whom he has discussed it. The protocol is open: anyone can set up a node with the software, which is free software. Distributing the governance of the network remains an aim, and it is done by that route: by handing stake over to people the author knows.

To write to the author: by email at `imoriol@duck.com`, or at `https://github.com/oegea/webchain` (the latter is public).

**Next:** [Security of the project](14-seguridad-del-proyecto.md)

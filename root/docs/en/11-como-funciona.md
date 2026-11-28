# How the network works

**Who this is for:** those who want to understand the whole mechanism without reading the code: how a block is decided, what each thing costs, how it is governed and where the limits are.

**What to read first:** the pages of the first part, and [Why it exists and what it stands for](10-valores.md).

On this page, when a figure is a **setting** of the network (something a vote can change), it appears with today’s value. When something is part of the **mechanism** (the software fixes it; changing it requires approving new software), it is stated as such.

## The pieces

[What webchain is](01-que-es.md) introduced three layers that change in different ways. Here they are with their technical names:

| Layer | What it is | How it changes |
| --- | --- | --- |
| **Settings** | The network’s numbers (fees, periods, prices). | A vote with more than 2/3. They apply at once. |
| **Rules and web** (the **root** service) | Who holds how much, stake, names, governance, and the web itself. They are stored on the network like one more application, with no owner. | A vote with more than 2/3 replaces them as a whole. They apply at once. |
| **Node software** (the **kernel**) | What is installed on each machine: it checks signatures, assembles and validates blocks, reaches agreement with the others, runs the rules and the applications’ logic, and charges the fees. | Each node installs the new software, and a vote approves its new rules coming into force (the “protocol version”), once a period has passed. |

On top are **the applications** people publish.

## Nodes and validators

Any node keeps a full copy of the ledger and serves it to whoever comes in through it. A node is also a **validator** when the stake added in its name reaches the minimum (right now, {{tokens:minStake}}). The set of validators is recalculated with every block.

A validator’s weight is its stake. All the majorities this page talks about are majorities **of stake**, not of the number of nodes. To confirm a block, what counts is the validators’ stake; for a governance vote, all the stake on the network.

## How a block is decided

The network uses a well-known procedure (Tendermint’s) that has a valuable property: a confirmed block is final. There are no competing alternative versions of the ledger.

For each block:

1. **Proposal.** It is one validator’s turn to propose. The turn rotates and is weighted: in the long run each validator proposes in proportion to its stake, and the order is public. The proposer takes operations from those waiting their turn on its node, executes them and broadcasts the block with the result.
2. **First round (prevote).** Each validator executes the block for itself. If it obtains exactly the same result and the block meets the rules, it signs a yes; if not, it signs a “none”. (This is not the governance vote, which is something else and is explained further down.)
3. **Second round (precommit).** If a validator sees that more than two thirds of the validating stake said yes to that block in the first round, it commits to it and signs it again.
4. **Confirmation.** When more than two thirds of the stake has committed, the block is final. All nodes apply its result.

Why two rounds and not one? Because the second is the one that prevents two different blocks from obtaining a majority at the same time: whoever has committed to a block does not vote for another at that same place in the ledger, unless they see a new majority in a later attempt.

**If the proposer does not show up**, the others wait a while and move on to the next attempt, with another proposer. The waiting times grow with each attempt.

**If a node goes down**, the network carries on as long as more than two thirds of the stake remains online. With less, **it stops**: it confirms nothing, but it does not split in two either. When enough stake returns, it continues. One consequence follows: whoever runs validators adding up to a third or more of the validating stake can stop the network, even though they cannot falsify anything.

**If there are no operations**, no blocks are produced. The ledger does not grow at rest.

## Types of operation

| Family | What it does | Who can |
| --- | --- | --- |
| Transfer | Sends tokens to another address | Any wallet with a balance |
| Stake | Staking, getting stake back, collecting what has come back, moving to another node, collecting the yield | Any wallet |
| Double-signing report | Submits two contradictory signatures by a validator | Anyone; in practice the nodes do it by themselves |
| Restricted handovers | Sending, accepting, declining or cancelling a handover; staking what is locked; releasing what has matured | Whoever hands over and whoever receives |
| Requesting tokens | Contributing to the handout fund; asking for the interval’s handout | Contributing, any wallet with balance; asking, any wallet, even with no balance |
| Names | Renting a name by the day, pointing it at an application, turning on renewal | Any wallet |
| Domains | Renting a custom domain, pointing it, asking for it to be checked | Any wallet; the check is recorded by the validators |
| Publishing applications | Publishing an application or a new version; creating an additional store | Any wallet; a new version, only its holder |
| An application’s operations | Whatever each application’s logic allows | As that logic decides |
| Governance | Proposing, voting, closing an expired proposal | Proposing and voting, whoever has stake; asking for content to be withdrawn, anyone |
| Operator’s statement (the operator is whoever runs a node) | Publishing a node’s legal text | The wallet of a node that has proposed some block |
| Software version | Announcing a new version of the node software | Only the authorised publishing wallet (explained further down) |

## How what an operation costs is decided

### The fee

Every operation uses up a fee with three parts: a fixed base, the computation it spends and the space it takes up in the ledger. That is why a large operation costs more than a small one. There are two exceptions, which under the current software are free: a request for tokens that succeeds and a valid report of double-signing (from protocol version 5, only if it carries nothing extra and the penalty is not at zero).

```
fee  = base fee + computation used × price of computation + size
size = KB the operation takes up in the ledger (rounded up) × price per KB
```

- **The base fee** is always paid. Right now it is {{tokens:baseFee}}.
- **Computation** measures the work the operation gives the validators, in units. It is counted the same on all nodes. Right now each unit costs {{tokens:gasPrice}}.
- **Size** is the space the operation takes up in the ledger: its full text, with its data and its signature, measured in bytes (an application’s zip is separate: it is explained further down). It is paid for per KB, rounded up, at the same price as that zip: right now, {{tokens:storagePerKb}} per KB. An ordinary operation takes up less than 1 KB and pays for 1 KB. It has been part of the mechanism since protocol version 5; before that, size was not charged for.

How computation is counted is part of the mechanism (the software fixes it):

| What | Units |
| --- | --- |
| Each read in the store | 5 |
| Each write to the store | 5, plus one for each character of the full key (with the store’s identifier in front) and of the value as it is stored |
| Each delete in the store | 5, plus one for each character of the full key (from protocol version 5; before that, 5) |
| Each public notice the operation emits | 5, plus one for each character |
| Each payment made by an application’s logic | 200 |
| The work of running the logic | 250 for each stretch of processing (a few thousand instructions) |
| Searching inside a text, in an application’s logic | In addition, according to the size of the text and of what is searched for |
| What the operation returns, or the error and its detail if it fails | One for each byte of what is left in the receipt (from protocol version 5; before that, nothing) |

That is why **size matters**: storing a lot costs a lot. So does returning a lot: what an operation answers stays in the ledger just like what it stores. And what travels with the operation is paid for per KB, whether the logic uses it or not.

Each operation has a **computation limit**: the most it can use. For applications’ operations it is a setting (right now, {{param:gasLimit}} units). The network’s own operations have a minimum limit fixed by the software:

| Operations | Minimum limit |
| --- | --- |
| Sending, names, domains, publishing, declining or cancelling a handover, contributing to the handout fund | 25,000 units |
| Stake operations; sending or accepting a handover | 50,000 units |
| Proposing, voting and closing a proposal | 150,000 units |
| Reporting double-signing | 400,000 units |

If the general setting were greater than the limit in the row, the setting applies. Requesting tokens is separate: its limit is fixed, at 5,000 units, and does not depend on any setting, because it pays no fee.

**What free balance is needed.** To be able to sign an operation you must have free the most it could come to use (the “worst case” of its fee):

```
worst case = base fee + that operation’s computation limit × price of computation + size
```

That amount is set aside from you and the operation is executed. Of the computation, what was not used is returned to you, which is usually almost all of it. The size is not returned: it is fixed and known before execution. Without the worst case free, the operation does not even go in. If the operation carries an application’s zip, you must also have free what that zip costs.

**With today’s settings:**

| Operation | Units it usually uses | What it uses up | What you need to have free |
| --- | --- | --- | --- |
| An ordinary operation of an application (the estimate the web uses) | 300 | {{fee:300}} | {{maxfee:app}} |
| Staking (measured in a test: 1,146) | about 1,200 | {{fee:1200}} | {{maxfee:stake}} |
| Collecting the yield (measured: 735) | about 800 | {{fee:800}} | {{maxfee:stake}} |
| Sending tokens (not measured; of the same order) | — | — | {{maxfee:transfer}} |
| Proposing or voting | — | — | {{maxfee:vote}} |

The figures in the table are those of an operation of less than 1 KB, which is the normal case. From protocol version 5, an operation with a lot of data uses up, and needs free, {{tokens:storagePerKb}} more for each additional KB.

An application’s signing window shows the maximum (“never more than…”). In the web’s own operations only the approximate fee is shown.


### Where it goes

Of each fee, the part set by a setting is destroyed (right now, {{param:burnPct}}%; it can be nothing or all of it) and the rest goes to the wallet of the node that proposed the block.

### Hosting an application

Publishing an application means storing its compressed file (a zip) in the ledger of all the nodes. It is paid for by size: right now, {{tokens:storagePerKb}} for each KB, with a maximum of {{param:maxZipKb}} KB per application. A new version is paid for in full again. It is the same price per KB that the size of any operation pays. Creating an additional data store costs, right now, {{tokens:storeCreate}}.

### Names and domains

They are rented by the day (at most 365 at a time, under the current rules). Today’s prices, per day:

| What | Price per day |
| --- | --- |
| Name of 3 or 4 characters | {{tokens:nameShort}} |
| Name of 5 to 7 characters | {{tokens:nameMid}} |
| Name of 8 or more characters | {{tokens:nameLong}} |
| Custom domain | {{tokens:domainDay}} |
| Asking for a domain to be checked | {{tokens:domainCheckFee}} (once; it is shared among the nodes that respond) |

Rents are split in the same way as a fee: the part set by that setting is destroyed and the rest goes to the node that proposes the block.

### Payments to an application

An operation addressed to an application can carry a payment attached. That payment is not a fee: it goes to the application’s balance, and its logic decides what to do with it (the [developer guide](20-desarrolladores.md) explains it).

## What happens if an operation fails or exhausts its computation limit

An operation can fail for three reasons: because the rules reject it (you have no balance, the name is already taken), because an application’s logic rejects it, or because it **exhausts its computation limit**.

In all three cases the same thing happens:

- **It is reverted in full.** Nothing it had written is stored. The payments it had made do not take place. If it carried a payment attached, that is never made. A half-finished state is never left behind.
- **The fee is charged all the same**: the base, the computation it got to use and the whole size. The validators did the work of executing it and the operation was entered in the ledger.
- **If it carried a zip** (publishing an application), the hosting of that zip is charged all the same, because the zip has already travelled and been recorded in the block.
- It is recorded in the ledger as failed, with the reason.

**Seen from whoever uses an application.** If an operation exhausts its computation limit, it appears as failed with that reason. There is no point repeating it: it would exhaust it again. It is almost always a defect in the application, which tries to do too much at once, and not something you have done wrong.

An **invalid** operation is a different matter: badly signed, without the balance for the worst case, or out of order (a wallet’s operations are numbered, and one that arrives with a number out of turn is rejected). That one does not go into any block and is charged nothing.

## Requesting tokens

To try out the network you need a few tokens. The network hands them over by itself to whoever asks for them, from a **handout fund**. There are two operations.

**Contributing to the fund** (`handout_fund`). The fund is a balance kept by the rules, not anyone’s wallet. Anyone can move tokens into it from their free balance with an ordinary operation, which pays its fee. Under the current rules no operation exists that takes out what has been contributed: it only leaves by being handed out.

**Asking** (`handout_claim`). It hands to whoever signs it the amount set by a setting (`handoutAmount`; right now, {{tokens:handoutAmount}}) if three conditions are met:

- that setting is greater than 0;
- since the last handout, the hours set by another setting (`handoutHours`; right now, {{param:handoutHours}}) have passed, measured by the time of the blocks;
- the fund holds at least that amount.

**One handout per interval, across the whole network.** The limit is not per wallet, because creating wallets costs nothing and such a limit would limit nothing: it is one handout for the whole network in each interval, and the first request to arrive gets it. No more than that amount leaves the fund per interval, whoever asks. The rules do not look at who is asking.

**Asking is free, and a request that cannot succeed does not exist.** This is part of the mechanism (it is set by the software, from protocol version 4). A request is only valid if, at that point in the block, it succeeds; it then pays no fee and needs no balance, so a newly created wallet can sign it. If it would not succeed (the setting is at 0, the interval has not passed, the fund does not hold enough, the network is in an emergency halt), it is not a failed operation: the node does not admit it, it goes into no block and it leaves nothing recorded. That way nobody can write to the ledger at no cost. In addition, at most one request goes into a block, it carries no arguments, payment or file, and its computation has a fixed limit.

**The settings.** They are the two mentioned, and they are voted on like the rest. The software accepts an amount from 0 to 1,000 tokens and an interval from 1 to 8,760 hours. With the amount at 0 nobody can ask, and the web does not show the **Request tokens** button.

**In plain view.** Each contribution and each handout is a movement in the ledger. On the web, **Ledger → Supply** shows what is in the fund, the total handed out, the number of handouts and the last one, and has the **Contribute to the handout fund** button.

Before protocol version 4 these two operations do not exist.

## Governance

### Who can propose

Proposing a change of rules requires having stake, and a minimum of it. The minimum rises the more concentrated the stake is. Two examples: if ten people hold the same, {{param:proposeShare}}% of what one of them holds is enough; if one person holds almost all of it, {{param:proposeShare}}% of what that person holds is needed. The web tells you under **Network → Governance** how much is needed and how much you have.

Asking for content to be withdrawn does not require stake: anyone can do it, leaving a deposit.

### Types of proposal, majorities and periods

Majorities are calculated over **all the stake on the network**, not over the votes cast: not voting amounts to not supporting. The majorities are set by the current rules; changing them requires approving new rules. The periods that carry today’s value are settings.

| Proposal | What it decides | Majority | Voting period |
| --- | --- | --- | --- |
| Settings | Changes one or more of the network’s settings | More than 2/3 | {{param:voteDays}} days |
| Token name | Changes the name and the symbol | More than 2/3 | {{param:voteDays}} days |
| Rules and web | Replaces the root service with a new version | More than 2/3 | {{param:voteDays}} days |
| Protocol version | Approves the move to the next version of the kernel rules, which comes into force once a period has passed | More than 2/3 (80% if urgent) | {{param:voteDays}} days |
| Publishing wallet | Authorises, or stops authorising, the wallet that publishes the node software | More than 2/3 | {{param:voteDays}} days |
| Withdrawing content / showing it again | The nodes stop serving it, or serve it again | More than 2/3 | {{param:flagDays}} days |
| Erasing content | The nodes remove it from their disk | 80% | {{param:flagDays}} days |
| Emergency halt | Stops the network for {{param:haltHours}} hours | Half or more | 1 day |
| Extension of the halt | Lengthens it by {{param:haltExtendHours}} hours, once only | More than 2/3 | While the halt lasts |

### How a vote unfolds

- **Proposing is voting in favour.** Whoever proposes with stake votes in favour in the same operation.
- **It is applied at once.** As soon as the votes in favour reach the majority, the change comes into force in that same block, on all nodes (except a protocol version, which waits for its period). There is no waiting for the end of the period.
- From the two things together an important consequence follows: **if whoever proposes holds the necessary majority alone, the proposal is approved and applied at the instant they submit it**, without anyone else voting. As long as the author holds that majority, that is what happens with his proposals; how things stand at any moment can be seen under **Network**.
- **It is rejected at once** when the votes against make it impossible to reach the majority (a third or more against, in the general case).
- **The vote can be changed** while the proposal remains open.
- **The vote follows the stake.** If you get stake back with a proposal open, your vote on it falls to the same extent.
- If the period ends without a decision, the proposal expires.
- The current rules limit to 8 the open proposals on which a wallet can have a vote at the same time.

Which content can be withdrawn or erased, and why, is in [Why it exists and what it stands for](10-valores.md).

### The emergency halt

Faced with a flaw that is being exploited or an attack in progress, half or more of the stake can stop the network. While it lasts (right now, {{param:haltHours}} hours), only governance operations and double-signing reports are admitted; what is already published can still be read. It lifts by itself. It can be extended once only (right now, {{param:haltExtendHours}} more hours), and for that more than two thirds are needed. When it ends, another cannot be triggered until a time proportional to how long it lasted has passed (right now, {{param:haltCooldownFactor}} times). Those limits exist so that the halt cannot be used to block the network. It does not act on any content.

## Protocol versions

The rules of the **kernel** (how computation is calculated, what makes a block valid) cannot change all of a sudden: all nodes have to apply the same ones in each block, and an old block has to go on giving the same result when it is executed again. That is why they are numbered. The version in force today, and up to which one the software of the node you come in through understands, can be seen on the web, under **Network → Governance**. The current software understands up to version 6. Version 4 added the free request for tokens and requires every signature to come in a single exact form; version 5 charges each operation for the space it takes up in the ledger and for what it leaves in its receipt, and measures its maximum size in bytes; version 6 makes the move to a new version depend only on the time, with a period that is a network setting.

Changing version works like this:

1. New software is published, which brings the new rules but goes on applying the usual ones.
2. The operators update their nodes.
3. Whoever has stake votes on the move to the next version. Versions go one at a time.
4. Once approved, it comes into force when a period has passed since approval (right now, {{param:protocolHours}} hours): at the first block whose time meets that period. In the meantime there is room to react, and to cancel it with another vote. The network does not need to have activity: if it is at rest, the new version is applied to the first block there is from that time on.
5. From that block on, all nodes apply the new rules at the same time. **A node that has not been updated stops by itself**, instead of carrying on with the old rules and ending up on a different ledger without knowing it.

For a fix that cannot wait there is the **urgent** variant: it has a period of its own (right now, {{param:protocolUrgentHours}} hours), but it requires 80% of the stake.

Both periods are network settings and are changed by vote. Changing them does not affect a version already approved: its time was fixed when it was approved.

**Both periods can be 0.** Then the version applies from the block after the one that approves it: there is no time to cancel it, and a node that does not already have the new software stops at once. It is a risk that only makes sense to take while the network is small and its nodes are updated at the same time.

**Up to version 5** it was different. The proposal also fixed a block, with a margin of at least 20, and the period was fixed: one day, or one hour if it was urgent. The version came into force when both conditions were met; since the network does not produce blocks while it is at rest, that block might not arrive until someone sent operations. The move from version 5 to version 6 is still made that way.

## Automatic updating of the software

The node software can update itself. It is convenient, and it is also **the greatest power that exists in the project**, so it is worth understanding in full.

**How it works.**

- The stake does not vote on each version. It authorises **a publishing wallet**: a governance proposal, approved by more than two thirds, names a wallet and how many hours the nodes wait before installing what it publishes (under the current rules, from 0 to 720; if not stated, 0). Without an authorised wallet there are no automatic updates.
- **Who controls it.** The author sets the publishing wallet. It is authorised, and can be removed at any time, by whoever holds the stake: at the beginning, he himself. Which one it is at any moment and with what delay can be seen on the web, under **Network → Governance**, in the **Node software** section.
- A version is a zip stored in the ledger plus an operation that announces it. The rules only accept that operation from the authorised wallet, and only with a version number greater than the previous one.
- **Each node decides for itself.** A node with the option turned on installs a version when, according to the ledger it has itself validated, whoever published it is still the authorised wallet, the version is newer than its own and the delay has passed. The operator can turn it off at any time (`webchain autoupdate off`). New nodes start out with the option **turned on**.
- The publishing wallet only publishes the software. It neither proposes nor applies anything: the network’s rules and the protocol versions still require a vote.
- If an installed version fails to start (it dies three times in a row in its first minute), the node goes back to the previous one.

**The risks.**

- **Whoever controls the publishing wallet runs code on every node that updates itself**, with the permissions of the user that runs the node, and can therefore read that node’s key. It is a power distinct from the one stake gives: two thirds of the stake can change the network’s rules, but cannot run a program on the machine of someone who runs a node. The publishing wallet can.
- **That power depends on a single key.** If publishing is automated (each change to the software being published by itself), that key has to be kept in the external service that does it, and it is as secure as that service.
- **With a delay of zero, what is published is installed straight away**, with no intermediate review. A mistake, or a malicious change that gets published, is installed just like any other version. Removing the authorisation does not uninstall what is already installed; with a delay greater than zero, removing it in time does cancel a version.
- **All nodes run the same version at the same time.** The rollback covers “it does not start”; it does not cover “it starts and misbehaves”.
- The software’s dependencies do not travel in the zip: their content is pinned, but installing them needs an external package service.
- **It is the most recent piece and the least tried.** Two rounds of attack (what they are is explained in [Security of the project](14-seguridad-del-proyecto.md)) reviewed it without finding anything serious; one of them, largely by reading the code, which is not a confirmation. Even so, the document that records that decision asks for a round of its own before it is used on a network with more operators than the author, part of what was added afterwards has had no round, and automatic publishing from the repository has never been run.

What the software cannot impose and each operator decides: running the node under a dedicated system user, asking for a delay greater than zero as soon as there are more operators than the author, and turning off automatic updating if they prefer to review each version.

## Known limits

A summary of what the project itself has noted down as unresolved. According to that list, none of the known design problems allows someone without a majority of stake to create, steal or freeze tokens.

**Of design, deferred to the next major version:**

- **Node slots on a first-come basis.** The network admits stake on a limited number of nodes (right now, {{param:maxValidators}}) and counts any address with stake, whether it validates or not. Someone could occupy the slots with very little so that new validators cannot come in, until a vote raises the maximum.
- **A maximum of 100 wallets with stake per node.** With little, the slots of someone else’s node can be filled.
- **Computation counts instructions, not time.** There are operations that take longer than their computation suggests. Each node defends itself with real-time limits when proposing and when voting, but it is not an exact measure.
- **Starting a node executes the whole ledger again**, and the history is kept in memory: with a long ledger, it takes time and space.
- **A simultaneous power cut of all the validators** just as a block is being confirmed can leave the ledger forked. The affected node repairs itself on restarting, but the fork can occur. That is why it is advisable for validators to be on different machines and providers.
- **Badly made new rules**, approved by mistake, could leave every operation on the network failing, including the vote that would fix them. Today there is no way out provided within the network itself for that case.
- **An application can change its code** between someone preparing an operation and its being executed.

**Of trust:**

- **Your browser trusts the node you come in through.** A dishonest node can serve you a tampered web (see [Practical security](04-seguridad-practica.md)).
- **Do not use the same key on another network.** A network created with the same identifier as this one accepts the same signatures.
- **Only double-signing is penalised.** A validator that does not take part loses nothing, except what it fails to earn.

**Not tested:**

- Machines of different kinds executing the same ledger: almost everything has been tested on a single machine.
- Network cuts that split the validators into two halves; a truly full disk; real issuance of HTTPS certificates.
- Real use with many people.

The full list, with the root fix planned for each point, is in the repository’s `PENDIENTES.md` file.

**Next:** [Distribution and governance](12-reparto-y-gobierno.md)

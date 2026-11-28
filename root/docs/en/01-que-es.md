# What webchain is

**Who this is for:** anyone arriving for the first time. You do not need to know how to program or to have ever used a cryptocurrency.

**What to read first:** nothing. This is the first page.

If you only want to use the network, it is enough to read as far as “Wallet and address” and jump to [First steps](05-primeros-pasos.md). The rest explains how it is sustained and who decides.

## The starting problem

When you open a web page, your browser asks one particular computer for it, a computer that sits somewhere and belongs to someone: almost always a company. That company keeps the page, keeps what you write on it and decides what happens to all of that. It can change the terms, raise the price, take the page down or close. It does not have to act in bad faith: it is enough for it to lose interest.

For most things that works well. The drawback appears when you care about **who decides**. If you publish something on someone else’s computer, the one who decides is the other party.

## The idea

webchain tries a different answer: that the page should not live on a single company’s computer, but on the computers of several people at once, and that those people should have to agree in order to change anything.

Think of the owners in a block of flats who keep a minute book. If only the chair keeps the book, you have to trust the chair. If every owner keeps an identical copy and a new entry only counts when a broad majority signs it, there is no longer any need to trust anyone in particular: to falsify the book you would have to persuade almost everyone.

As in a real owners’ association, moreover, each owner’s signature does not weigh the same: it weighs according to their share in the building. Here there is a share too, and where it comes from is explained further down.

That is, in essence, what this network does. It is meant for anyone who wants to publish something small (some notes, a poll, an association’s noticeboard) without depending on a platform.

## Where to go and how this documentation is organised

**The network is used from an ordinary browser, at a web address: {{site:url}}.** That is the web address of the network computer you are reading this from. There are others, each with its own web address, and they all show the same site and the same data (except for whatever each one has decided not to show on its own).

This documentation has three parts:

- **For newcomers**: what it is, the token, how tokens are obtained, how to look after your wallet and the first steps.
- **For those who want to understand or sustain the project**: values, how it works, how governance is distributed, being a validator, security, [the token and the law](15-el-token-y-la-ley.md) and [personal data](16-datos-personales.md).
- **For developers**.

If you are only going to read one more, make it [The token](02-el-token.md).

## Why a token is needed

Imagine an open network where publishing cost nothing. It would fill up at once: bots publishing rubbish non-stop, and the computers that sustain it, overloaded. Something has to limit how much each person can write.

A system with an owner would solve it with permissions: “I’ll let you publish this much”. The software of this network has no owner to hand out permissions. The limit is something each person can **hold, spend and pass on to someone else without asking anyone’s permission**. That is the token: a unit that measures how much you can use the network. It works like a multi-journey travel pass: everything you write uses up a little.

At the start, almost all the tokens are held by one person, the author, which is why today you have to ask him for them. As he hands them over, there will be more people able to give.

This network’s token **is not money**. The author does not sell it: to get it from him you do not put in any euros. What it is “worth” is what it lets you do: use the network and carry weight in its decisions.

## The concepts, one at a time

Each word builds on the previous ones. At the end of the page there is a glossary with all of them.

### Network

A set of computers connected to one another that run the same software and talk over the internet. Here “the network” is that set, not a company or a place.

### Node

Each one of those computers. A node is run by a person (or an organisation) who has decided to install the network’s software and leave it switched on. All nodes keep the same things and show the same things, except for what whoever runs a node has decided not to show on theirs (see [Why it exists and what it stands for](10-valores.md)).

*Example:* if Ana’s node goes down, you come in through the web address of Luis’s node and find the same network, with the same data and the same balances. (Your wallet, which is explained in a moment, is kept in your browser for each web address: on Luis’s node you will have to bring it in. [Practical security](04-seguridad-practica.md) covers this.)

### Ledger and block

The **ledger** is the ordered list of everything that has happened on the network: who sent what to whom, who published what, who voted what. Every node keeps a full copy. It is written page by page, and the pages are called **blocks**: a block is a group of entries accepted together, and each has its number. Since each block builds on the previous one, this structure is called a “blockchain”. On the web you will see it as **Ledger**.

What is entered in the ledger is public: anyone can read it.

### Application

A web page that also stores data on the network: a guest book, a poll, a noticeboard, a blog. Anyone who wants to can publish one, and any node serves it. On the web they are under **Apps**.

### Token

The unit that measures use of the network, as explained above. In the ledger it is a number entered next to each person: “holds this many”. On this network it is currently called **{{token:name}}**, abbreviated **{{token:symbol}}**. It serves two purposes: covering the **fee** of each operation and, placed in **stake**, giving weight when deciding. Both are explained next.

### Operation

Each thing someone asks to have entered in the ledger. Sending tokens to another person is an operation; writing a message in an application is another; voting on a proposal, another. Reading is not an operation: reading changes nothing, is not recorded and uses nothing up.

### Fee

The tokens each operation uses up. It is not a payment in money: it is what the travel pass spends. It is set by some of the network’s settings, and it is the limit we were talking about: anyone who wants to fill the ledger with rubbish has to spend tokens to do it, and they run out. Of each fee, the part set by another setting is destroyed (right now, {{param:burnPct}}%) and the rest goes to the node that wrote the block. The reason is in [How they are obtained](03-como-se-obtienen.md).

### Wallet and address

To ask for an operation you have to prove that it is you. Here there is no username and password kept on a company’s computer: there is a **wallet**, which at bottom is a secret that only you have (its **key**). From that key, by means of a calculation, comes your **address**: a long text that begins with `w` and that you can give to anyone, as you would give your phone number so that people can call you.

*Example:* the address is a glass letterbox; the key is what opens it. Anyone can drop something into the letterbox and anyone can see what is inside; only whoever has the key can take anything out.

In this documentation, “address” on its own always means a wallet’s. A node’s is called a “web address”.

### Signing

Using your key to mark an operation so that anyone can check that you asked for it, without anyone ever seeing the key. It is the equivalent of your signature on paper, with one difference: it cannot be imitated without the key. Every operation in the ledger is signed. Nodes have their own key too, and with it they sign the blocks they accept.

### Stake

“Stake” means, more or less, “what one puts on the line”. **Staking** is setting aside tokens of yours and recording them as backing for a node, as if to say: “I back this node”. They stay in your name: whoever runs the node cannot touch them or decide with them. But while they are there you cannot spend them, getting them back may take a waiting period (set by a setting), and you can lose part of them if that node cheats (explained a little further down).

What for? On this network things have to be decided: which entries count and under which rules it operates. For that you need to know how much each participant weighs, and the network cannot count people (one person can create a thousand addresses in a minute). It counts stake. **Stake is the share** in the block of flats.

While the node you back does its job, the network creates new tokens for you, at the yearly percentage set by a setting (it can be zero). That is called the **yield**. Nobody pays it to you: they are tokens that did not exist before. It is the way those who sustain the network (by running a node that signs, or by backing someone who does) receive tokens with which to go on using it and from which to give to others. Those who do not stake do not receive it. It is not the “interest” on an investment; the difference is explained at length in [How they are obtained](03-como-se-obtienen.md).

### Validating

Blocks are written, in turns, by one of the nodes (it is said to **propose** the block). The others check it: that each operation is properly signed, that whoever asks for it has the balance, that the rules are met. If it is right, they sign it. That is called **validating**.

Not all nodes validate: those that do are the ones that gather enough stake as backing, added by whoever runs the node or by other people. Those nodes are called **validators**. A block is taken as final when it is signed by validators adding up to **more than two thirds** of the validators’ stake.

Why two thirds and not half? Imagine nine owners with the same share: a block counts with seven signatures. For two different versions of block 57 to count, seven signatures would be needed on each, fourteen in total, and there are only nine owners: at least five would have to have signed both. Those double signatures are in plain view of everyone. If half plus one were enough (five out of nine), a single owner signing both would already give two valid blocks 57.

Signing two different versions of the same block in the same attempt is **the cheating** the network penalises. The two signatures are the proof. A node that does so has part of its stake destroyed, including what other people added to it. How much is set by a setting. (An “attempt” is each time it is a validator’s turn to propose that block; if it fails, the turn passes to another.)

This way of deciding who validates is called “proof of stake”.

**And what is lost, if the token has no price?** What the token gives here: room to use the network and weight in its decisions. No money is at risk. It is worth saying what that means. On a network whose token is bought and sold, losing stake is losing money, and that fear is what restrains those who validate. Here that restraint is weak. The penalty serves another purpose: so that the cheating is proven in the ledger and costs whoever does it exactly what they could repeat it with, their weight. At the start a single node validates, the author’s, and the network rests on those who use it trusting him. If other validators join, at first they will be a few people who know one another. Today stake serves to know how much each one weighs.

**If you know other networks of this kind:** this is a proof-of-stake blockchain. There is no mining: blocks are written in turns by the nodes that have stake. “Staking” here is what other networks also call *staking* or delegating, and the “yield” is what they call the reward. The difference is not in the mechanism, but in what the token is.

### Voting

How the network works (how much an operation uses up, under which rules a block is recorded) and which content stops being shown is not set by a company. It is decided by **vote**: someone submits a proposal and each person votes on it with the weight of their stake. The tokens you hold loose, not staked, do not vote. Voting on a proposal is one more operation: it uses up its fee and creates no tokens.

## What you read here is “how it is today”

This network can change. It is worth knowing what can change, who changes it and how, because not everything changes in the same way. There are three layers:

- **The settings.** Numbers: how much a fee is, how many days a waiting period lasts, what part of each fee is destroyed. A vote changes them, with more than two thirds of all the stake, on any day. That is why on these pages those numbers are not written by hand: the web puts in the value in force when you read, and the text says “right now” or “today”. Some can be zero: if fees were zero, for example, what has been said about the limit on use would no longer hold.
- **The rules.** How stake works, which majorities are needed, what the web itself is like. They are stored on the network, like one more application, and are replaced as a whole by vote, with more than two thirds. When this documentation says “the current rules”, it is talking about this layer.
- **The node software.** What each person installs on their computer: it checks the signatures, executes the blocks and rejects whatever does not add up. This is not voted on version by version. It is installed by whoever runs each node. Only one thing is voted on: when a new version changes how a block is calculated, from which block everyone starts to apply it.

And one more piece, which is worth knowing about from the outset: **the publishing wallet**. So that nodes do not have to be updated by hand, they can install by themselves the software published by one particular wallet, if a vote has authorised it. Whoever controls that wallet decides which software the self-updating nodes run, without a vote for each version. It is a great power, distinct from the one stake gives. It exists because on a small network it is the practical way to keep nodes up to date. On this network the author sets it; a vote by whoever holds the stake can remove it, and each person who runs a node can turn off automatic updating on theirs. [How it works](11-como-funciona.md) explains it.

There is a fourth kind of sentence in this documentation, which belongs to no layer: **what the author says about himself**. It is presented as what it is.

**What cannot be changed by voting:** the past. Each node’s software checks the whole ledger again and rejects any copy in which a transfer, a vote or a decision already recorded is missing or altered.

**What can be changed by voting:** everything else, from then on. Whoever gathers more than two thirds of the stake can approve new rules, and new rules can change anything: including creating tokens or emptying a balance. There is no technical impossibility that prevents it. What protects everyone else is two things: that this majority is needed, and that every change is written in the ledger, in plain view of anyone. The protection that is missing is for the stake to be spread out. At the start it is not.

## Who decides

**As long as the author holds more than two thirds of the stake, he decides.** A proposal of his is approved and applied at the very instant he submits it. It starts this way because a first validator is needed and someone to take the first decisions, because that is how the software creates the network unless told otherwise, and because the author chose it so. It is a fact about how it starts.

How things stand at any moment does not have to be taken on trust: on the web, the **Network** section shows each node, who has added stake to it and how much.

There is no fixed plan for how it will continue. What can be said is how it starts: with little use, almost for personal use, open to acquaintances. It may stay that way, or grow if other people want to join as validators. [The token](02-el-token.md) explains what would have to happen for the author to stop deciding alone, and does the sum.

## What has been done differently from other networks of this kind

- **You come in with an ordinary browser.** There is nothing to install.
- **The wallet is created on the web itself**, in a minute.
- **Reading is free.** You can open any application without a wallet and without tokens. You need them only for what has to be recorded: sending, writing in an application, publishing, voting on a proposal.
- **There is nothing to buy.** The first tokens are asked for: [How they are obtained](03-como-se-obtienen.md) explains it.
- **The network hosts the whole web**, not just the balances: the applications’ pages are in the ledger too.
- **A piece of content can stop being shown**, by decision of those who sustain the network. The reason is in [Why it exists and what it stands for](10-valores.md).

## What it is not

**It is not an investment or a business.** For the author it is a personal project, not a professional one. The tokens he holds he gives away asking for nothing in return; he does not sell them. What he does not control is what each person does with theirs: the token belongs to whoever holds it. That it “has no price” describes the present and is not a promise, because it does not depend on him. [The token](02-el-token.md) explains it in full.

**It is not a company or a service with guarantees.** It is a technical experiment whose software anyone can read and copy, conceived and developed by one person, Oriol Egea. It may fail, change or start from scratch, and what is stored on it, tokens included, may be lost.

**It is not anonymous.** Your address does not carry your name, but everything you do with it is public and stays tied to it. Anyone who comes to know that the address is yours will see all its activity. And the node you come in through, like any website, sees which connection you arrive from.

**It is not private.** What an application stores on the network can be read by anyone.

**It is not a network where “nothing can be taken down”.** Those who sustain it can stop showing a piece of content, and in serious cases erase it.

The web also has a **Legal** page (in the footer of every page) with the author’s position on liability and personal data.

## Current state

It is experimental software and a small network. It has been put to the test with rounds of attack (see [Security of the project](14-seguridad-del-proyecto.md)), but no outside company or person has reviewed it and almost everything has been tested on a single machine. Do not entrust to it anything you cannot afford to lose.

## Glossary

In the order in which they were introduced. When a word has two uses, both are given.

| Word | What it is |
| --- | --- |
| **Network** | The set of computers that run the same software. |
| **Node** | Each one of those computers. |
| **Web address** | What you type into the browser to come in through a node. |
| **Ledger** | The list of everything that has happened, kept by all the nodes. |
| **Block** | A numbered page of the ledger. |
| **Application** | A web page that stores data on the network. |
| **Token** | The unit that measures use of the network. It is not money. |
| **Operation** | Each thing that is asked to be entered in the ledger. |
| **Fee** | The tokens an operation uses up. |
| **Wallet** | Your key and what it lets you do. The web sometimes calls it an “account”: it is the same thing. |
| **Key** | A wallet’s secret. It is not a password you choose; [Practical security](04-seguridad-practica.md) separates the two. |
| **Address** | The public text, beginning with `w`, that identifies a wallet. |
| **Signing** | Marking something with a key. You sign your operations; validators sign the blocks they accept. |
| **Stake** | Tokens of yours set aside as backing for a node. They give weight when deciding. |
| **Staking** | Putting tokens in stake. The opposite is **getting** your stake **back**. |
| **Yield** | The new tokens the network creates for those who have stake in a node that validates. They move to your balance when you **collect** them. |
| **Proposing** | Two uses: a validator proposes (writes) a block; a person proposes a change so that it is voted on. |
| **Validating** | Checking a block and signing it. |
| **Validator** | A node with enough stake to validate. |
| **Penalty** | The destruction of part of the stake of a node that double-signs. |
| **Voting** | Deciding on a proposal, with the weight of stake. |
| **Settings** | The network’s numbers. They are changed by vote on any day. |
| **Rules** | How the network and its web work. They are replaced by vote. |
| **Node software** | What whoever runs a node installs. |
| **Publishing wallet** | The wallet authorised, by vote, to publish the software that nodes install by themselves. |
| **Withdrawing content** | Having the nodes stop showing it. In this documentation “withdraw” is used only for this, even though on the web the button for getting stake back is called **Withdraw**. |
| **Budget** | The author’s starting guideline on how to distribute the tokens. It is not a rule or a plan with dates. |

**Next:** [The token](02-el-token.md)

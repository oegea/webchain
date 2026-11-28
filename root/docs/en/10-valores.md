# Why it exists and what it stands for

**Who this is for:** those who want to understand the reason for the project before using it, sustaining it or criticising it.

**What to read first:** the pages of the first part, above all [What webchain is](01-que-es.md) and [The token](02-el-token.md).

## Where it starts from

For a time anyone could set up a website of their own. Today publishing depends, almost always, on a few platforms that decide what is seen and what disappears, and that can change their terms whenever they like.

This project starts from a conviction of its author: publishing without asking permission (a text, a tool, the work of a group) is valuable, and there ought to be a way of doing it that does not depend on the will of a company.

At the start, that is an aim and not a fact. To publish you need tokens, and almost all of them are held by the author; they are given for free to whoever asks for them. As long as that is so, publishing here depends on one person. It would stop depending on that person to the extent that the tokens were in more hands.

It is meant for those who learn on their own, for those who teach, for a research group, an association or a small media outlet.

That is why the network is built to have no company controlling it, its rules are public and they only change by vote. At the beginning that vote is decided by one person, the author. The end of this page comes back to that.

## What is being attempted and what is not

**What is being attempted** is to set going a network spread among several people that works and that anyone can use: to find out whether such a network can be useful and understandable.

**What is not being attempted** is to do business. For the author, Oriol Egea, who conceived and programmed it, it is a personal and not a professional project: the tokens he holds he gives away free and does not sell. The software is open source: anyone can read it, use it, modify it or set up their own network.

There is no fixed plan. It is a personal project. Validators are not being sought: there is no call and there are no published conditions. The nodes that validate belong to the author and to people he knows personally and who are part of the project, with whom he has discussed it. The protocol is open: anyone can set up a node with the software, which is free software. Distributing the governance of the network remains an aim, and it is done by that route: by handing stake over to people the author knows. What it would mean for the stake to be spread out is in [The token](02-el-token.md).

## Why material can be withdrawn on this network

It would be convenient to say that on a network like this “nothing can be erased”. Here the opposite has been decided, for two reasons.

**First: those who sustain the network are people, and they are answerable.** Whoever runs a node delivers from their machine what the network hosts, lives somewhere and is subject to its laws. If they could not stop serving a piece of content, the only way to comply with an order would be to switch off the node. A network like that could only be sustained by those willing to break the law.

**Second: there is content that harms particular people**, and that harm lasts for as long as the content is served: an impersonation, a harassment campaign, personal data published without permission. Being able to stop serving it is the only thing that stops it.

And it is not a theoretical case: today anyone can generate an application in minutes, and a scam is published as easily as a blog.

The cost of this decision is real: the same mechanism that withdraws a scam can withdraw something legitimate if a sufficient majority votes for it. The rest of the page explains what has been done to make that difficult and keep it in plain view.

## Who can do it: three routes

What matters is not only that it can be done, but **who** can and **with how much agreement**. There are three routes. Each reaches further than the one before and therefore requires broader agreement. None is in the hands of an individual user: a user cannot withdraw anything; they can ask for it.

### Route 1: whoever runs a node, on their node

Whoever runs a node can make their node stop serving a particular piece of content. They decide alone, on their own responsibility, without waiting for any vote: because an authority in their country requires it, because someone has alerted them or because they have seen it themselves.

They have to add it to a list and restart the node. The effect is limited to their node. The others go on serving that content as long as those who run them, or the network, do not decide otherwise. And it is public: each node shows the list of what it has blocked on its own account (under **Network → Withdrawals**).

### Route 2: the network withdraws a piece of content, by vote

Anyone with a wallet can ask for something to be withdrawn from the **whole** network: an application, an entry an application stored, a name, a domain or the content of an operation. They have to explain the reason in writing, and they leave the deposit set by a setting (right now, {{tokens:reportDeposit}}), meant to curb mass requests. Whoever published the content is not notified in any special way: the request is public, like everything else.

**The deposit does not return to someone who asks without having stake**, whether or not the request succeeds. Under the current rules it is shared among the first twenty who vote, in proportion to their stake and whichever way they vote. Someone who asks while having stake votes on submitting it and takes part in that sharing; if nobody else votes, they get it all back. As long as one person decides alone, asking for a withdrawal does not cost that person the deposit.

Those who have stake vote during a period (right now, {{param:flagDays}} days). The withdrawal is approved with more than two thirds of all the stake in favour: the same majority needed to change a rule. If it is approved, no node serves that content any longer.

Three clarifications:

- **Withdrawing is not erasing.** The content stops being shown on the web and in ordinary queries, but it remains in each node’s copy of the ledger, and that copy is delivered whole to whoever asks for it in order to catch up. Whoever downloads the ledger still sees it. The same holds for what someone blocks on their node.
- **A withdrawal can be undone** with another vote, which anyone can ask for and which also leaves a deposit. There is one exception: a withdrawn name is taken away from whoever had it, and undoing the withdrawal leaves it free to be rented again; it does not give it back to them.
- **Withdrawing does not touch any wallet’s balance.** If an operation that moved tokens is withdrawn, its content stops being visible; the movement stands.

### Route 3: the network erases a piece of content

For what must not go on existing on any disk there is erasure. Unlike withdrawal, it can only be proposed by someone with enough stake to propose. The current rules require 80% of all the stake in favour, with the reason in writing. When it is approved, each node removes that content from its disk and keeps only its fingerprint, which serves to check that the rest of the ledger has not changed. It also remains visible which address wrote it, in which application and when. And the fingerprint, for a short, guessable piece of data such as a phone number, allows anyone who suspects it to check what it was ([Personal data](16-datos-personales.md)). It is irreversible, and that is why it is the hardest to approve.

It only reaches application content: its code, one entry or all the data it stores. A name, a domain or the text of one of the network’s own operations can only be withdrawn. And it has a practical limit: it cannot remove copies someone made beforehand, or guarantee what a node with modified software does.

### If you do not use the network and something on it harms you

You have two paths that require neither a wallet nor tokens:

- **Write to whoever runs the node** through which you saw it. They can stop serving it on their node without waiting for anyone. If they have published a statement with their contact details, it is at the top of that node’s **Legal** page.
- **Open an issue in the project’s repository** (`https://github.com/oegea/webchain`) or write to `imoriol@duck.com`, describing the content and the reason. The repository is public: do not include personal data there.

Asking for withdrawal across the whole network does require a wallet and the deposit.

### Separately: the emergency halt

There is a fourth mechanism that does not act on content: faced with a flaw that is being exploited or an attack in progress, half or more of the stake can stop the network for a limited time (right now, {{param:haltHours}} hours). It is explained in [How it works](11-como-funciona.md).

## What withdrawing and erasing do not reach

Withdrawing, erasing or halting cannot create tokens or take away a wallet’s balance, its stake or its vote. Two clarifications: if an application is erased, the tokens it held pass to whoever published it; and during a halt nobody can move anything. And none of them can rewrite the past. Each node checks the copy of the ledger it receives. It rejects it if a balance, a vote or one of the network’s own operations is missing. And if a piece of content is missing, it only accepts it when the ledger itself carries the order to erase it. Nor is erasing replacing: a piece of content can disappear, but nobody can put another in its place.

The rules themselves are another matter. **Whoever gathers more than two thirds of the stake can approve new rules, and new rules can change anything from then on**, including how tokens are created or moved. There is no technical impossibility that prevents it. What protects everyone else is two things: that this majority is needed and that every change is written down and in plain view. The protection that is missing is for the stake to be spread out, and at the start it is not.

## When laws do not agree

Nodes may be in different countries, and laws do not say the same thing in all of them. What a court orders withdrawn in one country may be a legitimate publication in another.

The network does not resolve that disagreement by imposing the most restrictive law on everyone, or by ignoring them all. It resolves it by separating the routes. Whoever runs a node subject to that law blocks the content on their node and complies. The rest of the network decides separately: if there is no broad agreement, the content remains available through the other nodes.

It is an intended consequence. It protects whoever runs the node, who can comply with their law without leaving the network. And it protects whoever publishes, because the decision of a single country is not enough for something to disappear everywhere.

## The position on censorship

Censoring is preventing someone from publishing because whoever holds power does not like what they say. The author is against it. The design makes it difficult in three ways: withdrawing something from the whole network requires more than two thirds of the stake; the more serious the measure, the more agreement it demands; and everything remains in plain view. Those barriers hold when the stake is spread out. At the start it is not: what that means is stated further down.

**The mechanism does not fix which reasons count.** That is decided in each case by whoever votes, with the reason in writing. Two thirds of the stake can withdraw any content for any reason.

What there is, besides the mechanism, is a criterion the author declares for his own votes: withdrawing what almost all legal systems prosecute, such as terrorism and organised violence, harm to minors, harassment, fraud and the exposure of personal data of someone who has not consented to it. On hate speech, laws do not agree across countries, but the author’s criterion is settled: as long as he has stake, he will vote to withdraw it. It is a criterion, not a rule, and it binds nobody else.

What the author thinks of these limits, and what he is not willing to sustain, is in [Freedoms and limits](10b-libertades-y-limites.md).

What limits the abuse of these mechanisms:

- **Everything is public.** Each request, its reason, who submitted it, who voted and how: it stays in the ledger.
- **More seriousness, more agreement.** More than two thirds to withdraw; 80% to erase.
- **What is reversible can be reversed.** A withdrawal is undone with another vote (with the exception of names).
- **None of them takes away a wallet’s balance, its stake or its vote.**

**The limit of the principle.** As long as the author holds more than two thirds of the stake, he can approve a withdrawal alone and at once; with 80%, an erasure. The above still holds (everything remains in plain view, and withdrawing touches nobody’s balance), but the counterweight arrives when the stake is spread out. What would have to happen for that is in [Distribution and governance](12-reparto-y-gobierno.md).

**Next:** [Freedoms and limits](10b-libertades-y-limites.md)

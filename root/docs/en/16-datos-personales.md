# Personal data: what is public, what not to write and how to ask for something to be withdrawn

**Who this is for:** anyone who uses the network or publishes an application on it, and anyone who has found on the network a piece of data of theirs that should not be there.

**What to read first:** [What webchain is](01-que-es.md) and [Practical security](04-seguridad-practica.md). The web’s **Legal** page (in the footer of every page) explains, with its citations, how the author understands the network fits into the General Data Protection Regulation (GDPR).

## First of all: what you write on the network is public

Everything stored on the network can be read by anyone, and is copied onto the nodes of different people. There are no private messages and no data “only for my contacts”.

Hence the most important request on this page:

- **Do not write personal data on the network**: neither your own that you do not want to see made public, nor other people’s. A full name, a phone number, an address, an identity document, a photo of someone, health data: none of that should go in.
- **If you publish an application, do not design it for people to write personal data in it.** The author understands that whoever decides that a piece of personal data is written on the network is the one answerable for having published it.

Publishing another person’s data without their permission is not a private matter of yours: the law, as a general rule, treats it as a processing of data for which you are answerable.

This request is the measure that protects. As is seen further down, what can be done afterwards about data already written is limited.

## What the network stores and what it does not

| | Is it stored? | Who sees it? |
| --- | --- | --- |
| Your keys and your 24 words | The network neither receives nor stores them: they are in your browser, encrypted with your password while the wallet is locked | Nobody else, if the node you come in through is honest ([Practical security](04-seguridad-practica.md)) |
| Your name, email or phone number | The network neither asks for nor stores them | — |
| Tracking or analytics cookies | Not used | — |
| The network address (IP) you connect from | The node software does not store it on disk or keep a log of visits; it holds it in memory while your connection lasts and, to limit abuse, for a few seconds and in transformed form. What the machine or the provider of whoever runs the node does is outside the software’s control | The node you come in through knows it while it serves you, like any website |
| Wallet addresses and token movements | Yes, always | Anyone |
| Names, domains and the texts of the network’s own operations (the reason for a request, a proposal, the statement of whoever runs a node) | Yes. They can be withdrawn, but not erased | Anyone, as long as they are not withdrawn |
| Applications and what is written in them | Yes, as long as the network does not erase it | Anyone, as long as it is not withdrawn |

A wallet address does not say who you are. But everything you do with it stays tied to that address and in plain view: anyone who comes to connect it with you will be able to see all its activity. If you ask for tokens through a channel in which you are known, you are making that connection yourself before whoever sends them to you.

Hosted applications work isolated from your wallet, but that isolation does not prevent an application from taking you to another website or opening an external form: [Practical security](04-seguridad-practica.md) explains it.

## If there is a piece of your data on the network that should not be there

You can ask for it to stop being shown. There are three paths. None depends on a company. **At the start, all three depend in practice on one person, the author**, who runs the first node and holds almost all the stake ([Why it exists and what it stands for](10-valores.md)).

**1. Write to whoever runs the node through which you saw it.** They can make their node stop showing a piece of content, without waiting for anyone (they have to add it to a list and restart the node). If they have published their statement, it is at the top of that node’s **Legal** page and says how to contact them. If not, write to the author. **This is the path if you have neither a wallet nor tokens.**

**2. Ask the whole network for the withdrawal.** It is done from the content’s page: search for it (under **Network → Withdrawals**, the **Ask for a withdrawal** button leads to the search box), open its page and press **Ask for this app to be withdrawn** (or **this entry**, or **this operation’s content**, or **this domain**). You need:

- a wallet;
- tokens for the deposit (right now, {{tokens:reportDeposit}}) and for the operation’s fee;
- to choose a reason (“Personal data” is one) and explain it in writing. **That explanation remains visible to everyone for ever: do not repeat in it the data you want withdrawn.**

Requests are seen and voted on under **Network → Withdrawals**. If whoever has stake approves it, with more than two thirds, all nodes stop showing that content.

**3. Erasure.** For serious cases, the rules allow what an application stores to be removed from the disk of all the nodes, with 80% of the stake. It can only be proposed by someone with enough stake to propose.

How each one works, its majorities and its periods is in [Why it exists and what it stands for](10-valores.md) and in [How the network works](11-como-funciona.md).

## What each thing really reaches

It is best to know this before using the network, not afterwards.

**Withdrawing (on one node or on the whole network) takes the content off the web and out of ordinary queries. It does not take it out of the ledger.** Each node delivers the whole ledger to anyone who asks for it, which is how nodes catch up with one another. Whoever downloads the ledger still sees what was withdrawn.

**Erasing removes what applications store** (their code, one entry, all their data) from the nodes’ disk. It has three limits:

- **It does not reach names, domains or the texts of the network’s own operations.** Those can only be withdrawn.
- **A trace remains of what is erased:** which address wrote it, in which application, with which operation and when, and a fingerprint of the content. A fingerprint is a number calculated from the content that does not allow it to be reconstructed; but for a short, guessable piece of data, such as a phone number or a document number, anyone who suspects what it was can test it against the fingerprint and confirm it.
- **It does not reach copies someone made beforehand**, or what a node with modified software does.

**Wallet addresses and token movements cannot be erased.** They are the network’s accounting.

**None of this is immediate.** Whoever runs a node has to restart it, and the network’s vote has its period (unless whoever decides holds the majority alone).

It is a limitation of this technology. That is why what protects is not writing the data.

## How this fits into the GDPR

What follows is the author’s position, reasoned on the Legal page with the judgments and guidelines it relies on. It is not a ruling: no court or authority has ruled on this network.

- **Data minimisation and data protection by design.** The network is made so as not to need personal data, and the node software does not keep IP addresses on disk.
- **Who answers for what.** The author understands that whoever writes a piece of personal data on the network decides on that processing and answers for it. Whoever runs a node keeps and delivers a copy of what is published without choosing it or knowing it, and answers for what they decide: that is why they can stop showing a piece of content on their node and can publish how to notify them.
- **Right to erasure.** This is where these networks fit worst into the regulation, and technical impossibility is no excuse. Here it is dealt with in three ways: by not asking for data, by ceasing to show (on one node or on the whole network) and by erasing, with the limits stated above.

What this page does **not** claim: that there is a decision declaring this network compliant with the GDPR. The European authorities advise against storing personal data on networks of this kind; that is the reason for the request with which this page begins.

## Whom to contact

- **To exercise a right over your data, or to report a piece of content without having a wallet:** whoever runs the node you access through, if they have published their statement on the **Legal** page; if not, the author.
- **To ask for withdrawal across the whole network:** from the content’s page, as explained above.
- **To write to the author:** through [the project’s repository on GitHub](https://github.com/oegea/webchain) (it is public: do not put the data there) or by email at [imoriol@duck.com](mailto:imoriol@duck.com).

**Next:** [Developer guide](20-desarrolladores.md)

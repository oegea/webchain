# Security of the project: how it has been tested and how to report a flaw

**Who this is for:** those who want to know how far they can trust the software, and those who have found a flaw and want to report it.

**What to read first:** [How the network works](11-como-funciona.md).

## The method: independent rounds of attack

Whoever writes a program tests what occurs to them. An attacker tests what did not occur to whoever wrote it. That is why one’s own tests are not enough.

The method followed here is to repeat **rounds of attack**. In each round, a reviewer who has not written the code and knows the earlier fixes only through the documents receives a brief: break the network and prove it. It is worth saying what that reviewer is: in practice, **a new artificial-intelligence agent in each round**, with no memory of the previous ones. It is not an audit by a specialised company or by an outside person.

Each round follows the same steps:

1. The code is frozen while it lasts. The reviewer works read-only, brings up its own nodes and attacks.
2. It delivers a report: each flaw found, its severity and the script that demonstrates it (a small program that reproduces the attack step by step). It distinguishes what is demonstrated from what is suspected, and says what it did not get to test.
3. Each serious flaw is reproduced before it is taken as true.
4. It is fixed by looking for the root cause, not by covering up the particular case. If the root fix is too big, it is not disguised: it is noted down as a known limit.
5. Each fixed flaw leaves behind a test that reproduces the attack, and the attacker’s script is run again against the fix.
6. What failed, why it could be abused, why it was not seen earlier and how it could recur are written down. And the next round is launched, with a new reviewer.

**Serious** is taken to mean whatever allows creating or destroying tokens, stealing or freezing someone else’s tokens, putting the accounting out of balance, skipping a waiting period, falsifying a vote, stopping the network or a node at little cost, making honest nodes calculate different results, or blocking others’ operations.

Besides the rounds, the project has a suite of automated tests that includes a real network of four nodes.

## How many rounds and what they found

When this page was written (November 2026), the repository documented **eighteen rounds**. What came out of them:

- **The first rounds found serious flaws, and some critical ones.** Among them: a way of creating tokens out of nothing; several ways of stopping the whole network without having stake and at almost no cost; cases in which two honest nodes calculated different results; and a way of nullifying the penalty for double-signing.
- **Several rounds broke the fix from the previous round.** It is the most uncomfortable fact and the most useful: for a long stretch, every correction that consisted of raising a limit or covering up the field pointed out fell in the following round. The corrections that changed the design held up.
- **Round 11 was the first with no serious flaws. Round 12, meant to confirm it, did not confirm it**: it found a door nobody had looked at (the file attached to an operation), with two critical flaws.
- **Round 14 closed the first version** with no serious flaws. It found no way for someone without stake to create or steal tokens, stop the network or write to the ledger without paying.
- **Rounds 15 to 18 covered what was added afterwards**: the node’s encrypted keys, the commands for operating it, the Ledger app and automatic updating. Round 15 found three serious problems (two in the tools of whoever runs a node and one in the installation of the Ledger app, which affected the user’s computer) and none in what the device signs. Round 16 found that the fix from round 15 opened the door to double-signing, and another serious flaw in the node’s tools. Round 17 found two more serious flaws in recent fixes: the lock that prevents the same node from being started twice still had a gap, and the Ledger could sign a proposal while showing differently a piece of data that has an effect. Both were fixed. In automatic updating round 17 found nothing serious, although it worked largely by reading the code, which is not the same as confirming it. Round 18, this time executing, found nothing serious in it either.

The flaws fall into seven families, which the project now uses as a checklist:

1. Trusting a piece of data chosen by the adversary.
2. Imposing something on a third party without their consent.
3. Using computation as a weapon: making someone else’s operation exhaust its limit.
4. Fixing one thing and opening another.
5. Correcting a derived piece of data on reading it, after having changed what it depends on.
6. Warning of a problem instead of preventing it.
7. Accepting data of a type different from the one expected.

The detail of each round is in `docs/seguridad-lecciones.md`, the method in `COMO_PROBAR_SEGURIDAD.md` and what remains unresolved in `PENDIENTES.md`, all three in the repository.

## What all this does not guarantee

- **It does not prove that no flaws remain.** Eighteen rounds in which almost every one found something say above all that the next one may find more. The criterion by which the first version was closed was not “zero flaws”, which is never reached, but this: a round in which nobody without stake manages to steal, create tokens, stop the network or write without paying. Since then, the rule is to run a round when the kernel, the node, the interpreter that runs the applications or the rules change. Not everything added has had one yet.
- **They say nothing about what someone with a majority of stake can do.** The rounds look for what someone **without** that majority can do. What someone who has it can do (change the rules) is not a flaw: it is the design, and it is explained in [Distribution and governance](12-reparto-y-gobierno.md).
- **It is not an external audit.** Nobody outside the project has reviewed the code professionally.
- **Almost everything has been tested on a single machine.** It has not been seen how machines of different kinds behave when executing the same ledger.
- **There is no real use.** A network with few people does not show what one with many shows.
- **Some pieces are less tested than others.** Automatic updating is the most delicate; the Ledger app has been tested on a single physical device; and the viewer that displays this documentation (the converter that turns it into a web page) and the latest changes to the web are awaiting their round.
- **There are known limits left unresolved**, summarised in [How it works](11-como-funciona.md).

The project’s own conclusion is this: experimental software, reasonable for a small network whose tokens today have no monetary value, and not for real money.

## How to report a security flaw

If you find something you believe is a security flaw, your reporting it is greatly appreciated.

**Where.**

- By email, to `imoriol@duck.com`. It is the right route for anything delicate, because it is private.
- Through GitHub, in the repository `https://github.com/oegea/webchain`. Bear in mind that what you write there is public.

**It is appreciated if you do not publish it before reporting it.** If the flaw allows harm to be done (moving other people’s funds, stopping the network, running something on a node), writing in private first gives room to fix it before someone takes advantage of it. It is a request, not a condition: you decide.

**What to include in the report.**

- **What you have found**, in one or two sentences, and which part it affects (the node, the rules, the web, the Ledger app, automatic updating).
- **What it allows someone to do** and who could do it: is stake needed? how much does it cost?
- **How to reproduce it**: the steps, and if you have it, the script or the exact operation.
- **Where you have tested it**: on a network of your own on your machine, or on the running network. The former is recommended: setting up a local network is a matter of two commands (they are in [the developer guide](20-desarrolladores.md)), and that way you affect nobody.
- **With which version** of the software: the one the node shows, or the identifier of the change in the repository.
- **What you have seen and what you only suspect.** Both are useful, but it is best to distinguish them.
- Whether you want to be credited when it is fixed, and how.

Do not include third parties’ personal data or real keys.

Bear in mind that the project is maintained by one person: there is no on-call team or bounty programme, and the reply may take time.

If what you want to report is not a flaw in the software but **a piece of content** that should not be on the network, the path is a different one: the withdrawal request, explained in [Why it exists and what it stands for](10-valores.md).

**Next:** [The token and the law](15-el-token-y-la-ley.md)

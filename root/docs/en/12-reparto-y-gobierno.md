# Distribution and governance: how the network would pass into other hands

**Who this is for:** those who want to know precisely who decides, what would have to happen for that to change and what occurs at each step.

**What to read first:** [The token](02-el-token.md). The emergency halt and the publishing wallet, which are mentioned here, are explained in [How the network works](11-como-funciona.md).

**As long as the author holds more than two thirds of the stake, he decides.** That is how the network starts. This page explains what each share of the stake allows and what would change if it were spread out. It does not predict that this will happen: there is no plan with dates.

## What counts is stake, not tokens

How many tokens exist is only a scale. What decides is **how much stake there is and whose it is**. Tokens loose in a wallet do not vote.

Under the current rules, this is what each share of the stake allows. In votes it is measured over all the stake on the network:

| Share of the stake | What it allows |
| --- | --- |
| A third or more | **Blocking**: without you, nothing that requires more than two thirds can be approved. |
| Half or more | Triggering an **emergency halt**. |
| More than two thirds | **Deciding**: settings, rules, protocol versions, the publishing wallet, withdrawing content. |
| 80% or more | **Erasing** content and approving an urgent protocol version. |

These fractions are part of the rules, not settings. Changing them requires approving new rules, which in turn calls for more than two thirds.

Among the settings that majority decides are the two for **Request tokens**: how much the network hands to whoever asks and every how many hours (right now, {{tokens:handoutAmount}} every {{param:handoutHours}} hours; with the amount at 0, the network hands out nothing). What is already in the handout fund cannot be withdrawn: under the current rules, it only leaves by being handed out. The mechanism is in [How the network works](11-como-funciona.md).

There is a second, different threshold: to confirm blocks, more than two thirds of the stake **of the validators** is needed. Whoever runs validators adding up to a third or more of that stake can stop the confirmation of blocks by ceasing to sign. That power belongs to whoever runs the nodes, not to whoever added the stake.

## What someone with more than two thirds can do

Change any rule. New rules are new code and can change anything from then on: the settings, the majorities, how tokens are created, and even a wallet’s balance or a handover already accepted. There is no technical impossibility that prevents it.

What they cannot do is do it in secret or change what has already happened: the proposal, the code of the rules and the votes remain in the ledger, and the ledger’s past is not rewritten.

What protects everyone else is therefore two things: that this majority is needed and that every change is written down and in plain view. The protection that is missing is for the stake to be spread out, and at the start it is not.

## How it starts

A network is born with all its tokens in the wallet of whoever creates it. The software, unless told otherwise, stakes only the minimum for the first node to validate and leaves the rest free. While the stake is so small, it would be enough for another person to stake a little more than double that to decide instead: that is why whoever creates a network has to stake their own before distributing.

From there on there is no fixed plan. It is a personal project. Validators are not being sought: there is no call and there are no published conditions. The nodes that validate belong to the author and to people he knows personally and who are part of the project, with whom he has discussed it. The protocol is open: anyone can set up a node with the software, which is free software. Distributing the governance of the network remains an aim, and it is done by that route: by handing stake over to people the author knows.

## The budget and what it would mean for control

The budget is in [The token](02-el-token.md), with its table and the full sum. It is the author’s starting guideline: it is not a rule, or a commitment, or a plan with dates. The percentages are of the total number of tokens: 60% for the author in stake, 10% reserve, 3% for the fund from which the tokens for trying out the network come and 2% free for the author. The stake for people the author knows carries no figure.

In short: the author **goes on deciding alone** as long as he holds more than two thirds of the stake, that is, as long as the stake of all the other people together does not reach half of his. With 60 million of his own staked, the others would have to gather 30 million.

Three things that weigh on that sum:

- **The reserve is the author’s and he manages it.** Its tokens carry the “cannot be transferred” restriction for years: he cannot spend or send them ahead of time. That restriction does not prevent staking them, and then they vote with him: with 70 million staked, the other people would have to gather 35.
- **The yield.** Stake on a node that validates produces new tokens for whoever adds it, at the percentage set by a setting (right now, {{pct:rewardBps}}% a year), and that yield is free. Whoever has more stake receives more. If they stake it again, their share does not fall over time.
- **The fees.** Blocks are proposed in proportion to each validator’s stake, so what is not destroyed of the fees goes, above all, to the nodes with the most stake.

**The stake handed over to other people.** It is handed over to people the author knows personally and who are part of the project, after discussing it with them. There is no call, and there are no published conditions or amounts. Whoever receives it gives nothing in exchange and decides what to do with it. The token handed over may carry a technical restriction (“cannot be transferred”, or “must stay in stake” for a period): it is a property of those tokens.

## How governance would pass into other hands

There is no act of handover. The mechanism is the usual one:

1. The author hands tokens over to another person, normally as “must stay in stake” until a date and in several transfers with different dates.
2. That person accepts each handover. From that instant those tokens are theirs, are staked and vote with them.
3. The ledger reflects it: anyone can see how much stake each address has and which periods bind it.

Two properties of the current rules give this weight:

- **No operation exists that undoes an accepted handover.** As long as someone gathers more than two thirds they can change those rules; the more spread out the stake is, the more agreement will be needed to do so.
- **The author can place the same restriction on himself**, on his own free tokens, which thus go into stake until a date. (What he already has staked he would have to get back first and wait out the period.) He does not lose any vote, but he can no longer take them out of stake. It has a cost: what is restricted cannot be handed over either until it matures. That is why the budget speaks of yearly maturities: each year a tranche becomes free and can be handed over.

Restrictions are not a way of keeping control for ever: the tranches gradually free the tokens, and handing over stake is precisely how governance passes to others. What else they are for is in [The token](02-el-token.md).

## What would happen if the author ceased to hold more than two thirds

**In votes:**

- He could no longer approve alone any proposal that requires more than two thirds: not settings, not new rules, not a withdrawal of content, not a change of publishing wallet. He would need others to vote in favour.
- His proposals would stop being applied at the instant he submits them.
- As long as he kept a third or more, **nothing would be approved without him**: he could still block.
- As long as he kept half or more, he could trigger an emergency halt alone.
- Only on falling below a third could the others decide without counting on him, if they gather more than two thirds among themselves.

There is therefore an intermediate stretch, between two thirds and one third, in which nobody decides alone and the author keeps the veto. That is what comes out of the sum.

**In what does not depend on stake:**

- **The publishing wallet.** Whoever controls it publishes the software installed by nodes with automatic updating (see [How it works](11-como-funciona.md)). The author sets it. It is authorised, and can be removed at any time, by whoever holds the stake: as long as the author decides alone, he does; afterwards, whoever gathers more than two thirds. Each person who runs a node can turn off automatic updating on theirs.
- **The repository.** The code is open and anyone can copy it, but the reference repository is maintained by the author.

**In the author’s position.** The web’s **Legal** page says that, when the author ceases to hold more than two thirds, he will not answer for what the network decides, because he will no longer be able to impose or prevent anything. The second part is not exact: with a third or more he can still prevent, and as long as he controls the publishing wallet he keeps that other power. The author’s position on the token and the European regulation is in [The token and the law](15-el-token-y-la-ley.md).

**And the network could take another course.** It is a hypothesis, not a plan: with governance distributed, others could decide things the author would not decide, including what is done with the token. It is explained in [The token](02-el-token.md).

## What this page cannot assure

- That the distribution will be that of the budget. It is a starting guideline.
- When each threshold would be crossed, or whether it will be. There is no timetable: validators are not being sought, and it depends on how things turn out.
- That governance will come to be distributed. The network may stay small.

How the distribution stands at any moment can indeed be seen: under **Network** and **Ledger**.

**Next:** [Being a validator](13-ser-validador.md)

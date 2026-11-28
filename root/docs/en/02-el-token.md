# The token

**Who this is for:** those who already know, in broad terms, what the network is and want to understand what its token is for, how it is distributed and who decides.

**What to read first:** [What webchain is](01-que-es.md).

## What it is: a mechanism to regulate use of the network

This network’s token is currently called **{{token:name}}** ({{token:symbol}}). It is not money. It is the piece that allows a network with no owner not to fill up with rubbish, and those who sustain it to decide about it. The reasoning has four steps.

**1. Something has to limit how much each person writes.** On an open network where publishing cost nothing, one bot would be enough to fill it in an afternoon and overload the computers that sustain it.

**2. The software has no owner to hand out permissions.** An ordinary service solves it with permissions and quotas: “I’ll let you publish this much”. Here the limit is something each person can hold, spend and pass on to someone else without asking permission. That is the token. At the start, almost all of them are held by one person, the author, which is why today you have to ask him for them; as he hands them over, there will be more people able to give.

**3. That is why using the network uses up tokens.** Each operation entered in the ledger uses up the fee set by the settings, and of it the part set by another setting is destroyed. Publishing an application, or renting a name so that it is easy to find, also uses up tokens. Anyone who wants to flood the network runs out of them.

**4. Those who sustain the network receive tokens for doing so.** Whoever backs with stake a node that signs receives new tokens, at the percentage set by a setting: with them they can go on using the network and have something to give to others from. Whoever runs a node receives what is not destroyed of the fees of the blocks it proposes. Whoever neither stakes nor runs a node receives none of this.

From there comes the token’s second job, which is the important one: **deciding**. Staked tokens determine:

- **which nodes validate** (those that gather a minimum of stake, which right now is {{tokens:minStake}});
- **how the network works**: the settings, the rules, from which block a new version of the node software applies and which wallet can publish it, the token’s own name;
- **which content is withdrawn** from the network, when someone asks for it.

Each person votes with the weight of what they have **staked**. Tokens that sit loose in a wallet, not staked, do not vote.

So **distributing tokens is distributing governance**. Giving someone a large amount is giving them a voice and a vote in how the network works.

What each share of the stake allows, under the current rules: a third or more blocks; half or more can trigger an emergency halt; more than two thirds decides; 80% or more can erase content. The detail is in [Distribution and governance](12-reparto-y-gobierno.md).

## What a token is “worth”

What it is worth is what it allows: **using the network** and **carrying weight in its decisions**. Everything else has to be read with that in mind:

- What someone who stakes on a node that cheats **risks** is not money: it is part of their capacity to use the network and of their vote.
- What someone who stakes **receives**, likewise: more vote and, with today’s settings, ample room to use the network.
- What someone who tries out the network **receives** is what they need in order to use it.

## Price, sale, and whether this is a business

This is the question anyone reading carefully will ask, so here it is in full.

**What the author states about himself.** The tokens he holds he gives away asking for nothing in return. In the network’s initial state, he does not sell tokens. For him it is a personal project, not a professional one, and he receives nothing in return. To whom he has sent tokens, how many and with which restriction is in the ledger. That he has received nothing in return is what he states: a payment made outside the network leaves no trace on it.

**What the author does not control.** Under the current rules, only whoever holds a token can move it, and what they agree with another person outside the network nobody sees or can undo. If someone decides to sell theirs, it is their decision, and it may have legal consequences for that person: anyone who offers the token to the public has to comply with whatever law applies to them ([The token and the law](15-el-token-y-la-ley.md)). That is why “the token has no price” describes the present and is not a promise: it does not depend on the author. If someone proposes that you buy or sell tokens of this network, or promises you a return, they are not acting on the author’s behalf.

**A hypothesis.** It is not a plan or a statement of intent; it is what follows from distributing governance. If the network grew and the stake were spread out until the author no longer decided alone, the network could take another course: someone might offer the token in exchange for money, nodes might run versions of the software that are not the author’s, maintenance might pass to another person. It would be a decision of those governing at that point, not of the author, and whoever offered the token would have to comply with whatever law applies to them. Distributing governance so that the network is more robust means accepting that others may decide something else. In that scenario the author would no longer decide alone; as long as he kept a third or more of the stake, nothing would be decided without him either ([Distribution and governance](12-reparto-y-gobierno.md)).

## How many tokens were born and to whom they went

A network of this kind is created all at once. At that instant the software puts all the initial tokens in a single wallet: that of whoever creates the network, which is called the **founding wallet**. On this network, the one who created it is the author, Oriol Egea.

The software, unless told otherwise, creates **100,000,000** tokens. Whoever creates the network can choose another figure at that moment. That initial figure is written in the first block; from then on the total goes up with the yield and down with what is destroyed.

How many exist today, how many are staked and whose they are changes with every block, which is why it is not written here. It is on the web: **Ledger** shows where the tokens have come from and where they have gone, and **Network** shows each node with who has added stake to it and how much.

[How they are obtained, created and destroyed](03-como-se-obtienen.md) explains it in detail.

## Who decides

**As long as the author holds more than two thirds of the stake, he decides.** He can change any rule without asking anyone, and his proposals are applied at the moment he submits them. At the beginning he does the voting. Why it starts this way is in [What webchain is](01-que-es.md).

Two consequences:

- **Almost all the yield goes to whoever holds almost all the stake, and almost all the fees to the node that gathers it.** At the start, both are the author’s. That changes to the same extent that stake is handed over and other nodes validate.
- **The yield does not distribute governance: it preserves it.** Since it yields in proportion to what each person holds, whoever holds more receives more. For governance to change hands, stake has to be handed over; it does not happen by itself.

The way for him to stop deciding alone needs no special mechanism: it consists of handing tokens over to other people so that they stake them. Each handover is recorded in the ledger.

There is also a power that does not depend on stake: **the publishing wallet**, the one that publishes the software nodes install by themselves. The author sets it, and a vote by whoever holds the stake can remove it. It is explained in [What webchain is](01-que-es.md) and, with its risks, in [How it works](11-como-funciona.md).

## There is no fixed plan

Nobody knows what this will be like in a few years, and this page does not predict it. What can be said is how it starts: with little use, almost for personal use, open to acquaintances. It may stay that way. Or grow, if someone wants to join voluntarily as a validator. Or whatever becomes apparent along the way.

What follows (the restrictions and the budget) are the tools and the guideline it starts with.

## Restricted tokens: a tool with several uses

The network allows tokens to be sent **with a restriction** that the rules themselves enforce. There are two, and each transfer carries only one. They have the same names as on the web:

- **“Cannot be transferred”**, until a date. The tokens belong to whoever receives them, but until that date they cannot send or spend them. **They can stake them**, and then they vote.
- **“Must stay in stake”**, until a date. The tokens arrive already staked, on the node indicated by whoever hands them over, and they vote from the moment they are accepted. Whoever receives them can take them to another node (what is moved stays “in transit” for a period before it can be moved again), but cannot take them out of stake until the date. While they are on a node they run its risk: if that node cheats, the part set by the penalty is lost.

**What it is for.** There is no single reason; it is a set. Some of them:

- **Handing over to a validator in tranches**: one part matures each year, instead of everything at once.
- **Setting aside a fund for the future** (the reserve) which, under the current rules, nobody can spend ahead of time, not even the author.
- **Committing oneself in plain view of everyone**: anyone can check in the ledger that those tokens cannot be moved until a date.
- **Security**: if your key is stolen, restricted tokens cannot be sent to another wallet while the period lasts.
- **Keeping the network small at the beginning**: so that it does not change hands faster than can be accompanied. Two cases the author has in mind. One: he hands weight over to trusted people and they immediately pass it on to strangers with a different idea of the network; they would be within their rights, but it would be premature while the project is small. The other: someone with free tokens starts selling them, or publishes an application to sell them, while the author still decides alone. That would affect him: a sale made by someone else could be attributed to him, and it would call into question the absence of consideration on which his legal position rests ([The token and the law](15-el-token-y-la-ley.md)).
- **That the token goes on serving its purpose**: if many free tokens were suddenly in circulation, they would stop limiting use.

Small amounts for using and trying out the network carry no restriction.

A restriction is not a way of holding on for ever: each tranche that matures frees those tokens, and handing over stake is precisely the way for governance to pass to others.

**How it works**, under the current rules:

- **Nobody can impose a restriction on you.** A restricted transfer is an offer: the tokens leave whoever hands them over and are set aside until you accept it (and then the period starts counting), you decline it, or whoever made it cancels it. Accepting is an operation: you need free balance for its fee.
- **Once accepted, no operation exists that undoes it.** Neither whoever handed them over nor anyone else can get the tokens back, or shorten or lengthen the period. Changing that would require approving new rules, with more than two thirds of the stake and in plain view of everyone.
- **What is restricted is not in your balance.** It is kept apart, so that neither a fee nor a payment can touch it.
- **The yield is free.** Whatever those tokens yield while staked goes to your normal balance.
- **When the period ends** they stop being subject to the condition: what is staked becomes ordinary stake, and what is idle moves to your balance with the **Release what has already matured** button.
- The current rules set a minimum of 100 tokens per restricted transfer and a maximum period of 3,650 days (ten years).

The guarantee this gives everyone else is as strong as the rules are hard to change, and that depends on how the stake is distributed.

## The budget: a starting guideline

This **is not a rule, or a commitment, or a plan with dates**. It is the guideline with which the author starts distributing the initial tokens, and it may change as things become apparent. What he actually does remains in the ledger.

The percentages are always **of the total number of tokens**: 5% is 5 million.

| Share of the total | Tokens | What for | How |
| --- | --- | --- | --- |
| 60% | 60,000,000 | The author, staked on the first node | With the “must stay in stake” restriction, in several transfers that mature in different years. |
| 20% | 20,000,000 | Initial validators | Staked on their own nodes; probably restricted and in tranches, depending on the case. |
| 10% | 10,000,000 | Reserve | In a separate wallet of the author’s, “cannot be transferred” for years. |
| 5% | 5,000,000 | Validators who arrive later | In the same way. |
| 3% | 3,000,000 | Those who try out the network | Small amounts, free, in exchange for nothing. |
| 2% | 2,000,000 | The author, free | Fees and day-to-day use. |

**What a validator would receive.** There is no fixed figure: at most, in the order of 5% or 10% of the total, and as things become apparent; probably restricted and in tranches. It is not an offer: it is discussed case by case. With today’s settings, what a stake like that yields is ample for using the network.

**The balance.** What is handed over to those who validate is a large amount, restricted. What is given to those who try it out is little, and free.

**The reserve is the author’s and he manages it.** The “cannot be transferred” restriction prevents him from spending or sending it ahead of time. It does not prevent him from staking it, and then he votes with it.

### Careful when reading the table: these are percentages of tokens, not of votes

It is easy to see “60%”, remember that more than two thirds (66.7%) are needed to decide, and conclude that with this distribution the author stops deciding alone. **That is not so.** Only staked tokens vote. The sum, assuming the distribution were exactly that of the table:

```
Tokens in total:                       100,000,000

Staked, the author’s:                   60,000,000
Staked, the initial validators’:        20,000,000
Staked, in total:                       80,000,000   ← this is what votes are counted over

Not staked and not voting:              20,000,000   (reserve, later validators,
                                                      users, and the author’s free tokens)

Author’s share of the vote:  60 of 80 = 75%   → more than two thirds: he still decides alone
Validators’ share:           20 of 80 = 25%   → less than a third: together they cannot stop him
```

When the later validators also stake: 60 of 85, 70.6%. Still more than two thirds. And if the author stakes the reserve: 70 of 90, 77.8%.

**What would have to happen for him to stop deciding alone?** His share of the stake would have to fall to two thirds or less. With 80 million staked, he would have to pass on to other people, for them to stake, a little over 6.66 million (6,666,667 tokens) **of his own 60**. There is no date for that, nor is it promised.

What happens at each step is in [Distribution and governance](12-reparto-y-gobierno.md).

## Tokens for those who try out the network

Part of the budget is for giving small, free amounts to those who try out the network: publishing an application, renting a name, carrying out a handful of operations. The network starts with little use, almost personal, open to acquaintances; anyone who wants to try it can write to the author, and he decides case by case.

They are given **in exchange for nothing**: without asking for money and without promising money. They are not payment for work. To receive them all you need is an address: the network does not ask for an email, a name or any other data.

**Whom to ask:** the author, by email at `imoriol@duck.com` or at `https://github.com/oegea/webchain`. It is enough to send your address, the one beginning with `w`. How to create it, and what to bear in mind when asking, is in [First steps](05-primeros-pasos.md).

Anyone who likes the project and wants to run a node may be offered the chance to take part as a validator. The author does not frame that as a payment either: it is stake, which serves for the node to validate (the minimum is currently {{tokens:minStake}}) and, above all, gives a vote on the network (see [Being a validator](13-ser-validador.md)).

**Next:** [How they are obtained, created and destroyed](03-como-se-obtienen.md)

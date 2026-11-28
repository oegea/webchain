# The token

**Who this is for:** those who already know, in broad terms, what the network is and want to understand what its token is for, how it is distributed and who decides.

**What to read first:** [What webchain is](01-que-es.md).

## What it is: a mechanism to regulate use of the network

This network’s token is currently called **{{token:name}}** ({{token:symbol}}). It is not money. It is the piece that allows a network with no owner not to fill up with rubbish, and those who sustain it to decide about it. The reasoning has four steps.

**1. Something has to limit how much each person writes.** On an open network where publishing cost nothing, one bot would be enough to fill it in an afternoon and overload the computers that sustain it.

**2. The software has no owner to hand out permissions.** An ordinary service solves it with permissions and quotas: “I’ll let you publish this much”. Here the limit is something each person can hold, spend and pass on to someone else without asking permission. That is the token. At the start, almost all of them are held by one person, the author. They are given for free: anyone who wants to try out the network asks for them with the **Request tokens** button.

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

## The token is not sold: it is given for free

**It is not sold.** Nobody offers it in exchange for money or any other consideration, and it has no price. For the author it is a personal project, not a professional one: the tokens he holds he gives away for free, with the mechanisms this page describes (small amounts for trying it out, which the network hands over by itself to whoever asks for them; technical restrictions on handovers of stake).

**What is in plain view.** To whom the author has sent tokens, how many and with which restriction is in the ledger.

**The token belongs to whoever holds it.** Under the current rules, only whoever holds a token can move it. If a third party offered the token on their own account, they would do so with no connection to this project, and the obligations the regulation imposes for doing so would be theirs. How the token stands in relation to the European regulation is in [The token and the law](15-el-token-y-la-ley.md).

**If governance were distributed.** If the stake were spread out until the author no longer decided alone, decisions about the network would belong to those governing at that point. Distributing governance so that the network is more robust means accepting that others may decide something else. As long as the author kept a third or more of the stake, nothing would be decided without him either ([Distribution and governance](12-reparto-y-gobierno.md)).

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

Nobody knows what this will be like in a few years, and this page does not predict it. What can be said is what it is: a personal project. Validators are not being sought: there is no call and there are no published conditions. The nodes that validate belong to the author and to people he knows personally and who are part of the project, with whom he has discussed it. The protocol is open: anyone can set up a node with the software, which is free software. Distributing the governance of the network remains an aim, and it is done by that route: by handing stake over to people the author knows.

What follows (the restrictions and the budget) are the tools and the guideline it starts with.

## Restricted tokens: a tool with several uses

The network allows tokens to be sent **with a restriction** that the rules themselves enforce. There are two, and each transfer carries only one. They have the same names as on the web:

- **“Cannot be transferred”**, until a date. The tokens belong to whoever receives them, but until that date they cannot send or spend them. **They can stake them**, and then they vote.
- **“Must stay in stake”**, until a date. The tokens arrive already staked, on the node indicated by whoever hands them over, and they vote from the moment they are accepted. Whoever receives them can take them to another node (what is moved stays “in transit” for a period before it can be moved again), but cannot take them out of stake until the date. While they are on a node they run its risk: if that node cheats, the part set by the penalty is lost.

**What it is for.** There is no single reason; it is a set. Some of them:

- **Handing over stake in tranches**: one part matures each year, instead of everything at once.
- **Setting aside a fund for the future** (the reserve) which, under the current rules, nobody can spend ahead of time, not even the author.
- **Committing oneself in plain view of everyone**: anyone can check in the ledger that those tokens cannot be moved until a date.
- **Security**: if your key is stolen, restricted tokens cannot be sent to another wallet while the period lasts.
- **Keeping the network small at the beginning**: so that weight in decisions does not change hands faster than can be accompanied. For example: the author hands stake over to people he knows and they immediately pass it on to strangers with a different idea of the network. They would be within their rights, but it would be premature while the project is small.
- **That the token goes on serving its purpose**: if many free tokens were suddenly in circulation, they would stop limiting use.

Small amounts for using and trying out the network carry no restriction.

A restriction is not a way of holding on for ever: each tranche that matures frees those tokens, and handing over stake is precisely the way for governance to pass to others.

**How it works**, under the current rules:

- **Nobody can impose a restriction on you.** A restricted handover remains pending until you accept it (the web shows it under **Pending grants**): the tokens leave whoever hands them over and are set aside until you accept it (and then the period starts counting), you decline it, or whoever made it cancels it. Accepting is an operation: you need free balance for its fee.
- **Once accepted, no operation exists that undoes it.** Neither whoever handed them over nor anyone else can get the tokens back, or shorten or lengthen the period. Changing that would require approving new rules, with more than two thirds of the stake and in plain view of everyone.
- **What is restricted is not in your balance.** It is kept apart, so that neither a fee nor a payment can touch it.
- **The yield is free.** Whatever those tokens yield while staked goes to your normal balance.
- **When the period ends** they stop being subject to the condition: what is staked becomes ordinary stake, and what is idle moves to your balance with the **Release what has already matured** button.
- The current rules set a minimum of 100 tokens per restricted transfer and a maximum period of 3,650 days (ten years).

The guarantee this gives everyone else is as strong as the rules are hard to change, and that depends on how the stake is distributed.

## The budget: a starting guideline

This **is not a rule, or a commitment, or a plan with dates**. It is the guideline with which the author starts distributing the initial tokens, and it may change as things become apparent. What he actually does remains in the ledger.

The percentages are always **of the total number of tokens**: 10% is 10 million. The stake for other people carries no figure: it is not a quota or a call. It is for people the author knows personally, and it is discussed with each one.

| Share of the total | Tokens | What for | How |
| --- | --- | --- | --- |
| 60% | 60,000,000 | The author, staked on the first node | With the “must stay in stake” restriction, in several transfers that mature in different years. |
| 10% | 10,000,000 | Reserve | In a separate wallet of the author’s, “cannot be transferred” for years. |
| 3% | 3,000,000 | Tokens for trying out the network | Small amounts, unrestricted, for free: they go to the handout fund, from which they come out with the **Request tokens** button. |
| 2% | 2,000,000 | The author, free | Fees and day-to-day use. |
| No figure | — | Stake for people the author knows | Staked; normally with a technical restriction and in tranches. |

**The stake handed over to other people.** It is handed over to people the author knows personally and who are part of the project, after discussing it with them. There is no call, and there are no published conditions or amounts. Whoever receives it gives nothing in exchange and decides what to do with it. The token handed over may carry a technical restriction (“cannot be transferred”, or “must stay in stake” for a period): it is a property of those tokens.

**The reserve is the author’s and he manages it.** The “cannot be transferred” restriction prevents him from spending or sending it ahead of time. It does not prevent him from staking it, and then he votes with it.

### Careful when reading the table: these are percentages of tokens, not of votes

It is easy to see “60%”, remember that more than two thirds (66.7%) are needed to decide, and conclude that with this distribution the author stops deciding alone. **That is not so.** Only staked tokens vote: the reserve (as long as it is not staked), what is given for trying out the network and the author’s free tokens do not vote. What counts is what share **of the stake** each one holds.

The sum is simple. The author decides alone as long as he holds more than two thirds of the stake, that is, as long as the stake of all the other people together does not reach half of his:

```
Staked, the author’s:                             60,000,000

Stake of the other people, together:
  less than 30,000,000  → the author holds more than two thirds: he still decides alone,
                          and the others, together, cannot stop him
  30,000,000 or more    → 60 of 90 = 66.7%: it is no longer “more than two thirds”.
                          The author stops deciding alone, and the others, together, can block
```

If the author also stakes the reserve, he votes with 70 million, and the other people would have to gather 35.

**What would have to happen for him to stop deciding alone?** His share of the stake would have to fall to two thirds or less: the stake he hands over to other people, for them to stake, would have to reach half of what he keeps. There is no date for that, nor is it promised.

What happens at each step is in [Distribution and governance](12-reparto-y-gobierno.md).

## Tokens for those who try out the network

Tokens can indeed be obtained, and without talking to anyone. Anyone who wants to try out the network asks for them with the web’s **Request tokens** button, and the network hands them over on the spot: a small amount, the same for anyone who asks. It is free and with no conditions: asking costs no fee, no data is asked for, nobody asks what they are wanted for and nothing is expected in return.

They are not payment for work and carry no restriction. They serve for trying things out: publishing an application, renting a name, carrying out a handful of operations.

**How it works:**

- **They come out of a handout fund**, not out of anyone’s wallet. Anyone who wishes contributes to it, with an ordinary operation (on the web, **Ledger → Supply → Contribute to the handout fund**). Under the current rules, what is contributed cannot be taken back.
- **How much and how often are two settings** voted on by the stake. Right now, the network hands out {{tokens:handoutAmount}} every {{param:handoutHours}} hours. If the amount is 0, the network hands out nothing and the button does not appear.
- **It is one handout per interval for the whole network**, not one per wallet: the first request to arrive gets it. If this interval’s handout has already been made, or if the fund does not hold enough, the button is disabled and the web says why and, in the first case, from when you can ask again.
- **The network does not look at who is asking**, nor does it choose whom it hands out to.
- **It stays in plain view.** Each contribution and each handout is a movement in the ledger, and **Ledger → Supply** shows how much is in the fund, how much has been handed out and in how many handouts.

**How to ask for them:** create a wallet ([First steps](05-primeros-pasos.md) explains how) and press **Request tokens** on **Home**. To whoever creates their first wallet, the web suggests it at the end.

Validators are not being sought: there is no call and there are no published conditions. The nodes that validate belong to the author and to people he knows personally and who are part of the project, with whom he has discussed it. The protocol is open: anyone can set up a node with the software, which is free software. The author may hand stake over to those people, normally with a technical restriction. What validating is and what it involves is in [Being a validator](13-ser-validador.md).

**Next:** [How they are obtained, created and destroyed](03-como-se-obtienen.md)

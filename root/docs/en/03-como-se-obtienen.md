# How tokens are obtained, created and destroyed

**Who this is for:** those who want to know where tokens come from, how they can come to hold them and where they end up.

**What to read first:** [What webchain is](01-que-es.md) and [The token](02-el-token.md).

On this page there are figures that are **network settings**: whoever has stake can change them by vote. The web puts them in with the value in force when you read, and they come with “right now” or “today”. When the text says “under the current rules”, it is talking about something that only changes if new rules are approved.

## 1. How they are obtained

If you have no tokens at all, there are two ways to get the first ones: **asking the network for them** with the **Request tokens** button, or **having someone send them to you** (both in section 1.1). Once you have some, there are two ways to receive more: **staking them** on a node (1.2) or **running a node that validates yourself** (1.3). Neither is buying them.

### 1.1 Asking the network for them, or receiving them from another person

**Asking the network for them.** Anyone who wants to try out the network presses **Request tokens** on the web and receives on the spot a small amount, the same for anyone who asks. Right now, the network hands out {{tokens:handoutAmount}}, and makes at most one handout every {{param:handoutHours}} hours for the whole network; if the amount is 0, it hands out nothing and the button does not appear. It is free and with no conditions: asking costs no fee, no data is asked for and nothing is expected in return. They come out of a handout fund that anyone who wishes contributes to. How it works is in [The token](02-el-token.md), section “Tokens for those who try out the network”.

**Receiving them from another person.** Anyone can send tokens to your address. There are two forms:

- **An ordinary transfer.** It reaches your balance and you can use it at once. You do not have to do anything.
- **A restricted transfer** (“cannot be transferred” or “must stay in stake”, until a date). It remains pending acceptance: it is not yours until you accept it. You will see it on the web, under **Pending grants**, with the **Accept** and **Decline** buttons. [The token](02-el-token.md) explains it.

### 1.2 Staking on a node

You can add your tokens as stake to another person’s node.

**What it means.** It is saying publicly: “I back this node with this amount”. The tokens leave your balance and are recorded as backing for that node, in your name. Two important things:

- **They are still yours.** Whoever runs the node cannot spend them, move them or get them back for you. Nor do they vote for you: the vote of that stake is yours.
- **While they are there you cannot spend them.** To use them again you have to get them back, and that takes a waiting period.

**Why the network creates a yield.** While the node you back validates and signs, the network creates new tokens for you. It is the way those who sustain the network (by running a node that signs, or by backing someone who does) receive tokens with which to go on using it and from which to give to others. With today’s settings it is ample for using it (the example at the end works it out). Those who do not stake do not receive it.

**It is not interest.** Nobody pays it to you out of their earnings: they are tokens that did not exist before, and they are created for everyone who has stake on nodes that sign, at the same percentage. Think of the extreme case: if everyone had all their tokens staked, everyone would receive the same in proportion and nobody would have gained anything relative to anybody else. What the yield changes is the split between those who stake and those who do not: whoever leaves their tokens loose has a slightly smaller share of the total each year. And since it yields in proportion to what each person holds, **whoever has more stake receives more**. As long as almost all the stake is the author’s, almost all the yield goes to him, and almost all the fees to the node that gathers that stake, which he runs; how things stand at any moment can be seen under **Network**.

**A comparison, and where it stops holding.** It resembles leaving a surety to vouch for whoever keeps the building’s accounts. As long as they do it well, your surety is intact and the association gives you some recognition for having put it up. If they cheat, you lose the part set by the penalty: that is why it pays to choose whom you vouch for. It stops holding at two points:

- **It is not a bank deposit.** Nobody guarantees anything, there is no fund to cover you and there is nobody to claim from.
- **There is no money.** The token is not sold and has no price. Having more tokens is having more vote and more room to use the network.

**The minimum.** Under the current rules, each addition of stake is at least 1 token and a node admits stake from up to 100 different wallets; if it is full, your operation fails (and pays its fee). The network admits stake on a limited number of nodes (right now, {{param:maxValidators}}). If the node you stake on does not gather the minimum to validate, your stake votes but does not yield.

**The yield has to be collected.** It does not appear in your balance by itself: it builds up in your name. It moves to your balance when you press **Collect** on the web, or automatically each time you change that stake. As long as you do not collect it, it is still yours, but it does not yield in turn. If you have stake on several nodes, **Collect** signs one operation for each.

**Do not stake your whole balance.** Collecting the yield, getting your stake back and collecting what has come back are operations, and to sign an operation you must have free the most that operation could come to use, even if it then uses much less and the difference is returned to you. Right now that maximum is {{maxfee:stake}} for stake operations; what they actually use is around {{fee:1000}}. Whoever stakes everything cannot even collect their yield until they receive something more. How it is calculated is in [How it works](11-como-funciona.md).

**Getting your stake back has a waiting period.** (On the web the button is called **Withdraw**.) Two different things happen:

1. At once, that amount **stops counting**: it does not vote, does not yield and does not help to validate.
2. There is a waiting period, which today is {{param:unstakeDays}} days. If it is greater than zero, the tokens do not come back by themselves when it ends: you have to collect them with the **Collect what is available** button.

The period exists so that whoever cheats cannot take out their stake before being penalised. The one that counts is the one in force at the moment you ask to get it back: a later vote does not lengthen a wait that has already begun.

You can get back or move your stake even if that node is switched off: the others deal with the operation. There are two exceptions. If that node weighs so much that the network stops without it, your operation waits for it to come back. And you cannot take out the stake of the last remaining validator: the network does not leave itself with none.

**Moving stake to another node.** You can take your stake from one node to another without taking it out: it goes on voting and, if the new node validates, yielding. What you move stays “in transit” for the same period: during that time you cannot get it back or move it again, and it still answers for any cheating by the node you left.

#### What risk you run

**If the node cheats.** The only cheating the network penalises is **double-signing**: a validator signing, in the same attempt, two different versions of the same block. It is like signing two different pages 57: if both circulate, nobody knows which one counts. The two signatures are the proof, and anyone can submit it. When it is submitted:

- part of that node’s stake is destroyed (right now, {{param:slashPct}}%), **from every addition of stake, yours included**;
- stake that is waiting or in transit from that node at the moment the proof is submitted suffers it too;
- under the current rules, whoever submits the proof receives a tenth of what is penalised, capped at 1 token; the rest is destroyed.

That percentage is a setting: a vote can change it while your stake is inside, and the one in force when the proof is submitted applies.

A double signature may come from bad faith or from a mistake by whoever runs the node (for example, starting the same node twice). It costs you the same. That is why staking on a node means trusting whoever runs it.

**If the node does not sign** (it is switched off, running slowly or has lost its connection). The network does not penalise, does not set the node aside and does not touch your stake. What happens is simpler: the yield is only created for nodes that sign, so while the node you back is not signing, your stake on it does not yield. The web warns you when two conditions are met at once (right now, {{param:idleBlocks}} blocks in a row without signing and {{param:idleHours}} hours like that). What to do is your decision: wait, or move your stake to another node.

The network penalises double-signing because it is the only thing that can be demonstrated with a proof anyone can check. For everything else (a slow, switched-off or neglected node) it does not penalise: it warns, and you decide.

**What the penalty is for, if there is no money.** So that the cheating is proven in the ledger and costs whoever does it, and whoever backed them, exactly what decisions are made with: their weight. It is not as strong a restraint as on a network whose token is bought and sold. At the start a single node validates, the author’s, and the network rests on those who use it trusting him.

### 1.3 Running a node that validates

A node is a computer with the network’s software, switched on and connected. Anyone can set one up, and from the first moment it shows the web and the data to whoever comes in through it.

For it to **validate** as well, the node has to gather a minimum of stake in its name: right now, {{tokens:minStake}}. It can be added by whoever runs it, by other people, or a mixture. It starts validating from the block after the one in which it reaches the minimum, and stops if it falls below it (the network does not allow itself to be left with no validator).

**What whoever runs the node receives.** Blocks are written, in turns, by one of the validators (it “proposes” the block), and each one’s turn comes in proportion to its stake. Whoever proposes a block receives, in the node’s wallet, what is not destroyed of that block’s fees. Whoever runs a node does **not** collect, for running it, the yield on the stake others have added to it: that yield belongs to whoever added it. If they added stake of their own, they collect the yield on that part, like anyone else.

With today’s settings these are small amounts. Nobody runs a node for what they receive: it is done to sustain the network and to carry weight in it. Validators are not being sought: the nodes that validate belong to the author and to people he knows. The detail is in [Being a validator](13-ser-validador.md).

## 2. How they are created

**New tokens are only created as stake yield.** There is no other source under the current rules and software. Voting does not create tokens. Proposing blocks does not create tokens (it distributes fees that already existed). Nor does publishing applications.

How it works:

- Each block carries inside it the signatures of the validators that accepted the previous block.
- For each node that signed, the software creates new tokens: a yearly percentage of that node’s stake, **in proportion to the time elapsed** since the previous block. The percentage is a setting: right now, {{pct:rewardBps}}% a year. If a vote set it to zero, no tokens would be created.
- What is created is shared among **those who added** stake to that node, according to what each one added.
- It depends on time, not on the number of blocks: producing many blocks does not give more.
- When there are no operations, no blocks are produced. If a long time passes between two blocks, only part of that time counts: there is a maximum, which right now is {{param:rewardMaxDays}} days.

A separate case, which does not create tokens: whoever asks for a piece of content to be withdrawn from the network ([Why it exists and what it stands for](10-valores.md) explains it; it has nothing to do with getting stake back) leaves a deposit, and that deposit is shared among the first to vote on their request (including whoever made it, if they have stake). They are tokens that already existed and change hands. The same goes for **Request tokens**: it creates nothing, it hands over tokens that someone put into the handout fund beforehand.

## 3. When they are destroyed

Destroying a token (also called “burning” it) means it ceases to exist: the network’s total goes down.

**In every fee.** Of each operation’s fee, the part set by a setting is destroyed (right now, {{param:burnPct}}%; a vote can leave it at nothing or at all of it) and the rest goes to the node that proposed the block. The same happens with what is paid to publish an application, rent a name or a domain, or create an additional data store.

**In penalties.** What a node loses for double-signing is destroyed, except for the small part received by whoever submitted the proof.

**In minor remainders.** The deposit of a content withdrawal request that nobody votes on is destroyed, as are the fractions left over when sharing out.

**Why the total does not grow unchecked.** The yield creates tokens; fees destroy tokens. The more the network is used, the more is destroyed. Whether the total goes up or down depends on which of the two weighs more at each moment, and that in turn depends on two settings that are voted on: the yield percentage and the part of fees that is destroyed. The web keeps the count in plain view, under **Ledger**: what was created minus what was destroyed is what exists.

## An example with numbers

This example uses **made-up figures**, chosen to make the sum easy. They are not the network’s: the ones in force today are those that appear above with “right now”.

*Suppose* the yield were 4% a year, that 40% of each fee were destroyed and that the penalty for double-signing were 10%.

**The yield.** You stake 1,000 tokens on a node that validates and signs every block for a whole year.

```
1,000 tokens × 4% = 40 tokens a year
40 tokens ÷ 365 days ≈ 0.11 tokens a day
```

At the end of the year you would have built up about 40 tokens, which move to your balance when you collect them. If the node went a whole month without signing, that month would not yield: about 36.7 instead of 40.

**The fee.** You send tokens to someone and, *suppose*, the operation uses up 0.001 tokens.

```
0.001 tokens × 40% = 0.0004 are destroyed
0.001 − 0.0004     = 0.0006 go to the validator that proposed the block
```

To get an idea of the scale: with that fee, the year’s 40 tokens are enough for about 40,000 operations. With those figures it is ample for using the network and for giving to others.

**The penalty.** The node where you have your 1,000 tokens signs two versions of the same block in the same attempt, and someone submits the proof.

```
1,000 tokens × 10% = 100 tokens that you lose
```

You are left with 900 staked. What you had already built up in yield is still yours.

**Next:** [Practical security](04-seguridad-practica.md)

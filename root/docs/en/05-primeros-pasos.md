# First steps

**Who this is for:** those who want to use the network for the first time: creating a wallet, getting tokens, using an application, sending, staking, collecting the yield and voting.

**What to read first:** [Practical security](04-seguridad-practica.md). For staking and voting, also [How tokens are obtained](03-como-se-obtienen.md).

The names in **bold** are the ones that appear on the web in English when this page was written. The web changes over time (its texts are also approved by vote), so some button may have a different name when you read this; the route is the same.

## Where to go

The network’s web is at **{{site:url}}**. If you are reading this inside that web, you are already there: it is the web address you see in the browser’s bar.

That is the web address of one node. There are others, and any of them shows the same web and the same data (except for whatever each one has decided not to show on its own).

There is nothing to install. At the top you will see the menu **Home · Apps · Names · Ledger · Network**.

You can look around without a wallet: open applications, consult the **Ledger**, see the validators under **Network**. The wallet is needed when you want something to be recorded.

## 1. Creating a wallet

1. On **Home**, press **Create my wallet · 1 minute**.
2. **Your recovery phrase.** 24 words appear. Write them down on paper, in order. Tick **I have written them down. I know nobody legitimate will ever ask me for them.** and press **I have them**.
3. **Let’s check you have them.** The web asks you for two of the words, by their number. Type them and press **Check**.
4. **Create your master password.** Type it twice (minimum 8 characters). On that same screen three symbols appear: it is your **seal**. Remember them: they will come up every time the web asks you for the password.
5. **Your wallet is ready.** You see your address: a text beginning with `w`. Press **Get started**.

If you already have a wallet on this network, at the first step press **I already have one** and choose how to bring it in: **My 24 recovery words**, **A private key**, **A backup file (.json)** or **A Ledger (Nano S Plus)**.

## 2. Getting your first tokens

A newly created wallet is empty. The token is not sold: it is given for free. There are two ways to get the first ones.

**Asking the network for them.** It is free and with no conditions: it costs no fee, there is nothing to fill in and nothing is expected in return.

1. On **Home**, look for the **Request tokens** box. It says how much the network hands out and how often (right now, {{tokens:handoutAmount}} every {{param:handoutHours}} hours, at most, across all wallets). If you have just created your first wallet, the web suggests it right there, on the **Your wallet is ready** screen.
2. Press **Request tokens**. The request is signed by your wallet.
3. In a few seconds you will see the notice of what you have received, the balance in **Your wallet** and the movement in **Your activity**.

The network makes one handout per interval for all wallets, and the first request to arrive gets it. If the button is disabled, the box says why: this interval’s handout has already been made (and from when you can ask again), or the handout fund does not hold enough tokens. If the amount the network hands out is 0, the box does not appear: the web tells you **Your wallet is empty.** and suggests **Show my address**. How it works is in [The token](02-el-token.md).

**Having someone who already has some send them to you.**

1. On **Home**, in the **Your wallet** box, press **Receive**.
2. Copy the address that appears. It is public: it gives access to nothing.
3. Give it to whoever is going to send you tokens. When they arrive, you will see the balance in **Your wallet** and the movement in **Your activity**.

Bear in mind:

- **Whoever sends you tokens knows that the address is yours**, and everything that address does is public. If that matters to you, receive with one wallet and use another afterwards.
- **Without tokens** you can do everything that does not need them: open applications and consult the **Ledger** and the **Network**.

**If you are sent tokens with a restriction**, they do not reach your balance: they appear under **Pending grants**, with the condition, the period and the **Accept** and **Decline** buttons. Read the condition and the period before accepting. To accept you need some free balance, because it is an operation and pays a fee.

## 3. Using an application

1. Go to **Apps** and open one. You can also type its name in the search box on **Home**. Reading needs neither a wallet nor tokens.
2. When you do something the application has to store (leaving a message, answering a poll), a window opens. That window belongs to the network, not to the application, and carries your **seal**. It shows you which application the operation goes to, what you are going to sign, with what data and how much it uses. If there is a payment, it is highlighted.
3. Choose the wallet, type your password and press **Sign** (or **Pay and sign**). If you do not want to, **Do not sign**.
4. Within a few seconds it is recorded and the application shows it.

What you write in an application is public. And never type your password or your 24 words inside an application: the only screen that asks for them is the network’s, the one that carries your seal.

## 4. Sending tokens

1. In **Your wallet**, press **Send**.
2. Under **To**, paste the destination address (it begins with `w` and has 65 characters).
3. Under **Amount**, type how much. Decimals are written with a point or with a comma (1.5 or 1,5). Do not put in a thousands separator: both “1.000” and “1,000” are read as 1. (This documentation writes “1,000 tokens” with a thousands comma, as is customary in English; in the box, type 1000.)
4. Press **Review**. The web shows you a summary under the heading **Is everything right?**
5. Check the address and the amount, and press **Send now**.

Transfers are final.

To send with a restriction, tick **Apply restrictions** on that same form and choose the condition (**Cannot be transferred** or **Must stay in stake**) and the days.

### How much free balance is needed

Each operation uses up a fee, which is set by the settings and has three parts: a fixed base, the computation it spends and the space it takes up in the ledger. That is why a large operation costs more than a small one; the ones in this table are small. But to be able to sign it you must have free the most that operation could come to use, even if it then uses much less and the difference is returned to you. With today’s settings:

| To | You need to have free | What it usually uses |
| --- | --- | --- |
| Send tokens | {{maxfee:transfer}} | in the order of {{fee:1000}} |
| Stake or get stake back, collect the yield, accept a handover | {{maxfee:stake}} | in the order of {{fee:1000}} |
| Request tokens | nothing | nothing: it pays no fee |
| Propose or vote | {{maxfee:vote}} | somewhat more |
| Sign an application’s operation | {{maxfee:app}} | in the order of {{fee:300}} |

Without that margin the operation does not go in. That is why it is best never to leave the wallet at zero or to stake everything. When you send or stake, the web already allows for that margin: it does not let you go beyond your balance minus what must be kept free for that operation, and what is not used up stays in your wallet. An application’s signing window shows you that maximum (“never more than…”); in the web’s own operations you will only see the approximate fee. How it is calculated is in [How it works](11-como-funciona.md).

## 5. Staking

It is not needed in order to use the network. It serves to back a node and to vote; while the node validates, it also yields.

1. Go to **Network**. In the **Validators** tab there is a card for each node.
2. Choose a node. Staking on it means trusting whoever runs it: if that node cheats, you lose a part (right now, {{param:slashPct}}%). What to look at on the card: whether it is **validating** (or **needs more stake**), whether it appears as **not signing**, and **who backs it**. The **Legal** page shows, if they have published one, the statement of whoever runs the node you come in through.
3. Press **Stake**, type the amount (under the current rules, at least 1 token) and confirm.

From that moment those tokens vote, and yield while the node validates and signs. On **Home**, the **Your wallet** box sums them up in one line; the breakdown, node by node, is on the wallets page (**See all my wallets** button), in the **Details** section of the wallet in use.

**To get your stake back**, on the node press **Withdraw** (that is what the button is called). The amount stops counting at once. There is a waiting period, which today is {{param:unstakeDays}} days. If that period is greater than zero, once it has passed it appears as **available now** under **Your stake waiting to be withdrawn** and you collect it with **Collect what is available**; if it is zero, it returns to your balance at once.

**To change node without taking the stake out**, use **Move my stake to another node**.

## 6. Collecting the yield

The yield builds up in your name, but it does not move to your balance by itself.

1. On **Home**, in the **Your wallet** box, press **See all my wallets** and look for **Yield to be collected**.
2. Press **Collect**. It is signed on pressing, with no intermediate step: one operation, with its fee, for each node on which you have yield pending.

It is also collected automatically each time you add more, get back or move that stake. Collecting the yield is an operation and uses up its fee, so it is not worth doing for tiny amounts.

## 7. Voting

Only those who have stake vote.

1. Go to **Network → Governance**. If there are proposals awaiting your vote, **Home** lets you know with the **Review and vote** button.
2. Each proposal says what it changes, who submitted it, how much stake is in favour and against, and until when it can be voted on.
3. Press **Vote in favour** or **Vote against**.
4. On proposals of greater scope, or if your vote is the deciding one, the web first shows you what percentage would be in favour and warns you that the change would be applied at that very moment; you confirm with **Sign my vote**. On the others, the vote is signed on pressing.

Your vote is public and stays in the ledger. You can change it while the proposal remains open. Voting does not create tokens.

Requests to withdraw content from the network are voted on in the same way, under **Network → Withdrawals**. (In them, the deposit of whoever made the request is shared among the first twenty who vote, whichever way they vote, including whoever made it if they have stake.)

## If you want to go a step further

- **Seeing your wallets, keeping a backup or using a Ledger:** press your wallet, at the top, to open the **Your wallets** page. There you will find **Backup → Export encrypted backup** and **Use a Ledger**.
- **Publishing an application:** [Developer guide](20-desarrolladores.md).
- **Understanding what lies behind it:** [Why it exists and what it stands for](10-valores.md) and [How it works](11-como-funciona.md).

## Contact

The author is Oriol Egea. Email: `imoriol@duck.com`. Repository: `https://github.com/oegea/webchain`.

**Next:** [Why it exists and what it stands for](10-valores.md)

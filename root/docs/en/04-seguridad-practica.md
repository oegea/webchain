# Practical security: how to look after your wallet

**Who this is for:** anyone who is going to create a wallet, even if only to try things out.

**What to read first:** [What webchain is](01-que-es.md). It helps to have read [The token](02-el-token.md).

Everything that follows is advice. Nobody obliges you to follow it and the network does not check whether you do: you decide how much care what you hold deserves.

## What a wallet is

A wallet is not a username with a password kept on a company’s computer (even though the web sometimes calls it an “account”). It is **a secret key**: a very long number that only you have. Your tokens are not “inside” the wallet; they are recorded in the network’s ledger next to your address, and the key is the only thing that allows them to be moved.

Three consequences follow, which are best accepted from the outset:

- **Whoever has the key is in charge.** There is no other check. If someone gets hold of your key, they can do with your wallet everything you can do.
- **There is no “I’ve forgotten my password”.** There is no service that keeps a copy, and no person who can reset it. Neither the author nor those who run the nodes have access to your key.
- **What is done cannot be undone by you, or by anyone for you.** A confirmed transfer stays recorded. (The only thing that could change a balance afterwards is new rules approved by more than two thirds of the stake, as [What webchain is](01-que-es.md) explains.)

There are three secrets, and they are not the same thing. At a bank “key” and “password” are loosely interchangeable; here they are not:

| What | What it is for | If you lose it |
| --- | --- | --- |
| **The 24 words** | The keys of your wallets come from them. They recover everything, in any browser. They go on paper. | If you also lose the browser, there is no remedy. |
| **The master password** | You choose it. It opens your wallets in this browser. | You choose another by recovering with the 24 words. |
| **The private key** | The secret of a single wallet. You only need to keep it separately if you added a wallet “with a private key”. | That wallet is lost. |

## The 24 words

When you create your wallet on the web, the first thing you see is 24 ordinary words in a particular order. It is your **recovery phrase**.

**What they are.** A way of writing a very large secret number so that a person can copy it without making a mistake. It is a standard system also used by other wallets and by some devices for keeping keys (one is discussed further down).

**Why all your wallets come from them.** From that number, always in the same way, as many keys as you like are calculated, each with its address: that is, as many wallets as you like. The web also calls them “accounts” (account 1, account 2…): an account is a wallet. That is why when you create a **New account** you do not have to write down anything new. And that is why with the 24 words you recover your wallets in any browser: the first one always, and the following ones, in order, as long as they have a balance, stake or operations (the search stops at the first one that has nothing). If one does not appear, create it again with **New account**: the same one comes out.

**How to keep them.**

- On **paper**, by hand, in the exact order.
- In **two** different **places**, in case one is lost, burnt or gets wet.
- **Never in a photo, in the cloud, in an email, in a chat or in an unencrypted file on the computer.** All of that gets copied and travels without your seeing it.

**What happens if you lose them.** As long as your browser keeps the wallet and you remember the password, you can go on using it, and the web will show them to you again (**Show my recovery phrase**): write them down again. But if you also lose the browser (you change computer, its data is erased, the disk breaks), there is no way to recover anything. Nobody can help you.

**What happens if someone sees them.** They have your wallets, all of them, just as you do. There is no way to “change the lock” on a wallet: the only thing you can do is create a new wallet with other words and send to it whatever you hold, before the other person does. What is staked may take time before it can be got back, so it is best not to reach that situation.

**Nobody legitimate will ever ask you for them.** Not the author, not a validator, not “support”, not an application. Whoever asks you for the words wants your wallets.

## The web’s password

Besides the words, the web asks you for a **master password**. It does a different and more modest job.

**What it protects.** The keys of your wallets are kept in your browser encrypted (unreadable without the password). If someone copies your browser’s data, without the password they cannot read your keys; they do see which addresses you have, and your seal. The web asks for it to enter a wallet. Once inside, the operations you carry out on the network’s web are signed **without asking for it again** until you lock it, close the tab or 15 minutes pass without signing anything: then it locks by itself (it may take a few seconds more) and the next operation asks for the password again. Each operation that is confirmed, and each reload of the page, restarts that period; moving around the web without signing does not. While it is unlocked there is no protection: the key in use is open in that tab. If you step away from the computer, do not wait for the period: lock it. (The window that applications open to ask you for a signature does ask for the password every time. A Ledger’s wallets do not use a password: they are confirmed on the device.)

**What it does not protect.**

- **It is no use for recovering anything.** If you forget it, what saves you is the 24 words.
- **It does not protect against a compromised computer.** A malicious program that records what you type sees the password.
- **It is as strong as it is long.** A file encrypted with a short password can be cracked by repeated attempts. The web requires at least 8 characters; a long phrase is better.

**The seal.** Every time the web asks you for the password it shows three symbols: your **seal**. They are chosen at random the first time and kept in your browser, where hosted applications cannot read them. If you are ever asked for the password and the symbols are not there, or are different, do not type it. The seal protects you from an application or another website imitating the password screen. It does not protect you from the very node you come in through: the section on trusting the node, further down, explains this.

**Your wallets are kept in one particular browser and for one particular web address.** If you come in through another node (which has another web address) or from another browser, you will see the same network and the same balances, but your wallets will not be there: you will have to bring them in with your 24 words or with a backup.

## Backups

You have three ways of not depending on a single browser:

- **The 24 words**, on paper. They recover the wallets that come from your phrase.
- **An encrypted backup**: press your wallet, at the top, to open the **Your wallets** page; at the bottom, under **Backup → Export encrypted backup**, a `.json` file is downloaded with your wallets (and your phrase), encrypted with the password you choose at that moment. It is as secure as that password, and without it it is useless.
- **The private key** of a standalone wallet, for those you added “with a private key” and which do not come from your phrase. These are **not** recovered with the 24 words: keep their key or an encrypted backup.

A Ledger’s wallets are not recovered from the backup: they are added again with the wizard.

## Using a Ledger

If you do not have a Ledger, you can skip this section.

A Ledger is a small device that keeps the keys outside the computer. With it, each operation is confirmed by pressing its buttons.

**What it adds.** The key is not in the browser and never leaves the device. Even if your computer is compromised, or the node you come in through serves you a tampered web, nothing is signed without your confirming it on the device, and the device shows on its own screen what it is going to sign. There is one exception: an operation of an application (not of the network itself) that contains accented letters or other symbols is signed blind; the device warns of this and shows only a fingerprint.

**What you see on the device.** Before signing, the web tells you what should appear on the Ledger’s screen: the network, the operation, the destination, the amount. Compare it. If it matches, you confirm on “Sign operation”; if not, you go on to “Reject operation”. The device’s texts are in English, and its screen does not draw accents: free text that has no effect (the reason for a proposal, for example) is shown simplified after a screen that warns of it. In the network’s own operations, what has an effect (addresses, amounts, names, domains) is shown exactly. The device compares nothing for you: the one who compares and rejects is you.

**What you need to know before using it.**

- **The app is not official.** It is not in Ledger’s catalogue and Ledger has not reviewed it. It is installed from the web itself, over USB, and the device warns of this. Nothing is installed without your accepting it on the device.
- **Compare the identifier.** Before installing, the device shows the app’s identifier. The wizard shows the one it expects, and it is also published in the project’s repository (`ledger/README.md`): look at it there if you do not want to depend on the node you come in through.
- **It only works with the Ledger Nano S Plus**, on a computer with Chrome, Edge, Brave or Opera, and with the web served over HTTPS.
- **It has been little tested on real devices.** It has been tested on Ledger’s emulator, with a simulated device and on a single physical device: the author’s Nano S Plus, on 27 November 2026 (installation from the web with the button, adding a wallet and a signed transfer). The remaining cases and other versions of the device have not been tested on a physical device.
- **We do not recommend it to anyone who does not want to install on their device something Ledger has not reviewed.** It is your decision.

By design, if your Ledger uses the same 24 words as a wallet on the web, the addresses should be the same; this has not been checked on a real device.

## When using the web

**Check the destination address before sending.** A transfer to a wrong address cannot be recovered. Compare the beginning and the end, not just the beginning.

**Read what you sign, and look at which button you press.** Transfers, handovers, staking or getting stake back and publishing show a summary before signing: that is the moment to stop if something does not add up. Other actions (collecting, picking up what is available, renting a name, an ordinary vote) are signed on pressing the button, with no intermediate step.

**Be wary of anyone who asks for the words or the key.** Always.

**What a hosted application can and cannot do.** The applications people publish on the network open in your browser isolated from everything else:

What they cannot do:

- **They cannot** read your wallets, your password or your seal.
- **They cannot** make requests to other servers or load anything from outside the network.
- **They cannot** ask you to sign operations of the network itself (sending tokens, stake, votes, names). If they try, the wallet window rejects it.

What they can do:

- **They can** ask you to sign an operation of the application itself, with or without a payment attached. Then the wallet window opens, which belongs to the network and not to the application, and shows you **which application** the operation **goes to** (not which one asked for it: it cannot know that), which operation it is, with what data and how much you pay. If there is a payment, the amount is highlighted.
- **They can** ask you to say which wallet you use. They only receive your address, which is public.
- **They can** open a link or a window to another website, or submit a form, and by that means take outside whatever you type into them. So: **never type your password or your 24 words inside an application**, whatever it asks for and whatever it looks like.

The name an application displays is set by whoever published it and can say anything. What identifies it without deception is the identifier that appears next to it in the signing window (a text beginning with `s`). It is the same one shown on that application’s page under **Apps**: if you are going to pay, compare them.

**What you store in an application is public.** Do not write anything you would not publish, and least of all personal data: what can be done about it afterwards is limited ([Personal data](16-datos-personales.md)).

## What trusting the node you come in through means

The web you see is sent to you by the node you come in through. An honest node sends you the web the network has approved. A dishonest node could send you another: one that looks the same and that, when you type your password, keeps your keys. Your browser has no way of checking by itself that the web received is the approved one. Nor would the seal warn you: that fake web arrives from the same web address and can read it.

What you can do:

- **Come in through the node of someone you trust**, or through your own. If you do not know anyone who runs one, keep a small balance.
- **Look at the web address** in the browser’s bar: it should be that of a node you know (this documentation is being read from {{site:url}}) and begin with `https`, the protected connection.
- **Use a Ledger** for what matters to you: the key does not pass through the web.
- **Separate wallets**: one for day-to-day use with a small balance, and another for what you want to keep.

## What to do if something goes wrong

- **You think someone has seen your words or your key.** Create a new wallet (with new words) and send to it whatever you have free as soon as possible. Whatever you have staked, get it back and collect it when the period has passed.
- **You have forgotten the password.** It cannot be recovered. What you still have is your 24 words: with them you recover your wallets in a browser (or a browser profile) that does not yet have wallets of this network, choosing a new password there. The option is **I already have one → My 24 recovery words**.
- **You have lost the browser or the computer.** The same: the 24 words, or your encrypted backup.
- **You have sent to a wrong address.** It cannot be undone. If you know whoever holds that address, only that person can return it to you.
- **The node you come in through does not respond.** Come in through another. Your tokens are not on a node: they are in the ledger, which they all have.
- **You have seen something odd on the network or in the software.** Report it: [Security of the project](14-seguridad-del-proyecto.md) explains how.

**Next:** [First steps](05-primeros-pasos.md)

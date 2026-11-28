# Webchain app for Ledger devices (unofficial)

A Ledger device app that keeps webchain keys in the device and signs webchain operations after
showing them on its screen.

> **This app is not official.** It is not published, reviewed or audited by Ledger, and it has
> had no independent security audit. It can only be installed by sideloading, the device will
> warn that it is not genuine, and you use it at your own risk. It is tested on Ledger's emulator
> (Speculos) and has been used on **one physical Nano S Plus** for the basic path only (see "What
> has and has not been verified").

* With the same 24-word recovery phrase, the device gives exactly the same addresses as the
  webchain web wallet: account `n` is the SLIP-0010 Ed25519 key at `m/44'/7765'/n'/0'`.
* Before signing, the device parses the operation and shows the network, the operation and its
  data: destination and amount of a transfer, the condition of a grant, the proposal and choice
  of a vote, and so on. For third-party apps it shows service, method, attached payment and the
  complete raw arguments.
* One presentation per effect, and a closed list: an operation of the network (`root`) is either
  shown with its readable view, in full, or **not signed at all**. It is never shown raw and
  never signed blind (see "Limits").
* What has an effect is never shown with loss. Free text that the network only stores (a node
  statement, the reason of a proposal) can be written in any language: the original text is
  signed, and the device shows it simplified to what its screen can draw (no accents, `?` for
  what has no equivalent), after a screen titled `Simplified` that says so. The token name and
  the record keys of a proposal, which do have an effect, are shown exactly, each character the
  screen cannot draw as its code (`a\u00f1o`), after a screen titled `Escaped`.
* It refuses to sign anything that is not the exact canonical JSON of a webchain operation sent
  by the account asked to sign.

Protocol between computer and device: [PROTOCOL.md](PROTOCOL.md). Research on how to make the
installation easy for end users (in Spanish): [INSTALL-RESEARCH.md](INSTALL-RESEARCH.md).


## Published build

The build the network's website offers (`root/ledger-app/`), for anyone who wants to check it without trusting
the node they are connected to. The device shows the **identifier** before installing.

| Version | Device | Identifier (shown by the device) | SHA-256 of `webchain.apdu` |
| --- | --- | --- | --- |
| 0.1.5 | Nano S Plus (API level 27) | `9def27ff2660ee34ca6554afed59860d91ede38c38c9e2573f153088bdca82a1` | `c9c3569dbf4d7aa58a9cc45d6d2b6eac432c7b8f7f14977ade0e82ae5e56ead0` |

`test/ledger-instalador.js` fails if this table and `root/ledger-app/app.json` disagree.

**Minimum version.** The network's website does not operate with an app older than the one in this
table: before signing, when checking the device and when adding an account, it reads the version of
the app that is open and compares it, number by number, with the published one
(`root/ledger-app/app.json`). With an older app nothing is sent to be signed; the site says which
version is there and which is needed, and offers to update it on the spot with the same one-button
installer (quit the app on the device first; the new one is installed over the old one and the
accounts do not change). With a newer app (installed from a node that is already ahead) it goes on
and says so in one line; it also goes on, saying so, when the published version cannot be read.

This is a protection of the website, **not of the device**: an old app still signs whatever it is
asked to. A dishonest entry node can serve a site that does not check, or that announces an old
version as the current one. To be sure, compare the version the device shows (in the app, the
screen after "app is ready") and the identifier it showed when installing with the table above,
taken from a copy of this repository you trust.

## Supported devices

| Device | Status |
| --- | --- |
| **Nano S Plus** | Target of this app. Built and tested on the emulator. |
| Nano X | **Not possible**: the Nano X does not accept apps installed outside Ledger's own catalogue (no sideloading). |
| Stax, Flex, Apex P | Not built, not tested. They allow sideloading and the SDK supports them, but this app has no icons or touch-screen testing for them. |
| Nano S (original) | Not supported by Ledger's current SDK. |

## Layout

| Path | What |
| --- | --- |
| `src/main.rs` | APDU dispatch and status words |
| `src/keys.rs` | Derivation, public key, address, GET_ADDRESS |
| `src/sign.rs` | SIGN: chunk reception, checks, signature |
| `src/json.rs` | Strict canonical-JSON validator and zero-copy reader (no SDK dependency) |
| `src/tx.rs` | What is shown for each operation (no SDK dependency) |
| `src/ui.rs` | Screens (NBGL) |
| `host-tests/` | Unit tests of `json.rs` and `tx.rs`, run on the host |
| `tests/e2e.test.mjs` | End-to-end tests on the Speculos emulator |
| `lib/webchain-ledger.mjs` | Host side of the protocol, dependency-free JavaScript (Node and browser) |
| `client-example.mjs` | Minimal client: get an address, sign a transfer |
| `build.sh`, `test.sh` | Build and test with Docker |
| `research/scp-check/` | Evidence for INSTALL-RESEARCH.md: the installer's secure channel reproduced in JavaScript |

## Build

Requirements: Docker. Nothing else is installed on your machine; the toolchain is Ledger's
official image `ghcr.io/ledgerhq/ledger-app-builder/ledger-app-dev-tools`.

```sh
./build.sh
```

Output in `target/nanosplus/release/`:

* `webchain`: the app (ELF);
* `webchain.apdu`: the installation script (one loader command per line);
* `webchain.sha256`: the app's "full hash", the identifier the device shows when installing.

The app is built against the SDK shipped in the image. At the time of writing that is Ledger
Secure SDK `v27.2.1`, **API level 27**, with `ledger_device_sdk` 1.47.0. A device only accepts
apps built for the API level of its firmware: see "Firmware version" below.

## Test

Requirements: Docker and Node.js 22 or later (the tests import webchain's own `root/hd.js`,
`src/client.js` and `src/crypto.js` to compute expected addresses and verify signatures).

```sh
./test.sh
```

It builds the app, runs the host unit tests, starts the Speculos emulator (Nano S Plus model) in
a container on `127.0.0.1:20200` (`SPECULOS_PORT` to change it), runs the end-to-end tests and
`client-example.mjs`, and stops the container. `KEEP_SPECULOS=1 ./test.sh` leaves the emulator
running so that you can try `node client-example.mjs` or look at the screen at
`http://127.0.0.1:20200`.

The end-to-end tests press the emulator's buttons, read every screen and check, among others:

* GET_ADDRESS for accounts 0, 1 and 5 equals the address the web wallet derives from the
  emulator's recovery phrase;
* a transfer, two grants, a vote, a stake and a third-party operation with a payment are
  displayed with the right destination, amount and conditions, and the returned signature is
  accepted by `verifyTx` of `src/crypto.js`;
* a rejection on the device returns `0x6985` and no signature;
* an operation whose `from` is another address, JSON with spaces, unsorted keys or duplicate
  keys, and a message over the maximum length are refused without showing anything;
* messages sent in several chunks, up to the 16384-byte maximum, are signed correctly;
* text the device cannot display, in a third-party app, leads to the blind-signing warning and
  the message's SHA-256;
* a node statement with accents, an emoji and line breaks, and a proposal whose reason has
  accents, are shown simplified after the `Simplified` screen, under titles the device does not
  shorten, and the signature verifies over the original text;
* the token name and the record keys of a proposal are shown exactly, with `\uXXXX` escapes,
  and two proposals that differ in one non-ASCII character (`ñ`/`ň`, `é`/`è`, two CJK
  characters) give different screens (attack round 17);
* asking for tokens (`handout_claim`, no argument) and funding the handout pool (`handout_fund`)
  have a readable view, and any other argument in them is refused;
* a name, domain, address or service with a look-alike character (a Cyrillic "а") is refused,
  not simplified; a `root` method outside the table is refused, neither raw nor blind;
* a root operation with a readable view is refused (`0x6A80`, nothing shown) when it carries an
  extra, missing or wrongly typed argument, an attached payment, or text the device cannot
  display; the five messages of attack round 15A that moved the same 5000 tokens with five
  different presentations now give one review and four refusals;
* a long value is shown in parts whose titles start with the part number (`2/17 Args (raw)`),
  which the device keeps when it shortens the title;
* a command the app refuses between two chunks, of another class included, discards the message
  being sent; a system command or an APDU with a malformed length, answered by the SDK, does not.

## Install on a Nano S Plus (USB)

> Use a device that does not hold funds you cannot afford to lose, at least until you have
> checked the app yourself. None of the steps below asks for your recovery phrase: never type it
> on a computer.

These steps follow Ledger's current tooling (`cargo ledger` no longer produces a `ledgerctl`
manifest; it produces an `.apdu` script that is replayed with `ledgerblue` through the device's
secure channel). **These manual steps have not been run on a physical device; the installation from the web has (see below).**

1. Build (`./build.sh`) on any machine with Docker.
2. On the computer the device is plugged into, install Python 3 and ledgerblue. Loading cannot be
   done from the Docker container on macOS or Windows, because containers there have no access to
   USB devices.

   ```sh
   python3 -m venv ~/.venvs/ledgerblue
   ~/.venvs/ledgerblue/bin/pip install ledgerblue
   ```

   On Linux, also install Ledger's udev rules once:
   `wget -q -O - https://raw.githubusercontent.com/LedgerHQ/udev-rules/master/add_udev_rules.sh | sudo bash`
3. Plug in the Nano S Plus, unlock it with your PIN and stay on the dashboard (no app open).
   **Close Ledger Live / Ledger Wallet**: only one program can talk to the device.
4. Load the app:

   ```sh
   ~/.venvs/ledgerblue/bin/python -m ledgerblue.runScript --scp --apdu \
     --elfFile target/nanosplus/release/webchain \
     --fileName target/nanosplus/release/webchain.apdu
   ```

   `--elfFile` makes ledgerblue read the right device identifier (`0x33100004`, Nano S Plus) from
   the app; without it ledgerblue assumes an original Nano S and fails.
5. On the device (texts may differ slightly between firmware versions):
   * a warning that the manager is not Ledger's ("unsafe manager"), showing a public key. This is
     expected: the installer uses a random key instead of Ledger's. Allow it;
   * when the installation ends, the device asks to confirm the new app and shows its name and
     its **identifier**. Compare the identifier with the contents of
     `target/nanosplus/release/webchain.sha256` before accepting;
   * the device asks for your **PIN** to finish installing an app that Ledger has not signed.
6. Open "Webchain" on the device. Because the app is not signed by Ledger, expect the device to
   warn that the app is not genuine when it is opened; continue to reach "Webchain / app is
   ready".

Typical failures: `0x5515` the device is locked; `0x6D00`/`0x6E00` an app is open (go back to the
dashboard); `0x511F` the app was built for another firmware (see below); `0x5120` the device
model does not allow sideloading; `0x6A84`/`0x6A85` not enough space; `0x6985` you refused on the
device.

### Firmware version

The app only installs on a firmware whose API level matches the SDK it was built with (level 27
for the image used at the time of writing). The SDK's own table (`api_levels.json`) lists Nano S
Plus firmware 1.6.0 as level 26 and does not yet name the firmware of level 27, so we cannot tell
you which firmware version that is: update the device with Ledger's application, and if the
installation still answers `0x511F`, build with the image tag whose SDK matches your firmware
(`LEDGER_IMAGE=ghcr.io/ledgerhq/ledger-app-builder/ledger-app-dev-tools:<tag> ./build.sh`).

Expect a firmware update to remove this app: Ledger's update guide says apps are reinstalled
after an update, which its own application can only do for apps of its catalogue (we have not
tested an update with a sideloaded app). Rebuild for the new firmware and install again. Your
keys are not affected: they come from the recovery phrase.

### Uninstall

With the device unlocked on the dashboard:

```sh
~/.venvs/ledgerblue/bin/python -m ledgerblue.deleteApp --targetId 0x33100004 --appName Webchain
```

Allow the manager on the device and confirm. Removing the app never removes keys.

## Using it from a program

```js
import * as ledger from './lib/webchain-ledger.mjs';

const transport = ledger.speculosTransport('http://127.0.0.1:20200'); // or any { exchange(apdu) }
const { address } = await ledger.getAddress(transport, 0);
const signed = await ledger.signTx(transport, 0, chain, {
  service: 'root', method: 'transfer', args: { to, amount: 12_500_000 }, nonce,
});
// `signed` is { service, method, args, from, nonce, sig }: POST it to a node as { tx: signed }.
```

`client-example.mjs` is a complete, runnable version. For a browser, write a transport whose
`exchange(apdu)` sends the bytes over WebHID with Ledger's HID framing; the rest of the library
is unchanged.

## Limits

* **Maximum message: 16384 bytes** of canonical JSON. Pure Ed25519 needs the whole message, and
  the Nano S Plus gives an app 40 KB of RAM for everything. With this buffer and the SDK's 8 KB
  heap, 15364 bytes remain for the stack. Measured on the emulator with a stack guard page: the
  heaviest paths (blind review of a maximum-size message, multi-part raw review, grant review,
  address review) still worked with only about 3.7 KB of stack and failed with 1.7 KB, so the
  chosen size leaves four times the measured need. Longer messages are refused (`0x6700`).
* **Blind signing, only for third-party apps.** The screen only renders printable ASCII. An
  operation of a third-party app holding any other character in its arguments, for example an
  app message written with accents, cannot be displayed: the device warns, shows what it can
  (network, service, method, payment, nonce) and the SHA-256 of the message, and asks to accept
  the risk. Compare the hash with the one your computer shows, or do not sign.
* **Operations of the network are shown readably or not signed.** When `service` is `root`, the
  device signs only if the method is one of the table in [PROTOCOL.md](PROTOCOL.md), the
  operation fits that view exactly and all of it can be displayed. The rules of the network
  ignore arguments they do not know, so any other policy would let whoever prepares the message
  decide that a transfer is signed without its destination and amount being shown. Everything
  the network's website lets a person do is in the table. Not in it, on purpose: the methods
  nodes sign by themselves (`report`, `domain_attest`) and the one an automated publisher signs
  (`release`). The price, accepted on purpose, is that
  these operations, which the network may accept, cannot be signed with the device:
  * `restake` without `amount` (the rules then move everything: send the amount);
  * `grant` with `stake: false` and a `node` (send it without `node`);
  * any operation with an argument the table does not list, or with an attached payment;
  * `domain_rent` with `target: null` (send it without `target`; the rules take both the same
    way, and "None" on the screen would be false for a rental in force, whose target is kept);
  * an operation whose name, domain, service, proposal type or proposal data (other than its
    reason, token name and record keys) is not printable ASCII: for instance a `name_rent` of a name with an accent,
    which the network refuses too. Also any operation on a network whose name (`chain`) is not
    printable ASCII.
* **Free text is shown simplified.** The text of a node `statement` and the `reason` of a
  proposal are signed as written, in any language, and displayed without what the screen cannot
  draw: `á` as `a`, `ñ` as `n`, a line break as a space, an emoji or a Chinese character as `?`
  (the full table is in PROTOCOL.md). A screen titled `Simplified` comes first and says so. Two
  texts that differ only in what is simplified away look the same on
  the device; this is only done where the text changes nothing in the rules of the network.
* **Text with an effect is shown exactly, which can be hard to read.** In a proposal, the `name`
  of the token and the `key` of the records to hide or erase may hold any character, and a
  proposal can be applied by the very operation that makes it, when the account that signs it
  holds the threshold by itself. They are therefore never simplified: each character the screen
  cannot draw is shown as its `\uXXXX` code after a screen titled `Escaped`, so that two
  different values never look the same. Reading `factura-a\u00f1o` is less comfortable than
  `factura-ano`, and a key written entirely in another script is a row of codes: compare them
  with the ones the website shows.
* **Numbers must be integers** within JavaScript's safe range. An operation with a fractional or
  exponent number anywhere is refused, because the device cannot check that it is canonical.
* **Nesting** of arrays and objects is limited to 32 levels.
* **Raw arguments are long to read.** A screen holds about 55 characters; 1 KB of arguments is
  some 20 screens.
* Spaces at the edge of a line of wrapped text are not visible on the screen. Two raw values that
  differ only in the number of consecutive spaces look the same.
* The account number and the `from` address are not shown during a signature: the device checks
  instead that `from` is the address of the account that signs. Use GET_ADDRESS with display to
  check an address on the device.
* The token symbol is not shown with amounts: it is a governance parameter of each network that
  the device cannot know. The network (`chain`) is always the first screen.
* Only one host program can use the device at a time, and while the device shows "Transaction
  signed" (about three seconds) it answers `0x6901`; the library retries.

## What has and has not been verified

Verified, on the Speculos emulator (Nano S Plus model, API level 27), by `./test.sh`: everything
listed under "Test".

Not verified:

* **On a physical device, only the basic path has been run** (the author's Nano S Plus,
  27 November 2026, app 0.1.3): installing from the web with one button, adding an account and
  signing a transfer the network accepted. Not run on hardware: the manual steps above, removing
  or reinstalling the app, rejecting on the device, the "Simplified" and "Escaped" screens, blind
  signing, and any firmware other than that device's. What this README says about those comes
  from Ledger's documentation, tools and emulator, not from experience on a device.
* The emulator implements the cryptography and key derivation in software. That the secure
  element of a real Nano S Plus derives the same keys is expected (SLIP-0010 is a standard
  derivation mode of the OS, used by other Ed25519 apps) but must be checked on the device:
  compare the address shown by GET_ADDRESS with the web wallet's for the same phrase **before
  sending funds to it**.
* No independent security review, no fuzzing of the parser beyond the unit tests, no check that
  the build is reproducible bit for bit.

## Licence and origin

This app starts from Ledger's official template
[LedgerHQ/app-boilerplate-rust](https://github.com/LedgerHQ/app-boilerplate-rust) (commit
`60dbea8`, version 1.9.2), which is licensed under the **Apache License 2.0**. That licence is
kept in [LICENSE.md](LICENSE.md) and applies to this directory, including the changes made for
webchain (the rest of the webchain repository has its own licence). Taken from the template:
project layout, `build.rs`, `.cargo/config.toml`, the structure of `src/main.rs` and the icon
mask; the swap, settings and secp256k1 parts were removed, and the JSON validator, review rules,
Ed25519/SLIP-0010 handling, protocol and tests are new.

Rust was chosen, as Ledger requires for new apps; nothing in this app needed C.

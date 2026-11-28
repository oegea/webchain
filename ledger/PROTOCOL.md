# Webchain Ledger app: APDU protocol

Version of this document: app `0.1.5`. The reference host implementation is
[`lib/webchain-ledger.mjs`](lib/webchain-ledger.mjs); the device side is `src/main.rs`
(dispatch), `src/keys.rs` (GET_ADDRESS) and `src/sign.rs` (SIGN). Every statement below about
status words and behaviour is exercised by `tests/e2e.test.mjs` on the Speculos emulator.

## Transport and framing

Standard Ledger APDUs: `CLA INS P1 P2 Lc data`, answered with `data SW1 SW2`. Over USB they are
carried by Ledger's usual HID framing (64-byte reports, channel `0x0101`, tag `0x05`), which any
Ledger transport library provides. At most 255 data bytes per command.

| Field | Value |
| --- | --- |
| `CLA` | `0xE0` for every command. Any other class: `0x6E00`, except `0xB0`, which is not the app's: those are system commands answered by the SDK the app is built with (see "Commands the app never sees"). |

| INS | Command | P1 | P2 | Data | Response |
| --- | --- | --- | --- | --- | --- |
| `0x01` | GET_VERSION | `0x00` | `0x00` | none | 3 bytes: major, minor, patch |
| `0x02` | GET_ADDRESS | `0x00` silent, `0x01` show and confirm | `0x00` | account (4 bytes) | 32 bytes: public key |
| `0x03` | SIGN | `0x00` first chunk, `0x80` next chunk | `0x80` more follow, `0x00` last | see below | 64 bytes: signature (last chunk only) |

Any other INS: `0x6D00`. A known INS with other P1/P2 values: `0x6A86`.

## Accounts and keys

An account is a number `n` from 0 to 2^31 - 1, sent as 4 bytes, big-endian, **without** the
hardened bit (a value with the top bit set is refused with `0x6A80`). The device derives the
Ed25519 key with SLIP-0010 at

    m/44'/7765'/n'/0'

which is exactly what the web wallet does with a recovery phrase (`root/hd.js`): the same phrase
gives the same addresses. The address of an account is `w` followed by the 64 lowercase hex
digits of its 32-byte public key.

The app is installed with the derivation scope `curve = ed25519`, `path = 44'/7765'` (see
`[package.metadata.ledger]` in `Cargo.toml`), so the device's operating system refuses any other
curve or path to this app, whatever the app's code asks for.

## GET_VERSION (`0x01`)

Returns `major minor patch`, one byte each.

Note for hosts: the same bytes `E0 01 00 00` sent to the device's dashboard (no app open) are
the dashboard's own "get device info" command and return something else entirely. To know which
app is open, first use the system command `B0 01 00 00` (see `INSTALL-RESEARCH.md`, section 4).

## GET_ADDRESS (`0x02`)

Data: the account number (4 bytes). Any other length: `0x6700`.

* `P1 = 0x00`: returns the public key at once. Nothing is shown.
* `P1 = 0x01`: the device shows "Verify Webchain address" and the full address (`w...`, over
  two pages) and waits. If the user confirms, the public key is returned; if the user cancels,
  `0x6985`.

Response: the 32-byte Ed25519 public key (RFC 8032 encoding). The host builds the address as
`'w' + hex(publicKey)`.

## SIGN (`0x03`)

Signs one webchain operation. The message is the exact byte sequence that a webchain wallet
signs: the UTF-8 bytes of `canonical(txBody)` where

    txBody = { chain, service, method, args, from, nonce, value }

(`src/crypto.js`: keys sorted, no whitespace, `undefined` properties omitted, so `value` is
absent when there is no attached payment). The signature is pure Ed25519 (no prehash) over those
bytes, 64 bytes; `sig` in a webchain operation is its lowercase hex.

### Chunking

The payload is `account (4 bytes) || message` and is cut into pieces of at most 255 bytes:

| Chunk | P1 | P2 | Data | Response |
| --- | --- | --- | --- | --- |
| first | `0x00` | `0x80` if more follow, `0x00` if it is also the last | account, then the first bytes of the message | empty, `0x9000` |
| following | `0x80` | `0x80` if more follow, `0x00` if last | next bytes of the message | empty, `0x9000` |
| last (`P2 = 0x00`) | | | | after the user approves: 64-byte signature, `0x9000` |

Rules enforced by the device:

* The first chunk must hold at least the 4 account bytes (`0x6700` otherwise). It always starts a
  new message; an unfinished one is discarded.
* A following chunk without a message in progress: `0xB007`.
* Any error, and any other command that reaches the app (even a refused one, and whatever its
  class) received between chunks, discards the message in progress. The exception is what the
  app never sees, below.
* **Maximum message length: 16384 bytes.** A chunk that would exceed it is refused with `0x6700`
  and the message is discarded; nothing is signed. (Webchain nodes accept operations up to 32 KB;
  those between 16 and 32 KB cannot be signed with the device.)

### Commands the app never sees

The SDK answers two kinds of commands by itself, without handing them to the app. They change
nothing in the app: in particular, received between two chunks they do **not** discard the
message in progress, and the following chunk continues it.

* System commands, class `0xB0`: `B0 01 00 00` (name and version of the open app) answers
  `0x9000`; others answer an error of the SDK (`0x6E01` for an unknown instruction).
* APDUs whose length is malformed: fewer than 4 bytes, or an `Lc` that is not the number of data
  bytes that follow. Answer: `0x6E03`.

Neither adds anything to the message: what is reviewed and signed is exactly the concatenation
of the chunks the app accepted.

### What the device checks before showing anything

All of these are refused with `0x6A80`, without any screen and without signing:

1. The message must be valid UTF-8 and **exactly canonical JSON**: re-serializing it with
   `canonical` would give the same bytes. Concretely:
   * no whitespace anywhere;
   * object keys strictly increasing in UTF-16 code unit order (JavaScript's default sort), at
     every level, which also forbids duplicate keys;
   * strings use only the escapes `JSON.stringify` produces (`\"`, `\\`, `\b`, `\f`, `\n`, `\r`,
     `\t`, lowercase `\u00xx` for the other control characters, lowercase `\udxxx` for a lone
     surrogate); everything else must be written literally;
   * numbers are integers between -(2^53 - 1) and 2^53 - 1 in shortest form (no leading zeros, no
     `-0`). **Fractions and exponents are refused**: checking that they are written canonically
     would need a full float printer on the device. No operation of the `root` service uses them;
   * arrays and objects nested at most 32 levels deep.
2. The top level must be an object with exactly the fields `args`, `chain`, `from`, `method`,
   `nonce`, `service` and, optionally, `value`. `chain`, `from`, `method` and `service` must be
   strings; `nonce` a non-negative integer; `value` a positive integer; `args` any JSON value.
3. `from` must be, byte for byte, the address of the account sent in the first chunk.
4. If `service` is `root`: `method` must be one of the operations listed below (a closed list)
   and the operation must fit its readable view exactly and be displayable in full: no `value`,
   `args` an object holding the expected arguments with the expected types and nothing else,
   `chain` in printable ASCII, and every argument in printable ASCII except free text (see "Free
   text"). **There is no raw review and no blind signing for the `root` service**: its rules
   ignore arguments they do not know, so one effect must have one presentation, and a method the
   device has no view for is not signed. Left out on purpose are the methods that nodes sign by
   themselves with their own key (`report`, `domain_attest`), the one an automated publisher
   signs (`release`) and the internal ones (`_genesis`,
   `_tick`); `test/ledger-tabla.js` in the webchain repository fails when the rules gain a method
   that is neither in the table nor in that list. Consequences, accepted on purpose: with the
   device one cannot sign `restake` without `amount`, `grant` with `stake: false` and a `node`,
   `domain_rent` with `target: null` (send it without `target`: the rules take both the same
   way), or an operation whose name, domain, service, proposal type or proposal data (other than
   the strings listed under "Free text and exact text") is not printable ASCII, although the
   network may accept them.

### What the user reviews

The review starts with "Review operation" and ends with "Sign operation" (both buttons to sign)
followed by "Reject operation". Between them, one screen per field; a value too long for one
screen is paged by the device, which adds `(page/pages)` to the title. Nothing can be skipped.

**Operations of the `root` service.** A message with `service` `root` is only ever reviewed
this way (check 4 above refuses it otherwise). Text arguments are non-empty printable ASCII
without `"` or `\`, except free text; amounts are positive integers; a `?` marks an optional
argument:

| Method | "Operation" shown | Other screens, in order |
| --- | --- | --- |
| `transfer {to, amount}` | Send | To, Amount |
| `stake {node?, amount}` | Stake | Node (or "Own node" with the account's address when `node` is absent), Amount |
| `unstake {node?, amount}` | Unstake | same |
| `restake {from, to, amount}` | Move stake | From node, To node, Amount |
| `claim {node}` | Claim rewards | Node |
| `withdraw {}` | Withdraw unstaked | |
| `grant {to, amount, days, stake?, node?}` | Grant with lock | To, Amount, Locked days, Condition: `must stay staked on <node>` when `stake` is true (then `node` is required), `non-transferable` otherwise |
| `grant_accept {from}` | Accept grant | From |
| `grant_decline {from}` | Decline grant | From |
| `grant_cancel {to}` | Cancel grant | To |
| `unlock {}` | Unlock expired | |
| `stake_locked {node, amount}` | Stake locked | Node, Amount |
| `vote {id, yes}` | Vote | Proposal, Vote (Yes/No) |
| `close {id}` | Close proposal | Proposal |
| `propose {kind, data}` | Propose | Type, Data (the raw JSON text of `data`, whatever its type: `null` reads `null`; some of its strings may hold any character, see below) |
| `name_rent {name, days, auto?}` | Rent name | Name, Days, Auto-renew |
| `domain_rent {domain, days, auto?, target?}` | Rent domain | Domain, Days, Auto-renew, Target (never `null`: the rules read it as "not given", which keeps the target of a rental in force) |
| `deploy {codeHash, size, service?}` | Deploy app | Code hash, Size (bytes), Service |
| `statement {text, part?, parts?}` | Node statement | Text (free text; `None` when `null`), Part, Of parts |
| `name_point {name, target}` | Point name | Name, Target (`None` when `null`) |
| `name_auto {name, auto}` | Name auto-renew | Name, Auto-renew (Yes/No) |
| `domain_point {domain, target}` | Point domain | Domain, Target (`None` when `null`) |
| `domain_auto {domain, auto}` | Domain auto-renew | Domain, Auto-renew (Yes/No) |
| `domain_check {domain, wallet?}` | Check domain | Domain, Wallet (or "Own wallet" with the account's address when `wallet` is absent) |
| `store_create {services}` | Create data store | Services (the raw JSON text of the list) |
| `handout_claim {}` | Request tokens | (no argument: any argument is refused) |
| `handout_fund {amount}` | Fund handouts | Amount |

Every such review is: `Network` (the chain), `Operation`, the screens above, `Nonce`. Amounts are
shown in tokens (the integer divided by 1 000 000, without trailing zeros: `12500000` is `12.5`).
Addresses are shown in full.

**Free text and exact text.** A few strings may hold characters other than printable ASCII.
Exactly these, and nothing else; every other key and value of the `data` of a proposal (a
`name` in any other kind, the `id` and `kind` of a target, a `key` anywhere else) and every
argument of every other operation must be printable ASCII, exactly as displayed.

The rule that sorts them: **what has an effect is never displayed with loss.**

* *Free text*, which the rules of the network only store (they check its length and nothing
  else), is displayed **simplified**:
  * `text` of `statement`;
  * the string member `reason` at the top level of `data` in `propose`, whatever the `kind`
    (the reason of a request to hide, unhide or erase content, or to halt the network).
* *Exact text*, which has an effect, is displayed **without loss, with escapes**:
  * the string member `name` at the top level of `data` in `propose`, when `kind` is `token`
    (the displayed name of the token);
  * the string member `key` of each object of the top-level array `targets` of `data` in
    `propose`, when `kind` is `hide`, `unhide` or `erase` (the key of a record of an app, which
    the app chooses).

A proposal is not harmless until others vote it: `propose` casts the vote of its sender, and
when that account alone holds the threshold the proposal is applied by that same operation (an
`erase` is irreversible). That is why the token name and the record keys are exact: shown
simplified, as in version 0.1.3, `factura-año` and `factura-aňo` gave identical screens. A name
or a domain rented with `name_rent` or `domain_rent` is stricter still: printable ASCII or
refused.

*Exact text* is displayed as the JSON string that is signed, in which each character outside
printable ASCII (U+007F and above) is written as its JSON escape `\uXXXX`, lowercase, two of
them (a surrogate pair) for a character beyond U+FFFF: `año` reads `a\u00f1o`. Control
characters, `"` and `\` already are escapes in the signed text (`\n`, `\"`, `\\`) and stay as
written, so a literal backslash followed by `u00f1` reads `\\u00f1` and cannot be taken for
`ñ`. Nothing is lost: parsing what is displayed gives back the signed string, and two different
values always give different screens. When such a string holds anything but printable ASCII
(so that a code is on the screen: one written by the device, or one that already was an escape
in the signed text, like a line break), a screen of its own comes before the field: title `Escaped`, text "Below, each character the screen cannot draw is
shown as its exact code, \uXXXX."

*Free text* is signed as it was sent; what the device displays is that text simplified,
character by character, after decoding the JSON escapes:

* printable ASCII (U+0020 to U+007E) is shown as it is;
* a control character (U+0000 to U+001F: line break, tab...) is shown as one space;
* the characters of the table below are shown as their ASCII equivalent: the base letter of a
  Latin letter with a diacritic, and a close equivalent for a few signs;
* any other character (emoji, Cyrillic, CJK, DEL, a lone surrogate...) is shown as one `?` per
  code point. Nothing is ever dropped: the user sees that something was there.

| From | Characters | Shown as, one item per character |
| --- | --- | --- |
| U+00A0 | (nbsp)¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ | (space) ! ? ? ? ? ? ? ? ? a " ? ? ? ? ? ? ? ? ? ? . ? ? o " ? ? ? ? (U+00A0, the no-break space, comes first; the soft hyphen U+00AD, shown `?`, is left out of this row) |
| U+00C0 | ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞß | A A A A A A AE C E E E E I I I I D N O O O O O x O U U U U Y Th ss |
| U+00E0 | àáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ | a a a a a a ae c e e e e i i i i d n o o o o o / o u u u u y th y |
| U+0100 | ĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğ | A a A a A a C c C c C c C c D d D d E e E e E e E e E e G g G g |
| U+0120 | ĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĸĹĺĻļĽľĿ | G g G g H h H h I i I i I i I i I i IJ ij J j K k k L l L l L l L |
| U+0140 | ŀŁłŃńŅņŇňŉŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞş | l L l N n N n N n n N n O o O o O o OE oe R r R r R r S s S s S s |
| U+0160 | ŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſ | S s T t T t T t U u U u U u U u U u U u W w Y y Y Z z Z z Z z s |
| U+2018 | ‘ ’ ‚ | ' ' ' |
| U+201C | “ ” „ | " " " |
| U+2013 | – — | - - |
| U+2026 | … | ... |

When simplifying changed anything, a screen of its own comes before the field and says so:
title `Simplified`, text "Free text below is shown without accents, with ? where a symbol
cannot be drawn. You sign the original text." When the text was already printable ASCII there
is no such screen and the text is literal. (The warnings are screens and not marks in the title
of the field because the device shortens a title that does not fit beside its page counter:
`Text (simplified) (1/2)` was displayed `Text (s...ed) (1/2)`.)

For `propose`, `Data` shows the JSON text of `data` in which the reason is replaced by its
simplified form, written as a JSON string (its `"` and `\` stay escaped), and the token name
and record keys by their escaped form. It is JSON of the same structure, so none of those
strings can pass for another member or another target; parsed, it is the signed data except for
a simplified reason. When both a simplified reason and escaped text are present, the
`Simplified` screen comes first, then `Escaped`, then `Data`. Simplification is never applied to anything else: a name, a domain, an
address or a service written with a character that merely looks like the ASCII one is refused
(check 4), not shown as if it were.

**Any other service** (third-party apps): `Network`, `Service`, `Method`, `PAYMENT` (the
attached `value`, in tokens, only if present), `Args (raw)` (the complete JSON text of `args`
exactly as signed), `Nonce`.

**Long values.** A value longer than 240 characters, in any review, is split into parts titled
with the part number first: `1/3 Args (raw)`, `2/3 Args (raw)`... The device adds its own
`(page/pages)` counter at the end and, when the title does not fit, shortens it by its middle:
the part number and the page counter are always visible.

**Blind signing** (third-party apps only, never for the `root` service). The Nano screen can only render
printable ASCII. If `chain`, `service` or `method` is empty or holds anything else (non-ASCII
text, or an escape sequence), or if `args` holds any non-ASCII character, the operation cannot
be shown in full. Then:

1. the review opens with the device's warning "Blind signing ahead / To accept risk, press both
   buttons" (the next screen to the right is "Reject operation");
2. the fields that can be shown are shown (`Network`, `Service`, `Method`, `PAYMENT`, `Nonce`);
   those that cannot read `(cannot be displayed)`;
3. `SHA-256` shows the hex SHA-256 of the whole message, to be compared with the one computed by
   the host;
4. "Sign operation" as usual.

After the review the device shows "Transaction signed" or "Transaction rejected" for about three
seconds. A command received during that time (or while a review is waiting for the user) is
answered `0x6901` and is not executed: retry it (the reference library does).

## Status words

| SW | Meaning |
| --- | --- |
| `0x9000` | Success. |
| `0x6700` | Wrong length: GET_ADDRESS data is not 4 bytes; first SIGN chunk shorter than 4 bytes; message longer than 16384 bytes. |
| `0x6901` | Busy: a screen is waiting for the user or a result is being displayed. Sent by the SDK; nothing was executed. Retry. |
| `0x6985` | Rejected by the user on the device (address verification or signature). Nothing is returned. |
| `0x6A80` | Invalid data: account number with the top bit set; message that is not canonical JSON, is not a webchain operation, or whose `from` is not the signing account; operation of the `root` service whose method is not in the table, that does not fit its readable view or that cannot be displayed in full. |
| `0x6A86` | Unsupported P1/P2 for this instruction. |
| `0x6D00` | Unknown instruction. |
| `0x6E00` | Unknown class. |
| `0x6E01`, `0x6E03` | Sent by the SDK, not by the app: unknown system command (class `0xB0`); APDU with a malformed length. |
| `0x6F00` | Internal or communication error. |
| `0xB007` | SIGN continuation chunk while no message is in progress. |
| `0xB008` | The secure element failed to derive the key, hash or sign. |

Other values can come from the device's operating system rather than from the app, for instance
`0x5515` (device locked) or, when no app is open, the dashboard's own answers.

## Example

Account 0, operation `{"args":{},"chain":"c","from":"w<64 hex>","method":"withdraw","nonce":1,"service":"root"}`
(short enough for one chunk):

    -> E0 03 00 00 <Lc> 00000000 7B2261726773223A7B7D2C22636861696E223A2263222C...
    <- (user approves) <64-byte signature> 9000

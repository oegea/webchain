//! Interpretation of a webchain operation and of what the user must review before signing it.
//!
//! The signed message is `canonical({ chain, service, method, args, from, nonce, value })`
//! (`txBody` in `src/crypto.js` of the webchain repository). [`Tx::parse`] validates it and
//! [`Tx::describe`] turns it into the list of `name / value` screens shown on the device.
//!
//! What has an effect is never displayed with loss. Free text that the rules of the network
//! only store (a node statement, the reason of a proposal) may be written in any language: it
//! is signed as it is and displayed simplified to printable ASCII by [`Simplified`], after a
//! screen that says so. Two strings of a proposal that do have an effect and are chosen by
//! others (the name of the token, the key of a record) may also hold any character, and are
//! displayed exactly, each character the screen cannot draw as its `\uXXXX` escape
//! ([`Escaped`]): two different values never look the same. Everything else an operation of
//! the network carries must be printable ASCII, exactly as displayed.
//!
//! A proposal is not harmless until voted: `propose` votes for its sender, and when that
//! account alone holds the threshold the proposal is applied by that same operation.
//!
//! One presentation per effect, and a closed list: an operation of the `root` service is shown
//! with the readable review of its method in [`OPS`], or refused by [`Tx::parse`] (method not
//! in the table, or operation that does not fit it). The raw review and blind signing only exist
//! for other services.
//!
//! Like `json.rs`, this file does not depend on the Ledger SDK: the rules deciding what is
//! displayed are unit-tested on a host (see `host-tests/`).

use crate::json::{self, Kind, Value};
use alloc::string::String;

/// Length of a webchain address: `w` followed by the 64 hex digits of the Ed25519 public key.
pub const ADDRESS_LEN: usize = 65;

/// Number of decimals of the webchain token: amounts are sent in millionths.
const DECIMALS: usize = 6;

/// The service holding the rules of the network.
const ROOT: &str = "root";

/// Longest piece of text given to the display in one field. Longer values are split into
/// numbered parts so that nothing is truncated.
pub const MAX_FIELD_LEN: usize = 240;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum TxError {
    /// Not canonical JSON (see `json.rs`).
    Json(json::Error),
    /// Canonical JSON, but not a webchain operation: missing or unknown field, wrong type.
    Shape,
    /// The `from` field is not the address of the account asked to sign.
    WrongSender,
    /// An operation of the `root` service whose method has no readable review, or that does not
    /// fit it exactly (missing, extra or wrongly typed argument, attached payment), or holds
    /// text, other than free text, that the device cannot display. It is refused rather than
    /// shown some other way: the rules of the network ignore arguments they do not know, so
    /// whoever builds the message would otherwise choose how a given effect is presented.
    Unreviewable,
}

/// A validated operation. Fields borrow from the signed message.
#[derive(Debug)]
pub struct Tx<'a> {
    pub chain: Value<'a>,
    pub service: Value<'a>,
    pub method: Value<'a>,
    pub args: Value<'a>,
    pub nonce: u64,
    /// Payment attached to the operation, in millionths of a token.
    pub value: Option<u64>,
}

/// Receives the screens of a review, in order. Returns `false` when the user rejects.
pub trait Sink {
    fn field(&mut self, name: &str, value: &str) -> bool;
}

/// How an argument of a root operation is checked and displayed.
#[derive(Clone, Copy, PartialEq)]
enum Ty {
    /// A webchain address, displayed in full.
    Wallet,
    /// A positive integer amount in millionths, displayed as a decimal number of tokens.
    Amount,
    /// A non-negative integer.
    Uint,
    /// `true`/`false`, displayed as Yes/No.
    Bool,
    /// A non-empty string of printable ASCII without escapes, displayed verbatim.
    Text,
    /// Like [`Ty::Text`], or `null` (displayed as "None").
    TextOrNull,
    /// A non-empty string of free text, or `null` (displayed as "None"). The rules of the network
    /// only store it: any character is accepted and it is displayed simplified ([`Simplified`]).
    /// Never to be used for a value the rules compare, look up or act upon.
    FreeTextOrNull,
    /// Any JSON value written in printable ASCII, displayed as its raw text.
    Raw,
    /// The `data` of a proposal: like [`Ty::Raw`], except for the strings listed by
    /// [`FreeSpans`], which may hold any character: its reason, displayed simplified, and the
    /// token name and record keys, displayed exactly with `\uXXXX` escapes.
    ProposalData,
}

struct Arg {
    key: &'static str,
    label: &'static str,
    ty: Ty,
    required: bool,
    /// For an optional address that the rules replace with the sender when it is missing: the
    /// title under which the address of the signing account is then displayed. Empty otherwise.
    own: &'static str,
}

const fn req(key: &'static str, label: &'static str, ty: Ty) -> Arg {
    Arg {
        key,
        label,
        ty,
        required: true,
        own: "",
    }
}

const fn opt(key: &'static str, label: &'static str, ty: Ty) -> Arg {
    Arg {
        key,
        label,
        ty,
        required: false,
        own: "",
    }
}

/// An optional address whose absence means the sender's own (`stake` without `node`).
const fn own(key: &'static str, label: &'static str, own: &'static str) -> Arg {
    Arg {
        key,
        label,
        ty: Ty::Wallet,
        required: false,
        own,
    }
}

#[derive(Clone, Copy, PartialEq)]
enum Special {
    None,
    /// `grant`: `stake` and `node` are displayed as one "Condition" screen.
    Grant,
}

/// A root operation with a readable review. Argument names and meanings come from
/// `root/logic/*.js` in the webchain repository.
struct Op {
    method: &'static str,
    title: &'static str,
    args: &'static [Arg],
    special: Special,
}

const fn op(method: &'static str, title: &'static str, args: &'static [Arg]) -> Op {
    Op {
        method,
        title,
        args,
        special: Special::None,
    }
}

const NODE_AMOUNT: &[Arg] = &[
    own("node", "Node", "Own node"),
    req("amount", "Amount", Ty::Amount),
];

static OPS: &[Op] = &[
    op(
        "transfer",
        "Send",
        &[
            req("to", "To", Ty::Wallet),
            req("amount", "Amount", Ty::Amount),
        ],
    ),
    op("stake", "Stake", NODE_AMOUNT),
    op("unstake", "Unstake", NODE_AMOUNT),
    op(
        "restake",
        "Move stake",
        &[
            req("from", "From node", Ty::Wallet),
            req("to", "To node", Ty::Wallet),
            req("amount", "Amount", Ty::Amount),
        ],
    ),
    op("claim", "Claim rewards", &[req("node", "Node", Ty::Wallet)]),
    op("withdraw", "Withdraw unstaked", &[]),
    Op {
        method: "grant",
        title: "Grant with lock",
        args: &[
            req("to", "To", Ty::Wallet),
            req("amount", "Amount", Ty::Amount),
            req("days", "Locked days", Ty::Uint),
            opt("stake", "", Ty::Bool),
            opt("node", "", Ty::Wallet),
        ],
        special: Special::Grant,
    },
    op(
        "grant_accept",
        "Accept grant",
        &[req("from", "From", Ty::Wallet)],
    ),
    op(
        "grant_decline",
        "Decline grant",
        &[req("from", "From", Ty::Wallet)],
    ),
    op(
        "grant_cancel",
        "Cancel grant",
        &[req("to", "To", Ty::Wallet)],
    ),
    op("unlock", "Unlock expired", &[]),
    op(
        "stake_locked",
        "Stake locked",
        &[
            req("node", "Node", Ty::Wallet),
            req("amount", "Amount", Ty::Amount),
        ],
    ),
    op(
        "vote",
        "Vote",
        &[
            req("id", "Proposal", Ty::Uint),
            req("yes", "Vote", Ty::Bool),
        ],
    ),
    op(
        "close",
        "Close proposal",
        &[req("id", "Proposal", Ty::Uint)],
    ),
    op(
        "propose",
        "Propose",
        &[
            req("kind", "Type", Ty::Text),
            req("data", "Data", Ty::ProposalData),
        ],
    ),
    op(
        "name_rent",
        "Rent name",
        &[
            req("name", "Name", Ty::Text),
            req("days", "Days", Ty::Uint),
            opt("auto", "Auto-renew", Ty::Bool),
        ],
    ),
    op(
        "domain_rent",
        "Rent domain",
        &[
            req("domain", "Domain", Ty::Text),
            req("days", "Days", Ty::Uint),
            opt("auto", "Auto-renew", Ty::Bool),
            // Not `null`: the rules take it as "no target given", which keeps the target of a
            // rental in force, while "None" on the screen would say it is removed.
            opt("target", "Target", Ty::Text),
        ],
    ),
    op(
        "deploy",
        "Deploy app",
        &[
            req("codeHash", "Code hash", Ty::Text),
            req("size", "Size (bytes)", Ty::Uint),
            opt("service", "Service", Ty::Text),
        ],
    ),
    op(
        "statement",
        "Node statement",
        &[
            req("text", "Text", Ty::FreeTextOrNull),
            opt("part", "Part", Ty::Uint),
            opt("parts", "Of parts", Ty::Uint),
        ],
    ),
    op(
        "name_point",
        "Point name",
        &[
            req("name", "Name", Ty::Text),
            req("target", "Target", Ty::TextOrNull),
        ],
    ),
    op(
        "name_auto",
        "Name auto-renew",
        &[
            req("name", "Name", Ty::Text),
            req("auto", "Auto-renew", Ty::Bool),
        ],
    ),
    op(
        "domain_point",
        "Point domain",
        &[
            req("domain", "Domain", Ty::Text),
            req("target", "Target", Ty::TextOrNull),
        ],
    ),
    op(
        "domain_auto",
        "Domain auto-renew",
        &[
            req("domain", "Domain", Ty::Text),
            req("auto", "Auto-renew", Ty::Bool),
        ],
    ),
    op(
        "domain_check",
        "Check domain",
        &[
            req("domain", "Domain", Ty::Text),
            own("wallet", "Wallet", "Own wallet"),
        ],
    ),
    op(
        "store_create",
        "Create data store",
        &[req("services", "Services", Ty::Raw)],
    ),
    // Handouts (protocol 4). Asking takes no argument; funding moves the amount out of the
    // sender's balance for good. The rules refuse any other argument, and so does the review.
    op("handout_claim", "Request tokens", &[]),
    op(
        "handout_fund",
        "Fund handouts",
        &[req("amount", "Amount", Ty::Amount)],
    ),
];

/// What a character outside printable ASCII becomes in [`Simplified`] text, for U+00A0 to
/// U+017F (Latin-1 Supplement and Latin Extended-A): the base letter of a letter with a
/// diacritic, a close ASCII equivalent for a few signs, `?` for the rest. The same table, in the
/// same order, is in `root/ledger.js` of the webchain repository (`LATIN`).
#[rustfmt::skip]
static LATIN: [&str; 224] = [
    " ", "!", "?", "?", "?", "?", "?", "?", "?", "?", "a", "\"", "?", "?", "?", "?",
    "?", "?", "?", "?", "?", "?", "?", ".", "?", "?", "o", "\"", "?", "?", "?", "?",
    "A", "A", "A", "A", "A", "A", "AE", "C", "E", "E", "E", "E", "I", "I", "I", "I",
    "D", "N", "O", "O", "O", "O", "O", "x", "O", "U", "U", "U", "U", "Y", "Th", "ss",
    "a", "a", "a", "a", "a", "a", "ae", "c", "e", "e", "e", "e", "i", "i", "i", "i",
    "d", "n", "o", "o", "o", "o", "o", "/", "o", "u", "u", "u", "u", "y", "th", "y",
    "A", "a", "A", "a", "A", "a", "C", "c", "C", "c", "C", "c", "C", "c", "D", "d",
    "D", "d", "E", "e", "E", "e", "E", "e", "E", "e", "E", "e", "G", "g", "G", "g",
    "G", "g", "G", "g", "H", "h", "H", "h", "I", "i", "I", "i", "I", "i", "I", "i",
    "I", "i", "IJ", "ij", "J", "j", "K", "k", "k", "L", "l", "L", "l", "L", "l", "L",
    "l", "L", "l", "N", "n", "N", "n", "N", "n", "n", "N", "n", "O", "o", "O", "o",
    "O", "o", "OE", "oe", "R", "r", "R", "r", "R", "r", "S", "s", "S", "s", "S", "s",
    "S", "s", "T", "t", "T", "t", "T", "t", "U", "u", "U", "u", "U", "u", "U", "u",
    "U", "u", "U", "u", "W", "w", "Y", "y", "Y", "Z", "z", "Z", "z", "Z", "z", "s",
];

/// What one character of free text becomes on the screen when it is not printable ASCII.
fn simplify_char(c: char) -> &'static str {
    match c as u32 {
        n @ 0xa0..=0x17f => LATIN[(n - 0xa0) as usize],
        // Typographic quotes, dashes and the ellipsis.
        0x2018 | 0x2019 | 0x201a => "'",
        0x201c | 0x201d | 0x201e => "\"",
        0x2013 | 0x2014 => "-",
        0x2026 => "...",
        // Anything else: one `?` per character, so that the user sees something was there.
        _ => "?",
    }
}

/// The body of a validated JSON string (escapes as written), as the printable ASCII bytes the
/// device displays for free text:
///
/// * printable ASCII stays as it is (`\"` and `\\` are the characters `"` and `\`);
/// * a control character (always written as an escape: `\n`, `\t`, `\u0000`...) is one space;
/// * the characters of [`simplify_char`] become their ASCII equivalent;
/// * any other character (and a lone surrogate, `\udxxx`) is one `?`.
///
/// With `json`, the result is written as the body of a JSON string: `"` and `\` are escaped
/// again, so that it can stand in place of the original inside the displayed JSON text.
///
/// It is an iterator and not a `String`: the text can be as long as the message, which does not
/// fit twice in the memory of the device.
#[derive(Clone)]
pub struct Simplified<'a> {
    chars: core::str::Chars<'a>,
    json: bool,
    pending: [u8; 4],
    len: usize,
    next: usize,
}

impl<'a> Simplified<'a> {
    pub fn new(body: &'a [u8], json: bool) -> Simplified<'a> {
        Simplified {
            // Validated messages are UTF-8.
            chars: core::str::from_utf8(body).unwrap_or("").chars(),
            json,
            pending: [0; 4],
            len: 0,
            next: 0,
        }
    }

    /// Whether the simplified text differs from the text that is signed. When it does not, the
    /// text is displayed under its plain title.
    pub fn changes(body: &[u8]) -> bool {
        let mut i = 0;
        while i < body.len() {
            match body[i] {
                b'\\' if matches!(body.get(i + 1), Some(b'"' | b'\\')) => i += 2,
                b'\\' => return true,
                0x20..=0x7e => i += 1,
                _ => return true,
            }
        }
        false
    }

    fn push(&mut self, b: u8) {
        if self.json && (b == b'"' || b == b'\\') {
            self.pending[self.len] = b'\\';
            self.len += 1;
        }
        self.pending[self.len] = b;
        self.len += 1;
    }
}

impl Iterator for Simplified<'_> {
    type Item = u8;

    fn next(&mut self) -> Option<u8> {
        if self.next == self.len {
            let c = self.chars.next()?;
            self.len = 0;
            self.next = 0;
            match c {
                '\\' => match self.chars.next() {
                    Some('"') => self.push(b'"'),
                    Some('\\') => self.push(b'\\'),
                    Some('u') => {
                        let mut unit = 0;
                        for _ in 0..4 {
                            let digit = self.chars.next().and_then(|d| d.to_digit(16));
                            unit = unit * 16 + digit.unwrap_or(0);
                        }
                        // `\u00xx` is a control character; the only other escape of canonical
                        // JSON is a lone surrogate.
                        self.push(if unit < 0x20 { b' ' } else { b'?' });
                    }
                    // \b \f \n \r \t
                    _ => self.push(b' '),
                },
                ' '..='~' => self.push(c as u8),
                _ => {
                    for b in simplify_char(c).bytes() {
                        self.push(b);
                    }
                }
            }
        }
        let b = self.pending[self.next];
        self.next += 1;
        Some(b)
    }
}

/// Where the `data` of a proposal may hold characters other than printable ASCII, given the
/// `kind` of the proposal. Exactly these strings, and nothing else in the data:
///
/// * `reason`, at the top level, for every kind (why something is to be hidden, erased,
///   halted). The rules only check its length and store it: it is displayed simplified.
/// * `name`, at the top level, for the kind `token` (the displayed name of the token), and
///   `key` of each object of the top-level array `targets`, for the kinds `hide`, `unhide` and
///   `erase` (the key of a record of an app, which the app chooses). These have an effect, and
///   it can be immediate: a proposal is applied by the very operation that makes it when its
///   sender alone holds the threshold. They are displayed exactly ([`Escaped`]), never
///   simplified (attack round 17: `factura-año` and `factura-aňo` looked the same).
#[derive(Clone, Copy)]
struct FreeIn {
    name: bool,
    keys: bool,
}

fn free_in(args: &[u8]) -> FreeIn {
    let kind = find(args, "kind").and_then(|k| k.plain_str());
    FreeIn {
        name: kind == Some("token"),
        keys: matches!(kind, Some("hide" | "unhide" | "erase")),
    }
}

/// The strings of the `data` of a proposal that may hold any character, in the order they are
/// written: for each, the byte range of the string value, quotes included, inside the JSON text
/// of `data`, and whether it is displayed exactly (`true`) or simplified (`false`).
#[derive(Clone)]
struct FreeSpans<'a> {
    data: &'a [u8],
    free: FreeIn,
    /// The members of `data` still to be looked at (none when `data` is not an object).
    top: Option<json::Members<'a>>,
    /// The array `targets` being walked, and the position of its next element.
    targets: Option<(&'a [u8], usize)>,
}

impl<'a> FreeSpans<'a> {
    fn new(data: &Value<'a>, free: FreeIn) -> FreeSpans<'a> {
        FreeSpans {
            data: data.raw,
            free,
            top: (data.kind == Kind::Object).then(|| json::members(data.raw)),
            targets: None,
        }
    }

    /// `v` is a value inside `data`: its position there.
    fn span(&self, v: &Value, exact: bool) -> (usize, usize, bool) {
        let start = v.raw.as_ptr() as usize - self.data.as_ptr() as usize;
        (start, start + v.raw.len(), exact)
    }
}

impl Iterator for FreeSpans<'_> {
    type Item = (usize, usize, bool);

    fn next(&mut self) -> Option<(usize, usize, bool)> {
        loop {
            if let Some((array, pos)) = self.targets {
                if array[pos] == b']' {
                    self.targets = None;
                    continue;
                }
                let pos = if array[pos] == b',' { pos + 1 } else { pos };
                let target = Value::at(&array[pos..]);
                self.targets = Some((array, pos + target.raw.len()));
                if target.kind == Kind::Object {
                    let key = json::members(target.raw)
                        .find(|(k, m)| *k == b"key" && m.kind == Kind::String);
                    if let Some((_, key)) = key {
                        return Some(self.span(&key, true));
                    }
                }
                continue;
            }
            let (key, v) = self.top.as_mut()?.next()?;
            match key {
                b"reason" if v.kind == Kind::String => return Some(self.span(&v, false)),
                b"name" if self.free.name && v.kind == Kind::String => {
                    return Some(self.span(&v, true))
                }
                b"targets" if self.free.keys && v.kind == Kind::Array => {
                    self.targets = Some((v.raw, 1));
                }
                _ => {}
            }
        }
    }
}

/// The body of a validated JSON string, written so that it stays the same JSON string in
/// printable ASCII: every byte of it as it is (escapes included), except that each character
/// outside printable ASCII becomes its `\uXXXX` escape, lowercase, a surrogate pair for a
/// character beyond U+FFFF. Nothing is lost: parsing the result gives back the signed string,
/// and two different strings always give different results (a literal backslash is already
/// written `\\\\` in the signed JSON, so it cannot be taken for a generated escape).
#[derive(Clone)]
pub struct Escaped<'a> {
    chars: core::str::Chars<'a>,
    pending: [u8; 12],
    len: usize,
    next: usize,
}

impl<'a> Escaped<'a> {
    pub fn new(body: &'a [u8]) -> Escaped<'a> {
        Escaped {
            chars: core::str::from_utf8(body).unwrap_or("").chars(),
            pending: [0; 12],
            len: 0,
            next: 0,
        }
    }

    /// Whether the string, as displayed, holds the code of a character instead of the character:
    /// one written by this iterator, or one already written as an escape in the signed JSON (a
    /// line break, a lone surrogate). That is: whether the string holds anything but printable
    /// ASCII. The "Escaped" notice is shown for both.
    pub fn changes(body: &[u8]) -> bool {
        Simplified::changes(body)
    }
}

impl Iterator for Escaped<'_> {
    type Item = u8;

    fn next(&mut self) -> Option<u8> {
        if self.next == self.len {
            let c = self.chars.next()?;
            self.len = 0;
            self.next = 0;
            if (' '..='~').contains(&c) {
                self.pending[0] = c as u8;
                self.len = 1;
            } else {
                let mut units = [0u16; 2];
                for unit in c.encode_utf16(&mut units) {
                    self.pending[self.len] = b'\\';
                    self.pending[self.len + 1] = b'u';
                    for i in 0..4 {
                        let digit = (*unit >> (12 - 4 * i)) & 0xf;
                        self.pending[self.len + 2 + i] =
                            char::from_digit(digit as u32, 16).unwrap_or('0') as u8;
                    }
                    self.len += 6;
                }
            }
        }
        let b = self.pending[self.next];
        self.next += 1;
        Some(b)
    }
}

/// One of the two ways a string of the data of a proposal is written on the screen.
#[derive(Clone)]
enum Shown<'a> {
    Simplified(Simplified<'a>),
    Escaped(Escaped<'a>),
}

/// The JSON text of the `data` of a proposal as it is displayed: its reason is replaced by its
/// simplified form, written as a JSON string (its `"` and `\\` escaped), and its token name and
/// record keys by their exact escaped form ([`Escaped`]). The result is JSON of the same
/// structure, so that nothing in one of those strings can pass for another member; parsed, it
/// is the signed data except for a simplified reason. A string that needs no change comes out
/// as it is written.
#[derive(Clone)]
struct Spliced<'a> {
    data: &'a [u8],
    pos: usize,
    spans: FreeSpans<'a>,
    /// The next free string, not yet reached.
    span: Option<(usize, usize, bool)>,
    /// The free string being written.
    text: Option<Shown<'a>>,
}

impl<'a> Spliced<'a> {
    fn new(data: &Value<'a>, free: FreeIn) -> Spliced<'a> {
        let mut spans = FreeSpans::new(data, free);
        let span = spans.next();
        Spliced {
            data: data.raw,
            pos: 0,
            spans,
            span,
            text: None,
        }
    }
}

impl Iterator for Spliced<'_> {
    type Item = u8;

    fn next(&mut self) -> Option<u8> {
        if let Some(text) = &mut self.text {
            let b = match text {
                Shown::Simplified(text) => text.next(),
                Shown::Escaped(text) => text.next(),
            };
            if b.is_some() {
                return b;
            }
            self.text = None;
            return Some(b'"');
        }
        if let Some((start, end, exact)) = self.span {
            if self.pos == start {
                let body = &self.data[start + 1..end - 1];
                self.text = Some(if exact {
                    Shown::Escaped(Escaped::new(body))
                } else {
                    Shown::Simplified(Simplified::new(body, true))
                });
                self.pos = end;
                self.span = self.spans.next();
                return Some(b'"');
            }
        }
        let b = *self.data.get(self.pos)?;
        self.pos += 1;
        Some(b)
    }
}

/// Whether `s` is a webchain address: `w` and 64 lowercase hex digits.
pub fn is_wallet(s: &str) -> bool {
    let b = s.as_bytes();
    b.len() == ADDRESS_LEN
        && b[0] == b'w'
        && b[1..]
            .iter()
            .all(|c| matches!(c, b'0'..=b'9' | b'a'..=b'f'))
}

/// Formats an amount of millionths as tokens: `12500000` gives `12.5`.
pub fn format_amount(units: u64) -> String {
    let mut digits = [0u8; 20];
    let mut n = units;
    let mut len = 0;
    while n > 0 || len <= DECIMALS {
        digits[len] = b'0' + (n % 10) as u8;
        n /= 10;
        len += 1;
    }
    // `digits` holds at least DECIMALS + 1 digits, least significant first.
    let mut first_fraction = 0;
    while first_fraction < DECIMALS && digits[first_fraction] == b'0' {
        first_fraction += 1;
    }
    let mut out = String::new();
    for i in (DECIMALS..len).rev() {
        out.push(digits[i] as char);
    }
    if first_fraction < DECIMALS {
        out.push('.');
        for i in (first_fraction..DECIMALS).rev() {
            out.push(digits[i] as char);
        }
    }
    out
}

fn find<'a>(object: &'a [u8], key: &str) -> Option<Value<'a>> {
    json::members(object)
        .find(|(k, _)| *k == key.as_bytes())
        .map(|(_, v)| v)
}

/// Whether `v` is a valid argument of type `ty`. `args` is the object it belongs to: what is
/// free text in the data of a proposal depends on the kind of proposal.
fn type_matches(ty: Ty, v: &Value, args: &[u8]) -> bool {
    match ty {
        Ty::Wallet => v.plain_str().is_some_and(is_wallet),
        Ty::Amount => v.uint().is_some_and(|n| n > 0),
        Ty::Uint => v.uint().is_some(),
        Ty::Bool => v.boolean().is_some(),
        Ty::Text => v.plain_str().is_some_and(|s| !s.is_empty()),
        Ty::TextOrNull => v.kind == Kind::Null || type_matches(Ty::Text, v, args),
        Ty::FreeTextOrNull => {
            v.kind == Kind::Null || v.string_body().is_some_and(|s| !s.is_empty())
        }
        Ty::Raw => json::is_printable(v.raw),
        Ty::ProposalData => {
            // Everything but the free-text strings must be printable: keys and other values.
            let mut pos = 0;
            for (start, end, _) in FreeSpans::new(v, free_in(args)) {
                if !json::is_printable(&v.raw[pos..start]) {
                    return false;
                }
                pos = end;
            }
            json::is_printable(&v.raw[pos..])
        }
    }
}

/// Sends `value` to the sink, split into numbered parts when it is long.
fn emit(sink: &mut impl Sink, name: &str, value: &str) -> bool {
    emit_bytes(sink, name, value.bytes())
}

/// Sends the text made of `bytes` (printable ASCII) to the sink, split into numbered parts when
/// it is long. The bytes are produced twice, to count them and then to display them, and never
/// held all at once.
fn emit_bytes(sink: &mut impl Sink, name: &str, bytes: impl Iterator<Item = u8> + Clone) -> bool {
    let len = bytes.clone().count();
    let parts = len.div_ceil(MAX_FIELD_LEN).max(1);
    let mut bytes = bytes;
    let mut chunk = String::new();
    for i in 0..parts {
        chunk.clear();
        chunk.extend(bytes.by_ref().take(MAX_FIELD_LEN).map(char::from));
        if parts == 1 {
            return sink.field(name, &chunk);
        }
        // The part number comes first: the device appends its own "(page/pages)" counter and
        // shortens a title that does not fit by cutting its middle, which must never be the
        // number telling the user which part this is.
        let mut title = String::new();
        push_uint(&mut title, i as u64 + 1);
        title.push('/');
        push_uint(&mut title, parts as u64);
        title.push(' ');
        title.push_str(name);
        if !sink.field(&title, &chunk) {
            return false;
        }
    }
    true
}

/// Title and text of the screen displayed before a field whose text is shown simplified.
///
/// A screen of its own, and not a mark in the title of the field: the device shortens a title
/// that does not fit beside its page counter ("Text (simplified) (1/2)" was displayed
/// "Text (s...ed) (1/2)"), and a long text takes many pages. This title is short enough to be
/// displayed whole even with a page counter.
pub const SIMPLIFIED_TITLE: &str = "Simplified";
pub const SIMPLIFIED_NOTICE: &str = "Free text below is shown without accents, with ? where a symbol cannot be drawn. You sign the original text.";

/// Title and text of the screen displayed before the data of a proposal in which a token name
/// or a record key holds characters the screen cannot draw. Unlike simplified text, nothing is
/// lost: the code is the character.
pub const ESCAPED_TITLE: &str = "Escaped";
pub const ESCAPED_NOTICE: &str = "Below, each character the screen cannot draw is shown as its exact code, \\uXXXX.";

fn notice_simplified(sink: &mut impl Sink) -> bool {
    sink.field(SIMPLIFIED_TITLE, SIMPLIFIED_NOTICE)
}

/// Sends the simplified form of the free text `body`. When what is displayed is not, character
/// for character, what is signed, a screen says so first ([`SIMPLIFIED_NOTICE`]).
fn emit_free(sink: &mut impl Sink, label: &str, body: &[u8]) -> bool {
    // Without changes, only `\"` and `\\` can differ from the bytes that are signed: they are
    // decoded.
    (!Simplified::changes(body) || notice_simplified(sink))
        && emit_bytes(sink, label, Simplified::new(body, false))
}

/// Sends the `data` of a proposal ([`Ty::ProposalData`]): its JSON text ([`Spliced`]), after a
/// notice screen for each of the two things that may have changed in it: a reason shown
/// simplified, a token name or record key shown with escapes.
fn emit_proposal_data(sink: &mut impl Sink, label: &str, v: &Value, args: &[u8]) -> bool {
    let free = free_in(args);
    let body = |start: usize, end: usize| &v.raw[start + 1..end - 1];
    let simplified = FreeSpans::new(v, free)
        .any(|(start, end, exact)| !exact && Simplified::changes(body(start, end)));
    let escaped = FreeSpans::new(v, free)
        .any(|(start, end, exact)| exact && Escaped::changes(body(start, end)));
    if !simplified && !escaped {
        return emit(sink, label, raw_str(v));
    }
    (!simplified || notice_simplified(sink))
        && (!escaped || sink.field(ESCAPED_TITLE, ESCAPED_NOTICE))
        && emit_bytes(sink, label, Spliced::new(v, free))
}

fn push_uint(out: &mut String, n: u64) {
    let mut digits = [0u8; 20];
    let mut len = 0;
    let mut n = n;
    loop {
        digits[len] = b'0' + (n % 10) as u8;
        n /= 10;
        len += 1;
        if n == 0 {
            break;
        }
    }
    for i in (0..len).rev() {
        out.push(digits[i] as char);
    }
}

fn uint_string(n: u64) -> String {
    let mut s = String::new();
    push_uint(&mut s, n);
    s
}

fn raw_str<'a>(v: &Value<'a>) -> &'a str {
    // Validated messages are UTF-8, and values start and end on character boundaries.
    core::str::from_utf8(v.raw).unwrap_or("")
}

impl<'a> Tx<'a> {
    /// Validates `msg` as the canonical body of an operation sent by `address`.
    pub fn parse(msg: &'a [u8], address: &[u8; ADDRESS_LEN]) -> Result<Tx<'a>, TxError> {
        json::validate(msg).map_err(TxError::Json)?;
        if msg.first() != Some(&b'{') {
            return Err(TxError::Shape);
        }
        let (mut chain, mut service, mut method, mut args, mut from, mut nonce, mut value) =
            (None, None, None, None, None, None, None);
        for (key, v) in json::members(msg) {
            // Keys are unique (the validator requires them strictly sorted), so each slot is
            // filled at most once. A key written with escapes never equals these names.
            let slot = match key {
                b"chain" => &mut chain,
                b"service" => &mut service,
                b"method" => &mut method,
                b"args" => &mut args,
                b"from" => &mut from,
                b"nonce" => &mut nonce,
                b"value" => &mut value,
                _ => return Err(TxError::Shape),
            };
            *slot = Some(v);
        }
        let string =
            |v: Option<Value<'a>>| v.filter(|v| v.kind == Kind::String).ok_or(TxError::Shape);
        let chain = string(chain)?;
        let service = string(service)?;
        let method = string(method)?;
        let from = string(from)?;
        let args = args.ok_or(TxError::Shape)?;
        let nonce = nonce.and_then(|v| v.uint()).ok_or(TxError::Shape)?;
        let value = match value {
            None => None,
            // The network refuses a payment that is not a positive integer.
            Some(v) => Some(v.uint().filter(|n| *n > 0).ok_or(TxError::Shape)?),
        };
        if from.string_body() != Some(address.as_slice()) {
            return Err(TxError::WrongSender);
        }
        let tx = Tx {
            chain,
            service,
            method,
            args,
            nonce,
            value,
        };
        // One presentation per effect: an operation of the network is either shown with its
        // readable review, in full, or not signed at all. This is the only place deciding it.
        if tx.is_root() && !tx.is_displayable() {
            return Err(TxError::Unreviewable);
        }
        Ok(tx)
    }

    /// Whether the device can show the user everything that is signed.
    ///
    /// * An operation of the `root` service: its method is in [`OPS`], it fits that readable
    ///   review exactly (which also requires every argument but free text to be printable ASCII)
    ///   and the network name can be shown. [`Tx::parse`] refuses the ones that do not, so this
    ///   is true of every parsed one.
    /// * An operation of any other service: network, service, method and arguments are printable
    ///   ASCII. When they are not, the operation can only be signed blind.
    pub fn is_displayable(&self) -> bool {
        let label = |v: &Value| v.plain_str().is_some_and(|s| !s.is_empty());
        if self.is_root() {
            return label(&self.chain) && self.root_op().is_some_and(|op| self.fits(op));
        }
        label(&self.chain)
            && label(&self.service)
            && label(&self.method)
            && json::is_printable(self.args.raw)
    }

    /// Whether the operation is addressed to the service holding the rules of the network.
    /// Canonical JSON has a single spelling for each string, so no other bytes name it.
    fn is_root(&self) -> bool {
        self.service.plain_str() == Some(ROOT)
    }

    /// The entry of [`OPS`] for this operation: `service` is `root` and `method` has a readable
    /// review. Canonical JSON has a single spelling for each string, so no other bytes can name
    /// the same service or method.
    fn root_op(&self) -> Option<&'static Op> {
        if !self.is_root() {
            return None;
        }
        let method = self.method.plain_str()?;
        OPS.iter().find(|op| op.method == method)
    }

    /// Whether the operation is exactly what the readable review of `op` displays: no attached
    /// payment, every argument known and of the expected type (printable ASCII, free text
    /// excepted), none of the required ones missing.
    fn fits(&self, op: &Op) -> bool {
        if self.value.is_some() || self.args.kind != Kind::Object {
            return false;
        }
        for (key, v) in json::members(self.args.raw) {
            let Some(arg) = op.args.iter().find(|a| a.key.as_bytes() == key) else {
                return false;
            };
            if !type_matches(arg.ty, &v, self.args.raw) {
                return false;
            }
        }
        let has = |key: &str| find(self.args.raw, key).is_some();
        if op.args.iter().any(|a| a.required && !has(a.key)) {
            return false;
        }
        if op.special == Special::Grant {
            // `node` only means something, and is then mandatory, when `stake` is true.
            let stake = find(self.args.raw, "stake").and_then(|v| v.boolean()) == Some(true);
            if stake != has("node") {
                return false;
            }
        }
        true
    }

    /// Sends the screens of the review to `sink`, in order. Returns `false` as soon as the sink
    /// reports a rejection.
    ///
    /// * `own_address` is the address of the signing account.
    /// * `digest` is the hex SHA-256 of the message; it is shown when the operation is not
    ///   displayable ([`Tx::is_displayable`]), in which case the caller must also have warned
    ///   the user that this is blind signing.
    pub fn describe(&self, own_address: &str, digest: &str, sink: &mut impl Sink) -> bool {
        let op = self.root_op();
        if !self.is_displayable() {
            // `Tx::parse` only lets through root operations that fit their readable review.
            // Should one get here otherwise, it is rejected: there is no raw or blind review
            // for these.
            if self.is_root() {
                return false;
            }
            return self.describe_blind(digest, sink);
        }
        let chain = self.chain.plain_str().unwrap_or("");
        if !emit(sink, "Network", chain) {
            return false;
        }
        let shown = match op {
            Some(op) => self.describe_known(op, own_address, sink),
            None => self.describe_raw(sink),
        };
        shown && sink.field("Nonce", &uint_string(self.nonce))
    }

    fn describe_known(&self, op: &Op, own_address: &str, sink: &mut impl Sink) -> bool {
        if !sink.field("Operation", op.title) {
            return false;
        }
        for arg in op.args {
            let found = find(self.args.raw, arg.key);
            if op.special == Special::Grant && (arg.key == "stake" || arg.key == "node") {
                continue;
            }
            let ok = match found {
                None if !arg.own.is_empty() => emit(sink, arg.own, own_address),
                None => true,
                Some(v) => match arg.ty {
                    Ty::Amount => sink.field(arg.label, &format_amount(v.uint().unwrap_or(0))),
                    Ty::Bool => {
                        let yes = v.boolean() == Some(true);
                        sink.field(arg.label, if yes { "Yes" } else { "No" })
                    }
                    Ty::TextOrNull | Ty::FreeTextOrNull if v.kind == Kind::Null => {
                        sink.field(arg.label, "None")
                    }
                    Ty::Wallet | Ty::Text | Ty::TextOrNull => {
                        emit(sink, arg.label, v.plain_str().unwrap_or(""))
                    }
                    Ty::FreeTextOrNull => {
                        emit_free(sink, arg.label, v.string_body().unwrap_or(b""))
                    }
                    Ty::Uint | Ty::Raw => emit(sink, arg.label, raw_str(&v)),
                    Ty::ProposalData => emit_proposal_data(sink, arg.label, &v, self.args.raw),
                },
            };
            if !ok {
                return false;
            }
        }
        if op.special == Special::Grant {
            let ok = match find(self.args.raw, "node") {
                Some(node) => {
                    let mut text = String::from("must stay staked on ");
                    text.push_str(node.plain_str().unwrap_or(""));
                    emit(sink, "Condition", &text)
                }
                None => sink.field("Condition", "non-transferable"),
            };
            if !ok {
                return false;
            }
        }
        true
    }

    fn describe_raw(&self, sink: &mut impl Sink) -> bool {
        if !emit(sink, "Service", self.service.plain_str().unwrap_or(""))
            || !emit(sink, "Method", self.method.plain_str().unwrap_or(""))
        {
            return false;
        }
        if let Some(value) = self.value {
            if !sink.field("PAYMENT", &format_amount(value)) {
                return false;
            }
        }
        emit(sink, "Args (raw)", raw_str(&self.args))
    }

    fn describe_blind(&self, digest: &str, sink: &mut impl Sink) -> bool {
        const HIDDEN: &str = "(cannot be displayed)";
        let label = |v: &Value<'a>| v.plain_str().filter(|s| !s.is_empty()).unwrap_or(HIDDEN);
        if !emit(sink, "Network", label(&self.chain))
            || !emit(sink, "Service", label(&self.service))
            || !emit(sink, "Method", label(&self.method))
        {
            return false;
        }
        if let Some(value) = self.value {
            if !sink.field("PAYMENT", &format_amount(value)) {
                return false;
            }
        }
        let args = if json::is_printable(self.args.raw) {
            raw_str(&self.args)
        } else {
            HIDDEN
        };
        emit(sink, "Args (raw)", args)
            && sink.field("Nonce", &uint_string(self.nonce))
            && sink.field("SHA-256", digest)
    }
}

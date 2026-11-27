//! Interpretation of a webchain operation and of what the user must review before signing it.
//!
//! The signed message is `canonical({ chain, service, method, args, from, nonce, value })`
//! (`txBody` in `src/crypto.js` of the webchain repository). [`Tx::parse`] validates it and
//! [`Tx::describe`] turns it into the list of `name / value` screens shown on the device.
//!
//! One presentation per effect: an operation of the `root` service whose method is in [`OPS`] is
//! shown with its readable review or refused by [`Tx::parse`]. The raw review and blind signing
//! only exist for other services and for root methods outside that table.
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
    /// An operation of the `root` service whose method has a readable review, but that does not
    /// fit it exactly (missing, extra or wrongly typed argument, attached payment) or holds text
    /// the device cannot display. It is refused rather than shown some other way: the rules of
    /// the network ignore arguments they do not know, so whoever builds the message would
    /// otherwise choose how a given effect is presented to the user.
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

/// How an argument of a known root operation is checked and displayed.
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
    /// Any JSON value, displayed as its raw text.
    Raw,
}

struct Arg {
    key: &'static str,
    label: &'static str,
    ty: Ty,
    required: bool,
}

const fn req(key: &'static str, label: &'static str, ty: Ty) -> Arg {
    Arg {
        key,
        label,
        ty,
        required: true,
    }
}

const fn opt(key: &'static str, label: &'static str, ty: Ty) -> Arg {
    Arg {
        key,
        label,
        ty,
        required: false,
    }
}

#[derive(Clone, Copy, PartialEq)]
enum Special {
    None,
    /// `stake`/`unstake`: a missing `node` means the sender's own node.
    OwnNode,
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
    opt("node", "Node", Ty::Wallet),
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
    Op {
        method: "stake",
        title: "Stake",
        args: NODE_AMOUNT,
        special: Special::OwnNode,
    },
    Op {
        method: "unstake",
        title: "Unstake",
        args: NODE_AMOUNT,
        special: Special::OwnNode,
    },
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
        &[req("kind", "Type", Ty::Text), req("data", "Data", Ty::Raw)],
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
            opt("target", "Target", Ty::TextOrNull),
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
            req("text", "Text", Ty::TextOrNull),
            opt("part", "Part", Ty::Uint),
            opt("parts", "Of parts", Ty::Uint),
        ],
    ),
];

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

fn type_matches(ty: Ty, v: &Value) -> bool {
    match ty {
        Ty::Wallet => v.plain_str().is_some_and(is_wallet),
        Ty::Amount => v.uint().is_some_and(|n| n > 0),
        Ty::Uint => v.uint().is_some(),
        Ty::Bool => v.boolean().is_some(),
        Ty::Text => v.plain_str().is_some_and(|s| !s.is_empty()),
        Ty::TextOrNull => v.kind == Kind::Null || type_matches(Ty::Text, v),
        Ty::Raw => true,
    }
}

/// Sends `value` to the sink, split into numbered parts when it is long.
fn emit(sink: &mut impl Sink, name: &str, value: &str) -> bool {
    if value.len() <= MAX_FIELD_LEN {
        return sink.field(name, value);
    }
    // Only printable ASCII reaches the display, so any byte index is a character boundary.
    let parts = value.len().div_ceil(MAX_FIELD_LEN);
    for (i, chunk) in value.as_bytes().chunks(MAX_FIELD_LEN).enumerate() {
        // The part number comes first: the device appends its own "(page/pages)" counter and
        // shortens a title that does not fit by cutting its middle, which must never be the
        // number telling the user which part this is.
        let mut title = String::new();
        push_uint(&mut title, i as u64 + 1);
        title.push('/');
        push_uint(&mut title, parts as u64);
        title.push(' ');
        title.push_str(name);
        let Ok(chunk) = core::str::from_utf8(chunk) else {
            return false;
        };
        if !sink.field(&title, chunk) {
            return false;
        }
    }
    true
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
        // One presentation per effect: a root operation with a readable review is either shown
        // with it, in full, or not signed at all. This is the only place deciding it.
        if let Some(op) = tx.root_op() {
            if !tx.fits(op) || !tx.is_displayable() {
                return Err(TxError::Unreviewable);
            }
        }
        Ok(tx)
    }

    /// Whether every signed field can be shown faithfully on the device. When it cannot (text
    /// that is not printable ASCII), the operation can only be signed blind, which is offered
    /// for third-party apps and root methods without a readable review, never for the root
    /// operations of [`OPS`] (see [`Tx::parse`]).
    pub fn is_displayable(&self) -> bool {
        let label = |v: &Value| v.plain_str().is_some_and(|s| !s.is_empty());
        label(&self.chain)
            && label(&self.service)
            && label(&self.method)
            && json::is_printable(self.args.raw)
    }

    /// The entry of [`OPS`] for this operation: `service` is `root` and `method` has a readable
    /// review. Canonical JSON has a single spelling for each string, so no other bytes can name
    /// the same service or method.
    fn root_op(&self) -> Option<&'static Op> {
        if self.service.plain_str() != Some(ROOT) {
            return None;
        }
        let method = self.method.plain_str()?;
        OPS.iter().find(|op| op.method == method)
    }

    /// Whether the operation is exactly what the readable review of `op` displays: no attached
    /// payment, every argument known and of the expected type, none of the required ones missing.
    fn fits(&self, op: &Op) -> bool {
        if self.value.is_some() || self.args.kind != Kind::Object {
            return false;
        }
        for (key, v) in json::members(self.args.raw) {
            let Some(arg) = op.args.iter().find(|a| a.key.as_bytes() == key) else {
                return false;
            };
            if !type_matches(arg.ty, &v) {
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
        if let Some(op) = op {
            // `Tx::parse` only lets through root operations that fit their readable review and
            // can be displayed. Should one get here otherwise, it is rejected: there is no raw
            // or blind review for these.
            if !self.fits(op) || !self.is_displayable() {
                return false;
            }
        } else if !self.is_displayable() {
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
                None if op.special == Special::OwnNode && arg.key == "node" => {
                    emit(sink, "Own node", own_address)
                }
                None => true,
                Some(v) => match arg.ty {
                    Ty::Amount => sink.field(arg.label, &format_amount(v.uint().unwrap_or(0))),
                    Ty::Bool => {
                        let yes = v.boolean() == Some(true);
                        sink.field(arg.label, if yes { "Yes" } else { "No" })
                    }
                    Ty::TextOrNull if v.kind == Kind::Null => sink.field(arg.label, "None"),
                    Ty::Wallet | Ty::Text | Ty::TextOrNull => {
                        emit(sink, arg.label, v.plain_str().unwrap_or(""))
                    }
                    Ty::Uint | Ty::Raw => emit(sink, arg.label, raw_str(&v)),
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

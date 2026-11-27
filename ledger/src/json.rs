//! Strict validator and zero-copy reader for webchain's canonical JSON.
//!
//! The message signed by a webchain wallet is `canonical(txBody)` (see `src/crypto.js` in the
//! webchain repository): JSON with object keys sorted, no whitespace, and every scalar written as
//! JavaScript's `JSON.stringify` writes it. The device signs the bytes it receives, so it must be
//! sure that what it parsed and displayed is the only possible reading of those bytes. [`validate`]
//! therefore accepts a buffer only if re-serializing the parsed document with `canonical` would
//! give back exactly the same bytes:
//!
//! * no whitespace anywhere;
//! * object keys strictly increasing in UTF-16 code unit order (what `Array.prototype.sort` does),
//!   which also excludes duplicate keys;
//! * strings are valid UTF-8 and use exactly the escapes `JSON.stringify` emits;
//! * numbers are integers in JavaScript's safe range, in their shortest decimal form. Fractions
//!   and exponents are rejected: checking that they are canonical would need a full
//!   float-to-string implementation, and no webchain root operation uses them;
//! * nesting is limited to [`MAX_DEPTH`].
//!
//! Nothing here allocates. The readers ([`members`], [`skip_value`]...) only work on input that
//! passed [`validate`].
//!
//! This file has no dependency on the Ledger SDK so that it can be unit-tested on a host:
//! `rustc --edition 2021 --test src/json.rs && ./json`.

/// Maximum nesting of arrays and objects (the top-level object counts as one level).
pub const MAX_DEPTH: usize = 32;

/// Largest integer magnitude accepted: `Number.MAX_SAFE_INTEGER`.
pub const MAX_SAFE_INTEGER: u64 = 9_007_199_254_740_991;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Error {
    /// Not valid UTF-8, or not valid JSON.
    Syntax,
    /// Valid JSON, but not written the way `canonical` writes it.
    NotCanonical,
    /// A number that is not a safe integer (fraction, exponent, too large).
    Number,
    /// Arrays/objects nested deeper than [`MAX_DEPTH`].
    TooDeep,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Kind {
    Object,
    Array,
    String,
    Int,
    True,
    False,
    Null,
}

/// A JSON value inside a validated buffer. `raw` holds its exact bytes (quotes included for
/// strings, braces/brackets included for containers).
#[derive(Clone, Copy, Debug)]
pub struct Value<'a> {
    pub kind: Kind,
    pub raw: &'a [u8],
}

impl<'a> Value<'a> {
    /// Reads the value starting at the beginning of `buf` (validated input only).
    pub fn at(buf: &'a [u8]) -> Value<'a> {
        let end = skip_value(buf, 0);
        let kind = match buf[0] {
            b'{' => Kind::Object,
            b'[' => Kind::Array,
            b'"' => Kind::String,
            b't' => Kind::True,
            b'f' => Kind::False,
            b'n' => Kind::Null,
            _ => Kind::Int,
        };
        Value {
            kind,
            raw: &buf[..end],
        }
    }

    /// The bytes between the quotes of a string value, escapes left as written.
    pub fn string_body(&self) -> Option<&'a [u8]> {
        match self.kind {
            Kind::String => Some(&self.raw[1..self.raw.len() - 1]),
            _ => None,
        }
    }

    /// A string value that can be shown verbatim on the device: printable ASCII only, no escape
    /// sequence (an escape would be displayed literally while the network decodes it).
    pub fn plain_str(&self) -> Option<&'a str> {
        let body = self.string_body()?;
        if is_plain(body) {
            core::str::from_utf8(body).ok()
        } else {
            None
        }
    }

    /// A non-negative integer value.
    pub fn uint(&self) -> Option<u64> {
        if self.kind != Kind::Int || self.raw[0] == b'-' {
            return None;
        }
        let mut n: u64 = 0;
        for &d in self.raw {
            n = n.checked_mul(10)?.checked_add((d - b'0') as u64)?;
        }
        Some(n)
    }

    pub fn boolean(&self) -> Option<bool> {
        match self.kind {
            Kind::True => Some(true),
            Kind::False => Some(false),
            _ => None,
        }
    }
}

/// Whether `bytes` are all printable ASCII (space to `~`) without any backslash.
pub fn is_plain(bytes: &[u8]) -> bool {
    bytes
        .iter()
        .all(|&b| (0x20..=0x7e).contains(&b) && b != b'\\')
}

/// Whether `bytes` are all printable ASCII (space to `~`). Raw JSON text made only of these can be
/// displayed as it is: escape sequences are then shown as the literal characters that are signed.
pub fn is_printable(bytes: &[u8]) -> bool {
    bytes.iter().all(|&b| (0x20..=0x7e).contains(&b))
}

#[derive(Clone, Copy)]
struct Frame {
    is_object: bool,
    /// Byte range (between the quotes) of the previous key of this object, if any.
    last_key: Option<(usize, usize)>,
}

/// Checks that `buf` is exactly one canonical JSON document (see the module documentation).
pub fn validate(buf: &[u8]) -> Result<(), Error> {
    // UTF-8 is checked once for the whole buffer: after this, the string scanner only has to
    // look at ASCII bytes (control characters, quotes and escapes).
    if core::str::from_utf8(buf).is_err() {
        return Err(Error::Syntax);
    }
    let mut stack = [Frame {
        is_object: false,
        last_key: None,
    }; MAX_DEPTH];
    let mut depth = 0usize;
    let mut pos = 0usize;

    'value: loop {
        // A value starts at `pos`.
        match *buf.get(pos).ok_or(Error::Syntax)? {
            c @ (b'{' | b'[') => {
                if depth == MAX_DEPTH {
                    return Err(Error::TooDeep);
                }
                let is_object = c == b'{';
                stack[depth] = Frame {
                    is_object,
                    last_key: None,
                };
                depth += 1;
                pos += 1;
                let close = if is_object { b'}' } else { b']' };
                if buf.get(pos) == Some(&close) {
                    depth -= 1;
                    pos += 1;
                } else if is_object {
                    pos = scan_key(buf, pos, &mut stack[depth - 1])?;
                    continue 'value;
                } else {
                    continue 'value;
                }
            }
            b'"' => pos = scan_string(buf, pos)?,
            b't' => pos = scan_literal(buf, pos, b"true")?,
            b'f' => pos = scan_literal(buf, pos, b"false")?,
            b'n' => pos = scan_literal(buf, pos, b"null")?,
            b'-' | b'0'..=b'9' => pos = scan_int(buf, pos)?,
            b' ' | b'\t' | b'\n' | b'\r' => return Err(Error::NotCanonical),
            _ => return Err(Error::Syntax),
        }

        // A value just ended at `pos`: close containers or move to the next element.
        loop {
            if depth == 0 {
                return match buf.get(pos) {
                    None => Ok(()),
                    Some(b' ' | b'\t' | b'\n' | b'\r') => Err(Error::NotCanonical),
                    Some(_) => Err(Error::Syntax),
                };
            }
            let frame = &mut stack[depth - 1];
            match (*buf.get(pos).ok_or(Error::Syntax)?, frame.is_object) {
                (b',', true) => {
                    pos = scan_key(buf, pos + 1, frame)?;
                    continue 'value;
                }
                (b',', false) => {
                    pos += 1;
                    continue 'value;
                }
                (b'}', true) | (b']', false) => {
                    depth -= 1;
                    pos += 1;
                }
                (b' ' | b'\t' | b'\n' | b'\r', _) => return Err(Error::NotCanonical),
                _ => return Err(Error::Syntax),
            }
        }
    }
}

/// Scans `"key":` at `pos`, checks that the key sorts strictly after the previous key of the
/// object, and returns the position of the member's value.
fn scan_key(buf: &[u8], pos: usize, frame: &mut Frame) -> Result<usize, Error> {
    match buf.get(pos) {
        Some(b'"') => {}
        Some(b' ' | b'\t' | b'\n' | b'\r') => return Err(Error::NotCanonical),
        _ => return Err(Error::Syntax),
    }
    let end = scan_string(buf, pos)?;
    let key = (pos + 1, end - 1);
    if let Some((a, b)) = frame.last_key {
        if cmp_utf16(&buf[a..b], &buf[key.0..key.1]) != core::cmp::Ordering::Less {
            // Out of order, or the same key twice.
            return Err(Error::NotCanonical);
        }
    }
    frame.last_key = Some(key);
    match buf.get(end) {
        Some(b':') => Ok(end + 1),
        Some(b' ' | b'\t' | b'\n' | b'\r') => Err(Error::NotCanonical),
        _ => Err(Error::Syntax),
    }
}

fn scan_literal(buf: &[u8], pos: usize, word: &[u8]) -> Result<usize, Error> {
    if buf[pos..].starts_with(word) {
        Ok(pos + word.len())
    } else {
        Err(Error::Syntax)
    }
}

/// Scans an integer at `pos` and returns the position after it.
fn scan_int(buf: &[u8], mut pos: usize) -> Result<usize, Error> {
    let negative = buf[pos] == b'-';
    if negative {
        pos += 1;
    }
    let start = pos;
    let mut magnitude: u64 = 0;
    while let Some(d @ b'0'..=b'9') = buf.get(pos) {
        magnitude = magnitude
            .checked_mul(10)
            .and_then(|m| m.checked_add((d - b'0') as u64))
            .ok_or(Error::Number)?;
        if magnitude > MAX_SAFE_INTEGER {
            return Err(Error::Number);
        }
        pos += 1;
    }
    if pos == start {
        return Err(Error::Syntax);
    }
    if let Some(b'.' | b'e' | b'E') = buf.get(pos) {
        return Err(Error::Number);
    }
    // No leading zeros ("01"), and no negative zero (JavaScript writes -0 as "0").
    if buf[start] == b'0' && (pos - start > 1 || negative) {
        return Err(Error::NotCanonical);
    }
    Ok(pos)
}

fn hex4(digits: &[u8]) -> Option<u16> {
    if digits.len() != 4 {
        return None;
    }
    let mut v: u16 = 0;
    for &d in digits {
        let n = match d {
            b'0'..=b'9' => d - b'0',
            b'a'..=b'f' => d - b'a' + 10,
            b'A'..=b'F' => d - b'A' + 10,
            _ => return None,
        };
        v = (v << 4) | n as u16;
    }
    Some(v)
}

/// Scans the string whose opening quote is at `pos` and returns the position after its closing
/// quote. Only the escapes `JSON.stringify` produces are accepted:
/// `\"`, `\\`, `\b`, `\f`, `\n`, `\r`, `\t`, `\u00xx` (lowercase) for the other control characters,
/// and `\udxxx` (lowercase) for a surrogate that is not part of a valid pair.
fn scan_string(buf: &[u8], pos: usize) -> Result<usize, Error> {
    let mut i = pos + 1;
    loop {
        match *buf.get(i).ok_or(Error::Syntax)? {
            b'"' => return Ok(i + 1),
            0x00..=0x1f => return Err(Error::Syntax),
            b'\\' => {
                match *buf.get(i + 1).ok_or(Error::Syntax)? {
                    b'"' | b'\\' | b'b' | b'f' | b'n' | b'r' | b't' => i += 2,
                    b'/' => return Err(Error::NotCanonical),
                    b'u' => {
                        let digits = buf.get(i + 2..i + 6).ok_or(Error::Syntax)?;
                        let unit = hex4(digits).ok_or(Error::Syntax)?;
                        if digits.iter().any(|d| d.is_ascii_uppercase()) {
                            return Err(Error::NotCanonical);
                        }
                        match unit {
                            // Control characters that have a short escape must use it.
                            0x08 | 0x09 | 0x0a | 0x0c | 0x0d => return Err(Error::NotCanonical),
                            0x00..=0x1f => {}
                            0xd800..=0xdbff => {
                                // A high surrogate followed by an escaped low surrogate is a
                                // valid pair, which JSON.stringify writes as the character itself.
                                if buf.get(i + 6..i + 8) == Some(b"\\u".as_slice()) {
                                    if let Some(0xdc00..=0xdfff) =
                                        buf.get(i + 8..i + 12).and_then(hex4)
                                    {
                                        return Err(Error::NotCanonical);
                                    }
                                }
                            }
                            0xdc00..=0xdfff => {}
                            // Any other character is written literally.
                            _ => return Err(Error::NotCanonical),
                        }
                        i += 6;
                    }
                    _ => return Err(Error::Syntax),
                }
            }
            _ => i += 1,
        }
    }
}

/// Iterator over the UTF-16 code units of a validated string body (escapes decoded).
struct Utf16<'a> {
    s: &'a [u8],
    pos: usize,
    low: Option<u16>,
}

impl Iterator for Utf16<'_> {
    type Item = u16;

    fn next(&mut self) -> Option<u16> {
        if let Some(low) = self.low.take() {
            return Some(low);
        }
        let b = *self.s.get(self.pos)?;
        if b == b'\\' {
            let e = self.s[self.pos + 1];
            self.pos += 2;
            return Some(match e {
                b'b' => 0x08,
                b'f' => 0x0c,
                b'n' => 0x0a,
                b'r' => 0x0d,
                b't' => 0x09,
                b'u' => {
                    let v = hex4(&self.s[self.pos..self.pos + 4]).unwrap_or(0);
                    self.pos += 4;
                    v
                }
                other => other as u16, // `"` and `\`
            });
        }
        let (len, first) = match b {
            0x00..=0x7f => (1, b as u32),
            0xc0..=0xdf => (2, (b & 0x1f) as u32),
            0xe0..=0xef => (3, (b & 0x0f) as u32),
            _ => (4, (b & 0x07) as u32),
        };
        let mut cp = first;
        for k in 1..len {
            cp = (cp << 6) | (self.s[self.pos + k] & 0x3f) as u32;
        }
        self.pos += len;
        if cp >= 0x10000 {
            let v = cp - 0x10000;
            self.low = Some(0xdc00 | (v & 0x3ff) as u16);
            Some(0xd800 | (v >> 10) as u16)
        } else {
            Some(cp as u16)
        }
    }
}

/// Compares two validated string bodies the way JavaScript compares strings.
fn cmp_utf16(a: &[u8], b: &[u8]) -> core::cmp::Ordering {
    let a = Utf16 {
        s: a,
        pos: 0,
        low: None,
    };
    let b = Utf16 {
        s: b,
        pos: 0,
        low: None,
    };
    a.cmp(b)
}

/// Returns the position just after the value starting at `pos` (validated input only).
pub fn skip_value(buf: &[u8], pos: usize) -> usize {
    let mut i = pos;
    let mut depth = 0usize;
    loop {
        match buf[i] {
            b'"' => {
                i += 1;
                while buf[i] != b'"' {
                    i += if buf[i] == b'\\' { 2 } else { 1 };
                }
                i += 1;
            }
            b'{' | b'[' => {
                depth += 1;
                i += 1;
                continue;
            }
            b'}' | b']' => {
                depth -= 1;
                i += 1;
            }
            b',' | b':' => {
                i += 1;
                continue;
            }
            _ => {
                // Literal or number: runs until a structural character.
                while i < buf.len() && !matches!(buf[i], b',' | b'}' | b']') {
                    i += 1;
                }
            }
        }
        if depth == 0 {
            return i;
        }
    }
}

/// Iterator over the members of a validated object: `(key body, value)`.
#[derive(Clone)]
pub struct Members<'a> {
    buf: &'a [u8],
    pos: usize,
}

/// Iterates over the members of `object` (the raw bytes of a validated JSON object).
pub fn members(object: &[u8]) -> Members<'_> {
    Members {
        buf: object,
        pos: 1,
    }
}

impl<'a> Iterator for Members<'a> {
    type Item = (&'a [u8], Value<'a>);

    fn next(&mut self) -> Option<Self::Item> {
        if self.buf[self.pos] == b'}' {
            return None;
        }
        if self.buf[self.pos] == b',' {
            self.pos += 1;
        }
        let key_end = skip_value(self.buf, self.pos);
        let key = &self.buf[self.pos + 1..key_end - 1];
        let value = Value::at(&self.buf[key_end + 1..]);
        self.pos = key_end + 1 + value.raw.len();
        Some((key, value))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ok(s: &str) {
        assert_eq!(validate(s.as_bytes()), Ok(()), "{s}");
    }
    fn bad(s: &str, e: Error) {
        assert_eq!(validate(s.as_bytes()), Err(e), "{s}");
    }

    #[test]
    fn accepts_canonical() {
        ok("{}");
        ok("[]");
        ok("0");
        ok("-1");
        ok("9007199254740991");
        ok("null");
        ok(r#"{"a":1,"b":[true,false,null,"x",{"c":{}}],"c":"\n\"\\\u001f\ud800é😀"}"#);
        ok(r#"{"":1,"a":2}"#);
        ok(r#"["\ud83d","\ude00\ud83d"]"#);
    }

    #[test]
    fn rejects_whitespace() {
        bad(r#"{"a": 1}"#, Error::NotCanonical);
        bad(r#"{ "a":1}"#, Error::NotCanonical);
        bad(r#"{"a":1} "#, Error::NotCanonical);
        bad(r#"{"a":1 }"#, Error::NotCanonical);
        bad(r#"{"a" :1}"#, Error::NotCanonical);
        bad("[1, 2]", Error::NotCanonical);
        bad("[1 ,2]", Error::NotCanonical);
        bad(" 1", Error::NotCanonical);
        bad("{\"a\":1,\n\"b\":2}", Error::NotCanonical);
    }

    #[test]
    fn rejects_unsorted_and_duplicate_keys() {
        bad(r#"{"b":1,"a":2}"#, Error::NotCanonical);
        bad(r#"{"a":1,"a":2}"#, Error::NotCanonical);
        bad(r#"{"a":1,"\u0061":2}"#, Error::NotCanonical);
        bad(r#"{"x":{"b":1,"a":2}}"#, Error::NotCanonical);
        bad(r#"{"ab":1,"a":2}"#, Error::NotCanonical);
        ok(r#"{"a":1,"ab":2}"#);
        // UTF-16 order, not code point order: U+1F600 (d83d de00) sorts before U+FFFD.
        ok("{\"😀\":1,\"\u{fffd}\":2}");
        bad("{\"\u{fffd}\":1,\"😀\":2}", Error::NotCanonical);
        // Escaped characters compare by their decoded value: "\n" (0x0a) < " " (0x20) < "a".
        ok(r#"{"\n":1," ":2,"a":3}"#);
        bad(r#"{" ":1,"\n":2}"#, Error::NotCanonical);
    }

    #[test]
    fn rejects_non_canonical_strings() {
        bad(r#""\u0041""#, Error::NotCanonical);
        bad(r#""\u000a""#, Error::NotCanonical);
        bad(r#""\u001F""#, Error::NotCanonical);
        bad(r#""\/""#, Error::NotCanonical);
        bad(r#""\ud83d\ude00""#, Error::NotCanonical);
        bad(r#""\x""#, Error::Syntax);
        bad("\"\n\"", Error::Syntax);
        bad(r#""abc"#, Error::Syntax);
        bad(r#""\u00"#, Error::Syntax);
        bad(r#""\"#, Error::Syntax);
        assert_eq!(validate(b"\"\xff\""), Err(Error::Syntax));
        assert_eq!(validate(b"\"\xed\xa0\x80\""), Err(Error::Syntax)); // UTF-8 encoded surrogate
    }

    #[test]
    fn rejects_bad_numbers() {
        bad("1.5", Error::Number);
        bad("1e3", Error::Number);
        bad("1E3", Error::Number);
        bad("9007199254740992", Error::Number);
        bad("99999999999999999999999999", Error::Number);
        bad("01", Error::NotCanonical);
        bad("-0", Error::NotCanonical);
        bad("-", Error::Syntax);
        bad("+1", Error::Syntax);
    }

    #[test]
    fn rejects_malformed() {
        bad("", Error::Syntax);
        bad("{", Error::Syntax);
        bad("[1,]", Error::Syntax);
        bad(r#"{"a":1,}"#, Error::Syntax);
        bad(r#"{"a"}"#, Error::Syntax);
        bad(r#"{a:1}"#, Error::Syntax);
        bad("[1}", Error::Syntax);
        bad(r#"{"a":1]"#, Error::Syntax);
        bad("{}{}", Error::Syntax);
        bad("1 2", Error::NotCanonical);
        bad("tru", Error::Syntax);
        bad("nulll", Error::Syntax);
        bad("[", Error::Syntax);
        bad("]", Error::Syntax);
    }

    #[test]
    fn limits_depth() {
        let mut s = std::string::String::new();
        for _ in 0..MAX_DEPTH {
            s.push('[');
        }
        for _ in 0..MAX_DEPTH {
            s.push(']');
        }
        ok(&s);
        let deeper = std::format!("[{s}]");
        bad(&deeper, Error::TooDeep);
    }

    #[test]
    fn reads_members() {
        let doc = br#"{"args":{"amount":12500000,"to":"wabc"},"list":[1,[2,"]"]],"n":null,"s":"a\"}","t":true}"#;
        assert_eq!(validate(doc), Ok(()));
        let all: std::vec::Vec<_> = members(doc).collect();
        assert_eq!(all.len(), 5);
        assert_eq!(all[0].0, b"args");
        assert_eq!(all[0].1.kind, Kind::Object);
        assert_eq!(all[0].1.raw, br#"{"amount":12500000,"to":"wabc"}"#);
        let inner: std::vec::Vec<_> = members(all[0].1.raw).collect();
        assert_eq!(inner[0].1.uint(), Some(12500000));
        assert_eq!(inner[1].1.plain_str(), Some("wabc"));
        assert_eq!(all[1].1.raw, br#"[1,[2,"]"]]"#);
        assert_eq!(all[2].1.kind, Kind::Null);
        assert_eq!(all[3].1.raw, br#""a\"}""#);
        assert_eq!(all[3].1.plain_str(), None);
        assert_eq!(all[4].1.boolean(), Some(true));
        assert_eq!(members(b"{}").count(), 0);
    }
}

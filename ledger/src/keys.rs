//! Key derivation and addresses.
//!
//! A webchain account `n` is the SLIP-0010 Ed25519 key at `m/44'/7765'/n'/0'` (see `root/hd.js`
//! in the webchain repository), and its address is `w` followed by the lowercase hex of the
//! 32-byte public key.

use crate::tx::ADDRESS_LEN;
use crate::ui;
use crate::AppSW;
use ledger_device_sdk::ecc::{ECPrivateKey, Ed25519};
use ledger_device_sdk::io::{Command, CommandResponse};

const HARDENED: u32 = 0x8000_0000;
/// Registered nowhere: the coin type chosen by webchain. Must match `path` in `Cargo.toml`,
/// which the OS enforces.
const COIN_TYPE: u32 = 7765;

pub const PUBLIC_KEY_LEN: usize = 32;

/// Reads the account number sent by the host: 4 bytes, big-endian, without the hardened bit.
pub fn parse_account(data: &[u8]) -> Result<u32, AppSW> {
    let bytes: [u8; 4] = data.try_into().map_err(|_| AppSW::WrongLength)?;
    let account = u32::from_be_bytes(bytes);
    if account >= HARDENED {
        return Err(AppSW::InvalidData);
    }
    Ok(account)
}

/// Derives the private key of an account. The key is wiped when dropped.
pub fn derive(account: u32) -> ECPrivateKey<32, 'E'> {
    let path = [
        44 | HARDENED,
        COIN_TYPE | HARDENED,
        account | HARDENED,
        HARDENED,
    ];
    Ed25519::derive_from_path_slip10(&path)
}

/// The 32-byte Ed25519 public key (RFC 8032 encoding) of `key`.
pub fn public_key(key: &ECPrivateKey<32, 'E'>) -> Result<[u8; PUBLIC_KEY_LEN], AppSW> {
    // The OS returns the point uncompressed: 0x04, X and Y, both big-endian.
    let point = key.public_key().map_err(|_| AppSW::CryptoFail)?.pubkey;
    let (x, y) = (&point[1..33], &point[33..65]);
    // RFC 8032: Y little-endian, with the parity of X in the top bit.
    let mut out = [0u8; PUBLIC_KEY_LEN];
    for (o, b) in out.iter_mut().zip(y.iter().rev()) {
        *o = *b;
    }
    out[31] |= (x[31] & 1) << 7;
    Ok(out)
}

/// The webchain address of a public key, as ASCII bytes.
pub fn address(public_key: &[u8; PUBLIC_KEY_LEN]) -> [u8; ADDRESS_LEN] {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut out = [0u8; ADDRESS_LEN];
    out[0] = b'w';
    for (i, b) in public_key.iter().enumerate() {
        out[1 + 2 * i] = HEX[(b >> 4) as usize];
        out[2 + 2 * i] = HEX[(b & 0x0f) as usize];
    }
    out
}

/// GET_ADDRESS: returns the public key of an account, after showing its address when asked.
pub fn handle_get_address(
    command: Command<'_>,
    display: bool,
) -> Result<CommandResponse<'_>, AppSW> {
    let account = parse_account(command.get_data())?;
    let public_key = public_key(&derive(account))?;

    let comm = command.into_comm();
    if display {
        let address = address(&public_key);
        let address = core::str::from_utf8(&address).map_err(|_| AppSW::Internal)?;
        if !ui::review_address(comm, address) {
            return Err(AppSW::Deny);
        }
    }
    let mut response = comm.begin_response();
    response.append(&public_key)?;
    Ok(response)
}

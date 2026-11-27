//! SIGN: receives a message in chunks, reviews it with the user and signs it.

use crate::keys;
use crate::tx::Tx;
use crate::ui;
use crate::AppSW;
use ledger_device_sdk::io::{Command, CommandResponse};

/// Longest message that can be signed, in bytes.
///
/// Pure Ed25519 needs the whole message at once, so it is kept in RAM. The Nano S Plus gives an
/// app 40 KB for everything: with this buffer and the 8 KB heap, about 15 KB are left for the
/// stack, four times the deepest use measured (see "Limits" in README.md).
pub const MAX_MESSAGE_LEN: usize = 16384;

/// The message being received. A static rather than a field of [`SignContext`], so that the
/// linker accounts for it and it can never be copied through the stack.
static mut MESSAGE: [u8; MAX_MESSAGE_LEN] = [0; MAX_MESSAGE_LEN];

/// State kept between the chunks of one SIGN command.
pub struct SignContext {
    message: &'static mut [u8; MAX_MESSAGE_LEN],
    len: usize,
    /// Account asked to sign; `None` when no message is being received.
    account: Option<u32>,
    /// Set when the user was shown a review, so that the main loop displays its outcome.
    reviewed: bool,
}

impl SignContext {
    /// Creates the only context of the app.
    ///
    /// # Safety
    /// Must be called at most once: the context owns the static message buffer.
    pub unsafe fn new() -> SignContext {
        SignContext {
            // SAFETY: the app is single-threaded and, per this function's contract, no other
            // reference to the buffer exists.
            #[allow(clippy::deref_addrof)]
            message: unsafe { &mut *(&raw mut MESSAGE) },
            len: 0,
            account: None,
            reviewed: false,
        }
    }

    /// Forgets the message being received.
    pub fn clear(&mut self) {
        self.len = 0;
        self.account = None;
    }

    /// Whether a review was shown since the last call.
    pub fn take_reviewed(&mut self) -> bool {
        core::mem::replace(&mut self.reviewed, false)
    }

    fn append(&mut self, data: &[u8]) -> Result<(), AppSW> {
        let end = self.len + data.len();
        if end > MAX_MESSAGE_LEN {
            return Err(AppSW::WrongLength);
        }
        self.message[self.len..end].copy_from_slice(data);
        self.len = end;
        Ok(())
    }
}

pub fn handle_sign<'a>(
    command: Command<'a>,
    first: bool,
    more: bool,
    ctx: &mut SignContext,
) -> Result<CommandResponse<'a>, AppSW> {
    let result = receive_and_sign(command, first, more, ctx);
    // The state only survives between the chunks of a message that is still arriving.
    if result.is_err() || !more {
        ctx.clear();
    }
    result
}

fn receive_and_sign<'a>(
    command: Command<'a>,
    first: bool,
    more: bool,
    ctx: &mut SignContext,
) -> Result<CommandResponse<'a>, AppSW> {
    let data = command.get_data();
    if first {
        // A first chunk always starts a new message, discarding any unfinished one.
        ctx.clear();
        ctx.reviewed = false;
        if data.len() < 4 {
            return Err(AppSW::WrongLength);
        }
        let account = keys::parse_account(&data[..4])?;
        ctx.append(&data[4..])?;
        ctx.account = Some(account);
    } else {
        if ctx.account.is_none() {
            return Err(AppSW::BadState);
        }
        ctx.append(data)?;
    }
    if more {
        return Ok(command.into_response());
    }

    let account = ctx.account.ok_or(AppSW::BadState)?;
    let message = &ctx.message[..ctx.len];

    // The key is derived first: the operation is only valid if it is sent by this account.
    let key = keys::derive(account);
    let address = keys::address(&keys::public_key(&key)?);
    let tx = Tx::parse(message, &address).map_err(|_| AppSW::InvalidData)?;

    let comm = command.into_comm();
    ctx.reviewed = true;
    let address = core::str::from_utf8(&address).map_err(|_| AppSW::Internal)?;
    if !ui::review_tx(comm, &tx, message, address)? {
        return Err(AppSW::Deny);
    }

    // Pure Ed25519 over the exact bytes that were parsed and reviewed.
    let (signature, len) = key.sign(message).map_err(|_| AppSW::CryptoFail)?;
    if len as usize != signature.len() {
        return Err(AppSW::CryptoFail);
    }
    let mut response = comm.begin_response();
    response.append(&signature)?;
    Ok(response)
}

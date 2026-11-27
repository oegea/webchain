/*****************************************************************************
 *   Webchain app for Ledger devices (unofficial).
 *   Based on Ledger App Boilerplate Rust, (c) 2023 Ledger SAS.
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 *****************************************************************************/

//! APDU dispatch. The wire protocol is specified in `PROTOCOL.md`; keep both in sync.

#![no_std]
#![no_main]

mod json;
mod keys;
mod sign;
mod tx;
mod ui;

use ledger_device_sdk::io::{self, init_comm, ApduHeader, Command, Reply};
use ledger_device_sdk::nbgl::{NbglReviewStatus, StatusType};
use sign::SignContext;

ledger_device_sdk::set_panic!(ledger_device_sdk::exiting_panic);

// Required for String and format-free text building in the review.
extern crate alloc;

ledger_device_sdk::define_comm!(COMM);

const CLA: u8 = 0xe0;
const INS_GET_VERSION: u8 = 0x01;
const INS_GET_ADDRESS: u8 = 0x02;
const INS_SIGN: u8 = 0x03;

/// SIGN, P1: first chunk (starts with the account number).
const P1_FIRST: u8 = 0x00;
/// SIGN, P1: any following chunk.
const P1_NEXT: u8 = 0x80;
/// SIGN, P2: this is the last chunk.
const P2_LAST: u8 = 0x00;
/// SIGN, P2: more chunks follow.
const P2_MORE: u8 = 0x80;

/// Status words returned to the host.
#[repr(u16)]
#[derive(Clone, Copy, PartialEq)]
pub enum AppSW {
    /// Wrong data length, or message longer than [`sign::MAX_MESSAGE_LEN`].
    WrongLength = 0x6700,
    /// Rejected by the user on the device.
    Deny = 0x6985,
    /// Invalid data: account out of range, malformed or non-canonical JSON, not a webchain
    /// operation, `from` that is not the signing account, operation of the `root` service that
    /// has no readable review, does not fit it or cannot be displayed.
    InvalidData = 0x6A80,
    WrongP1P2 = 0x6A86,
    InsNotSupported = 0x6D00,
    ClaNotSupported = 0x6E00,
    /// Communication or internal error.
    Internal = 0x6F00,
    /// SIGN continuation chunk received while no message was being sent.
    BadState = 0xB007,
    /// The secure element failed to derive a key or to sign.
    CryptoFail = 0xB008,
    Ok = 0x9000,
}

impl From<AppSW> for Reply {
    fn from(sw: AppSW) -> Reply {
        Reply(sw as u16)
    }
}

impl From<io::CommError> for AppSW {
    fn from(_e: io::CommError) -> Self {
        AppSW::Internal
    }
}

/// Commands, decoded from INS, P1 and P2.
#[derive(Debug)]
pub enum Instruction {
    GetVersion,
    GetAddress { display: bool },
    Sign { first: bool, more: bool },
}

impl TryFrom<ApduHeader> for Instruction {
    type Error = AppSW;

    /// All CLA/INS/P1/P2 validation lives here. The class is checked by the app and not by the
    /// SDK (`Comm::set_expected_cla`), so that a command of another class is refused through
    /// the same path as any other and also discards a message being received.
    fn try_from(value: ApduHeader) -> Result<Self, Self::Error> {
        if value.cla != CLA {
            return Err(AppSW::ClaNotSupported);
        }
        match (value.ins, value.p1, value.p2) {
            (INS_GET_VERSION, 0, 0) => Ok(Instruction::GetVersion),
            (INS_GET_ADDRESS, 0 | 1, 0) => Ok(Instruction::GetAddress {
                display: value.p1 == 1,
            }),
            (INS_SIGN, P1_FIRST | P1_NEXT, P2_LAST | P2_MORE) => Ok(Instruction::Sign {
                first: value.p1 == P1_FIRST,
                more: value.p2 == P2_MORE,
            }),
            (INS_GET_VERSION | INS_GET_ADDRESS | INS_SIGN, _, _) => Err(AppSW::WrongP1P2),
            (_, _, _) => Err(AppSW::InsNotSupported),
        }
    }
}

#[no_mangle]
extern "C" fn sample_main(_arg0: u32) {
    let comm = init_comm(&COMM);

    // SAFETY: called once, here.
    let mut ctx = unsafe { SignContext::new() };
    let mut home = ui::home();
    home.show_and_return();

    loop {
        let command = comm.next_command();
        let decoded = command.decode::<Instruction>();
        // Any rejected command ends a pending SIGN: no later chunk can be appended to, or signed
        // with, what was sent before the error. This covers every command the SDK hands over.
        // It answers two kinds by itself, which therefore leave a pending SIGN untouched: system
        // commands (class 0xB0) and APDUs whose length is malformed (see PROTOCOL.md).
        let Ok(ins) = decoded else {
            ctx.clear();
            let _ = comm.send(&[], decoded.unwrap_err());
            continue;
        };

        let status = match handle_apdu(command, &ins, &mut ctx) {
            Ok(reply) => {
                let _ = reply.send(AppSW::Ok);
                AppSW::Ok
            }
            Err(sw) => {
                ctx.clear();
                let _ = comm.send(&[], sw);
                sw
            }
        };

        // After a review (accepted or rejected), show the outcome and go back to the home screen.
        let reviewed = match ins {
            Instruction::GetAddress { display: true } => Some(StatusType::Address),
            Instruction::Sign { .. } if ctx.take_reviewed() => Some(StatusType::Transaction),
            _ => None,
        };
        if let (Some(status_type), AppSW::Ok | AppSW::Deny) = (reviewed, status) {
            NbglReviewStatus::new()
                .status_type(status_type)
                .show(comm, status == AppSW::Ok);
            home.show_and_return();
        }
    }
}

fn handle_apdu<'a>(
    command: Command<'a>,
    ins: &Instruction,
    ctx: &mut SignContext,
) -> Result<io::CommandResponse<'a>, AppSW> {
    match ins {
        Instruction::GetVersion => {
            // Any other command abandons a message being sent for signature.
            ctx.clear();
            let mut response = command.into_response();
            response.append(&[
                parse_u8(env!("CARGO_PKG_VERSION_MAJOR")),
                parse_u8(env!("CARGO_PKG_VERSION_MINOR")),
                parse_u8(env!("CARGO_PKG_VERSION_PATCH")),
            ])?;
            Ok(response)
        }
        Instruction::GetAddress { display } => {
            ctx.clear();
            keys::handle_get_address(command, *display)
        }
        Instruction::Sign { first, more } => sign::handle_sign(command, *first, *more, ctx),
    }
}

/// Parses a decimal version component at compile time.
const fn parse_u8(s: &str) -> u8 {
    let bytes = s.as_bytes();
    let mut n: u32 = 0;
    let mut i = 0;
    while i < bytes.len() {
        assert!(bytes[i].is_ascii_digit());
        n = n * 10 + (bytes[i] - b'0') as u32;
        i += 1;
    }
    assert!(n <= 255, "version components must fit in one byte");
    n as u8
}

//! Screens: home, address verification and operation review.

use crate::tx::{Sink, Tx};
use crate::AppSW;
use alloc::string::String;
use ledger_device_sdk::hash::{sha2::Sha2_256, HashInit};
use ledger_device_sdk::include_gif;
use ledger_device_sdk::io::Comm;
use ledger_device_sdk::nbgl::{
    Field, NbglAddressReview, NbglGlyph, NbglHomeAndSettings, NbglStreamingReview, TransactionType,
};

const ICON: NbglGlyph = NbglGlyph::from_include(include_gif!("icons/webchain_14x14.gif", NBGL));
const HOME_ICON: NbglGlyph =
    NbglGlyph::from_include(include_gif!("glyphs/home_nano_nbgl.png", NBGL));

pub fn home() -> NbglHomeAndSettings {
    NbglHomeAndSettings::new().glyph(&HOME_ICON).infos(
        "Webchain",
        env!("CARGO_PKG_VERSION"),
        "webchain (unofficial)",
    )
}

/// Shows an address for verification. Returns whether the user confirmed it.
pub fn review_address(comm: &mut Comm, address: &str) -> bool {
    NbglAddressReview::new()
        .glyph(&ICON)
        .review_title("Verify Webchain address")
        .show(comm, address)
}

/// Feeds the screens of a review to NBGL one at a time, so that operations of any length are
/// displayed without holding all their text in memory twice.
struct Screens<'a> {
    review: &'a NbglStreamingReview,
    comm: &'a mut Comm,
}

impl Sink for Screens<'_> {
    fn field(&mut self, name: &str, value: &str) -> bool {
        let fields = [Field { name, value }];
        // `continue_review` and not `next`: the latter always offers the user to skip the rest of
        // the review, and nothing that is signed may be skipped.
        #[allow(deprecated)]
        self.review.continue_review(self.comm, &fields)
    }
}

fn sha256_hex(message: &[u8]) -> Result<String, AppSW> {
    let mut digest = [0u8; 32];
    Sha2_256::new()
        .hash(message, &mut digest)
        .map_err(|_| AppSW::CryptoFail)?;
    let mut hex = String::with_capacity(64);
    for b in digest {
        hex.push(char::from_digit((b >> 4) as u32, 16).unwrap_or('?'));
        hex.push(char::from_digit((b & 0x0f) as u32, 16).unwrap_or('?'));
    }
    Ok(hex)
}

/// Reviews an operation with the user. Returns whether it was approved.
///
/// Everything that is signed is displayed. When some of it cannot be (text that is not printable
/// ASCII), the review starts with the device's blind-signing warning, shows the SHA-256 of the
/// message and asks to accept the risk. That only happens for third-party apps: an operation
/// of the `root` service is shown in full (its free text simplified) or refused by `Tx::parse`.
pub fn review_tx(
    comm: &mut Comm,
    tx: &Tx,
    message: &[u8],
    own_address: &str,
) -> Result<bool, AppSW> {
    let blind = !tx.is_displayable();
    let digest = if blind {
        sha256_hex(message)?
    } else {
        String::new()
    };

    let mut review = NbglStreamingReview::new()
        .glyph(&ICON)
        .tx_type(TransactionType::Operation);
    if blind {
        review = review.blind();
    }
    if !review.start(comm, "Review operation", None) {
        return Ok(false);
    }
    let mut screens = Screens {
        review: &review,
        comm,
    };
    if !tx.describe(own_address, &digest, &mut screens) {
        return Ok(false);
    }
    Ok(review.finish(comm, "Sign operation"))
}

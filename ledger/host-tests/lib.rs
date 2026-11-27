//! Host-side unit tests for the parts of the app that do not depend on the Ledger SDK: the
//! canonical JSON validator (`src/json.rs`) and the review rules (`src/tx.rs`).
//!
//! Run with `./test.sh` (which does it inside the Ledger Docker image), or directly:
//! `rustc --edition 2021 --test host-tests/lib.rs -o target/host-tests && target/host-tests`.

extern crate alloc;

#[path = "../src/json.rs"]
mod json;
#[path = "../src/tx.rs"]
mod tx;

#[cfg(test)]
mod tests {
    use crate::json;
    use crate::tx::*;

    const ME: &str = "w1111111111111111111111111111111111111111111111111111111111111111";
    const OTHER: &str = "w2222222222222222222222222222222222222222222222222222222222222222";
    const NODE: &str = "w3333333333333333333333333333333333333333333333333333333333333333";

    struct Screens(Vec<(String, String)>);
    impl Sink for Screens {
        fn field(&mut self, name: &str, value: &str) -> bool {
            assert!(value.len() <= MAX_FIELD_LEN);
            self.0.push((name.into(), value.into()));
            true
        }
    }

    fn me() -> [u8; ADDRESS_LEN] {
        ME.as_bytes().try_into().unwrap()
    }

    /// Canonical body of an operation sent by `ME` on chain `webchain-test`.
    fn body(service: &str, method: &str, args: &str, value: Option<u64>) -> String {
        let value = value
            .map(|v| format!(r#","value":{v}"#))
            .unwrap_or_default();
        format!(
            r#"{{"args":{args},"chain":"webchain-test","from":"{ME}","method":"{method}","nonce":7,"service":"{service}"{value}}}"#
        )
    }

    fn screens(msg: &str) -> Vec<(String, String)> {
        let tx = Tx::parse(msg.as_bytes(), &me()).unwrap();
        let mut s = Screens(Vec::new());
        assert!(tx.describe(ME, "DIGEST", &mut s));
        s.0
    }

    /// The message is refused by the single gate, `Tx::parse`: nothing is displayed or signed.
    fn refused(msg: &str) {
        assert_eq!(
            Tx::parse(msg.as_bytes(), &me()).unwrap_err(),
            TxError::Unreviewable,
            "{msg}"
        );
    }

    fn pairs(list: &[(&str, &str)]) -> Vec<(String, String)> {
        list.iter()
            .map(|(a, b)| (a.to_string(), b.to_string()))
            .collect()
    }

    #[test]
    fn amounts() {
        assert_eq!(format_amount(12_500_000), "12.5");
        assert_eq!(format_amount(1), "0.000001");
        assert_eq!(format_amount(1_000_000), "1");
        assert_eq!(format_amount(0), "0");
        assert_eq!(format_amount(123_456_789), "123.456789");
        assert_eq!(format_amount(100), "0.0001");
        assert_eq!(format_amount(9_007_199_254_740_991), "9007199254.740991");
        assert_eq!(format_amount(u64::MAX), "18446744073709.551615");
    }

    #[test]
    fn transfer() {
        let msg = body(
            "root",
            "transfer",
            &format!(r#"{{"amount":12500000,"to":"{OTHER}"}}"#),
            None,
        );
        assert_eq!(
            screens(&msg),
            pairs(&[
                ("Network", "webchain-test"),
                ("Operation", "Send"),
                ("To", OTHER),
                ("Amount", "12.5"),
                ("Nonce", "7"),
            ])
        );
    }

    #[test]
    fn grant_conditions() {
        let msg = body(
            "root",
            "grant",
            &format!(
                r#"{{"amount":250000000,"days":30,"node":"{NODE}","stake":true,"to":"{OTHER}"}}"#
            ),
            None,
        );
        assert_eq!(
            screens(&msg),
            pairs(&[
                ("Network", "webchain-test"),
                ("Operation", "Grant with lock"),
                ("To", OTHER),
                ("Amount", "250"),
                ("Locked days", "30"),
                ("Condition", &format!("must stay staked on {NODE}")),
                ("Nonce", "7"),
            ])
        );
        let msg = body(
            "root",
            "grant",
            &format!(r#"{{"amount":250000000,"days":30,"to":"{OTHER}"}}"#),
            None,
        );
        assert_eq!(
            screens(&msg)[5],
            ("Condition".into(), "non-transferable".into())
        );
        let msg = body(
            "root",
            "grant",
            &format!(r#"{{"amount":250000000,"days":30,"stake":false,"to":"{OTHER}"}}"#),
            None,
        );
        assert_eq!(
            screens(&msg)[5],
            ("Condition".into(), "non-transferable".into())
        );
        // A node without stake:true (or stake:true without node) is not a known shape: refused.
        for args in [
            format!(r#"{{"amount":250000000,"days":30,"node":"{NODE}","to":"{OTHER}"}}"#),
            format!(
                r#"{{"amount":250000000,"days":30,"node":"{NODE}","stake":false,"to":"{OTHER}"}}"#
            ),
            format!(r#"{{"amount":250000000,"days":30,"stake":true,"to":"{OTHER}"}}"#),
        ] {
            refused(&body("root", "grant", &args, None));
        }
    }

    #[test]
    fn stake_vote_and_empty_args() {
        let s = screens(&body(
            "root",
            "stake",
            &format!(r#"{{"amount":5000000,"node":"{NODE}"}}"#),
            None,
        ));
        assert_eq!(
            s[1..4],
            pairs(&[("Operation", "Stake"), ("Node", NODE), ("Amount", "5")])
        );
        let s = screens(&body("root", "unstake", r#"{"amount":5000000}"#, None));
        assert_eq!(
            s[1..4],
            pairs(&[("Operation", "Unstake"), ("Own node", ME), ("Amount", "5")])
        );
        let s = screens(&body("root", "vote", r#"{"id":12,"yes":false}"#, None));
        assert_eq!(
            s[1..4],
            pairs(&[("Operation", "Vote"), ("Proposal", "12"), ("Vote", "No")])
        );
        let s = screens(&body("root", "vote", r#"{"id":12,"yes":true}"#, None));
        assert_eq!(s[3], ("Vote".into(), "Yes".into()));
        let s = screens(&body("root", "withdraw", "{}", None));
        assert_eq!(
            s,
            pairs(&[
                ("Network", "webchain-test"),
                ("Operation", "Withdraw unstaked"),
                ("Nonce", "7")
            ])
        );
        let s = screens(&body(
            "root",
            "propose",
            r#"{"data":{"minStake":5},"kind":"params"}"#,
            None,
        ));
        assert_eq!(
            s[1..4],
            pairs(&[
                ("Operation", "Propose"),
                ("Type", "params"),
                ("Data", r#"{"minStake":5}"#)
            ])
        );
        // Raw data is shown as its JSON text, `null` included ("None" is only for optional text).
        let s = screens(&body(
            "root",
            "propose",
            r#"{"data":null,"kind":"halt"}"#,
            None,
        ));
        assert_eq!(s[3], ("Data".into(), "null".into()));
        let s = screens(&body("root", "statement", r#"{"text":null}"#, None));
        assert_eq!(s[2], ("Text".into(), "None".into()));
    }

    #[test]
    fn a_known_root_operation_that_does_not_fit_its_readable_review_is_refused() {
        // An extra argument, a wrong type, or a missing one: never shown raw, never signed.
        for args in [
            format!(r#"{{"amount":1,"memo":"x","to":"{OTHER}"}}"#),
            format!(r#"{{"amount":"1","to":"{OTHER}"}}"#),
            format!(r#"{{"amount":0,"to":"{OTHER}"}}"#),
            format!(r#"{{"amount":-5,"to":"{OTHER}"}}"#),
            r#"{"amount":1,"to":"w123"}"#.to_string(),
            format!(r#"{{"to":"{OTHER}"}}"#),
            "{}".to_string(),
            "[]".to_string(),
            "null".to_string(),
        ] {
            refused(&body("root", "transfer", &args, None));
        }
        // "vote" needs a real boolean.
        refused(&body("root", "vote", r#"{"id":12,"yes":1}"#, None));
        // "restake" without an amount (the rules of the network take it as "everything").
        refused(&body(
            "root",
            "restake",
            &format!(r#"{{"from":"{NODE}","to":"{OTHER}"}}"#),
            None,
        ));
        // An attached payment (the network refuses it on root anyway).
        let transfer = format!(r#"{{"amount":1,"to":"{OTHER}"}}"#);
        refused(&body("root", "transfer", &transfer, Some(5)));
        // A string written with an escape is not the plain text a readable review shows.
        refused(&body(
            "root",
            "propose",
            r#"{"data":1,"kind":"a\tb"}"#,
            None,
        ));
    }

    /// Attack round 15A, finding H1: the rules of the network ignore arguments they do not know,
    /// so an inert argument used to let whoever built the message choose its presentation.
    #[test]
    fn the_same_transfer_cannot_be_downgraded_to_a_raw_or_blind_review() {
        let transfer = |extra: &str| {
            body(
                "root",
                "transfer",
                &format!(r#"{{{extra}"amount":5000000000,"to":"{OTHER}"}}"#),
                None,
            )
        };
        // Case A: the plain transfer has its readable review.
        assert_eq!(
            screens(&transfer(""))[1..4],
            pairs(&[("Operation", "Send"), ("To", OTHER), ("Amount", "5000")])
        );
        // Case B: an empty "memo" used to give the raw review (amount in millionths, split).
        refused(&body(
            "root",
            "transfer",
            &format!(r#"{{"amount":5000000000,"memo":"","to":"{OTHER}"}}"#),
            None,
        ));
        // Case C: one accented letter used to give blind signing.
        refused(&body(
            "root",
            "transfer",
            &format!(r#"{{"amount":5000000000,"memo":"é","to":"{OTHER}"}}"#),
            None,
        ));
        // Case D: padding used to push the destination 87 screens away.
        let padding = "Gracias por tu compra. ".repeat(170);
        refused(&body(
            "root",
            "transfer",
            &format!(r#"{{"amount":5000000000,"memo":"{padding}","to":"{OTHER}"}}"#),
            None,
        ));
        // t2b: padding sized to split the amount between two differently titled screens.
        refused(&transfer(&format!(r#""a":"{}","#, "-".repeat(219))));
    }

    #[test]
    fn a_known_root_operation_that_cannot_be_displayed_is_refused_not_signed_blind() {
        for (method, args) in [
            ("statement", r#"{"text":"declaración del nodo"}"#),
            ("name_rent", r#"{"days":30,"name":"cançó"}"#),
            ("domain_rent", r#"{"days":30,"domain":"año.example"}"#),
            ("deploy", r#"{"codeHash":"ab12","service":"señal","size":1}"#),
            ("propose", r#"{"data":{"text":"€"},"kind":"params"}"#),
            ("propose", r#"{"data":1,"kind":"parámetros"}"#),
        ] {
            refused(&body("root", method, args, None));
        }
        // A network name that cannot be displayed: same rule.
        let msg = body("root", "withdraw", "{}", None).replace("webchain-test", "red-ñ");
        refused(&msg);
        let msg = body("root", "withdraw", "{}", None).replace("webchain-test", "");
        refused(&msg);
    }

    #[test]
    fn root_methods_without_a_readable_review_keep_the_raw_and_blind_reviews() {
        let args = r#"{"name":"shop","target":null}"#;
        assert_eq!(
            screens(&body("root", "name_point", args, None)),
            pairs(&[
                ("Network", "webchain-test"),
                ("Service", "root"),
                ("Method", "name_point"),
                ("Args (raw)", args),
                ("Nonce", "7"),
            ])
        );
        let msg = body("root", "name_point", r#"{"name":"cançó"}"#, None);
        let tx = Tx::parse(msg.as_bytes(), &me()).unwrap();
        assert!(!tx.is_displayable());
        assert_eq!(screens(&msg).last().unwrap().0, "SHA-256");
    }

    #[test]
    fn third_party_app_with_payment() {
        let args = r#"{"item":"sword","qty":2}"#;
        let s = screens(&body(
            "s0123456789abcdef01234567",
            "buy",
            args,
            Some(3_250_000),
        ));
        assert_eq!(
            s,
            pairs(&[
                ("Network", "webchain-test"),
                ("Service", "s0123456789abcdef01234567"),
                ("Method", "buy"),
                ("PAYMENT", "3.25"),
                ("Args (raw)", args),
                ("Nonce", "7"),
            ])
        );
        // A method called like a root one on another service gets no readable review.
        let args = format!(r#"{{"amount":1,"to":"{OTHER}"}}"#);
        let s = screens(&body("s0123456789abcdef01234567", "transfer", &args, None));
        assert_eq!(s[1].0, "Service");
        // A root method without a readable review shows its payment like any other service.
        let s = screens(&body("root", "name_point", "{}", Some(5)));
        assert_eq!(s[1].0, "Service");
        assert_eq!(s[3], ("PAYMENT".into(), "0.000005".into()));
    }

    #[test]
    fn long_values_are_split_not_truncated() {
        let text = "x".repeat(MAX_FIELD_LEN * 2 + 10);
        let args = format!(r#"{{"note":"{text}"}}"#);
        let s = screens(&body("s0123456789abcdef01234567", "post", &args, None));
        let parts: Vec<_> = s
            .iter()
            .filter(|(n, _)| n.ends_with("Args (raw)"))
            .collect();
        assert_eq!(parts.len(), 3);
        // The part number comes first, where the device never cuts a long title.
        assert_eq!(parts[0].0, "1/3 Args (raw)");
        assert_eq!(parts[1].0, "2/3 Args (raw)");
        assert_eq!(parts[2].0, "3/3 Args (raw)");
        let joined: String = parts.iter().map(|(_, v)| v.as_str()).collect();
        assert_eq!(joined, args);
    }

    #[test]
    fn escapes_are_shown_raw_and_non_ascii_is_blind() {
        // Escapes in arguments: displayable, shown exactly as signed.
        let args = r#"{"note":"a\nb\"c"}"#;
        let msg = body("s0123456789abcdef01234567", "post", args, None);
        let tx = Tx::parse(msg.as_bytes(), &me()).unwrap();
        assert!(tx.is_displayable());
        assert_eq!(screens(&msg)[3], ("Args (raw)".into(), args.into()));

        // Non-ASCII text cannot be displayed: blind signing with the message digest.
        let msg = body(
            "s0123456789abcdef01234567",
            "statement",
            r#"{"text":"declaración del nodo"}"#,
            None,
        );
        let tx = Tx::parse(msg.as_bytes(), &me()).unwrap();
        assert!(!tx.is_displayable());
        assert_eq!(
            screens(&msg),
            pairs(&[
                ("Network", "webchain-test"),
                ("Service", "s0123456789abcdef01234567"),
                ("Method", "statement"),
                ("Args (raw)", "(cannot be displayed)"),
                ("Nonce", "7"),
                ("SHA-256", "DIGEST"),
            ])
        );
        // A method name with an escape or non-ASCII character is not displayable either.
        for method in ["tr\\u0000ansfer", "enviá", ""] {
            let msg = body("root", method, "{}", Some(9));
            let tx = Tx::parse(msg.as_bytes(), &me()).unwrap();
            assert!(!tx.is_displayable(), "{method}");
            let s = screens(&msg);
            assert_eq!(s[2], ("Method".into(), "(cannot be displayed)".into()));
            assert_eq!(s[3], ("PAYMENT".into(), "0.000009".into()));
            assert_eq!(s.last().unwrap().0, "SHA-256");
        }
    }

    #[test]
    fn rejects_wrong_sender_and_shapes() {
        let good = body("root", "withdraw", "{}", None);
        assert!(Tx::parse(good.as_bytes(), &me()).is_ok());
        let other: [u8; ADDRESS_LEN] = OTHER.as_bytes().try_into().unwrap();
        assert_eq!(
            Tx::parse(good.as_bytes(), &other).unwrap_err(),
            TxError::WrongSender
        );

        let shape = |msg: &str| {
            assert_eq!(
                Tx::parse(msg.as_bytes(), &me()).unwrap_err(),
                TxError::Shape,
                "{msg}"
            )
        };
        // Missing fields.
        shape(&format!(
            r#"{{"args":{{}},"chain":"c","from":"{ME}","method":"m","nonce":1}}"#
        ));
        shape(&format!(
            r#"{{"chain":"c","from":"{ME}","method":"m","nonce":1,"service":"root"}}"#
        ));
        shape(&format!(
            r#"{{"args":{{}},"chain":"c","method":"m","nonce":1,"service":"root"}}"#
        ));
        // Unknown field.
        shape(&format!(
            r#"{{"args":{{}},"chain":"c","extra":1,"from":"{ME}","method":"m","nonce":1,"service":"root"}}"#
        ));
        // Wrong types.
        shape(&format!(
            r#"{{"args":{{}},"chain":1,"from":"{ME}","method":"m","nonce":1,"service":"root"}}"#
        ));
        shape(&format!(
            r#"{{"args":{{}},"chain":"c","from":"{ME}","method":"m","nonce":"1","service":"root"}}"#
        ));
        shape(&format!(
            r#"{{"args":{{}},"chain":"c","from":"{ME}","method":"m","nonce":-1,"service":"root"}}"#
        ));
        shape(&format!(
            r#"{{"args":{{}},"chain":"c","from":"{ME}","method":"m","nonce":1,"service":"root","value":0}}"#
        ));
        shape(&format!(
            r#"{{"args":{{}},"chain":"c","from":"{ME}","method":"m","nonce":1,"service":"root","value":"5"}}"#
        ));
        // Not an object at all.
        shape("[]");
        shape("1");
        // The sender written with an escape is not the sender.
        let escaped = good.replace(
            &format!(r#""from":"{ME}""#),
            &format!(r#""from":"{}\n""#, &ME[..64]),
        );
        assert_eq!(
            Tx::parse(escaped.as_bytes(), &me()).unwrap_err(),
            TxError::WrongSender
        );

        // Non-canonical JSON.
        let spaced = good.replace(r#""nonce":7"#, r#""nonce": 7"#);
        assert_eq!(
            Tx::parse(spaced.as_bytes(), &me()).unwrap_err(),
            TxError::Json(json::Error::NotCanonical)
        );
        let unsorted = format!(
            r#"{{"chain":"c","args":{{}},"from":"{ME}","method":"m","nonce":1,"service":"root"}}"#
        );
        assert_eq!(
            Tx::parse(unsorted.as_bytes(), &me()).unwrap_err(),
            TxError::Json(json::Error::NotCanonical)
        );
        let duplicate = format!(
            r#"{{"args":{{}},"chain":"c","from":"{ME}","from":"{ME}","method":"m","nonce":1,"service":"root"}}"#
        );
        assert_eq!(
            Tx::parse(duplicate.as_bytes(), &me()).unwrap_err(),
            TxError::Json(json::Error::NotCanonical)
        );
    }

    #[test]
    fn every_known_operation_has_a_readable_review() {
        let cases = [
            (
                "transfer",
                format!(r#"{{"amount":1,"to":"{OTHER}"}}"#),
                "Send",
            ),
            (
                "stake",
                format!(r#"{{"amount":1,"node":"{NODE}"}}"#),
                "Stake",
            ),
            (
                "unstake",
                format!(r#"{{"amount":1,"node":"{NODE}"}}"#),
                "Unstake",
            ),
            (
                "restake",
                format!(r#"{{"amount":1,"from":"{NODE}","to":"{OTHER}"}}"#),
                "Move stake",
            ),
            ("claim", format!(r#"{{"node":"{NODE}"}}"#), "Claim rewards"),
            ("withdraw", "{}".into(), "Withdraw unstaked"),
            (
                "grant",
                format!(r#"{{"amount":1,"days":1,"to":"{OTHER}"}}"#),
                "Grant with lock",
            ),
            (
                "grant_accept",
                format!(r#"{{"from":"{OTHER}"}}"#),
                "Accept grant",
            ),
            (
                "grant_decline",
                format!(r#"{{"from":"{OTHER}"}}"#),
                "Decline grant",
            ),
            (
                "grant_cancel",
                format!(r#"{{"to":"{OTHER}"}}"#),
                "Cancel grant",
            ),
            ("unlock", "{}".into(), "Unlock expired"),
            (
                "stake_locked",
                format!(r#"{{"amount":1,"node":"{NODE}"}}"#),
                "Stake locked",
            ),
            ("vote", r#"{"id":1,"yes":true}"#.into(), "Vote"),
            ("close", r#"{"id":1}"#.into(), "Close proposal"),
            ("propose", r#"{"data":{},"kind":"halt"}"#.into(), "Propose"),
            (
                "name_rent",
                r#"{"auto":true,"days":30,"name":"shop"}"#.into(),
                "Rent name",
            ),
            (
                "domain_rent",
                r#"{"auto":false,"days":30,"domain":"example.org","target":null}"#.into(),
                "Rent domain",
            ),
            (
                "deploy",
                r#"{"codeHash":"ab12","size":2048}"#.into(),
                "Deploy app",
            ),
            (
                "statement",
                r#"{"part":1,"parts":2,"text":"We run this node from Barcelona since 2026."}"#
                    .into(),
                "Node statement",
            ),
        ];
        for (method, args, title) in cases {
            let s = screens(&body("root", method, &args, None));
            assert_eq!(
                s[1],
                ("Operation".to_string(), title.to_string()),
                "{method}"
            );
            assert_eq!(s.last().unwrap(), &("Nonce".to_string(), "7".to_string()));
        }
    }
}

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
    fn a_root_operation_that_cannot_be_displayed_is_refused_not_signed_blind() {
        // Only free text may hold anything but printable ASCII. Names, domains, services, the
        // type of a proposal and its data are compared or acted upon by the rules: exact or refused.
        for (method, args) in [
            ("name_rent", r#"{"days":30,"name":"cançó"}"#),
            ("domain_rent", r#"{"days":30,"domain":"año.example"}"#),
            ("deploy", r#"{"codeHash":"ab12","service":"señal","size":1}"#),
            ("propose", r#"{"data":{"text":"€"},"kind":"params"}"#),
            ("propose", r#"{"data":1,"kind":"parámetros"}"#),
            ("propose", r#"{"data":{"name":"Centimo","symbol":"CÉN"},"kind":"token"}"#),
            ("store_create", r#"{"services":["sé"]}"#),
            ("name_point", r#"{"name":"shop","target":"sé"}"#),
        ] {
            refused(&body("root", method, args, None));
        }
        // A network name that cannot be displayed: same rule.
        let msg = body("root", "withdraw", "{}", None).replace("webchain-test", "red-ñ");
        refused(&msg);
        let msg = body("root", "withdraw", "{}", None).replace("webchain-test", "");
        refused(&msg);
    }

    /// Simplification is for free text only. A name that looks like another one is not shown
    /// "simplified": it is refused.
    #[test]
    fn homographs_in_names_domains_and_addresses_are_refused_never_simplified() {
        // U+0430 CYRILLIC SMALL LETTER A, U+00E9, U+2019, a fullwidth "w", a non-breaking space.
        for (method, args) in [
            ("name_rent", "{\"days\":30,\"name\":\"p\u{430}ypal\"}".to_string()),
            ("name_point", "{\"name\":\"p\u{430}ypal\",\"target\":null}".to_string()),
            ("name_auto", "{\"auto\":true,\"name\":\"caf\u{e9}\"}".to_string()),
            ("domain_rent", "{\"days\":30,\"domain\":\"ex\u{430}mple.org\"}".to_string()),
            ("domain_point", "{\"domain\":\"ex\u{430}mple.org\",\"target\":null}".to_string()),
            ("domain_auto", "{\"auto\":false,\"domain\":\"it\u{2019}s.org\"}".to_string()),
            ("domain_check", "{\"domain\":\"a\u{a0}b.org\"}".to_string()),
            ("transfer", format!("{{\"amount\":1,\"to\":\"\u{ff57}{}\"}}", &OTHER[1..])),
            ("propose", "{\"data\":{\"category\":\"oth\u{435}r\",\"reason\":\"x\"},\"kind\":\"halt\"}".to_string()),
            // The free member is `reason` at the top level of `data`, as a string: nowhere else.
            ("propose", "{\"data\":{\"reas\u{43e}n\":\"x\"},\"kind\":\"halt\"}".to_string()),
            ("propose", "{\"data\":{\"targets\":[{\"reason\":\"\u{e9}\"}]},\"kind\":\"hide\"}".to_string()),
            ("propose", "{\"data\":{\"reason\":[\"\u{e9}\"]},\"kind\":\"hide\"}".to_string()),
            ("propose", "{\"data\":[\"\u{e9}\"],\"kind\":\"hide\"}".to_string()),
            ("propose", "{\"data\":\"\u{e9}\",\"kind\":\"hide\"}".to_string()),
        ] {
            refused(&body("root", method, &args, None));
        }
    }

    /// Closed list: the `root` service only signs the methods of the table. The others are the
    /// ones nodes sign by themselves, and whatever the rules may add later.
    #[test]
    fn a_root_method_outside_the_table_is_refused_neither_raw_nor_blind() {
        for (method, args) in [
            ("report", r#"{"a":{},"b":{}}"#),
            ("domain_attest", r#"{"domain":"example.org","ok":true,"wallet":"w"}"#),
            ("_tick", "{}"),
            ("_genesis", "{}"),
            ("future_method", "{}"),
            ("future_method", r#"{"nota":"ñ"}"#),
            ("Transfer", "{}"),
            ("transfer ", "{}"),
            ("", "{}"),
            ("enviá", "{}"),
            ("tr\\u0000ansfer", "{}"),
        ] {
            refused(&body("root", method, args, None));
            refused(&body("root", method, args, Some(9)));
        }
    }

    fn simplified(body: &str) -> String {
        Simplified::new(body.as_bytes(), false).map(char::from).collect()
    }

    #[test]
    fn simplification_table() {
        // Printable ASCII is kept, all of it.
        let ascii: String = (0x20u8..=0x7e).map(char::from).filter(|c| *c != '"' && *c != '\\').collect();
        assert_eq!(simplified(&ascii), ascii);
        assert!(!Simplified::changes(ascii.as_bytes()));
        // Escapes, as they are written in the signed JSON: quotes and backslashes are themselves,
        // controls are one space, a lone surrogate is one "?".
        assert_eq!(simplified(r#"a\"b\\c"#), r#"a"b\c"#);
        assert!(!Simplified::changes(br#"a\"b\\c"#));
        assert_eq!(simplified(r#"a\nb\tc\rd\be\ff\u0000g\u001fh"#), "a b c d e f g h");
        assert_eq!(simplified(r#"\ud800x\udc00"#), "?x?");
        assert!(Simplified::changes(br#"a\nb"#));
        assert_eq!(simplified("\u{7f}"), "?");
        // Latin-1 Supplement and Latin Extended-A, U+00A0 to U+017F: the whole table.
        assert_eq!(
            simplified(" ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĸĹĺĻļĽľĿŀŁłŃńŅņŇňŉŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžſ"),
            " !????????a\"???????????.??o\"????AAAAAAAECEEEEIIIIDNOOOOOxOUUUUYThssaaaaaaaeceeeeiiiidnooooo/ouuuuythyAaAaAaCcCcCcCcDdDdEeEeEeEeEeGgGgGgGgHhHhIiIiIiIiIiIJijJjKkkLlLlLlLlLlNnNnNnnNnOoOoOoOEoeRrRrRrSsSsSsSsTtTtTtUuUuUuUuUuUuWwYyYZzZzZzs"
        );
        // Typographic punctuation.
        assert_eq!(
            simplified("\u{2018}a\u{2019} \u{201a}b \u{201c}c\u{201d} \u{201e}d \u{2013} \u{2014} \u{2026}"),
            "'a' 'b \"c\" \"d - - ..."
        );
        // Anything else: one "?" per character, never dropped.
        assert_eq!(simplified("a\u{1f600}b\u{4e2d}\u{6587}c\u{43f}\u{440}\u{20ac}\u{200b}\u{301}d"), "a?b??c?????d");
        assert_eq!(simplified("\u{180}\u{9f}\u{2028}\u{feff}\u{10ffff}"), "?????");
        assert!(Simplified::changes("é".as_bytes()));
        // Written as the body of a JSON string: quotes and backslashes are escaped again.
        let json: String = Simplified::new("«a» \\\\ \\\" é".as_bytes(), true).map(char::from).collect();
        assert_eq!(json, r#"\"a\" \\ \" e"#);
    }

    #[test]
    fn a_statement_in_any_language_is_shown_simplified_after_a_screen_that_says_so() {
        let text = "Declaración del nodo: operamos desde Barcelona — 100 % renovable.\\n¿Dudas? Escríbenos 😀";
        let s = screens(&body("root", "statement", &format!(r#"{{"part":1,"parts":2,"text":"{text}"}}"#), None));
        assert_eq!(
            s,
            pairs(&[
                ("Network", "webchain-test"),
                ("Operation", "Node statement"),
                (SIMPLIFIED_TITLE, SIMPLIFIED_NOTICE),
                ("Text", "Declaracion del nodo: operamos desde Barcelona - 100 % renovable. ?Dudas? Escribenos ?"),
                ("Part", "1"),
                ("Of parts", "2"),
                ("Nonce", "7"),
            ])
        );
        assert_eq!(SIMPLIFIED_TITLE, "Simplified");
        assert_eq!(SIMPLIFIED_NOTICE, "Free text below is shown without accents, with ? where a symbol cannot be drawn. You sign the original text.");
        assert_eq!(ESCAPED_TITLE, "Escaped");
        assert_eq!(ESCAPED_NOTICE, r"Below, each character the screen cannot draw is shown as its exact code, \uXXXX.");
        // Plain ASCII text: no notice, literal text. An escaped quote is the quote that is signed.
        let s = screens(&body("root", "statement", r#"{"text":"We run this node from \"Barcelona\" since 2026."}"#, None));
        assert_eq!(s[2], ("Text".into(), r#"We run this node from "Barcelona" since 2026."#.into()));
        // An empty text is not a text (the rules take it as "remove"; the web sends null).
        refused(&body("root", "statement", r#"{"text":""}"#, None));
        refused(&body("root", "statement", r#"{"text":5}"#, None));
        // What is signed does not change: the message is the one given, byte for byte.
        let msg = body("root", "statement", r#"{"text":"año"}"#, None);
        assert!(msg.contains("año"));
        assert!(Tx::parse(msg.as_bytes(), &me()).unwrap().is_displayable());
    }

    #[test]
    fn a_long_statement_with_accents_is_split_in_parts_of_its_simplified_text() {
        // 3000 characters, 2 bytes each in the signed message; "ß" becomes two letters.
        let text: String = "áéíóúñçüß…".chars().cycle().take(3000).collect();
        let expected: String = "aeiouncuss...".chars().cycle().take(3900).collect();
        let s = screens(&body("root", "statement", &format!(r#"{{"text":"{text}"}}"#), None));
        assert_eq!(s[2].0, SIMPLIFIED_TITLE);
        let parts: Vec<_> = s.iter().filter(|(n, _)| n.ends_with(" Text")).collect();
        assert_eq!(parts.len(), 17); // 3900 / 240, rounded up
        for (i, (name, value)) in parts.iter().enumerate() {
            assert_eq!(name, &format!("{}/17 Text", i + 1));
            assert_eq!(value.len(), if i < 16 { 240 } else { 60 });
        }
        let joined: String = parts.iter().map(|(_, v)| v.as_str()).collect();
        assert_eq!(joined, expected);
        assert_eq!(s.len(), 2 + 1 + 17 + 1);
    }

    #[test]
    fn the_reason_of_a_proposal_is_shown_simplified_inside_its_data() {
        let target = r#"{"id":"shop","kind":"name"}"#;
        let data = |reason: &str| format!(r#"{{"category":"fraud","reason":"{reason}","targets":[{target}]}}"#);
        let shown = |reason: &str| screens(&body("root", "propose", &format!(r#"{{"data":{},"kind":"hide"}}"#, data(reason)), None));
        let s = shown("Suplantación de «Tienda»:\\nengaña a quien paga");
        assert_eq!(
            s,
            pairs(&[
                ("Network", "webchain-test"),
                ("Operation", "Propose"),
                ("Type", "hide"),
                (SIMPLIFIED_TITLE, SIMPLIFIED_NOTICE),
                ("Data", &data(r#"Suplantacion de \"Tienda\": engana a quien paga"#)),
                ("Nonce", "7"),
            ])
        );
        // ASCII reason: no notice, the JSON text exactly as signed (escapes included).
        let s = shown(r#"Sells \"fake\" tickets"#);
        assert_eq!(s[3], ("Data".into(), data(r#"Sells \"fake\" tickets"#)));
        assert_eq!(s.len(), 5);
        // A reason cannot pass for another member: its quotes stay escaped on the screen.
        let s = shown(r#"é\",\"targets\":[]"#);
        assert_eq!(s[3].0, SIMPLIFIED_TITLE);
        assert_eq!(s[4], ("Data".into(), data(r#"e\",\"targets\":[]"#)));
        // The other kinds with a reason, and data without one.
        let s = screens(&body("root", "propose", r#"{"data":{"reason":"Prórroga"},"kind":"halt_extend"}"#, None));
        assert_eq!(s[3].0, SIMPLIFIED_TITLE);
        assert_eq!(s[4], ("Data".into(), r#"{"reason":"Prorroga"}"#.into()));
        let s = screens(&body("root", "propose", r#"{"data":{"reason":5},"kind":"halt"}"#, None));
        assert_eq!(s[3], ("Data".into(), r#"{"reason":5}"#.into()));
        // A long reason: the parts are those of the displayed text.
        let long = "ñ".repeat(600);
        let s = shown(&long);
        assert_eq!(s[3].0, SIMPLIFIED_TITLE);
        let parts: Vec<_> = s.iter().filter(|(n, _)| n.ends_with(" Data")).collect();
        assert_eq!(parts.len(), 3);
        assert_eq!(parts[0].0, "1/3 Data");
        let joined: String = parts.iter().map(|(_, v)| v.as_str()).collect();
        assert_eq!(joined, data(&"n".repeat(600)));
    }

    #[test]
    fn the_token_name_and_the_record_keys_of_a_proposal_are_shown_exactly_with_escapes() {
        let propose = |kind: &str, data: &str| body("root", "propose", &format!(r#"{{"data":{data},"kind":"{kind}"}}"#), None);
        let shown = |s: &[(String, String)]| -> String { s.iter().filter(|(n, _)| n.ends_with("Data")).map(|(_, v)| v.as_str()).collect() };
        // The displayed name of the token: exact, each character the screen cannot draw as its code.
        let s = screens(&propose("token", r#"{"name":"Céntimo «nuevo» 😀","symbol":"CTM"}"#));
        assert_eq!(
            s,
            pairs(&[
                ("Network", "webchain-test"),
                ("Operation", "Propose"),
                ("Type", "token"),
                (ESCAPED_TITLE, ESCAPED_NOTICE),
                ("Data", r#"{"name":"C\u00e9ntimo \u00abnuevo\u00bb \ud83d\ude00","symbol":"CTM"}"#),
                ("Nonce", "7"),
            ])
        );
        let s = screens(&propose("token", r#"{"name":"Peseta","symbol":"PTA"}"#));
        assert_eq!(s[3], ("Data".into(), r#"{"name":"Peseta","symbol":"PTA"}"#.into()));
        assert_eq!(s.len(), 5);
        // The keys of the records to hide, unhide or erase: exact. The reason: simplified. Each
        // with its own notice.
        let rec = "d000000000000000000000000";
        for kind in ["hide", "unhide", "erase"] {
            let data = format!(
                r#"{{"category":"other","reason":"Engaño","targets":[{{"id":"{rec}","key":"canción/1","kind":"record"}},{{"id":"shop","kind":"name"}},{{"id":"{rec}","key":"ok","kind":"record"}},{{"id":"{rec}","key":"año\n\"2\"{del}中","kind":"record"}}]}}"#,
                del = '\u{7f}'
            );
            let s = screens(&propose(kind, &data));
            assert_eq!(s[3], (SIMPLIFIED_TITLE.into(), SIMPLIFIED_NOTICE.into()), "{kind}");
            assert_eq!(s[4], (ESCAPED_TITLE.into(), ESCAPED_NOTICE.into()), "{kind}");
            let expected = data
                .replace("Engaño", "Engano")
                .replace("canción", r"canci\u00f3n")
                .replace("año", r"a\u00f1o")
                .replace('\u{7f}', r"\u007f")
                .replace('中', r"\u4e2d");
            assert_eq!(shown(&s), expected, "{kind}");
        }
        // A key whose only unusual characters already are escapes in the signed JSON (a line break,
        // a lone surrogate) is displayed as signed, and announced all the same: codes are on screen.
        for key in [r"a\nb", r"\ud800", r"\\\ud800u00f1", r"a\u0000"] {
            let s = screens(&propose("erase", &format!(r#"{{"targets":[{{"id":"{rec}","key":"{key}","kind":"record"}}]}}"#)));
            assert_eq!(s[3].0, ESCAPED_TITLE, "{key}");
            assert_eq!(s[4].1, format!(r#"{{"targets":[{{"id":"{rec}","key":"{key}","kind":"record"}}]}}"#));
        }
        // Quotes and backslashes are not unusual: no notice.
        let s = screens(&propose("erase", &format!(r#"{{"targets":[{{"id":"{rec}","key":"a\"b\\c","kind":"record"}}]}}"#)));
        assert_eq!(s[3].0, "Data");
        // Only the keys: only their notice. Only the reason: only its own.
        let s = screens(&propose("hide", &format!(r#"{{"reason":"ok","targets":[{{"id":"{rec}","key":"ñ","kind":"record"}}]}}"#)));
        assert_eq!(s[3].0, ESCAPED_TITLE);
        assert_eq!(s[4].0, "Data");
        let s = screens(&propose("hide", &format!(r#"{{"reason":"ñ","targets":[{{"id":"{rec}","key":"ok","kind":"record"}}]}}"#)));
        assert_eq!(s[3].0, SIMPLIFIED_TITLE);
        assert_eq!(s[4].0, "Data");
        // A key cannot pass for another member or another target: what is displayed is the signed
        // JSON text, in which its quotes are escaped.
        let s = screens(&propose("hide", &format!(r#"{{"targets":[{{"id":"{rec}","key":"é\"}},{{\"id\":\"shop","kind":"record"}}]}}"#)));
        assert_eq!(s[4].1, format!(r#"{{"targets":[{{"id":"{rec}","key":"\u00e9\"}},{{\"id\":\"shop","kind":"record"}}]}}"#));
        // A literal backslash followed by "u00f1" is not the letter: they are displayed differently.
        let key = |k: &str| shown(&screens(&propose("erase", &format!(r#"{{"targets":[{{"id":"{rec}","key":"{k}","kind":"record"}}]}}"#))));
        assert!(key("ñ").contains(r#""key":"\u00f1""#));
        assert!(key(r"\\u00f1").contains(r#""key":"\\u00f1""#));
        assert_ne!(key("ñ"), key(r"\\u00f1"));
        // A lone surrogate (written as an escape in the signed JSON) and a pair.
        assert!(key(r"\ud83d").contains(r#""key":"\ud83d""#));
        assert!(key("😀").contains(r#""key":"\ud83d\ude00""#));
        // Many targets: the displayed text is still the same data, split in parts.
        let many: Vec<String> = (0..40).map(|i| format!(r#"{{"id":"{rec}","key":"ñ{i}","kind":"record"}}"#)).collect();
        let s = screens(&propose("erase", &format!(r#"{{"targets":[{}]}}"#, many.join(","))));
        assert_eq!(shown(&s), format!(r#"{{"targets":[{}]}}"#, many.join(",")).replace('ñ', r"\u00f1"));
    }

    /// Attack round 17, finding 2: `propose` votes for its sender and, when that account alone
    /// holds the threshold, applies the proposal in the same operation. With the token name and
    /// the record keys shown simplified, two different messages gave identical screens.
    #[test]
    fn two_proposals_that_differ_in_one_non_ascii_character_never_look_the_same() {
        let rec = "d000000000000000000000000";
        let targets = |kind: &str, key: &str| {
            screens(&body(
                "root",
                "propose",
                &format!(r#"{{"data":{{"category":"illegal","reason":"Motivo del borrado","targets":[{{"id":"{rec}","key":"{key}","kind":"record"}}]}},"kind":"{kind}"}}"#),
                None,
            ))
        };
        let token = |name: &str| screens(&body("root", "propose", &format!(r#"{{"data":{{"name":"{name}","symbol":"PTA"}},"kind":"token"}}"#), None));
        for (a, b) in [
            ("factura-año-2024", "factura-aňo-2024"),
            ("perfil/José", "perfil/Josè"),
            ("perfil/José", "perfil/Jose"),
            ("中", "文"),
            ("a\u{301}", "á"),
            ("x\u{200b}y", "xy"),
            ("x\u{a0}y", "x y"),
            ("😀", "😁"),
            ("ñ", "?"),
        ] {
            for kind in ["erase", "hide", "unhide"] {
                assert_ne!(targets(kind, a), targets(kind, b), "{kind}: {a} / {b}");
            }
            assert_ne!(token(a), token(b), "token: {a} / {b}");
        }
        assert_ne!(token("Crédito Único"), token("Crèdito Ùnico"));
        // The reason, which the rules only store, is the one thing still shown simplified.
        let reason = |r: &str| screens(&body("root", "propose", &format!(r#"{{"data":{{"reason":"{r}"}},"kind":"halt_extend"}}"#), None));
        assert_eq!(reason("año"), reason("aňo"));
    }

    #[test]
    fn everything_else_in_the_data_of_a_proposal_must_be_printable_ascii() {
        let propose = |kind: &str, data: &str| body("root", "propose", &format!(r#"{{"data":{data},"kind":"{kind}"}}"#), None);
        let rec = "d000000000000000000000000";
        // Exactly there. Anywhere else, and for any other kind, the data must be printable ASCII.
        for (kind, data) in [
            ("params", r#"{"name":"Céntimo"}"#.to_string()),
            ("hide", r#"{"name":"Céntimo"}"#.to_string()),
            ("token", r#"{"name":"Centimo","symbol":"CÉN"}"#.to_string()),
            ("token", r#"{"name":["Céntimo"],"symbol":"CTM"}"#.to_string()),
            ("token", r#"{"name":{"name":"Céntimo"},"symbol":"CTM"}"#.to_string()),
            ("token", format!(r#"{{"targets":[{{"id":"{rec}","key":"ñ","kind":"record"}}]}}"#)),
            ("halt", format!(r#"{{"targets":[{{"id":"{rec}","key":"ñ","kind":"record"}}]}}"#)),
            ("hide", r#"{"targets":[{"id":"cançó","kind":"name"}]}"#.to_string()),
            ("hide", r#"{"targets":[{"id":"shop","kind":"nóm"}]}"#.to_string()),
            ("hide", r#"{"targets":[{"id":"shop","key":["ñ"],"kind":"record"}]}"#.to_string()),
            ("hide", r#"{"targets":[{"id":"shop","key":{"key":"ñ"},"kind":"record"}]}"#.to_string()),
            ("hide", r#"{"targets":[[{"id":"shop","key":"ñ","kind":"record"}]]}"#.to_string()),
            ("hide", r#"{"targets":["ñ"]}"#.to_string()),
            ("hide", r#"{"targets":{"key":"ñ"}}"#.to_string()),
            ("hide", r#"{"key":"ñ"}"#.to_string()),
            ("hide", r#"{"other":[{"key":"ñ"}]}"#.to_string()),
            ("hide", r#"{"targets":[{"kéy":"x"}]}"#.to_string()),
            ("erase", r#"{"category":"otró","targets":[]}"#.to_string()),
        ] {
            refused(&propose(kind, &data));
        }
        // Outside proposals nothing changes: a name or a domain acts at once, and must be exact.
        refused(&body("root", "name_rent", r#"{"days":30,"name":"céntimo"}"#, None));
        refused(&body("root", "domain_rent", r#"{"days":30,"domain":"año.example"}"#, None));
    }

    #[test]
    fn handouts_ask_and_fund() {
        assert_eq!(
            screens(&body("root", "handout_claim", "{}", None)),
            pairs(&[
                ("Network", "webchain-test"),
                ("Operation", "Request tokens"),
                ("Nonce", "7"),
            ])
        );
        assert_eq!(
            screens(&body("root", "handout_fund", r#"{"amount":12500000}"#, None)),
            pairs(&[
                ("Network", "webchain-test"),
                ("Operation", "Fund handouts"),
                ("Amount", "12.5"),
                ("Nonce", "7"),
            ])
        );
        // Asking takes no argument at all; funding takes its amount and nothing else.
        for args in [r#"{"amount":1}"#, r#"{"to":"x"}"#, r#"{"a":null}"#, "[]", "null"] {
            refused(&body("root", "handout_claim", args, None));
        }
        refused(&body("root", "handout_claim", "{}", Some(5)));
        for args in [
            "{}",
            r#"{"amount":0}"#,
            r#"{"amount":"5"}"#,
            r#"{"amount":-1}"#,
            r#"{"amount":1,"to":"x"}"#,
            r#"{"amount":1,"memo":""}"#,
        ] {
            refused(&body("root", "handout_fund", args, None));
        }
        refused(&body("root", "handout_fund", r#"{"amount":1}"#, Some(5)));
    }

    #[test]
    fn names_domains_and_data_stores() {
        let s = screens(&body("root", "name_point", r#"{"name":"shop","target":"s0123456789abcdef01234567"}"#, None));
        assert_eq!(s[1..4], pairs(&[("Operation", "Point name"), ("Name", "shop"), ("Target", "s0123456789abcdef01234567")]));
        let s = screens(&body("root", "name_point", r#"{"name":"shop","target":null}"#, None));
        assert_eq!(s[3], ("Target".into(), "None".into()));
        refused(&body("root", "name_point", r#"{"name":"shop"}"#, None));
        let s = screens(&body("root", "name_auto", r#"{"auto":false,"name":"shop"}"#, None));
        assert_eq!(s[1..4], pairs(&[("Operation", "Name auto-renew"), ("Name", "shop"), ("Auto-renew", "No")]));
        refused(&body("root", "name_auto", r#"{"name":"shop"}"#, None));
        let s = screens(&body("root", "domain_point", r#"{"domain":"example.org","target":null}"#, None));
        assert_eq!(s[1..4], pairs(&[("Operation", "Point domain"), ("Domain", "example.org"), ("Target", "None")]));
        let s = screens(&body("root", "domain_auto", r#"{"auto":true,"domain":"example.org"}"#, None));
        assert_eq!(s[1..4], pairs(&[("Operation", "Domain auto-renew"), ("Domain", "example.org"), ("Auto-renew", "Yes")]));
        let s = screens(&body("root", "domain_check", r#"{"domain":"example.org"}"#, None));
        assert_eq!(s[1..4], pairs(&[("Operation", "Check domain"), ("Domain", "example.org"), ("Own wallet", ME)]));
        let s = screens(&body("root", "domain_check", &format!(r#"{{"domain":"example.org","wallet":"{OTHER}"}}"#), None));
        assert_eq!(s[3], ("Wallet".into(), OTHER.into()));
        refused(&body("root", "domain_check", r#"{"domain":"example.org","wallet":null}"#, None));
        let services = r#"["s0123456789abcdef01234567","sfedcba9876543210fedcba98"]"#;
        let s = screens(&body("root", "store_create", &format!(r#"{{"services":{services}}}"#), None));
        assert_eq!(s[1..3], pairs(&[("Operation", "Create data store"), ("Services", services)]));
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
        // Nor does a root operation carrying a payment: it is refused.
        refused(&body("root", "transfer", &args, Some(5)));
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
        // (Third-party apps only: the `root` service signs nothing blind.)
        for method in ["tr\\u0000ansfer", "enviá", ""] {
            let msg = body("s0123456789abcdef01234567", method, "{}", Some(9));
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
                "name_point",
                r#"{"name":"shop","target":null}"#.into(),
                "Point name",
            ),
            (
                "name_auto",
                r#"{"auto":true,"name":"shop"}"#.into(),
                "Name auto-renew",
            ),
            (
                "domain_point",
                r#"{"domain":"example.org","target":null}"#.into(),
                "Point domain",
            ),
            (
                "domain_auto",
                r#"{"auto":true,"domain":"example.org"}"#.into(),
                "Domain auto-renew",
            ),
            (
                "domain_check",
                r#"{"domain":"example.org"}"#.into(),
                "Check domain",
            ),
            (
                "store_create",
                r#"{"services":["s0123456789abcdef01234567"]}"#.into(),
                "Create data store",
            ),
            ("handout_claim", "{}".into(), "Request tokens"),
            ("handout_fund", r#"{"amount":1}"#.into(), "Fund handouts"),
            (
                "name_rent",
                r#"{"auto":true,"days":30,"name":"shop"}"#.into(),
                "Rent name",
            ),
            (
                "domain_rent",
                r#"{"auto":false,"days":30,"domain":"example.org","target":"s0123456789abcdef01234567"}"#.into(),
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

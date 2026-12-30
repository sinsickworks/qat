//! A name may stand only once in an object.
//!
//! `serde_json` keeps the last of two members with one name and says nothing.
//! In a `.qat-proof` that would let an unsigned value stand beside the signed
//! one: `{"said": "yes", "said": "no"}` verifies as `no`, and a person who reads
//! the file sees both. RFC 8259 section 4 leaves the behavior open, so the rule
//! is ours: two members with one name are an error, at every depth.

use std::collections::BTreeSet;
use std::fmt;

use serde::de::{self, Deserialize, Deserializer, MapAccess, SeqAccess, Visitor};

/// Walks through any JSON value and keeps nothing.
struct Once;

struct Walk;

impl<'de> Deserialize<'de> for Once {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        deserializer.deserialize_any(Walk)
    }
}

impl<'de> Visitor<'de> for Walk {
    type Value = Once;

    fn expecting(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str("a JSON value")
    }

    fn visit_bool<E>(self, _: bool) -> Result<Once, E> {
        Ok(Once)
    }

    fn visit_i64<E>(self, _: i64) -> Result<Once, E> {
        Ok(Once)
    }

    fn visit_u64<E>(self, _: u64) -> Result<Once, E> {
        Ok(Once)
    }

    fn visit_f64<E>(self, _: f64) -> Result<Once, E> {
        Ok(Once)
    }

    fn visit_str<E>(self, _: &str) -> Result<Once, E> {
        Ok(Once)
    }

    fn visit_unit<E>(self) -> Result<Once, E> {
        Ok(Once)
    }

    fn visit_seq<A: SeqAccess<'de>>(self, mut items: A) -> Result<Once, A::Error> {
        while items.next_element::<Once>()?.is_some() {}
        Ok(Once)
    }

    fn visit_map<A: MapAccess<'de>>(self, mut members: A) -> Result<Once, A::Error> {
        let mut names = BTreeSet::new();
        while let Some(name) = members.next_key::<String>()? {
            members.next_value::<Once>()?;
            if names.contains(&name) {
                return Err(de::Error::custom(format_args!("duplicate field `{name}`")));
            }
            names.insert(name);
        }
        Ok(Once)
    }
}

/// Fails when a name stands twice in one object, anywhere in the document.
pub(crate) fn refuse_duplicate_names(json: &str) -> Result<(), serde_json::Error> {
    serde_json::from_str::<Once>(json).map(|_| ())
}

#[cfg(test)]
mod tests {
    use super::refuse_duplicate_names;

    #[test]
    fn a_name_may_stand_only_once_in_an_object() {
        for fine in [
            "null",
            "[1, 2.5, -3, \"a\", true, null]",
            r#"{"a": {"a": 1}, "b": [{"a": 1}, {"a": 2}]}"#,
        ] {
            assert!(refuse_duplicate_names(fine).is_ok(), "{fine}");
        }
        for (doubled, name) in [
            (r#"{"a": 1, "a": 1}"#, "a"),
            (r#"{"a": 1, "\u0061": 2}"#, "a"),
            (r#"[{"x": {"said": "yes", "said": "no"}}]"#, "said"),
        ] {
            let error = refuse_duplicate_names(doubled)
                .expect_err(doubled)
                .to_string();
            assert!(
                error.contains(&format!("duplicate field `{name}`")),
                "{error}"
            );
        }
    }
}

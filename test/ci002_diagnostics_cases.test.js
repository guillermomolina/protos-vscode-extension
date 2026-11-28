"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  NAMED_ARGUMENTS,
  MATCH
} = require("../scripts/ci002_diagnostics_cases");

test("D237 diagnostics fixture identities are unique", () => {
  const ids = NAMED_ARGUMENTS.map(row => row.id);

  assert.equal(ids.length, 2);
  assert.equal(new Set(ids).size, ids.length);

  assert.deepEqual(
    ids.sort(),
    [
      "named-duplicate-array-label",
      "named-duplicate-explicit-label"
    ]
  );
});

test("D237 diagnostics fixtures do not contain escaped newlines", () => {
  for (const row of NAMED_ARGUMENTS) {
    assert.notEqual(row.invalid, row.valid, row.id);

    for (const kind of ["invalid", "valid"]) {
      const source = row[kind];

      assert.equal(typeof source, "string");
      assert.ok(source.length > 0);
      assert.ok(
        !source.includes(String.fromCharCode(92) + "n"),
        row.id + "/" + kind + " contains a literal newline escape"
      );
    }
  }
});


test("CI003 match cases preserve distinct navigation targets", () => {
  assert.equal(MATCH.length, 3);

  const checks = MATCH.flatMap(row => row.navigation);
  assert.equal(checks.length, 7);
  assert.equal(new Set(checks.map(row => row.id)).size, 7);

  for (const row of MATCH) {
    assert.notEqual(row.invalid, row.valid);

    for (const check of row.navigation) {
      const occurrences = row.valid.split(check.token).length - 1;
      assert.ok(check.read < occurrences, check.id);

      if (check.declaration !== undefined) {
        assert.ok(check.declaration < occurrences, check.id);
        assert.notEqual(check.read, check.declaration, check.id);
      }
    }
  }

  assert.ok(MATCH[0].valid.includes("😀"));
});

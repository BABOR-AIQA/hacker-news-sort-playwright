/**
 * Lightweight unit tests for the pure validation logic, with zero external
 * test-framework dependencies. Run with: node src/utils/validateSortOrder.test.js
 *
 * This exists separately from the Playwright browser flow so the core
 * business rule ("is this list sorted newest -> oldest") can be verified
 * in milliseconds, without needing a browser or network access.
 */
const assert = require("assert");
const { parseTimestamps, validateDescendingOrder } = require("./validateSortOrder");

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
  } catch (err) {
    console.error(`❌ ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

test("parseTimestamps extracts the unix-seconds portion", () => {
  const result = parseTimestamps([
    "2024-05-01T10:15:30 1714558530",
    "2024-05-01T10:14:00 1714558440",
  ]);
  assert.deepStrictEqual(result, [1714558530, 1714558440]);
});

test("validateDescendingOrder passes for a strictly descending list", () => {
  const { isSorted, violations } = validateDescendingOrder([300, 200, 100]);
  assert.strictEqual(isSorted, true);
  assert.strictEqual(violations.length, 0);
});

test("validateDescendingOrder passes for equal adjacent timestamps", () => {
  // Two articles posted in the same second is valid, not a violation.
  const { isSorted } = validateDescendingOrder([300, 300, 200]);
  assert.strictEqual(isSorted, true);
});

test("validateDescendingOrder detects a single out-of-order pair", () => {
  const { isSorted, violations } = validateDescendingOrder([300, 100, 200]);
  assert.strictEqual(isSorted, false);
  assert.strictEqual(violations.length, 1);
  assert.strictEqual(violations[0].position, 2);
});

test("validateDescendingOrder detects multiple violations", () => {
  const { isSorted, violations } = validateDescendingOrder([100, 200, 50, 300]);
  assert.strictEqual(isSorted, false);
  assert.strictEqual(violations.length, 2);
});

test("validateDescendingOrder handles a single-element list", () => {
  const { isSorted, violations } = validateDescendingOrder([100]);
  assert.strictEqual(isSorted, true);
  assert.strictEqual(violations.length, 0);
});

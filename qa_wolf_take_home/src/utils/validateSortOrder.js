/**
 * Parses HN's raw age-title strings (e.g. "2024-05-01T10:15:30 1714558530")
 * into unix seconds for numeric comparison.
 *
 * @param {string[]} rawTimestamps
 * @returns {number[]}
 */
function parseTimestamps(rawTimestamps) {
  return rawTimestamps.map((raw) => {
    const [, unixSeconds] = raw.split(" ");
    return parseInt(unixSeconds, 10);
  });
}

/**
 * Validates that a list of unix timestamps is sorted newest -> oldest
 * (i.e. strictly non-increasing).
 *
 * @param {number[]} unixTimestamps
 * @returns {{ isSorted: boolean, violations: Array<{position: number, current: number, next: number}> }}
 */
function validateDescendingOrder(unixTimestamps) {
  const violations = [];

  for (let i = 0; i < unixTimestamps.length - 1; i++) {
    if (unixTimestamps[i] < unixTimestamps[i + 1]) {
      violations.push({
        position: i + 1,
        current: unixTimestamps[i],
        next: unixTimestamps[i + 1],
      });
    }
  }

  return { isSorted: violations.length === 0, violations };
}

module.exports = { parseTimestamps, validateDescendingOrder };

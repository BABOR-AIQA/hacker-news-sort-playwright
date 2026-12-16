// EDIT THIS FILE TO COMPLETE ASSIGNMENT QUESTION 1
const { chromium } = require("playwright");
const config = require("./src/config");
const HackerNewsNewestPage = require("./src/pages/HackerNewsNewestPage");
const {
  parseTimestamps,
  validateDescendingOrder,
} = require("./src/utils/validateSortOrder");
const { generateHtmlReport } = require("./src/reportGenerator");

/**
 * Validates that the first `config.ARTICLES_REQUIRED` articles on Hacker
 * News' /newest page are sorted from newest to oldest.
 *
 * @returns {Promise<boolean>} true if sorted correctly, false otherwise
 */
async function sortHackerNewsArticles() {
  const startedAt = Date.now();
  const browser = await chromium.launch({ headless: config.HEADLESS });
  const context = await browser.newContext();
  const page = await context.newPage();
  const hnPage = new HackerNewsNewestPage(page);

  try {
    console.log("Navigating to Hacker News /newest ...");
    await hnPage.open();

    const timestamps = [];

    while (timestamps.length < config.ARTICLES_REQUIRED) {
      const pageTimestamps = await hnPage.getVisibleArticleTimestamps();
      timestamps.push(...pageTimestamps);
      console.log(`Collected ${timestamps.length} article timestamp(s) so far...`);

      if (timestamps.length < config.ARTICLES_REQUIRED) {
        await hnPage.goToNextPage();
      }
    }

    // Trim down to exactly the required number of articles - pagination
    // can overshoot slightly since HN serves fixed pages of 30.
    const relevantTimestamps = timestamps.slice(0, config.ARTICLES_REQUIRED);
    const unixTimestamps = parseTimestamps(relevantTimestamps);
    const { isSorted, violations } = validateDescendingOrder(unixTimestamps);

    if (isSorted) {
      console.log(
        `✅ PASS: The first ${config.ARTICLES_REQUIRED} articles are correctly sorted from newest to oldest.`
      );
    } else {
      console.log(
        `❌ FAIL: Found ${violations.length} ordering violation(s) among the first ${config.ARTICLES_REQUIRED} articles.`
      );
      console.table(violations);
    }

    const reportPath = generateHtmlReport({
      isSorted,
      violations,
      articlesChecked: config.ARTICLES_REQUIRED,
      durationMs: Date.now() - startedAt,
    });
    console.log(`📄 HTML report written to: ${reportPath}`);

    return isSorted;
  } finally {
    // Always close the browser, even if an assertion or navigation
    // throws above - avoids orphaned browser processes.
    await browser.close();
  }
}

(async () => {
  try {
    const passed = await sortHackerNewsArticles();
    // Non-zero exit code on failure so this script behaves correctly
    // when wired into a CI pipeline.
    process.exit(passed ? 0 : 1);
  } catch (error) {
    console.error("Script failed with an unexpected error:", error.message);
    process.exit(1);
  }
})();

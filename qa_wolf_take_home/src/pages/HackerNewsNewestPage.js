const fs = require("fs");
const config = require("../config");

/**
 * Page Object for https://news.ycombinator.com/newest
 *
 * Encapsulates every interaction with the page so the business logic
 * (index.js) never has to know about selectors or HN-specific quirks
 * like rate limiting.
 */
class HackerNewsNewestPage {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /** Navigate to the /newest page and wait for it to finish loading. */
  async open() {
    await this.page.goto(config.HN_NEWEST_URL, {
      waitUntil: "domcontentloaded",
      timeout: config.NAVIGATION_TIMEOUT,
    });
  }

  /**
   * Returns the ISO/unix timestamps (as raw "ISO unixSeconds" strings) for
   * every article row currently rendered on the page.
   *
   * We deliberately read the `title` attribute of each `span.age` element
   * rather than its visible text ("3 minutes ago"), since the attribute
   * holds an exact, unambiguous timestamp.
   *
   * Hacker News occasionally rate-limits clients that paginate quickly and
   * serves a "you're going too fast" page with no article rows at all. We
   * retry with backoff a few times before treating it as a real failure,
   * since a fixed delay alone isn't always enough.
   *
   * @returns {Promise<string[]>}
   */
  async getVisibleArticleTimestamps() {
    let lastError;

    for (let attempt = 1; attempt <= config.MAX_PAGE_RETRIES; attempt++) {
      const rowCount = await this.page.locator(".athing").count();

      if (rowCount > 0) {
        // Confirm the rows are attached before reading from them. We use
        // "attached" rather than the default "visible" state because
        // table rows can briefly report a zero bounding box while styles
        // apply, which would otherwise cause a false-negative timeout.
        await this.page
          .locator(".athing")
          .first()
          .waitFor({ state: "attached", timeout: config.ELEMENT_TIMEOUT });

        return this.page.$$eval(".age", (spans) =>
          spans.map((span) => span.getAttribute("title"))
        );
      }

      lastError = new Error(
        `Expected article rows (.athing) but found none on attempt ` +
          `${attempt}/${config.MAX_PAGE_RETRIES}. This usually means ` +
          `Hacker News served a rate-limit page instead of the article list.`
      );
      console.log(
        `⚠️  ${lastError.message} Retrying in ${config.RETRY_BACKOFF_MS}ms...`
      );

      await this.page.waitForTimeout(config.RETRY_BACKOFF_MS);
      await this.page.reload({ waitUntil: "domcontentloaded" });
    }

    await this._saveDebugArtifacts();
    throw new Error(
      `${lastError.message} Gave up after ${config.MAX_PAGE_RETRIES} ` +
        `attempts. See ${config.DEBUG_HTML_PATH} and ` +
        `${config.DEBUG_SCREENSHOT_PATH} for details.`
    );
  }

  /**
   * Clicks the "More" link to load the next page of articles.
   * Includes a short delay beforehand, since Hacker News rate-limits
   * clients that paginate too quickly.
   */
  async goToNextPage() {
    await this.page.waitForTimeout(config.PAGE_TRANSITION_DELAY);

    await Promise.all([
      this.page.waitForNavigation({ waitUntil: "domcontentloaded" }),
      this.page.locator("a.morelink").click(),
    ]);
  }

  /** Saves the current page HTML + a screenshot, for post-mortem debugging. */
  async _saveDebugArtifacts() {
    const html = await this.page.content();
    fs.writeFileSync(config.DEBUG_HTML_PATH, html);
    await this.page.screenshot({
      path: config.DEBUG_SCREENSHOT_PATH,
      fullPage: true,
    });
  }
}

module.exports = HackerNewsNewestPage;

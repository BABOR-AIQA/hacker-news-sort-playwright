// Centralized configuration. Keeping these values in one place makes the
// script easy to tune without hunting through business logic.
module.exports = {
  HN_NEWEST_URL: "https://news.ycombinator.com/newest",
  ARTICLES_REQUIRED: 100,

  // Run headless in CI, headed locally for debugging - controlled via env var
  HEADLESS: process.env.HEADLESS === "true",

  // Timeouts (ms)
  NAVIGATION_TIMEOUT: 60000,
  ELEMENT_TIMEOUT: 30000,

  // Delay before clicking "More" - Hacker News rate-limits clients that
  // navigate between pages too quickly and will serve an error page
  // instead of the article list.
  PAGE_TRANSITION_DELAY: 2000,

  // If HN still rate-limits us despite the delay, retry up to this many
  // times with an increasing backoff before giving up.
  MAX_PAGE_RETRIES: 3,
  RETRY_BACKOFF_MS: 4000,

  // Where to write the generated HTML report
  REPORT_DIR: "reports",

  // Where to write debug artifacts if something goes wrong
  DEBUG_HTML_PATH: "debug-page.html",
  DEBUG_SCREENSHOT_PATH: "debug-failure.png",
};

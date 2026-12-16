# Hacker News Sort Check

A JavaScript and Playwright script that checks whether the first 100 articles on [Hacker News/newest](https://news.ycombinator.com/newest) are sorted from newest to oldest.

## How it works

1. Opens the page in Chromium and reads the exact timestamp of each article.
2. Follows the "More" link until it has 100 timestamps, with a delay and retries in case Hacker News limits the request rate.
3. Checks that no article is newer than the one before it.
4. Prints the result, writes an HTML report to `reports/`, and exits with code 0 on a pass or 1 on a failure.

## Setup

Requires Node.js 20 or newer.

```bash
cd qa_wolf_take_home
npm install
npx playwright install chromium
```

## Run

```bash
npm start            # run the check in a visible browser
npm run test:unit    # test the sorting logic, no browser needed
```

Set the environment variable `HEADLESS=true` to run without a visible browser.

## Project structure

All paths are inside `qa_wolf_take_home/`.

| Path | Purpose |
|---|---|
| `index.js` | Runs the check |
| `src/config.js` | Article count, timeouts, retries and output paths |
| `src/pages/HackerNewsNewestPage.js` | Page object for the Hacker News page |
| `src/utils/validateSortOrder.js` | Timestamp parsing and order validation |
| `src/utils/validateSortOrder.test.js` | Unit tests for the validation logic |
| `src/reportGenerator.js` | HTML report |

## Background

Built from the QA Wolf take-home assignment. The task description and starter project are by QA Wolf.

## Author

[BABOR-AIQA](https://github.com/BABOR-AIQA)

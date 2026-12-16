const fs = require("fs");
const path = require("path");
const config = require("./config");

/**
 * Renders a small self-contained HTML report summarizing a single run of
 * the Hacker News sort-order check, and writes it to config.REPORT_DIR.
 *
 * This is purely a presentation layer on top of the validation result -
 * it does not affect pass/fail logic, which lives in validateSortOrder.js.
 *
 * @param {{
 *   isSorted: boolean,
 *   violations: Array<{position: number, current: number, next: number}>,
 *   articlesChecked: number,
 *   durationMs: number
 * }} result
 * @returns {string} absolute path to the written report file
 */
function generateHtmlReport(result) {
  const { isSorted, violations, articlesChecked, durationMs } = result;
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const fileName = `report-${timestamp}.html`;

  fs.mkdirSync(config.REPORT_DIR, { recursive: true });
  const filePath = path.join(config.REPORT_DIR, fileName);

  const statusColor = isSorted ? "#1e7e34" : "#c0392b";
  const statusLabel = isSorted ? "PASS" : "FAIL";

  const violationsHtml = violations.length
    ? `
      <table>
        <thead>
          <tr><th>Position</th><th>Current timestamp</th><th>Next timestamp</th></tr>
        </thead>
        <tbody>
          ${violations
            .map(
              (v) => `
            <tr>
              <td>${v.position}</td>
              <td>${new Date(v.current * 1000).toISOString()}</td>
              <td>${new Date(v.next * 1000).toISOString()}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`
    : `<p class="ok">No ordering violations found.</p>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Hacker News Sort Order Report</title>
<style>
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; background: #f5f6f8; margin: 0; padding: 2rem; color: #1c1c1c; }
  .card { max-width: 720px; margin: 0 auto; background: #fff; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); overflow: hidden; }
  .header { padding: 1.5rem 2rem; background: ${statusColor}; color: #fff; }
  .header h1 { margin: 0; font-size: 1.4rem; }
  .header p { margin: .25rem 0 0; opacity: .9; font-size: .9rem; }
  .body { padding: 1.5rem 2rem; }
  .stats { display: flex; gap: 2rem; margin-bottom: 1.5rem; }
  .stat { flex: 1; }
  .stat .value { font-size: 1.6rem; font-weight: 600; }
  .stat .label { font-size: .8rem; color: #666; text-transform: uppercase; letter-spacing: .04em; }
  table { width: 100%; border-collapse: collapse; font-size: .9rem; }
  th, td { text-align: left; padding: .5rem .75rem; border-bottom: 1px solid #eee; }
  th { color: #666; font-weight: 600; }
  .ok { color: #1e7e34; font-weight: 500; }
  footer { padding: 1rem 2rem; font-size: .75rem; color: #999; border-top: 1px solid #eee; }
</style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>${statusLabel}: Hacker News /newest sort order</h1>
      <p>Checked that the first ${articlesChecked} articles are sorted newest → oldest</p>
    </div>
    <div class="body">
      <div class="stats">
        <div class="stat">
          <div class="value">${articlesChecked}</div>
          <div class="label">Articles checked</div>
        </div>
        <div class="stat">
          <div class="value">${violations.length}</div>
          <div class="label">Violations</div>
        </div>
        <div class="stat">
          <div class="value">${(durationMs / 1000).toFixed(1)}s</div>
          <div class="label">Duration</div>
        </div>
      </div>
      ${violationsHtml}
    </div>
    <footer>Generated ${new Date().toLocaleString()} • QA Wolf take-home, Question 1</footer>
  </div>
</body>
</html>`;

  fs.writeFileSync(filePath, html);
  return path.resolve(filePath);
}

module.exports = { generateHtmlReport };

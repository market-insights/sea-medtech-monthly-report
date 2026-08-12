import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("exports the report under the GitHub Pages project path", async () => {
  const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8");
  assert.match(html, /\/sea-medtech-monthly-report\/_next\//);
  assert.match(html, /Southeast Asia Medical Device Monthly Report/);
});

test("exports the July 2026 monthly-report dataset", async () => {
  const data = JSON.parse(
    await readFile(new URL("../out/report-data.json", import.meta.url), "utf8"),
  );
  assert.equal(data.length, 107);
  assert.ok(data.every((article) => article.include_in_monthly_report === true));
});

test("uses the Overview area as a July Monthly Report entry point", async () => {
  const source = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(source, /Monthly Report/);
  assert.match(source, /July 2026/);
  assert.match(source, /id="july-2026"/);
  assert.doesNotMatch(source, /TOP 20客户及其核心竞品/);
});

test("omits the superseded customer and competitor briefing from the homepage", async () => {
  const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8");

  assert.doesNotMatch(html, /客户动态成为本期主线/);
  assert.doesNotMatch(html, /客户重点动作/);
  assert.doesNotMatch(html, /竞争压力/);
  assert.doesNotMatch(html, /customer-intelligence/);
});

test("exports the customer-analysis route and its evidence assets", async () => {
  const html = await readFile(
    new URL("../out/customer-analysis/index.html", import.meta.url),
    "utf8",
  );
  const report = JSON.parse(
    await readFile(new URL("../out/customer-analysis/report.json", import.meta.url), "utf8"),
  );
  const events = JSON.parse(
    await readFile(new URL("../out/customer-analysis/events.json", import.meta.url), "utf8"),
  );

  assert.match(html, /Customer Analysis/);
  assert.match(html, /Priority Actions/);
  assert.doesNotMatch(html, /Opportunity Themes/);
  assert.doesNotMatch(html, /PATTERNS ACROSS ACCOUNTS/);
  assert.equal(report.priority_actions.length, 10);
  assert.equal(events.length, 240);
  assert.equal(report.editorial_status, "draft");
});

test("uses English labels for customer-analysis event categories", async () => {
  const source = await readFile(
    new URL("../app/customer-analysis/page.tsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /Product commercialization/);
  assert.match(source, /Manufacturing & capacity/);
  assert.match(source, /Financing, M&A & partnerships/);
});

test("deploys the static export with the GitHub Pages actions", async () => {
  const workflow = await readFile(
    new URL("../.github/workflows/deploy-pages.yml", import.meta.url),
    "utf8",
  );
  assert.match(workflow, /actions\/upload-pages-artifact@v3/);
  assert.match(workflow, /actions\/deploy-pages@v4/);
  assert.match(workflow, /npm run build:pages/);
});

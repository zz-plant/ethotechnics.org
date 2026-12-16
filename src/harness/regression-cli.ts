/**
 * CLI runner for paired civilizational regression checks.
 *
 * Usage:
 *   bun run eval:regression
 *   bun run eval:regression --json
 */

import {
  evaluateCivilizationalRegression,
  formatRegressionReportMarkdown,
} from "./regression";
import { REGRESSION_FIXTURES } from "./regression-fixtures";

const asJson = process.argv.includes("--json");
const reports = REGRESSION_FIXTURES.map((fixture) =>
  evaluateCivilizationalRegression(fixture),
);

if (asJson) {
  console.log(JSON.stringify(reports, null, 2));
} else {
  for (const report of reports) {
    console.log(formatRegressionReportMarkdown(report));
  }
}

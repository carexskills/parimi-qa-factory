// Canonical run totals for every stakeholder channel (dashboard, email,
// Slack). One truth, computed once, consumed everywhere.
//
// The flaky gate's report (reports/flaky.json) records the FIRST repeat
// window: a spec that wobbled once and was then healed keeps its 2/3 there.
// Meanwhile a RELEASE verdict is only reachable when the whole ladder
// (heal -> full suite -> UAT -> prod-sim) finished green, which proves the
// FINAL state of every scenario is green. Showing the first window raw on a
// RELEASE made the dashboard read 94% / 1 failed (red) while the suite was
// 18/18 (run 46628160586) - three channels, three truths.
//
// Canonical semantics:
// - executed: every scenario run in the flaky gate window (e.g. 18).
// - final state: RELEASE -> every run counts as passing (the ladder is the
//   proof); HOLD -> the first window stands (deterministic defects stay red).
// - flaky retries: first-window failures a RELEASE later proved green. They
//   are reported EXPLICITLY (amber, named, "healed") - never hidden, never
//   counted as failures.
// - pass rate: final state (passedFinal / executed). On RELEASE that is
//   100%, so the pass-rate ring can never be red under a RELEASE verdict.
//
// Usage: const { computeTotals } = require('./report-totals.cjs');
//   const totals = computeTotals(flakyJson, { isRelease });
//
// Returns {
//   specs: [{ file, title, brIds, total, passedFirst, flakyRetries,
//             passedFinal, failedFinal, healed }],
//   executed, passedClean, passedFinal, failedFinal, flakyRetries, passRate,
//   blocked, flakySpecs, flakyNote,
// }
function computeTotals(data, { isRelease } = {}) {
  const specs = ((data && data.specs) || []).map((s) => {
    const title = (s.tests && s.tests[0] && s.tests[0].title) || s.file;
    const brIds = [...new Set((s.tests || []).flatMap((t) => t.brIds || []))];
    const passedFirst = s.passedCount || 0;
    const total = s.total || 0;
    // A RELEASE proves the wobble was healed and re-proven green; a HOLD
    // leaves the raw first window as the final state.
    const flakyRetries = isRelease ? total - passedFirst : 0;
    const passedFinal = passedFirst + flakyRetries;
    return {
      file: s.file,
      title,
      brIds,
      total,
      passedFirst,
      flakyRetries,
      passedFinal,
      failedFinal: total - passedFinal,
      healed: flakyRetries > 0,
    };
  });
  const executed = specs.reduce((n, s) => n + s.total, 0);
  const passedClean = specs.reduce((n, s) => n + s.passedFirst, 0);
  const passedFinal = specs.reduce((n, s) => n + s.passedFinal, 0);
  const failedFinal = executed - passedFinal;
  const flakyRetries = specs.reduce((n, s) => n + s.flakyRetries, 0);
  const passRate = executed ? Math.round((passedFinal / executed) * 100) : 0;
  const flakySpecs = specs.filter((s) => s.healed);
  const flakyNote = flakyRetries
    ? `${flakyRetries} first-window flaky retr${flakyRetries === 1 ? 'y' : 'ies'} in ${flakySpecs.map((s) => `'${s.title}'`).join(', ')}, healed (assertions frozen); final state ${passedFinal}/${executed} green`
    : '';
  return {
    specs,
    executed,
    passedClean,
    passedFinal,
    failedFinal,
    flakyRetries,
    passRate,
    blocked: 0, // the factory blocks nothing: every scenario runs
    flakySpecs,
    flakyNote,
  };
}

module.exports = { computeTotals };

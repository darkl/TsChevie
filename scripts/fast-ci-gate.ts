// GitHub's dependency results are external strings. Require explicit success
// from every lane, including when a dependency failed, was cancelled or skipped.
const lanes = [
  ['fast_checks', 'FAST_CHECKS_RESULT'],
  ['fast_unit', 'FAST_UNIT_RESULT'],
  ['fast_installed', 'FAST_INSTALLED_RESULT'],
] as const;

for (const [lane, variable] of lanes) {
  const result = process.env[variable];
  if (result !== 'success') {
    throw new Error(`${lane} did not succeed (${result ?? 'missing result'})`);
  }
}

console.log('All fast lanes passed');

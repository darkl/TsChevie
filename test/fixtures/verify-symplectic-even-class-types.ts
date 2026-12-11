// Green coefficients reuse the committed MIT Chevie.jl characteristic-two
// oracle, a0a6890387c924be4e12cf6857c9ede87456be10. See docs/oracles.md and
// LICENSES/Chevie.jl.txt for the preserved Jean Michel/contributor notices.
import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import { evenClassPolynomialTerms, evenSymplecticClassCount } from './EvenSymplecticOracle.ts';
import { evenTraceOrbitPolynomials } from './symplectic-even-class-types.ts';
import { symplecticIdentityOracles } from './deligne-lusztig-self-dual-cycles.ts';
import { repeatedTorusWord } from './deligne-lusztig-repeated-cycles.ts';

/** Every ordinary Green row on every catalog unipotent label at ranks two and three. */
function verifyCatalogGreen(api: FixtureAPI): number {
  const source = readFixture(
    'classical-characteristic-two.json',
    new URL('./oracles/classical-characteristic-two.json', import.meta.url),
  );
  assert.equal(source.source.revision, 'a0a6890387c924be4e12cf6857c9ede87456be10');
  assert.equal(source.source.license, 'MIT');
  let checks = 0;
  for (const rank of [2, 3]) {
    const entry = requiredFixture(
      source.cases.find(
        (test) => test.family === 'sp' && test.dimension === 2 * rank && test.characteristic === 2,
      ),
    );
    for (const form of ['sp', 'csp'] as const) {
      const catalog = api.symplecticClassTypes(api.rootdatum(form, 2 * rank), {
        characteristic: 2,
      });
      const classes = [...catalog.classTypes].filter((info) => info.profile.primary.length === 0);
      assert.deepEqual(
        classes.map((info) => info.profile.selfDual[0].unipotentLabel).sort(),
        [...entry.columnNames].sort(),
      );
      for (const row of symplecticIdentityOracles.filter((test) => test.rank === rank)) {
        const rowName = `C${rank}:${row.positive.join(',')}|${row.negative.join(',')}`;
        const index = entry.greenRowNames.indexOf(rowName);
        assert.notEqual(index, -1, rowName);
        const torus = [
          ...row.positive.map((length) => ({ length, sign: 1 as const })),
          ...row.negative.map((length) => ({ length, sign: -1 as const })),
        ];
        const argument = torus.map(() => catalog.squareRoot.expression);
        if (form === 'csp') {
          argument.push(catalog.multiplier.expression);
        }
        for (const [column, label] of entry.columnNames.entries()) {
          const info = requiredFixture(
            classes.find((test) => test.profile.selfDual[0].unipotentLabel === label),
          );
          const formula = api.deligneLusztigExpression(
            catalog.group,
            repeatedTorusWord(torus),
            info.parameter,
          );
          const expected = entry.green[index][column].map(([exponent, coefficient, imaginary]) => {
            assert.equal(imaginary, '0');
            return [exponent, [coefficient]] as const;
          });
          assert.deepEqual(
            formula.terms.map((term) => ({
              coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
              argument: term.theta.argument,
            })),
            [{ coefficient: expected, argument }],
            `${form} ${rowName} ${label}`,
          );
          assert.deepEqual(info.selfDualUnipotentOrbit, {
            characteristic: 2,
            representatives: [[label]],
          });
          checks++;
        }
      }
    }
  }
  return checks;
}

/** Replay independent count polynomials, exact trace pools and stored Green coefficients. */
export function verifyEvenSymplecticCatalogs(api: FixtureAPI): number {
  let checks = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (let rank = 1; rank <= 6; rank++) {
      const catalog = api.symplecticClassTypes(api.rootdatum(form, 2 * rank), {
        characteristic: 2,
      });
      let count = new api.CyclotomicHalfPolynomial([]);
      for (const info of catalog.classTypes) {
        count = count.add(api.CyclotomicHalfPolynomial.of(info.classMultiplicity));
      }
      assert.deepEqual(count.toCanonical(1), evenClassPolynomialTerms(rank));
      if (rank <= 4) {
        for (const q of [2, 4, 8]) {
          assert.equal(catalog.classCount(q), evenSymplecticClassCount(rank, BigInt(q)));
        }
      }
      checks++;
    }
  }
  const catalog = api.symplecticClassTypes(api.rootdatum('sp', 8), { characteristic: 2 });
  for (const test of evenTraceOrbitPolynomials) {
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(catalog.orbitCount(test.degree, test.sign)).toCanonical(1),
      test.terms,
    );
    checks++;
  }
  return checks + verifyCatalogGreen(api);
}

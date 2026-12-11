import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';

// In F9 take g primitive of order eight. The two F-orbits of primitive
// eigenvalues are {g,g^3} and {-g,-g^3}. On a (4,2,2) torus the four-cycle
// repeats one orbit. The two two-cycles each traverse the other. Choose
// the first seed up to simultaneous negation and pass to simple-root ratios.
function projectivePoints(): Set<string> {
  const points = new Set<string>();
  const powers = ['0', '1/4', '1/2', '3/4'];
  for (const a of [1, 3]) {
    for (const b of [5, 7]) {
      for (const c of [5, 7]) {
        const exponents = [a, 3 * a, a, 3 * a, b, 3 * b, c, 3 * c];
        const ratios = exponents.slice(1).map((e, i) => powers[((exponents[i] - e) / 2 + 16) % 4]);
        points.add(['1/2', '1/2', ...ratios].join(','));
      }
    }
  }
  return points;
}

/**
 * SO5 x PGL8 over F3. The orthogonal involution supplies two separate
 * rational regular labels. In the projective factor negation exchanges
 * the two GL2(F9) returns. Read the split sign from the square of the
 * actual torus pullback on each root, independently of the Green axis.
 */
export function verifyComponentCycleExchange(api: FixtureAPI): void {
  const base = api.rootdatum('so', 5).product(api.rootdatum('pgl', 8));
  const h = new api.Rational(1, 2);
  const i = new api.Rational(1, 4);
  const coordinates = [h, h, 0, i, 0, i, 0, i, 0];
  const word = [1, 2, 3, 4, 6, 8];
  const one = api.symbolicConstant(1);
  const z = api.symbolicElement('z', { fieldDegree: 2, norm: one });
  const seeds = new Map([
    ['0', one],
    ['1/2', api.symbolicConstant(-1)],
    ['1/4', z],
    ['3/4', api.symbolicFrobenius(z)],
  ]);
  const Q = new api.LaurentPolynomial([0, 0, 1]);

  // Pick each starting root independently. In the middle two frames the
  // component lands off the chosen representative on both cycles.
  for (const order of [
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    [0, 1, 4, 3, 2, 5, 6, 7, 8],
    [0, 1, 2, 3, 4, 5, 8, 7, 6],
    [0, 1, 4, 3, 2, 5, 8, 7, 6],
  ]) {
    const group = new api.RootDatum(
      order.map((j) => base.simpleroots[j]),
      order.map((j) => base.simplecoroots[j]),
    );
    const s = api.rationalSemisimpleClasses(group, api.ss(group, coordinates), 3);
    const torus = api.subspets(
      group,
      [],
      word.map((j) => order.indexOf(j)),
    );
    const match = api.semisimpleTorusIntersection(s, torus, 0);
    assert.equal(match.points.length, 8);
    assert.deepEqual(
      new Set(match.points.map((p) => p.point.toJSON().join(','))),
      projectivePoints(),
    );
    const charts = match.points.map((point) => ({
      point,
      argument: point.point.toJSON().map((x) => {
        const seed = seeds.get(x);
        assert(seed);
        return seed;
      }),
    }));

    const mixed = api.mixedClasses(s, 0);
    const roots = mixed.connectedCentralizer.W.simpleroots;
    assert.deepEqual(mixed.connectedCentralizer.phi.slice(0, 6), [0, 2, 1, 4, 3, 5]);
    assert.deepEqual(
      roots.slice(1, 5).map((r) => r.indexOf(1)),
      [order[2], order[4], order[6], order[8]],
    );
    assert.equal(mixed.connectedClasses.length, 5 * 2 * 2);
    assert.equal(mixed.classes.length, 4 * 3);

    for (const regular of ['2,2(11)', '2,2(2)']) {
      const labels = [regular + ',11,11,2,2', regular + ',2,2,11,11'];
      const orbit = mixed.classes.find((c) => c.members.some((r) => r.name === labels[0]));
      assert(orbit);
      assert.deepEqual(
        orbit.members.map((r) => r.name),
        labels,
      );
      assert.equal(orbit.componentStabilizerOrder, 2n);

      for (const [j, member] of orbit.members.entries()) {
        const expression = api.deligneLusztigContributionExpression(
          match,
          mixed.unipotentClasses,
          member,
          charts,
        );
        assert.equal(expression.terms.length, 8);
        assert.equal(expression.contributions.length, 32);
        const alpha = roots[1 + 2 * j];
        for (const [k, term] of expression.terms.entries()) {
          assert.deepEqual(
            term.theta.argument,
            charts[k].argument.map((a) => a.expression),
          );
          const point = match.points[k];
          const signs = expression.contributions
            .filter((c) => c.point === point)
            .map((c) => {
              assert.equal(c.theta, term.theta);
              assert.equal(c.weight.toString(), '1');
              const image = c.transport.centralizerTorus.actCharacter(alpha, 2);
              const sign = image[alpha.indexOf(1)];
              assert.deepEqual(
                image,
                alpha.map((x) => (x === 0 ? 0 : sign * x)),
              );
              // GL2(Q) gives 1 +/- Q at identity and 1 at a regular unipotent.
              assert(c.coefficient.equals(Q.mul(sign).add(1)));
              return sign;
            });
          assert.deepEqual(signs.sort(), [-1, -1, 1, 1]);
          assert(term.coefficient.equals(4));
        }
      }

      // With both GL2 labels trivial the split and nonsplit factors
      // multiply on every transport, retaining the degree-four term.
      const identity = mixed.connectedClasses.find((c) => c.name === regular + ',11,11,11,11');
      assert(identity);
      const both = api.deligneLusztigContributionExpression(
        match,
        mixed.unipotentClasses,
        identity,
        charts,
      );
      const expected = Q.add(1).mul(Q.neg().add(1)).mul(4);
      assert.equal(both.terms.length, 8);
      assert(both.terms.every((term) => term.coefficient.equals(expected)));

      if (order[2] === 2 && order[6] === 6) {
        assert(api.deligneLusztigMixedValue(mixed, torus, orbit).value.equals(32));
        // The first ratio is i or -i equally often. Only specialization
        // cancels the eight nonzero formal summands.
        const character = [0, 0, 1, 0, 0, 0, 0, 0, 0];
        assert(api.deligneLusztigMixedValue(mixed, torus, orbit, { character }).value.equals(0));
      }
    }
  }
}

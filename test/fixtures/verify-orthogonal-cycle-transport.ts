import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';

/**
 * In PSO12 the two triples of eigenvalues a, a^3 for a primitive eighth
 * root (and their duals) are exchanged by Frobenius. Multiplication by -1
 * takes a to a^5 = (a^3)^-1. The projective component therefore moves the
 * chosen GL3 factor and dualizes it. Put the SO5 involution alongside it
 * to distinguish both rational regular classes on the SO4 eigenspace.
 */
export function verifyOrthogonalCycleTransport(api: FixtureAPI): void {
  const base = api.rootdatum('so', 5).product(api.rootdatum('pso', 12));
  const half = new api.Rational(1, 2);
  const fourth = new api.Rational(1, 4);
  const coordinates = [half, half, fourth, 0, 0, fourth, 0, 0];
  // One positive swap in SO5 and (14)(25)(36) in the D6 vector frame.
  const word = [1, 5, 4, 3, 6, 5, 4, 7, 6, 5];
  const one = api.symbolicConstant(1);
  const z = api.symbolicElement('z', { fieldDegree: 2, norm: one });
  const seeds = new Map([
    ['0', one],
    ['1/2', api.symbolicConstant(-1)],
    ['1/4', z],
    ['3/4', api.symbolicFrobenius(z)],
  ]);

  // Swap the two A2 bases to perform the return calculation from either triple.
  for (const order of [
    [0, 1, 2, 3, 4, 5, 6, 7],
    [0, 1, 2, 6, 7, 5, 3, 4],
  ]) {
    const group = new api.RootDatum(
      order.map((i) => base.simpleroots[i]),
      order.map((i) => base.simplecoroots[i]),
    );
    const classes = api.rationalSemisimpleClasses(group, api.ss(group, coordinates), 3);
    const torus = api.subspets(
      group,
      [],
      word.map((i) => order.indexOf(i)),
    );
    const match = api.semisimpleTorusIntersection(classes, torus, 0);
    // Each of three pairs starts at one of four primitive eighth roots.
    // Negating all eigenvalues simultaneously gives the same projective point.
    assert.equal(match.points.length, 4 ** 3 / 2);
    const charts = match.points.map((point) => ({
      point,
      argument: point.point.toJSON().map((x) => {
        const seed = seeds.get(x);
        assert(seed);
        return seed;
      }),
    }));

    const mixed = api.mixedClasses(classes, 0);
    assert.equal(mixed.unipotentClasses.group.simpleroots[1][order[3]], 1);
    assert.equal(mixed.connectedClasses.length, 5 * 3);
    assert.equal(mixed.classes.length, 4 * 3);
    // In the connected basis, roots 1,2 and 3,4 form the two A2 chains.
    // Check the actual component on X, independently of its enumeration index.
    const roots = mixed.unipotentClasses.group.simpleroots;
    assert.deepEqual(mixed.connectedCentralizer.phi.slice(0, 6), [0, 3, 4, 1, 2, 5]);
    const dualSwap = mixed.componentActions.find(({ representative }) => {
      const matrix = representative.matrix;
      return [0, 4, 3, 2, 1, 5].every((image, i) =>
        roots[image].every(
          (entry, j) => roots[i].reduce((sum, x, k) => sum + x * matrix[k][j], 0) === entry,
        ),
      );
    });
    assert(dualSwap);
    assert.deepEqual(
      dualSwap.permutation,
      mixed.connectedClasses.map((r) => r.index),
    );
    // In GL3(Q), Q=q^2, a transvection fixes Q+1 flags through its image
    // line and one flag through each of the Q other lines in its kernel.
    // The SO4 ordinary Green function is 1 on either regular label.
    const flags = new api.LaurentPolynomial([1, 0, 2]);
    for (const regular of ['2,2(11)', '2,2(2)']) {
      const selected = mixed.connectedClasses.find((r) => r.name === regular + ',21,21');
      assert(selected);
      const orbit = mixed.classes.find((c) => c.members.includes(selected));
      assert(orbit);
      assert.deepEqual(orbit.members, [selected]);
      assert.equal(orbit.componentStabilizerOrder, 4n);
      const expression = api.deligneLusztigContributionExpression(
        match,
        mixed.unipotentClasses,
        selected,
        charts,
      );
      assert.equal(expression.terms.length, 32);
      assert.equal(expression.contributions.length, 4 * 32);
      for (const contribution of expression.contributions) {
        assert.equal(contribution.weight.toString(), '1');
        assert(contribution.coefficient.equals(flags));
      }
      for (const [i, term] of expression.terms.entries()) {
        assert.deepEqual(
          term.theta.argument,
          charts[i].argument.map((a) => a.expression),
        );
        assert(term.coefficient.equals(flags.mul(4)));
      }
      assert(api.deligneLusztigMixedValue(mixed, torus, orbit).value.equals(32 * 4 * 19));
    }
  }
}

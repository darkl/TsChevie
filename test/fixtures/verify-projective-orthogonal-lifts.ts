import assert from 'node:assert/strict';
import type { MixedClass, MixedClasses, SymbolicElement } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

// Multiplication by a in F5[a]/(a²+a+2) takes x+ya to -2y+(x-y)a.
// The four eigenvalues on W are a, a^5, -a, -a^5, each with multiplicity two.
const eigenvalues = [1, 5, 13, 17];

function checkGenerator(): void {
  const powers = new Set<number>();
  let x = 1;
  let y = 0;
  for (let i = 0; i < 24; i++) {
    powers.add(x + 5 * y);
    if (i === 12) {
      assert.deepEqual([x, y], [4, 0]);
    }
    [x, y] = [(10 - 2 * y) % 5, (x - y + 5) % 5];
  }
  assert.equal(powers.size, 24);
  assert.deepEqual([x, y], [1, 0]);
}

// In the adjoint D8 chart the simple characters are x0*x1 and xj/x(j-1).
// The simultaneous sign disappears, while a single change of sign survives.
function project(exponents: readonly number[]): number[] {
  const [x, y] = exponents;
  return [x + y, ...exponents.slice(1).map((e, j) => e - exponents[j])].map((e) => (e + 24) % 24);
}

interface Branch {
  readonly index: 0 | 1;
  readonly name: string;
  readonly sign: 1 | -1;
  readonly action: readonly number[];
  readonly members: readonly string[];
}

export const liftBranches: readonly Branch[] = [
  { index: 0, name: 'lift', sign: 1, action: [1, 0, 3, 2], members: ['11,11,2,2', '2,2,11,11'] },
  {
    index: 1,
    name: 'nonlift',
    sign: -1,
    action: [3, 2, 1, 0],
    members: ['11,2,2,11', '2,11,11,2'],
  },
];

// Count in the vector representation, independently of the torus lattice
// and the chosen ambient Weyl transporter. On a projectively fixed tuple
// the lift satisfies x_(i+1) = sign * x_i^5 along all three cycles.
function expectedPoints(sign: 1 | -1): Set<string> {
  let offset = 0;
  if (sign === -1) {
    offset = 12;
  }
  const choices = [...eigenvalues, ...eigenvalues.map((i) => 24 - i)];
  const pair = (i: number) => [i, (5 * i + offset) % 24];
  const points = new Set<string>();
  let count = 0;
  for (const a of choices) {
    for (const b of choices) {
      for (const c of choices) {
        const tuple = [...pair(a), ...pair(b), ...pair(c), ...pair(c)];
        // Each reciprocal pair occurs twice. Even inversion parity
        // selects the positive (2,2,4) orientation in type D.
        if (
          tuple.filter((e) => !eigenvalues.includes(e)).length % 2 !== 0 ||
          eigenvalues.some((i) => tuple.filter((e) => e === i || e === 24 - i).length !== 2)
        ) {
          continue;
        }
        count++;
        points.add(project(tuple).join(','));
      }
    }
  }
  assert.equal(count, 128);
  assert.equal(points.size, 64);
  return points;
}

// Read which torus slots feed a given GL2 block from the ambient word.
// The fork generator swaps the first two slots and inverts both, which
// preserves membership in the four-cycle. This test uses no Green row index.
function fourCycle(word: readonly number[], block: number): boolean {
  const slots = [0, 1, 2, 3, 4, 5, 6, 7];
  for (const reflection of [...word].reverse()) {
    const j = Math.max(1, reflection);
    [slots[j - 1], slots[j]] = [slots[j], slots[j - 1]];
  }
  const inFour = slots[2 * block] >= 4;
  assert.equal(slots[2 * block + 1] >= 4, inFour);
  return inFour;
}

interface LiftClass {
  readonly mixed: MixedClasses;
  readonly orbit: MixedClass;
}

/** Pin the rational label by a transporter that lifts in the vector cover. */
export function projectiveLiftClass(api: FixtureAPI, branch: Branch): LiftClass {
  checkGenerator();
  const W = api.rootdatum('pso', 16);
  const lift = eigenvalues.flatMap((e) => [e, e]);
  const point = api.ss(
    W,
    project(lift).map((e) => new api.Rational(e, 24)),
  );
  // Exchange the two conjugate pairs of double eigenspaces without a
  // central sign. This fixes the meaning of the identity cocycle.
  const splitting = api.rationalSemisimpleClasses(W, point, 5, {
    transporter: [2, 1, 3, 2, 6, 5, 7, 6],
  });
  assert.equal(splitting.classes.length, 2);
  assert.deepEqual(splitting.centralizer.simpleRootIndices, [1, 3, 5, 7]);
  const mixed = api.mixedClasses(splitting, branch.index);
  assert.deepEqual(mixed.connectedCentralizer.phi.slice(0, 4), branch.action);
  const orbit = mixed.classes.find((c) => c.members.length === 2);
  assert(orbit);
  assert.deepEqual(
    orbit.members.map((m) => m.name),
    branch.members,
  );
  assert.equal(orbit.componentStabilizerOrder, 1n);

  return { mixed, orbit };
}

/** Match a PSO16(F5) rational class against explicit projective tuples in the vector cover. */
function verifyProjectiveLift(api: FixtureAPI, branch: Branch): ReadonlySet<string> {
  const { mixed, orbit } = projectiveLiftClass(api, branch);
  const torus = api.subspets(mixed.semisimple.W, [], [1, 3, 5, 6, 7]);
  // x1/x0^5 = (x0*x1)^(-2) (x1/x0)^3 detects the sign of the lift.
  // Use the exact torus order and |W(D8)| / (2 * |W(A1)^4|) as budgets.
  const value = api.deligneLusztigMixedValue(mixed, torus, orbit, {
    character: [-2, 3, 0, 0, 0, 0, 0, 0],
    maximumPoints: 24 * 24 * 624,
    maximumElements: 161_280,
  });
  const match = value.intersection;
  assert.equal(match.semisimpleClass, mixed.semisimpleClass);
  assert.equal(match.torusOrder, 359_424n);
  assert.equal(match.points.length, 64);
  const exponents = match.points.map((p) =>
    p.point.coordinates.map((x) => Number(x.mul(24).toBigInt())),
  );
  const actual = new Set(exponents.map((tuple) => tuple.join(',')));
  assert.deepEqual(actual, expectedPoints(branch.sign));

  const generator = api.symbolicElement('a', { fieldDegree: 2 });
  const charts = match.points.map((p, i) => ({
    point: p,
    argument: exponents[i].map(
      (exponent): SymbolicElement => ({
        ...generator,
        expression: { kind: 'power', value: generator.expression, exponent },
      }),
    ),
  }));
  for (const member of orbit.members) {
    const formula = api.deligneLusztigContributionExpression(
      match,
      mixed.unipotentClasses,
      member,
      charts,
    );
    assert.equal(formula.unipotentClass.label, member.name);
    assert.equal(formula.terms.length, 64);
    assert.equal(formula.contributions.length, 128);
    const identityBlock = member.name.split(',').indexOf('11');
    for (const [i, term] of formula.terms.entries()) {
      assert.deepEqual(
        term.theta.argument,
        charts[i].argument.map((e) => e.expression),
      );
      const contributions = formula.contributions.filter((c) => c.point === match.points[i]);
      assert.deepEqual(
        contributions.map((c) => c.transport.componentIndex),
        [0, 1],
      );
      // GL2(q²) gives 1+q² for the split torus and 1−q² for
      // the nonsplit torus at identity. The regular unipotent factor contributes 1.
      const signs = contributions.map((c) => {
        let sign = 1;
        if (fourCycle(c.transport.weylWord, identityBlock)) {
          sign = -1;
        }
        assert.equal(c.theta, term.theta);
        assert.equal(c.weight.toString(), '1');
        assert(c.coefficient.equals(new api.LaurentPolynomial([1, 0, sign])));
        return sign;
      });
      assert.deepEqual(signs.sort(), [-1, 1]);
      assert(term.coefficient.equals(2));
    }
  }
  assert.equal(value.terms.length, 128);
  assert(value.terms.every((term) => term.theta.equals(branch.sign)));
  assert(value.value.equals(branch.sign * 128));
  return actual;
}

/** Run the two large intersections once each against the installed library. */
export function verifyProjectiveLifts(api: FixtureAPI): void {
  const [lift, nonlift] = liftBranches.map((branch) => verifyProjectiveLift(api, branch));
  for (const point of lift) {
    assert(!nonlift.has(point), 'A projective torus point has a unique rational lift sign');
  }
}

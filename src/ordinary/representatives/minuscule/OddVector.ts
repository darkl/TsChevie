import { coxgroup } from '../../../rootdata/RootDatum.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { greenTable, unipotentClasses } from '../../../unipotent/green/ValueTables.js';
import { rationalValue } from '../../../unipotent/green/factorization/GreenPolynomials.js';
import type { Field } from '../Field.js';
import { fields } from '../Field.js';
import { orientation } from '../Frame.js';
import { direct, equal, identity, matrices, reversal, type Matrix } from '../Matrix.js';
import { fixed } from '../Reciprocal.js';
import { trialityRoots } from '../TrialityRoots.js';
import { flag } from '../f4/Flag.js';

/** Projective D labels can combine several SO columns. Keep the
 * weighted diagram (including its fork) and match the entire ordinary
 * Green column. This also selects the right bit on 5311 and 5331,
 * where different primitive spaces carry the surviving character. */
function columns(r: number, minus: boolean) {
  let G;
  if (minus) {
    G = rootdatum('2D', r);
  } else {
    G = coxgroup('D', r);
  }
  const ad = greenTable(unipotentClasses(G, 3));
  const so = greenTable(
    unipotentClasses(rootdatum((['so', 'so-'] as const)[Number(minus)], 2 * r), 3),
  );
  return new Map(
    ad.columnNames.map((label, i) => {
      const name = ad.uc.classes[ad.classes[i][0]].name;
      const j = so.classes.findIndex(
        ([h], k) =>
          so.uc.classes[h].name === name &&
          ad.scalar.every((row, t) => rationalValue(row[i]).equals(rationalValue(so.scalar[t][k]))),
      );
      if (j < 0) {
        throw new Error('Missing vector lift of ' + label);
      }
      const [h, componentIndex] = so.classes[j];
      return [label, { partition: so.uc.classes[h].partition, componentIndex }];
    }),
  );
}
const cache = new Map<string, ReturnType<typeof columns>>();

// Published ³D₄ labels u0 through u6 in docs/triality-character-values.md.
const triality = ['11111111', '221111', '3221', '3311(11)', '3311(2)', '53', '71'];

/** Construct in a fixed isotropic flag. At a graph return the central
 * plane has Gram matrix diag(2,-2d). The two hyperbolic coordinates
 * x ± sqrt(d)y exchange under Frobenius, giving the pinned fork swap. */
export function oddVector(E: Field, q: number, phi: number[], order: number, label: string) {
  const r = phi.length,
    n = 2 * r,
    b = fields(q, false).base;
  const J = reversal(n),
    a = matrices(b),
    ext = matrices(E);
  if (order === 3) {
    const j = triality.indexOf(label);
    if (j < 0) {
      throw new RangeError('Unknown odd triality class');
    }
    const roots = trialityRoots(b, E, phi);
    const vector = roots.evaluate(roots.word(1, j));
    ext.checkForm(vector, J);
    return { vector, partition: label.split('(')[0].split('').map(Number) };
  }
  const minus = order === 2,
    key = r + ':' + order;
  let choices = cache.get(key);
  if (choices === undefined) {
    choices = columns(r, minus);
    cache.set(key, choices);
  }
  const mark = choices.get(label);
  if (mark === undefined) {
    throw new RangeError('Unknown orthogonal class ' + label);
  }
  const { partition } = mark;
  const blocks = fixed(
    b,
    {
      kind: 'block',
      label,
      rank: r,
      sign: 1,
      form: (['split', 'nonsplit'] as const)[Number(minus)],
      ...mark,
    },
    false,
  );
  const h = direct(blocks.map((c) => c.h)),
    u = direct(blocks.map((c) => c.u));
  let target: Matrix = J;
  const H = identity(n);
  if (minus) {
    const z = E.pow(E.generator, (E.size - 1) / (2 * (q - 1)));
    if (E.mul(z, z) !== b.generator || E.pow(z, q) !== E.neg(z)) {
      throw new Error('Incompatible quadratic embedding');
    }
    H[r - 1][r] = z;
    H[r][r - 1] = 1;
    H[r][r] = E.neg(z);
    target = ext.times(ext.star(H), ext.times(J, H));
  }
  const basis = flag(b, u, h, false, target);
  const p = a.solve(basis).inverse;
  if (partition.every((d) => d % 2 === 0)) {
    const frame = orientation(b);
    frame.veryEven(r, label.endsWith('-'));
    for (const c of blocks) {
      frame.linear(c.h.length / 2);
    }
    if (!equal(frame.adjust(p, false, false), p)) {
      // The middle swap changes orientation and preserves positive roots.
      [p[r - 1], p[r]] = [p[r], p[r - 1]];
    }
  }
  if (!equal(a.times(a.star(p), a.times(target, p)), h)) {
    throw new Error('Incorrect D flag form');
  }
  const vector = ext.conjugate(H, a.conjugate(p, u));
  ext.checkForm(vector, J);
  if (vector.some((row, i) => row.some((v, j) => j <= i && v !== Number(i === j)))) {
    throw new Error('D flag is not upper unitriangular');
  }
  return { vector, partition: partition.slice() };
}

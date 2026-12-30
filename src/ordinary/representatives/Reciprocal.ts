import type { OrdinaryFamily, OrdinaryFamilyPoint, OrdinaryGroup, OrdinaryMark } from '../index.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { fields, type Field, type Fields } from './Field.js';
import { direct, equal, identity, matrices, table, type Matrix } from './Matrix.js';
import { standardForm, transport } from './Forms.js';
import { multiplication, jordan } from './TypeA.js';
import type { OrdinaryMatrixRepresentative, OrdinaryPrimaryBlock } from './Types.js';
import { unitaryChains } from './Unitary.js';

interface Block {
  readonly s: Matrix;
  readonly u: Matrix;
  readonly h: Matrix;
}
type Fixed = Extract<OrdinaryMark, { kind: 'block' }>;
type Group = Extract<OrdinaryGroup, { kind: 'sp' | 'so-odd' | 'gsp' | 'pgsp' | 'psp' }>;

function scalar(x: number, d: number) {
  return table(d, (i, j) => Number(i === j) * x);
}

/** Pair an arbitrary linear block with its contragredient. */
function hyperbolic(
  b: Field,
  s: Matrix,
  u: Matrix,
  alternating: boolean,
  multiplier: number = 1,
): Block {
  const a = matrices(b),
    n = s.length;
  function pair(g: Matrix, c: number) {
    const inverse = a.solve(a.star(g)).inverse;
    return direct([g, inverse.map((row) => row.map((x) => b.mul(x, c)))]);
  }
  const h = table(2 * n, (i, j) => Number(Math.abs(i - j) === n));
  if (alternating) {
    for (let i = 0; i < n; i++) {
      h[n + i][i] = b.neg(1);
    }
  }
  return { s: pair(s, multiplier), u: pair(u, 1), h };
}

function fixed(b: Field, m: Fixed, sp: boolean): Block[] {
  const { partition, sign } = m;
  let lambda = 1;
  if (sign === -1) {
    lambda = b.neg(1);
  }
  const even = b.data.characteristic === 2;
  const blocks: Block[] = [];
  const sizes = [...new Set(partition)].sort((x, y) => x - y);
  if (!sp && sizes.filter((r) => r % 2 === 1).length > 1) {
    throw new RangeError('Matrix unavailable for several odd primitive signs');
  }
  let mark = 0;
  for (const d of sizes) {
    const count = partition.filter((k) => k === d).length;
    if ((d % 2 === 1) === sp || m.epsilonZeroParts?.includes(d)) {
      if (count % 2 !== 0) {
        throw new Error('Unpaired Jordan block');
      }
      for (let j = 0; j < count; j += 2) {
        blocks.push(hyperbolic(b, scalar(lambda, d), jordan(d), sp));
      }
      continue;
    }
    if (even) {
      if (d !== 2) {
        throw new RangeError('Matrix unavailable for this characteristic-two packet');
      }
      for (let j = 0; j < count; j++) {
        blocks.push({ s: identity(2), u: jordan(2), h: standardForm(b, 2, true) });
      }
      continue;
    }
    let multiplier = 1;
    if (sp) {
      const target = m.signs?.[mark++];
      if (target === undefined) {
        throw new Error('Missing symplectic primitive sign');
      }
      if (target < 0) {
        multiplier = b.generator;
      }
    } else {
      // The determinant of a symmetric chain equals its leading entry mod squares.
      multiplier = b.pow(b.neg(1), m.rank);
      if (m.discriminantSign === -1 || m.form === 'nonsplit') {
        multiplier = b.mul(multiplier, b.generator);
      }
    }
    for (let j = 0; j < count; j++) {
      let gamma = 1;
      if (sp && (partition.indexOf(d) + j + 1 - d / 2) % 2 !== 0) {
        gamma = b.neg(1);
      }
      if (j === 0) {
        gamma = b.mul(gamma, multiplier);
      }
      const h = table(d, () => 0);
      for (let i = 0; i < d; i++) {
        h[i][d - i - 1] = gamma;
        gamma = b.neg(gamma);
      }
      // Cayley(N/2) has linear term N, hence the same primitive forms as N.
      const u = unitaryChains(b, b.size, matrices(b)).unipotent(d);
      blocks.push({ s: scalar(lambda, d), u, h });
    }
  }
  return blocks;
}

/** Restrict a unitary chain and a Hermitian or skew-Hermitian trace pairing
 * from E=F_(q^2d) to the entry field. Use the same basis for all three. */
function negative(E: Field, q: number, d: number, lambda: number, n: number, sp: boolean): Block {
  const Q = q ** d,
    r = 2 * d;
  const chain = unitaryChains(E, Q, matrices(E, Q));
  const U = chain.unipotent(n),
    H = chain.form(n);
  let eta = 1;
  if (sp && E.data.characteristic !== 2) {
    eta = E.pow(E.generator, (Q + 1) / 2);
  }
  const cache = new Map<number, Matrix>();
  function entry(x: number, i: number, j: number) {
    let block = cache.get(x);
    if (block === undefined) {
      block = multiplication(E, q, r, x);
      cache.set(x, block);
    }
    return block[i % r][j % r];
  }
  function trace(x: number) {
    let sum = 0;
    for (let k = 0; k < r; k++) {
      sum = E.add(sum, x);
      x = E.pow(x, q);
    }
    if (sum >= q) {
      throw new Error('Trace outside the entry field');
    }
    return sum;
  }
  const s = table(
    n * r,
    (i, j) => Number(Math.floor(i / r) === Math.floor(j / r)) * entry(lambda, i, j),
  );
  const u = table(n * r, (i, j) => entry(U[Math.floor(i / r)][Math.floor(j / r)], i, j));
  const h = table(n * r, (i, j) => {
    const c = H[Math.floor(i / r)][Math.floor(j / r)];
    if (c === 0) {
      return 0;
    }
    const x = E.mul(E.pow(q ** (i % r), Q), q ** (j % r));
    return trace(E.mul(eta, E.mul(c, x)));
  });
  return { s, u, h };
}

function free(
  { base, over }: Fields,
  { degree: d, turn: t, sign, partition }: OrdinaryPrimaryBlock,
  sp: boolean,
  mu: number,
): Block[] {
  if (sign === -1) {
    const E = over(2 * d),
      lambda = E.at(turn(t));
    return partition.map((n) => negative(E, base.size, d, lambda, n, sp));
  }
  const E = over(d),
    a = matrices(base);
  const op = multiplication(E, base.size, d, E.at(turn(t)));
  return partition.map((n) =>
    hyperbolic(base, a.tensor(op, identity(n)), a.tensor(identity(d), jordan(n)), sp, mu),
  );
}

/** An exchanged root gives one symplectic space over the quadratic
 * field. In the power basis restriction takes the ordinary trace of B. */
function restrict(E: Field, q: number, { s, u, h }: Block): Block {
  const n = 2 * s.length;
  function lift(A: Matrix) {
    return table(n, (i, j) => {
      const x = A[Math.floor(i / 2)][Math.floor(j / 2)];
      if (x === 0) {
        return 0;
      }
      return multiplication(E, q, 2, x)[i % 2][j % 2];
    });
  }
  const gram = table(n, (i, j) => {
    const x = h[Math.floor(i / 2)][Math.floor(j / 2)];
    const y = E.mul(x, E.pow(q, (i % 2) + (j % 2)));
    const trace = E.add(y, E.pow(y, q));
    if (trace >= q) {
      throw new Error('Trace did not descend');
    }
    return trace;
  });
  return { s: lift(s), u: lift(u), h: gram };
}

/** Assemble the fixed eigenspaces and trace orbits in the prescribed ambient form. */
export function reciprocalRepresentative(
  group: Group,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  if (f.domain.kind !== 'primary' && f.domain.kind !== 'symplectic-class') {
    throw new RangeError('Expected reciprocal primary data');
  }
  const sp = group.kind !== 'so-odd',
    tower = fields(q, false),
    b = tower.base;
  const blocks: Block[] = [],
    primary: OrdinaryPrimaryBlock[] = [];
  const v = point.point.eigenvalues!;
  const multiplier = turn(v.mu ?? 0),
    mu = b.at(multiplier);
  if (f.domain.kind === 'symplectic-class') {
    let rho = turn(v.rho ?? 0);
    if (b.data.characteristic === 2) {
      rho = moduloOne(multiplier.mul(q / 2));
    }
    for (const block of f.domain.selfDual) {
      const { partition, rank, componentRepresentative, epsilonZeroParts } = block;
      let t = rho;
      if (block.root === 'minus') {
        t = moduloOne(rho.add(turn('1/2')));
      }
      const degree = block.returnDegree,
        E = tower.over(degree);
      primary.push({ degree, turn: String(t), partition });
      const count = new Set(partition.filter((d) => d % 2 === 0)).size;
      const signs = Array.from(
        { length: count },
        (_, i) =>
          (1 - 2 * (Math.floor(componentRepresentative / 2 ** (count - 1 - i)) % 2)) as 1 | -1,
      );
      const mark: Fixed = {
        kind: 'block',
        rank,
        sign: 1,
        partition,
        label: block.unipotentLabel,
        signs,
        ...(epsilonZeroParts !== undefined && { epsilonZeroParts }),
      };
      for (const chain of fixed(E, mark, true)) {
        const data = { ...chain, s: scalar(E.at(t), chain.s.length) };
        if (degree === 2) {
          blocks.push(restrict(E, q, data));
        } else {
          blocks.push(data);
        }
      }
    }
  }
  for (const m of f.marks) {
    if (m.kind === 'block') {
      let t = '0';
      if (m.sign === -1) {
        t = '1/2';
      }
      primary.push({ degree: 1, turn: t, partition: m.partition });
      blocks.push(...fixed(b, m, sp));
    }
  }
  for (const [i, slot] of f.domain.slots.entries()) {
    const start = f.inputs.length - f.domain.slots.length;
    const data = { ...slot, turn: String(v[f.inputs[start + i].name]) };
    primary.push(data);
    blocks.push(...free(tower, data, sp, mu));
  }
  const H = direct(blocks.map((x) => x.h)),
    J = standardForm(b, 2 * group.rank + Number(!sp), sp);
  if (H.length !== J.length) {
    throw new Error('Wrong dimension for the selected spectrum');
  }
  const a = matrices(b),
    p = transport(b, H, J, sp);
  const semisimple = a.conjugate(p, direct(blocks.map((x) => x.s)));
  const unipotent = a.conjugate(p, direct(blocks.map((x) => x.u)));
  const matrix = a.times(semisimple, unipotent),
    determinant = a.solve(matrix).determinant;
  a.checkForm(semisimple, J, mu);
  a.checkForm(unipotent, J);
  if (determinant !== b.pow(mu, group.rank) || !equal(matrix, a.times(unipotent, semisimple))) {
    throw new Error('Invalid reciprocal factors');
  }
  let quotient: OrdinaryMatrixRepresentative['quotient'];
  if (f.domain.kind === 'symplectic-class') {
    if (group.kind === 'pgsp') {
      quotient = { kernel: 'scalars', stabilizer: f.domain.scalarOrder };
    }
    if (group.kind === 'psp') {
      quotient = { kernel: 'sign', stabilizer: f.domain.scalarOrder };
    }
  }
  return {
    kind: 'matrix',
    ...(f.domain.kind === 'symplectic-class' && { multiplier: mu }),
    ...(quotient !== undefined && { quotient }),
    field: b.data,
    point,
    matrix,
    semisimple,
    unipotent,
    primary,
    gram: J,
    determinant,
  };
}

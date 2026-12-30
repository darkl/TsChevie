import type { EigenvalueExpression as Expression } from '../../symbolic/ExpressionTypes.js';
import type { OrdinaryPhase } from '../Types.js';
import type { OrdinarySymplecticClass } from './Types.js';

function raised(x: Expression, n: bigint): Expression {
  if (n === 1n) {
    return x;
  }
  if (!Number.isSafeInteger(Number(n))) {
    throw new RangeError('Reduced exponent exceeds the exact range');
  }
  return { kind: 'power', value: x, exponent: Number(n) };
}

/** Multiplicative normal form on a rooted similitude class. In turns the
 * scalar part is a power of rho and a sign. A d-step Frobenius contributes
 * the sign of the multiplier to the power d on each occurrence of rho. */
export function similitudeReduction(domain: OrdinarySymplecticClass, even: boolean) {
  const nonsquare = domain.multiplierSquareClass === 'nonsquare';
  function reduce(input: Expression): Expression {
    const factors = new Map<string, { atom: Expression; power: bigint }>();
    const mu = { kind: 'eigenvalue' as const, name: 'mu', degree: 1 };
    let root: Expression | undefined;
    let sign = 0n,
      exponent = 0n;
    function add(atom: Expression, n: bigint) {
      const key = JSON.stringify(atom);
      factors.set(key, { atom, power: (factors.get(key)?.power ?? 0n) + n });
    }
    function visit(x: Expression, n: bigint, j: number): void {
      switch (x.kind) {
        case 'constant':
          if (x.value === -1) {
            sign += n;
          }
          return;
        case 'product':
          for (const factor of x.factors) {
            visit(factor, n, j);
          }
          return;
        case 'power':
          visit(x.value, n * BigInt(x.exponent), j);
          return;
        case 'frobenius':
          visit(x.value, n, j + x.power);
          return;
        case 'norm':
          for (let i = 0; i < x.fromDegree; i += x.toDegree) {
            visit(x.value, n, j + i);
          }
          return;
        case 'even-square-root':
          if (even && x.value.kind === 'eigenvalue' && x.value.name === 'mu') {
            root = x;
            exponent += n;
            return;
          }
          break;
        case 'eigenvalue':
          if (x.name === 'mu') {
            exponent += 2n * n;
            return;
          }
          if (x.name === 'rho') {
            root = x;
            exponent += n;
            if (nonsquare) {
              sign += n * BigInt(j);
            }
            return;
          }
          j %= x.degree;
      }
      if (j === 0) {
        add(x, n);
      } else {
        add({ kind: 'frobenius', power: j, value: x }, n);
      }
    }
    visit(input, 1n, 0);
    const parity = ((exponent % 2n) + 2n) % 2n;
    const parts: Expression[] = [];
    if (!even && sign % 2n !== 0n) {
      parts.push({ kind: 'constant', value: -1 });
    }
    if (root !== undefined && parity !== 0n) {
      parts.push(root);
    }
    add(mu, (exponent - parity) / 2n);
    for (const key of [...factors.keys()].sort()) {
      const { atom, power } = factors.get(key)!;
      if (power !== 0n) {
        parts.push(raised(atom, power));
      }
    }
    if (parts.length === 0) {
      return { kind: 'constant', value: 1 };
    }
    if (parts.length === 1) {
      return parts[0];
    }
    return { kind: 'product', factors: parts };
  }
  return (phase: OrdinaryPhase): OrdinaryPhase => {
    if (phase.kind !== 'eigenvalues') {
      return phase;
    }
    const { multiplier } = phase;
    return {
      ...phase,
      arguments: phase.arguments.map(reduce),
      powers: phase.powers.map((t) => ({ ...t, argument: reduce(t.argument) })),
      ...(multiplier !== undefined && {
        multiplier: { ...multiplier, argument: reduce(multiplier.argument) },
      }),
    };
  };
}

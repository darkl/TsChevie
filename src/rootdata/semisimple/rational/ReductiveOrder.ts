// Ordinary reductive order conventions follow MIT Chevie.jl generic_order
// and reflection degrees in src/Cosets.jl and src/PermRoot.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { characteristicPolynomial } from '../../../algebra/CharacteristicPolynomial.js';
import { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { family, type CartanComponent } from '../../../coxeter/CartanFamilies.js';
import type { RootDatumCoset } from '../../RootDatumCoset.js';

function power(exponent: number): LaurentPolynomial {
  return new LaurentPolynomial([1n], exponent);
}

function permutationCycles(permutation: readonly number[]): number[][] {
  const seen = new Set<number>();
  const result: number[][] = [];

  for (let start = 0; start < permutation.length; start++) {
    if (seen.has(start)) {
      continue;
    }

    const cycle: number[] = [];
    let i = start;

    while (!seen.has(i)) {
      seen.add(i);
      cycle.push(i);
      i = permutation[i];
    }

    if (i !== start) {
      throw new Error('Frobenius simple-root action is not a permutation');
    }

    result.push(cycle);
  }

  return result;
}

function graphOrder(permutation: readonly number[]): number {
  const cycles = permutationCycles(permutation);
  let result = 1;

  for (const cycle of cycles) {
    // Connected finite crystallographic diagram automorphisms have order 1, 2 or 3.
    if (cycle.length > 1) {
      if (result !== 1 && result !== cycle.length) {
        throw new Error('Unexpected connected diagram automorphism order');
      }
      result = cycle.length;
    }
  }

  return result;
}

type TwistedFactors = (
  rank: number,
  degrees: readonly number[],
  order: number,
  length: number,
) => readonly LaurentPolynomial[];

function unitaryFactors(
  _rank: number,
  degrees: readonly number[],
  order: number,
  length: number,
): readonly LaurentPolynomial[] {
  if (order !== 2) {
    throw new RangeError('The unitary diagram action must have order two');
  }

  // In A and E6 the involution is -w0, hence acts by (-1)^d on degree-d invariants.
  return degrees.map((d) => {
    if (d % 2 === 0) {
      return power(length * d).sub(1);
    }
    return power(length * d).add(1);
  });
}

function orthogonalFactors(
  rank: number,
  _degrees: readonly number[],
  order: number,
  length: number,
): readonly LaurentPolynomial[] {
  if (order === 2) {
    // The graph involution negates the degree-rank Pfaffian invariant.
    return [
      ...Array.from({ length: rank - 1 }, (_, i) => power(2 * length * (i + 1)).sub(1)),
      power(length * rank).add(1),
    ];
  }

  if (order === 3 && rank === 4) {
    // Triality has zeta3 and zeta3^2 on the degree-four pair.
    return [
      power(2 * length).sub(1),
      power(6 * length).sub(1),
      power(8 * length)
        .add(power(4 * length))
        .add(1),
    ];
  }

  throw new RangeError('Unsupported orthogonal diagram action');
}

const twistedFactors: ReadonlyMap<string, TwistedFactors> = new Map([
  ['A', unitaryFactors],
  ['D', orthogonalFactors],
  ['E', unitaryFactors],
]);

function orbitFactors(
  component: CartanComponent,
  simple: readonly number[],
  length: number,
): readonly LaurentPolynomial[] {
  const positions = new Map(component.indices.map((root, i) => [root, i]));
  const returned = component.indices.map((root) => {
    let image = root;
    for (let k = 0; k < length; k++) {
      image = simple[image];
    }
    const position = positions.get(image);
    if (position === undefined) {
      throw new Error('Frobenius component orbit did not return to its initial root base');
    }
    return position;
  });
  const order = graphOrder(returned);
  const degrees = family(component.type, component.indices.length).degrees(
    component.indices.length,
  );

  if (order === 1) {
    return degrees.map((d) => power(length * d).sub(1));
  }

  const rule = twistedFactors.get(component.type);
  if (rule === undefined) {
    throw new RangeError('Unsupported finite crystallographic diagram action');
  }
  return rule(component.indices.length, degrees, order, length);
}

/**
 * Order of a connected ordinary qF-form, with q formal. Component cycles use
 * the ordered return diagram action over q^length. The torus factor is
 * det(qI-F on X) divided by its simple-root permutation factor, retaining
 * central directions and coupled isogeny lattices without Weyl enumeration.
 */
export function connectedOrderPolynomial(coset: RootDatumCoset): LaurentPolynomial {
  const W = coset.W;
  const simple = coset.phi.slice(0, W.semisimpleRank);
  let rootDeterminant = LaurentPolynomial.of(1);
  for (const cycle of permutationCycles(simple)) {
    rootDeterminant = rootDeterminant.mul(power(cycle.length).sub(1));
  }

  const componentOf = Array<number>(W.semisimpleRank);
  for (const [i, component] of W.components.entries()) {
    for (const root of component.indices) {
      componentOf[root] = i;
    }
  }
  const componentPermutation = W.components.map(
    (component) => componentOf[simple[component.indices[0]]],
  );
  let result = characteristicPolynomial(coset.F).divExact(rootDeterminant).mul(power(W.N));

  for (const cycle of permutationCycles(componentPermutation)) {
    const component = W.components[cycle[0]];
    for (const factor of orbitFactors(component, simple, cycle.length)) {
      result = result.mul(factor);
    }
  }

  return result;
}

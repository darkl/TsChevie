import { ONE, ZERO, q } from '../../algebra/LaurentPolynomial.js';
import type { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../rootdata/RootDatumConstructors.js';
import { unipotentCharacters } from '../UnipotentCharacters.js';
import { polynomialCombination } from '../green/GreenKernel.js';
import { greenColumnSolver } from '../green/GreenColumn.js';
import type { GreenColumnSolver } from '../green/GreenColumn.js';
import { effectiveRationalColumns } from '../classical/ClassicalFamily.js';
import {
  bipartitions,
  evenSignedParameters,
  typeDSymbols,
} from '../classical/characters/ClassicalSymbols.js';
import type { Bipartition, EvenSignedParameter } from '../classical/characters/ClassicalSymbols.js';
import { factorial, partitionCentralizer } from '../classical/characters/SymmetricCharacters.js';
import { signedCharacter } from '../classical/characters/SignedCharacters.js';
import { evenSignedCharacterValue } from './EvenSignedCharacters.js';
import { twistedDCharacterParameters } from './TwistedDCharacters.js';
import { twistedDCharacterBasis } from './TwistedDSymbols.js';
import { typeDSpringerData } from './TypeDSpringer.js';
import { twistedDComparisonSign } from './TypeDNormalization.js';
interface ColumnFrame {
  readonly classes: readonly EvenSignedParameter[];
  readonly parameters: readonly EvenSignedParameter[];
  readonly value: (row: number, cycle: EvenSignedParameter) => bigint;
  readonly classSizes: readonly bigint[];
  readonly order: bigint;
  readonly determinants: readonly LaurentPolynomial[];
  readonly almost: readonly number[];
  readonly shift: number;
  readonly sign: 1 | -1;
}
interface ColumnFactors {
  readonly selected: readonly number[];
  readonly solver: GreenColumnSolver;
}
/** One rational value column and its ordinary Green evaluations, with no dense table. */
export interface TypeDUnipotentColumn {
  readonly values: readonly ValuePolynomial[];
  green(cycles: Bipartition, degeneracy?: 0 | 1): ValuePolynomial;
}
const frames = new Map<string, ColumnFrame>();
const factors = new Map<string, ColumnFactors>();
const columns = new Map<string, TypeDUnipotentColumn>();
function frame(rank: number, twisted: boolean, defect: number): ColumnFrame {
  const key = JSON.stringify([rank, twisted, defect]);
  const prior = frames.get(key);
  if (prior) {
    return prior;
  }
  const relative = rank - defect ** 2;
  const principal = defect === 0;
  let parameters: readonly EvenSignedParameter[], classes: readonly EvenSignedParameter[];
  let value: ColumnFrame['value'];
  if (principal && !twisted) {
    ({ characters: parameters, classes } = evenSignedParameters(rank));
    value = (i, c) => evenSignedCharacterValue(parameters[i], c);
  } else {
    let rows: readonly Bipartition[];
    if (principal) {
      rows = twistedDCharacterParameters(rank);
      classes = bipartitions(rank)
        .filter((c) => c[1].length % 2 === 1)
        .map((partitions) => ({ partitions }));
    } else {
      rows = bipartitions(relative);
      classes = rows.map((partitions) => ({ partitions }));
    }
    parameters = rows.map((partitions) => ({ partitions }));
    value = (i, c) => signedCharacter(parameters[i].partitions, c.partitions);
  }
  const order = 2n ** BigInt(relative - Number(principal)) * factorial(relative);
  const classSizes = classes.map(({ partitions: [positive, negative], degeneracy }) => {
    const reduction = Number(principal && degeneracy === undefined);
    return (
      order /
      (partitionCentralizer(positive) *
        partitionCentralizer(negative) *
        2n ** BigInt(positive.length + negative.length - reduction))
    );
  });
  const determinants = classes.map(({ partitions: [positive, negative] }) =>
    [...positive.map((d) => q.pow(d).sub(1)), ...negative.map((d) => q.pow(d).add(1))].reduce(
      (a, b) => a.mul(b),
      ONE,
    ),
  );
  let almost: readonly number[];
  if (twisted) {
    almost = twistedDCharacterBasis(rank).almostSeries[defect / 2];
    if (!principal && relative === 1) {
      almost = [...almost].reverse();
    }
  } else {
    almost = typeDSymbols(rank).flatMap((s, i) => (s.defect === 2 * defect ? [i] : []));
  }
  let sign: 1 | -1 = 1;
  if (twisted) {
    sign = twistedDComparisonSign(defect);
  }
  const result: ColumnFrame = {
    parameters,
    classes,
    value,
    order,
    classSizes,
    determinants,
    almost,
    shift: (rank - relative) / 2,
    sign,
  };
  frames.set(key, result);
  return result;
}
/**
 * Evaluate a supplied characteristic-two D column via reciprocal Weyl pairings.
 * The selected dimensions include their complete boundary blocks. Actual values
 * use the transpose of the family Fourier matrix, including the nonsplit source sign.
 * The rational column follows effectiveRationalColumns, in the connected vector datum.
 */
export function typeDUnipotentColumn(
  rank: number,
  twisted: boolean,
  column: number,
): TypeDUnipotentColumn {
  const key = JSON.stringify([rank, twisted, column]);
  const prior = columns.get(key);
  if (prior) {
    return prior;
  }
  const data = typeDSpringerData(rank, 2, false, twisted);
  const target = effectiveRationalColumns(data)[column];
  if (!target) {
    throw new RangeError('Invalid characteristic-two D rational column');
  }
  const [support, point] = target;
  const bound = data.classes[support].dimBu;
  const almost = new Map<number, ValuePolynomial>();
  let principal:
    | {
        frame: ColumnFrame;
        values: readonly ValuePolynomial[];
      }
    | undefined;
  for (const ss of data.series) {
    if (!ss.localSystems.some(([c]) => c === support)) {
      continue;
    }
    const f = frame(rank, twisted, ss.defect);
    const k = JSON.stringify([rank, twisted, ss.defect, bound]);
    let cached = factors.get(k);
    if (!cached) {
      const selected = ss.localSystems.flatMap(([c], i) =>
        data.classes[c].dimBu <= bound ? [i] : [],
      );
      const solver = greenColumnSolver({
        bound,
        dimensions: selected.map((i) => data.classes[ss.localSystems[i][0]].dimBu),
        reciprocal: {
          characters: selected.map((i) => f.classes.map((c) => f.value(i, c))),
          classSizes: f.classSizes,
          order: f.order,
          gradedRegular: f.determinants,
        },
      });
      cached = { selected, solver };
      factors.set(k, cached);
    }
    const selectedValues = cached.solver.column(
      cached.selected.map((i) => {
        const [c, chi] = ss.localSystems[i];
        if (c === support) {
          return data.classes[c].componentCharacters[chi][point];
        } else {
          return 0n;
        }
      }),
    );
    const values = Array<ValuePolynomial>(ss.localSystems.length).fill(ZERO);
    for (const [j, i] of cached.selected.entries()) {
      const v = selectedValues[j];
      let shifted;
      if ('denominator' in v) {
        shifted = polynomialCombination([
          [v.numerator.shift(f.shift), new Rational(f.sign, v.denominator)],
        ]);
      } else {
        shifted = v.shift(f.shift).mul(f.sign);
      }
      values[i] = shifted;
      if (!shifted.isZero) {
        almost.set(f.almost[i], shifted);
      }
    }
    if (ss.defect === 0) {
      principal = { frame: f, values };
    }
  }
  let G;
  if (twisted) {
    G = rootdatum('so-', 2 * rank);
  } else {
    G = rootdatum('so', 2 * rank);
  }
  const catalog = unipotentCharacters(G);
  const values = Array<ValuePolynomial>(catalog.characters.length).fill(ZERO);
  for (const family of catalog.families) {
    for (const [j, actual] of family.characterIndices.entries()) {
      values[actual] = polynomialCombination(
        family.characterIndices.flatMap((i, k) => {
          const v = almost.get(i);
          if (v) {
            return [[v, family.fourier[k][j]] as const];
          } else {
            return [];
          }
        }),
      );
    }
  }
  const result: TypeDUnipotentColumn = {
    values: Object.freeze(values),
    green(cycles: Bipartition, degeneracy?: 0 | 1): ValuePolynomial {
      if (!principal) {
        return ZERO;
      }
      const p = principal;
      return polynomialCombination(
        p.values.flatMap((v, i) => {
          if (v.isZero) {
            return [];
          }
          let coefficient = signedCharacter(p.frame.parameters[i].partitions, cycles);
          if (!twisted) {
            let c: EvenSignedParameter;
            if (degeneracy === undefined) {
              c = { partitions: cycles };
            } else {
              c = { partitions: cycles, degeneracy };
            }
            coefficient = evenSignedCharacterValue(p.frame.parameters[i], c);
          }
          return [[v, coefficient] as const];
        }),
      );
    },
  };
  columns.set(key, result);
  return result;
}

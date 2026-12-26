import { expect, it } from 'vitest';
import { typeDOddGreenColumn } from '../src/unipotent/type-d/TypeDColumn.js';
import { typeDFamilyData } from '../src/unipotent/type-d/TypeDData.js';
import { typeDSpringerData } from '../src/unipotent/type-d/TypeDSpringer.js';
import {
  classicalValueData,
  effectiveRationalColumns,
} from '../src/unipotent/classical/ClassicalFamily.js';
import { integralLeviPolynomialPower } from '../src/unipotent/levi/shared/LeviCharacters.js';

// Principal and shifted rows have different cuspidal exponents. Check
// both in native column order before the full-isometry transport of §6.
it.each([4, 5])(
  'recovers marked Green columns in both odd-field D%i forms by reciprocal pairing',
  (rank) => {
    for (const twisted of [false, true]) {
      const data = typeDSpringerData(rank, 0, false, twisted);
      const family = typeDFamilyData(rank, 0, data, twisted);
      const full = classicalValueData(family);
      const columns = effectiveRationalColumns(data);
      let offset = 0;
      for (const [index, series] of family.series.entries()) {
        const defect = data.series[index].defect;
        for (const [i, cycles] of series.rowBipartitions.entries()) {
          const fork = series.rowDegeneracies?.[i] ?? undefined;
          for (const [column] of columns.entries()) {
            const expected = full.green[offset + i][column].toRationalPolynomial();
            const actual = typeDOddGreenColumn(rank, twisted, column, defect, cycles, fork);
            expect(integralLeviPolynomialPower(actual, 1)).toEqual(
              integralLeviPolynomialPower(expected, 1),
            );
          }
        }
        offset += series.rowBipartitions.length;
      }
    }
  },
  15000,
);

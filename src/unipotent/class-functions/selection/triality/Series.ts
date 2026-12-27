import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import type { TrialityOrdinaryClass } from '../../irreducible/triality/classes/TrialityClassTypes.js';
import { trialityJordanUnipotentValue } from '../../irreducible/triality/series/TrialityJordanUnipotent.js';
import { trialityInvolutionCharacterExpression } from '../../irreducible/triality/s2/TrialityS2Series.js';
import { trialitySplitA1CharacterExpression } from '../../irreducible/triality/a1/TrialityA1Series.js';
import { trialityNonsplitA1CharacterExpression } from '../../irreducible/triality/a1/TrialityNonsplitA1Series.js';
import { trialityCubicCenterA1CharacterExpression } from '../../irreducible/triality/a1/TrialityCubicA1Series.js';
import { trialityNonsplitCubicCenterA1CharacterExpression } from '../../irreducible/triality/a1/TrialityNonsplitCubicA1Series.js';
import { trialitySplitA2CharacterExpression } from '../../irreducible/triality/a2/TrialityA2Series.js';
import { trialityUnitaryA2CharacterExpression } from '../../irreducible/triality/a2/TrialityUnitaryA2Series.js';
import { trialityRegularTorusCharacterExpression } from '../../irreducible/triality/toral/TrialityRegularTorus.js';
import type { Frame } from './Frame.js';
import type { Stratum } from './Strata.js';

const providers = {
  split: {
    'A1³': trialitySplitA1CharacterExpression,
    A1: trialityCubicCenterA1CharacterExpression,
    A2: trialitySplitA2CharacterExpression,
  },
  nonsplit: {
    'A1³': trialityNonsplitA1CharacterExpression,
    A1: trialityNonsplitCubicCenterA1CharacterExpression,
    A2: trialityUnitaryA2CharacterExpression,
  },
};
const rankOne = ['trivial', 'steinberg'] as const;

type Builder =
  | typeof trialityRegularTorusCharacterExpression
  | typeof trialityJordanUnipotentValue
  | typeof trialityInvolutionCharacterExpression
  | (typeof providers)[keyof typeof providers][keyof typeof providers.split];

/** A dual label together with its evaluator on the marked triality class. */
export interface Row {
  readonly label: string;
  make(c: TrialityOrdinaryClass): ReturnType<Builder>;
}

export function* seriesRows(
  { derived: G }: Frame,
  p: Stratum['parameter'],
): Generator<Row, void, undefined> {
  switch (p.kind) {
    case 'regular':
      yield {
        label: 'regular',
        make: (c: TrialityOrdinaryClass) =>
          trialityRegularTorusCharacterExpression(G, { name: 'theta', torus: p.torus }, c),
      };
      return;
    case 'fixed':
      if (p.series === 'unipotent') {
        for (const { name } of unipotentCharacters(G).characters) {
          yield {
            label: name,
            make: (c: TrialityOrdinaryClass) => trialityJordanUnipotentValue(G, name, c),
          };
        }
        return;
      }
      for (const overQ of rankOne) {
        for (const overQ3 of rankOne) {
          yield {
            label: overQ + ' × ' + overQ3,
            make: (c: TrialityOrdinaryClass) =>
              trialityInvolutionCharacterExpression(G, { overQ, overQ3 }, c),
          };
        }
      }
      return;
    case 'cyclic':
      if (p.series === 'A2') {
        const build = providers[p.form].A2;
        for (const unipotent of [[3], [2, 1], [1, 1, 1]] as const) {
          yield {
            label: unipotent.join(''),
            make: (c: TrialityOrdinaryClass) => build(G, { name: 'k1', unipotent }, c),
          };
        }
        return;
      }
      const build = providers[p.form][p.series];
      for (const unipotent of rankOne) {
        yield {
          label: unipotent,
          make: (c: TrialityOrdinaryClass) => build(G, { name: 'k1', unipotent }, c),
        };
      }
  }
}

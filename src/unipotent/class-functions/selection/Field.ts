import { divisors } from '../../../algebra/Divisors.js';
import { condition, typeAForm } from './type-a/Fields.js';
import type { OrdinaryTypeAGroup, OrdinaryTypeARequest } from './type-a/Types.js';
import { names as orthogonalForms } from './orthogonal/Names.js';
import { residues as evenResidues } from '../irreducible/e8/Fields.js';
import type { OrdinaryField, OrdinaryGroup } from './Types.js';
import { f4Characteristic, f4Residues } from '../irreducible/f4/Fields.js';
import { oddPrime, oddResidues } from '../irreducible/e8/odd/Fields.js';

const odd7Residues = [1, 3, 5, 7, 9, 11] as const;
const centralForms = ['adjoint', 'simply-connected', 'regular', 'simple'] as const;
export function fieldDomain(group: OrdinaryGroup): OrdinaryField {
  if ('fieldIndex' in group) {
    throw new RangeError('A determinant family must pass its resolved field to the selector');
  }
  let characteristic: Extract<OrdinaryField, { kind: 'prime-power' }>['characteristic'] = 'any';
  const residues: { modulus: number; residue: number }[] = [];
  switch (group.kind) {
    case 'ree-g2':
    case 'ree-f4':
      if (group.mParity !== 0 && group.mParity !== 1) {
        throw new RangeError('Choose parity 0 or 1 for the Ree field exponent m');
      }
      return group;
    case 'tits':
      return Object.freeze({ kind: 'fixed', fieldSize: 2 });
    case 'triality':
      if (group.characteristic === 2) {
        characteristic = 2;
      } else if (group.characteristic === 0) {
        characteristic = 'odd';
      } else {
        throw new RangeError('Choose 0 (odd) or 2 (even) for triality');
      }
      break;
    case 'e7': {
      if (group.characteristic === 0) {
        if (
          !centralForms.includes(group.isogeny) ||
          'qMod3' in group ||
          !odd7Residues.includes(group.qMod12)
        ) {
          throw new RangeError('Select a central form and odd residue modulo 12 for E₇');
        }
        characteristic = 'above-three';
        if (group.qMod12 % 3 === 0) {
          characteristic = 3;
        }
        residues.push({ modulus: 12, residue: group.qMod12 });
      } else {
        if (
          group.characteristic !== 2 ||
          'qMod12' in group ||
          !centralForms.includes(group.isogeny) ||
          ![1, 2].includes(group.qMod3)
        ) {
          throw new RangeError(
            'Choose an E₇ isogeny and residue modulo three in characteristic two',
          );
        }
        characteristic = 2;
        residues.push({ modulus: 3, residue: group.qMod3 });
      }
      break;
    }
    case 'e6':
      if (!['split', 'twisted'].includes(group.form) || !centralForms.includes(group.isogeny)) {
        throw new RangeError('Choose an E₆ graph form and isogeny');
      }

      if (group.characteristic === 2 && (group.qMod3 === 1 || group.qMod3 === 2)) {
        characteristic = 2;
      } else if (group.characteristic === 0 && [0, 1, 2].includes(group.qMod3)) {
        characteristic = 'odd';
        if (group.qMod3 === 0) {
          characteristic = 3;
        }
      } else {
        throw new RangeError('Choose a field residue compatible with the characteristic');
      }
      residues.push({ modulus: 3, residue: group.qMod3 });
      break;
    case 'f4': {
      if (!f4Residues.includes(group.qMod12)) {
        throw new RangeError('Select a prime power residue modulo 12 for F₄');
      }
      const prime = f4Characteristic(group);
      characteristic = 'above-three';
      if (prime !== 0) {
        characteristic = prime;
      }
      residues.push({ modulus: 12, residue: group.qMod12 });
      break;
    }
    case 'suzuki':
      return group;
    case 'spin':
    case 'regular-spin':
    case 'gspin':
    case 'omega':
    case 'pomega':
    case 'half-spin':
    case 'half-spin-image':
      if ('characteristic' in group) {
        if (group.characteristic !== 2 || 'qMod8' in group || 'sector' in group) {
          throw new RangeError('At two omit the odd residue and restriction sector');
        }
        characteristic = 2;
        break;
      }
      characteristic = 'odd';
      residues.push({ modulus: 8, residue: group.qMod8 });
      break;
    case 'so-odd':
      characteristic = 'odd';
      break;
    case 'orthogonal':
    case 'gsp':
    case 'psp':
    case 'pgsp':
    case 'sp':
      if (group.characteristic === 2 && 'qMod4' in group) {
        throw new RangeError('Only odd fields use a residue modulo four');
      }
      if (
        group.kind !== 'sp' &&
        group.characteristic === 0 &&
        group.qMod4 !== 1 &&
        group.qMod4 !== 3
      ) {
        throw new RangeError('Choose odd residue 1 or 3 modulo four');
      }
      if (group.characteristic === 2) {
        characteristic = 2;
      } else if (group.characteristic === 0) {
        characteristic = 'odd';
      } else {
        throw new RangeError('Select the odd (0) or even (2) branch');
      }
      break;
    case 'g2':
      if (group.characteristic === 0) {
        characteristic = 'above-three';
      } else {
        characteristic = group.characteristic;
      }
      if ('qMod3' in group) {
        residues.push({ modulus: 3, residue: group.qMod3 });
      }
      break;
    case 'e8':
      if ('qMod60' in group) {
        oddPrime(group);
        characteristic = 'odd';
        residues.push({ modulus: 60, residue: group.qMod60 });
      } else {
        if (!evenResidues.includes(group.qMod15)) {
          throw new RangeError('Select a power of two modulo 15');
        }
        characteristic = 2;
        residues.push({ modulus: 15, residue: group.qMod15 });
      }
      break;
  }
  if ('qMod4' in group && group.qMod4 !== undefined) {
    residues.push({ modulus: 4, residue: group.qMod4 });
  }
  return Object.freeze({
    kind: 'prime-power',
    characteristic,
    residues: Object.freeze(residues.map((x) => Object.freeze(x))),
  });
}

/** A field branch with a usable initial group and an optional adjustable size.
 * The ID describes the group template. Individual family IDs include the chosen size. */
export interface OrdinaryGroupChoice {
  readonly id: string;
  readonly group: OrdinaryGroup;
  readonly field: OrdinaryField;
  readonly size?: {
    readonly key: 'dimension' | 'rank';
    readonly minimum: number;
    readonly step: 1 | 2 | 4;
  };
}

/** Version the public ordering and sort group keys independently of property insertion order. */
export function groupKey(group: OrdinaryGroup): string {
  return 'ordinary/v1/' + encodeURIComponent(JSON.stringify(group, Object.keys(group).sort()));
}

// These templates have no attached central torus. Test the very same
// determinant conditions as the full catalog without constructing its
// class counts, lifts, or any character values.
function* determinantTemplates(
  group:
    | Exclude<OrdinaryTypeARequest, { kind: 'type-a' }>
    | { kind: 'type-a'; dimension: number; form: 'linear' | 'unitary'; kernelOrder: number },
): Generator<OrdinaryGroupChoice, void, undefined> {
  const { kind, dimension } = group;
  let step: 1 | -1 = 1;
  if (typeAForm(group) === 'unitary') {
    step = -1;
  }
  for (const fieldIndex of divisors(2 * dimension)) {
    const field = condition({ dimension, step, fieldIndex, requiredPrimePart: 1 });
    if (field === undefined) {
      continue;
    }
    let template: OrdinaryTypeAGroup;
    if (kind === 'type-a') {
      template = Object.freeze({
        kind,
        dimension,
        form: group.form,
        kernelOrder: group.kernelOrder,
        fieldIndex,
        kernelCoordinates: Object.freeze([]),
        frobenius: Object.freeze([]),
      });
    } else {
      template = Object.freeze({ kind, dimension, fieldIndex });
    }
    yield { group: template, field, id: groupKey(template) };
  }
}

/**
 * List the selectable isogenies and field branches without opening a family catalog.
 * Recompute ordinaryTypeABranches after resizing a determinant family.
 * A Suzuki template admits both parities. An odd G₂ template retains the mod-four phase.
 * @example
 * ordinarySelectionGroups().some(c=>c.group.kind==='gu'&&c.size?.key==='dimension'); // true
 */
export function ordinarySelectionGroups(): readonly OrdinaryGroupChoice[] {
  const choices: OrdinaryGroupChoice[] = [];
  function add(group: OrdinaryGroup, size?: OrdinaryGroupChoice['size']) {
    choices.push({
      id: groupKey(group),
      group,
      field: fieldDomain(group),
      ...(size !== undefined && { size }),
    });
  }
  const dimension = { key: 'dimension', minimum: 1, step: 1 } as const;
  add({ kind: 'torus', frobenius: [[1]] });
  for (const kind of ['gl', 'gu'] as const) {
    add({ kind, dimension: 1 }, dimension);
  }
  for (const kind of ['sl', 'su', 'psl', 'psu', 'pgl', 'pgu'] as const) {
    for (const choice of determinantTemplates({ kind, dimension: 3 })) {
      choices.push({ ...choice, size: dimension });
    }
  }
  for (const form of ['linear', 'unitary'] as const) {
    const request = { kind: 'type-a', dimension: 4, form, kernelOrder: 2 } as const;
    for (const choice of determinantTemplates(request)) {
      choices.push({ ...choice, size: { key: 'dimension', minimum: 2, step: 2 } });
    }
  }
  const rank = { key: 'rank', minimum: 1, step: 1 } as const;
  add({ kind: 'so-odd', rank: 1 }, rank);
  for (const characteristic of [0, 2] as const) {
    add({ kind: 'sp', rank: 1, characteristic }, rank);
    for (const isogeny of ['adjoint', 'simply-connected', 'regular'] as const) {
      for (const orientation of ['forward', 'inverse'] as const) {
        add({ kind: 'triality', characteristic, isogeny, orientation });
      }
    }
  }
  for (const kind of ['gsp', 'psp', 'pgsp'] as const) {
    add({ kind, rank: 1, characteristic: 2 }, rank);
    for (const qMod4 of [1, 3] as const) {
      add({ kind, rank: 1, characteristic: 0, qMod4 }, rank);
    }
  }
  for (const form of ['split', 'nonsplit'] as const) {
    for (const group of orthogonalForms) {
      for (const d of [4, 3]) {
        if (d === 3 && form === 'nonsplit') {
          continue;
        }
        const start = { kind: 'orthogonal', group, form, dimension: d } as const;
        const size = { key: 'dimension', minimum: d, step: 2 } as const;
        add({ ...start, characteristic: 2 }, size);
        for (const qMod4 of [1, 3] as const) {
          add({ ...start, characteristic: 0, qMod4 }, size);
        }
      }
    }
    for (const group of ['SO', 'PSO', 'Spin', 'GSO', 'GSpin', 'GO'] as const) {
      add({ kind: 'plane', group, form });
    }
    for (const group of ['O', 'PGO', 'PSO-image', 'PO-image', 'Omega', 'POmega'] as const) {
      for (const qMod4 of [0, 1, 2, 3] as const) {
        add({ kind: 'plane', group, form, qMod4 });
      }
    }
    for (const kind of ['spin', 'omega', 'pomega'] as const) {
      for (const d of [3, 4]) {
        if (form === 'nonsplit' && d === 3) {
          continue;
        }
        const size = { key: 'dimension', minimum: d, step: 2 } as const;
        const frame = { kind, form, dimension: d };
        add({ ...frame, characteristic: 2 }, size);
        if (kind === 'spin') {
          add({ ...frame, kind: 'gspin', characteristic: 2 }, size);
          if (d === 4) {
            add({ ...frame, kind: 'regular-spin', characteristic: 2 }, size);
          }
        }
        for (const qMod8 of [1, 3, 5, 7] as const) {
          add({ ...frame, qMod8 }, size);
          if (kind === 'spin') {
            add({ ...frame, kind: 'gspin', qMod8 }, size);
            if (d === 4) {
              add({ ...frame, kind: 'regular-spin', qMod8 }, size);
            }
          }
        }
      }
    }
  }
  for (const target of [{ kind: 'half-spin' }, { kind: 'half-spin-image' }] as const) {
    const size = { key: 'dimension', minimum: 8, step: 4 } as const;
    for (const quotient of [0, 1] as const) {
      const frame = { ...target, quotient, dimension: 8, form: 'split' } as const;
      add({ ...frame, characteristic: 2 }, size);
      for (const qMod8 of [1, 3, 5, 7] as const) {
        add({ ...frame, qMod8 }, size);
      }
    }
  }
  add({ kind: 'suzuki' });
  for (const qMod3 of [1, 2] as const) {
    add({ kind: 'g2', characteristic: 0, qMod3 });
    add({ kind: 'g2', characteristic: 2, qMod3 });
  }
  add({ kind: 'g2', characteristic: 3 });
  for (const mParity of [0, 1] as const) {
    add({ kind: 'ree-g2', mParity });
    add({ kind: 'ree-f4', mParity });
  }
  for (const qMod12 of f4Residues) {
    add({ kind: 'f4', qMod12 });
  }
  add({ kind: 'tits' });
  for (const form of ['split', 'twisted'] as const) {
    for (const isogeny of ['adjoint', 'simply-connected', 'regular', 'simple'] as const) {
      for (const qMod3 of [1, 2] as const) {
        add({ kind: 'e6', form, isogeny, characteristic: 2, qMod3 });
        add({ kind: 'e6', form, isogeny, characteristic: 0, qMod3 });
      }
      add({ kind: 'e6', form, isogeny, characteristic: 0, qMod3: 0 });
    }
  }
  for (const isogeny of centralForms) {
    for (const qMod3 of [1, 2] as const) {
      add({ kind: 'e7', isogeny, characteristic: 2, qMod3 });
    }
  }
  for (const isogeny of centralForms) {
    for (const qMod12 of odd7Residues) {
      add({ kind: 'e7', isogeny, characteristic: 0, qMod12 });
    }
  }
  for (const qMod15 of evenResidues) {
    add({ kind: 'e8', qMod15 });
  }
  for (const qMod60 of oddResidues) {
    add({ kind: 'e8', qMod60 });
  }
  return choices;
}

import type { OrdinaryField, OrdinaryGroup } from './Types.js';
import { oddPrime } from '../irreducible/e8/odd/Fields.js';

export function fieldDomain(group: OrdinaryGroup): OrdinaryField {
  let characteristic: Extract<OrdinaryField, { kind: 'prime-power' }>['characteristic'] = 'any';
  const residues: { modulus: number; residue: number }[] = [];
  switch (group.kind) {
    case 'suzuki':
      return group;
    case 'so-odd':
      characteristic = 'odd';
      break;
    case 'sp':
      if (group.characteristic === 2) {
        characteristic = 2;
      } else if (group.characteristic === 0) {
        characteristic = 'odd';
      } else {
        throw new RangeError('Sp needs the odd (0) or even (2) branch');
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
        if (![1, 2, 4, 8].includes(group.qMod15)) {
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

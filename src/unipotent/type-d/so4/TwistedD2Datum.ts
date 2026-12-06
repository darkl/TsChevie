import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { centralTorusQuotient } from '../../green/CentralTorusQuotient.js';
import { d2Form, isD2RootSystem, type D2Form } from './SO4Datum.js';

/** Validated semisimple family input; the public boundary retains the original ambient datum. */
export interface TwistedD2Datum {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly form: D2Form;
}

/** Detect the root-orbit action before ordinary integral-product routing. */
export function hasTwistedD2Action(group: RootDatum, coset?: RootDatumCoset): boolean {
  return (
    isD2RootSystem(group) &&
    coset !== undefined &&
    coset.W === group &&
    coset.phi[0] === 1 &&
    coset.phi[1] === 0
  );
}

/**
 * Normalize a genuine factor-interchanging D2 coset through its connected central quotient.
 * The integral image in P distinguishes PSO, diagonal SO and Spin. Ordinary
 * RootDatumCoset validation continues to check the complete paired lattice.
 * @throws RangeError for another root action or an unsupported integral isogeny.
 */
export function twistedD2Datum(group: RootDatum, coset?: RootDatumCoset): TwistedD2Datum {
  if (!hasTwistedD2Action(group, coset)) {
    throw new RangeError('Twisted D2 requires a Frobenius interchanging its two A1 roots');
  }

  const quotient = centralTorusQuotient(group, coset);
  const form = d2Form(quotient.group);

  if (form === undefined || quotient.coset === undefined || quotient.coset.order !== 2) {
    throw new RangeError('Twisted D2 requires an integral PSO4, SO4 or Spin4 quotient');
  }

  return { group: quotient.group, coset: quotient.coset, form };
}

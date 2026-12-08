import type { Matrix } from '../../../algebra/Matrix.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { RootDatumSubcoset } from '../../RootDatumSubcoset.js';
import type { SemisimpleElement } from '../geometric/SemisimpleElement.js';
import type { SemisimpleComponent } from '../geometric/SemisimpleTypes.js';

/** Explicit bounds for a complete finite-torus and geometric point-orbit intersection. */
export interface SemisimpleTorusIntersectionOptions {
  /** Maximum rational torus order before Smith points are generated; defaults to 100,000. */
  readonly maximumPoints?: number;
  /** Maximum distinct points in the geometric Weyl orbit; defaults to 100,000. */
  readonly maximumElements?: number;
}

/** One component-corrected geometric transporter and its rational torus in C_G(s)^0. */
export interface SemisimpleTorusTransport {
  /** Position among this point's transports, in geometric component-complement order. */
  readonly index: number;
  /** Index in semisimple.centralizer.componentRepresentatives, relative to the point's geometricTransporter. */
  readonly componentIndex: number;
  /** Actual geometric component used to correct the transported Frobenius; it need not be F-fixed. */
  readonly component: SemisimpleComponent;
  /** Written zero-based ambient word sending the matched torus point to the supplied semisimple point. */
  readonly weylWord: Word;
  /** Full character-lattice matrix of weylWord in the original ambient X basis. */
  readonly weylMatrix: Matrix;
  /** Connected-centralizer Weyl word d with transported torus Frobenius d*F_s. */
  readonly relativeWord: Word;
  /** Embedded root-free subcoset of the selected connected centralizer, retaining its full lattice action. */
  readonly centralizerTorus: RootDatumSubcoset;
}

/** A distinct T^F point in the specified rational semisimple class, with every component transport. */
export interface SemisimpleTorusPoint {
  /** Position in the complete intersection, ordered by serialized exact coordinates. */
  readonly index: number;
  /** JSON coordinate key in the caller's full lattice; the enclosing result fixes the torus and rational class. */
  readonly label: string;
  /** Exact point owned by the original ambient root datum, rather than a root-free copy. */
  readonly point: SemisimpleElement;
  /** Chosen ambient word taking point to semisimple.element, before component correction. */
  readonly geometricTransporter: Word;
  /** All distinct component corrections; equal centralizer-torus matrices retain separate records. */
  readonly transports: readonly SemisimpleTorusTransport[];
}

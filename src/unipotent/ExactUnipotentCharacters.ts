import type { RootDatum } from '../rootdata/RootDatum.js';
import { ReeFrobenius } from '../rootdata/ReeFrobenius.js';
import { reeF4UnipotentCharacterProvider } from './exceptional/ReeF4UnipotentCharacters.js';
import type {
  ExactUnipotentCharacter,
  ExactUnipotentCharacterFamily,
  ExactUnipotentHarishChandraSeries,
} from './ExactCharacterTypes.js';

/** Standalone immutable Ree F4 catalog in exact cyclotomic half-power scalars. */
export class ExactUnipotentCharacters {
  /** Caller root datum, including its paired integral character/cocharacter lattices. */
  readonly group: RootDatum;
  /** Original exceptional Frobenius isogeny; public field sizes are Q=2^(2m+1). */
  readonly frobeniusIsogeny: ReeFrobenius;
  /** All 21 CHEVIE character records, with degrees/fake degrees in v=sqrt(Q). */
  readonly characters: readonly ExactUnipotentCharacter[];
  /** Actual induction: seven principal characters, two Suzuki pairs and ten cuspidal singletons. */
  readonly harishChandraSeries: readonly ExactUnipotentHarishChandraSeries[];
  /** Almost-character induction: eleven principal, three Suzuki and seven singleton slots.
   * The seven stable Springer blocks describe a separate local-system basis. */
  readonly almostHarishChandraSeries: readonly ExactUnipotentHarishChandraSeries[];
  /** Literal Fourier blocks over Q(sqrt(2)), ordered by least global character index. */
  readonly families: readonly ExactUnipotentCharacterFamily[];

  /**
   * Construct all 21 Ree F4 records from standalone character and Fourier data.
   * Retain the input isogeny and transport Levi indices to its paired root frame.
   * Degrees use the positive square root of Q, a/A use half-integral Q exponents,
   * and relative Hecke exponents retain CHEVIE's native v=sqrt(Q) convention.
   * At Q=2 this is the full Ree group, including its second linear character.
   * Use unipotentCharacters(input) to reuse a cached catalog for the same input.
   * @throws RangeError if input is not a ReeFrobenius isogeny.
   * @example new ExactUnipotentCharacters(rootdatum('2F4')).characters[10].degree.evaluate(2).toBigInt(); // 1n
   */
  constructor(input: ReeFrobenius) {
    if (!(input instanceof ReeFrobenius)) {
      throw new RangeError('Exact character catalogs require a Ree F4 Frobenius isogeny');
    }

    const provider = reeF4UnipotentCharacterProvider(input.W);
    this.group = input.W;
    this.frobeniusIsogeny = input;
    this.characters = provider.characters;
    this.harishChandraSeries = provider.harishChandraSeries;
    this.almostHarishChandraSeries = provider.almostHarishChandraSeries;
    this.families = provider.families;
    Object.freeze(this);
  }
}

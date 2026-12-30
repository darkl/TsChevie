# Ordinary character-table UI

Use the selector to choose a group and field branch, then browse the
character and class families independently. A family describes a
mathematical shape. A fixed-field point specifies all the parameters
and rational marks for one member of that family.

```ts
import { loadOrdinaryCharacterSelector } from 'tschevie/ordinary';
import { ordinarySelectionGroups } from 'tschevie/ordinary/groups';
import { parseOrdinaryLabel, formatOrdinaryLabel, ordinaryPair } from 'tschevie/ordinary/notation';
import { ordinaryClassRepresentative } from 'tschevie/ordinary/representatives';

const choices = ordinarySelectionGroups();
const selector = await loadOrdinaryCharacterSelector({ kind: 'gl', dimension: 2 });
const row = parseOrdinaryLabel(selector, 'character', '(1,[2])');
const column = parseOrdinaryLabel(selector, 'class', '(1,[2])');
const pair = ordinaryPair(row, column);
const expression = selector.expression(pair.selection);
console.log(row.canonical, column.canonical);
```

```text
(1,[2],k1) (1,[2],x1)
```

The row is a Steinberg twist and the column has a single two-chain.
The group, field branch and side are external context for the label.
The notation and representatives have separate browser entry points.
Load the selector and perform expensive exceptional calculations in a worker.

## Parameters and replay

Call `parameters(id)` before pairing. Read its discriminated `kind`
and the original `domain`. On an independent chart, `free` gives
the input slots that remain to be chosen. The other fields describe
the norm, determinant, reciprocal, root and central conditions.
On a Smith chart keep both the chart and its reduced digits.
A `native` description requires the native domain and evaluator.
The [complete parameter reference](ordinary-selection.md#choosing-a-point-before-pairing)
describes each case.

The family's `inputs` describe the native lift. Using their length
as the number of independent controls can introduce redundant choices.
Keep determinant targets, exclusions, common twists and central
extension indices from the parameter model. The validators enforce
these conditions even when a family has positive multiplicity.

```ts
import { loadOrdinaryCharacterSelector } from 'tschevie/ordinary';
import { parseOrdinaryLabel, formatOrdinaryLabel } from 'tschevie/ordinary/notation';
import { ordinaryClassRepresentative } from 'tschevie/ordinary/representatives';

const selector = await loadOrdinaryCharacterSelector({ kind: 'gl', dimension: 2 });
const column = parseOrdinaryLabel(selector, 'class', '(1,[2])');
const id = column.family.id;
const count = selector.multiplicity(id, 9);
const page = selector.points(id, 9, { offset: 0, limit: 16 });
const point = page.items[0];
const replayed = selector.replay(point.key);
const fromDigits = selector.fromParameters(id, 9, point.parameters);
const fromNative = selector.fromPoint(id, point.point);
const text = formatOrdinaryLabel(selector, id, { point: point.point });
const read = parseOrdinaryLabel(selector, 'class', text);
const representative = ordinaryClassRepresentative(selector, id, 9, { key: read.point!.key });
console.log(
  count,
  replayed.key === fromDigits.key,
  replayed.key === fromNative.key,
  replayed.key === read.point!.key,
  representative.matrix.length,
);
```

```text
8 true true true 2
```

The four point conversions produce the same canonical key. Continue a
page at `nextOffset`, stopping at null. Counts are exact decimal
strings. Paging limits the number of returned points, while reaching
a page may require searching additional candidates.

Store a key, or the complete group, side and canonical fixed label,
using `URLSearchParams`. Keys include machine coordinates and can be
long. Preserve them intact. Do not reconstruct native arrays from the
displayed aliases or discard a central record when pairing.

## Mathematical labels

| Setting                 | Example                     | Meaning                                                                 |
| ----------------------- | --------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| GL or GU                | `(2,[1],theta),(1,[1],a)`   | A degree-two orbit and a degree-one orbit                               |
| GL or GU                | `(1,[3])`                   | Row partition transposes to native data. On a class it is a three-chain |
| GSp₄, odd square branch | `(1,[4],-rho,+)`            | A negative regular block, with multiplier derived from rho              |
| GSp₄                    | `rho (+1,[1],a) (-1,[1],b)` | A reciprocal orbit and a norm-constrained orbit                         |
| Classical rows          | `+S(0                       | ) (+1,[1],theta) (-1,[1],b) omega`                                      | A symbol, two signed primary blocks and the scalar character |
| F₄ torus                | `T(1) {x1,x2,x3,x4}`        | The split torus with its four coordinates                               |
| E₈ identity series      | `phi1,120`                  | A Weyl degree and b-invariant label                                     |

A signed orbit uses `(+d,[partition],variable)` or
`(-d,[partition],variable)`. Fixed spaces use an unsigned degree,
the actual eigenvalue and the rational form mark.
Further atoms retain very-even orientation, outer component,
spinor sign, covering lift and central obstruction as needed.
Exceptional labels use centralizer/root data, their Weyl return
and the published unipotent or Harish-Chandra label.
See [the grammar](ordinary-selection.md#compact-labels) for the
precise symbols, central qualifiers and allowed Greek aliases.

The parser and formatter share the semantic syntax tree returned by
`ordinaryLabelNodes`. Canonicalization sorts interchangeable blocks
and chooses the orbit representative, chart and lift prescribed by
the parameter model. It does not supply a missing ambiguous root.
Invalid or unsupported text raises `RangeError`.

The indexed provider format remains readable. Request it explicitly
with `formatOrdinaryLabel(selector, id, { legacy: true })`.
An intrinsic label with no established unique discriminator can still
use that fallback. Its index is meaningful only with the matching
group, branch and catalog version. Prefer replay keys for storage.

For the GSp₄ example, the two Sp primitive-form marks fuse under
similitudes. The displayed `+` fixes the canonical choice.
There is one independent variable with `mu = rho^2`.
At five the fixed spelling

```text
(1,[4],-rho,+) {1} q=5
```

has rho equal to 1/4 turn and mu equal to 1/2 turn. Thus the
eigenvalue is minus the chosen square root, and the multiplier is
minus one. On this branch the root digits have period `(q-1)/2`.
The root section, sign, admissibility and exclusions remain part of
the parameter model. The parser also accepts `ρ` and `\rho`.

## Rational representatives

Omit the specialization request to choose the first canonical point
of a nonempty class family. To select a particular member pass exactly
one of `{ key }`, `{ parameters }` or `{ point }`.
The constructor validates the requested family, field and rational
marks. The returned `point` is complete and replayable.

The construction is deterministic. It uses ordered primary blocks,
field polynomials, sparse root products and the stated rational
transports. There is no claim of a global minimum number of entries
or root factors.

| Families                                                 | Selector, points and notation                                     | Representative model                                                                                    |
| -------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Tori                                                     | Frobenius lattices and Smith digits                               | Multiplication on compatible field bases                                                                |
| GL, GU, SL, SU, intermediate and projective type A       | Primary orbits, partitions, determinant cuts and central charts   | Companion/Jordan blocks with determinant corrections and the specified quotient lift                    |
| Sp, odd SO, GSp, PSp, PGSp                               | Reciprocal and norm orbits, fixed spaces and rational signs       | Natural matrices with the specified form and multiplier                                                 |
| Even SO, O, GSO, GO and their named projective variants  | Components, Witt forms, very-even orientations and scalar cuts    | Natural orthogonal matrices, including characteristic two and outer components                          |
| Spin, Ω, GSpin, half-spin and regular central extensions | Central lattices, spinor marks, volume and extension choices      | Vector matrix and Clifford lift in odd characteristic. Rational vector isogeny at two                   |
| Triality                                                 | Returning D₄ data and central correction                          | Eight-dimensional model over the cubic field with its Frobenius condition                               |
| G₂ and F₄                                                | Full catalog rational marks and local labels                      | CGZ natural models, including component packets and bad characteristic                                  |
| Suzuki, small Ree, large Ree and Tits                    | Permitted field powers, rational marks and parent restrictions    | Natural matrices with the prescribed Steinberg return                                                   |
| E₆ and ²E₆                                               | All four central forms, torus charts and rational component marks | CGZ minuscule 27. Semisimple, pure and the documented mixed constructions                               |
| E₇                                                       | All four central forms, diagonal lifts and mixed component marks  | CGZ minuscule 56. Semisimple, pure and the documented mixed constructions, subject to comparison limits |
| E₈                                                       | Symbolic catalogs, fixed points and intrinsic labels              | Matrix construction is excluded                                                                         |

The [detailed construction reference](ordinary-selection.md#rational-matrix-representatives)
specifies the mixed E-series supports, descent and comparison tests.
A positive family count does not by itself certify matrix availability.
An unimplemented return or rational comparison raises `RangeError`.
Treat an unavailable representative separately from a valid symbolic label.

Read `matrix`, `semisimple` and `unipotent` in the returned finite
field. The factors commute. A field code represents a coefficient tuple
in the stated tower. Integer arithmetic modulo q works only for prime
fields. Use the supplied characteristic, generator and defining
polynomials for extension fields.

For adjoint and projective answers, read the matrix in the stated
projective model and retain the scalar correction. For Spin a vector
projection alone loses its central lift. Keep `clifford` and the
covering data, or request an exterior realization using
`ordinarySpinMatrix`. A regular central extension may also return
`centralFactor`, which is part of the represented group element.

The classical forms follow Yost-Wolff–Zelingher where applicable.
G₂, F₄ and the 27/56-dimensional models use the
[Cass–Gu–Zelingher convention](ordinary-selection.md#rational-matrix-representatives).
Published table and signed restriction comparisons fix the rational
marks. Conjugating a geometric Jordan form without these comparisons
can select another rational class.

## Bounds and UI behavior

- Family counts and symbolic parameter periods use exact integers.
  Matrix field sizes and every individual extension order must fit
  a JavaScript safe integer. The exact primitive-polynomial search
  uses trial division and can be costly near that bound.
- E₆/E₇ trace construction searches splitting degrees through 30
  over the entry field. A larger required degree raises a range error.
- Exterior Spin matrices have a default maximum dimension of 1,024.
  The Clifford word remains the compact faithful lift.
- Expression expansion and certified simplification default to
  100,000 terms. A truncated sum cannot certify zero.
- The remaining distinguished derived E₇ comparisons have a default
  limit of 100,000 fixed Borels, set by `maxFixedBorels` in the fifth
  argument to `ordinaryClassRepresentative`. Proper-Levi constructions
  and prime-defined distinguished matrices over even-degree extensions
  avoid traversal. Nonsplit references can still exceed the bound.
  The constructor reports the exact required count before traversal.
- E₈ opens a chamber at a time. Initial exceptional catalogs and
  proper E₈ chambers can be expensive even for a short page.
  Keep these calculations in a cancellable worker.

Keep `RangeError` messages available to the user and retain the chosen
label and point when a resource bound is reached. Field restrictions,
unimplemented constructions and adjustable work budgets have different
meanings. The symbolic selector remains usable when matrix construction
is unavailable.

Use `selector.simplify(selection)` for a relation-aware symbolic
reduction. Its `certifiedZero` is true only after complete cancellation
of every branch. A false result leaves vanishing undecided. Additional
rational comparisons belong to the pair and are requested through
`nextComparison`. The two family forms alone cannot determine them.

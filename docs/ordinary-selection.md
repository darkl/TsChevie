# Selecting ordinary characters before choosing a field

Use `ordinarySelectionGroups()` for the initial menu. Each choice has a
usable group, a field condition and, for a variable size, a key, minimum
and step. Replace the indicated size to select another rank or natural
dimension. Opening a selector creates no table of character values.

## A first pair

The first GL₂ shape has two distinct nonzero rational eigenvalues. The
picker creates both classes of variables, the exclusion of coincidences
and the two summands of the principal series.

```ts
import { ordinaryCharacterSelector } from 'tschevie';

const gl = ordinaryCharacterSelector({ kind: 'gl', dimension: 2 });
const row = gl.characters({ limit: 1 }).items[0];
const column = gl.classes({ limit: 1 }).items[0];
const selection = { characterId: row.id, classId: column.id };
const result = gl.expression(selection);
console.log(column.label, column.capacities[0].required);
console.log(row.inputs.map((x) => x.name).join(','), column.inputs.map((x) => x.name).join(','));
if (result.value.kind === 'generic') {
  console.log(result.value.terms.items.length);
}
```

```text
1:[1] | 1:[1] 2
k1,k2 x1,x2
2
```

For $n$ distinct degree-one slots the capacity is $q-1$ and the
requirement is $q-1\ge n$. The multiplicity of the shape above is
$(q-1)(q-2)/2$. The two values of $k$ must be distinct modulo $q-1$.
The value is $\theta_{k_1}(x_1)\theta_{k_2}(x_2)+
\theta_{k_1}(x_2)\theta_{k_2}(x_1)$.

For an optional specialization, give eigenvalues **in turns** using the
same compatible generators as the characters. At five, the turns zero
and one half give eigenvalues $1$ and $-1$.

```ts
import { ordinaryCharacterSelector } from 'tschevie';

const gl = ordinaryCharacterSelector({ kind: 'gl', dimension: 2 });
const characterId = gl.characters().items[0].id;
const classId = gl.classes().items[0].id;
const point = { fieldSize: '5', character: [0, 1], eigenvalues: { x1: '0', x2: '1/2' } };
const value = gl.specialize({ characterId, classId }, point);
console.log(value.a.coefficients[0], value.b.coefficients[0]);
```

```text
0 0
```

## Choosing a family

| Group input                                                            | Families and parameters                                                                                                                                                                                            |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `gl`, `gu` with `dimension`                                            | All primary profiles on both sides. The unitary action is $x\mapsto x^{-q}$. Odd lengths $d$ use norm one over the degree-$d$ subfield.                                                                            |
| `sp` with `rank` and `characteristic`                                  | Use 0 for odd fields or 2 for even. The reciprocal spectrum carries the two summands of each trace, $x$ and $x^{-1}$. The ordered negative symbol distinguishes the diagonal pair.                                 |
| `so-odd` with `rank`                                                   | SO of dimension $2r+1$ over odd fields. Keep the discriminant on the positive space and the form of the negative space. A lone negative dual block uses the native free coordinates before spinor twist.           |
| `plane` with `form`, `group` and applicable `qMod4`                    | Both forms and the [plane isogenies](orthogonal-plane.md), including both extensions and the inversion orbits.                                                                                                     |
| `spin`, `omega` with `dimension`, `form`, `qMod8`, `sector: 'unsplit'` | All marked image classes and the irreducible restrictions of ordinary vector and applicable faithful rows. The sector excludes restrictions that split further. Ω uses only trivial action of the covering kernel. |
| `suzuki`                                                               | Full fixed groups $q=2^{2m+1}$, including $q=2$. Optional `mParity` restricts the branch.                                                                                                                          |
| `g2`                                                                   | Split G₂. Characteristic 0 means $p>3$. Give `qMod3` except at three. In odd characteristic an omitted `qMod4` leaves the quadratic phase symbolic.                                                                |
| `e8`                                                                   | Give `qMod15` for powers of two or `qMod60` for odd fields. The congruence determines the rational returns.                                                                                                        |

Use `items` from `classes` and `characters` to render separate lists. Keep
`id` as an opaque key scoped to its group, field branch and side. IDs
can be replayed on a fresh selector in the same catalog version.
Display `series`, `label` and `marks` together. Equal degrees or the same
local label in different series do not identify a row.

An expression includes the ambient `field`, the two families with
their `inputs`, `domain`, `capacities` and `multiplicity`, the degree, and
the native `classConditions` and `characterConditions`. Check **every**
capacity on each side and require positive multiplicity. Additional
relations live in the domain and in each eigenvalue's constraints.
Specialization uses the native validators even for zero sums.
Missing or incompatible comparisons and coordinates raise a `RangeError`.

## Messages and phases

Keep the selector inside a worker. Its page, expression and specialization
results can be sent through structured cloning or JSON. Save `group` and
`selection` from the expression to reopen a calculation. Use safe integers
or signed decimal strings for integral inputs and strings such as
`'-3/8'` for rational turns. Never pass a rounded JavaScript number.

- A polynomial is the sum of its terms $c q^{d/2}$ with
  `twicePower = d`. The coefficient's `order` is the cyclotomic conductor
  used in the representation. Its `coefficients` are rational strings
  in ascending powers of the indicated root of unity. A specialized
  value denotes $a+b\sqrt{\text{radicand}}$ with the positive square root.
- A `generic` value has one sum. For `cases`, choose the matching branch
  by its typed condition. These branches are alternatives. Within a sum,
  add the products of each coefficient and phase. An empty sum is zero.
- An `eigenvalues` phase evaluates the i-th character on the i-th
  argument and multiplies by the additional prescribed powers. The
  expression tree keeps products, inversion, norms and Frobenius explicit.
- A `bilinear` phase is $\exp(2\pi i k^t N j/d)$. Supply integer tuples
  in `character` and `classCoordinates`, respectively. An empty tuple
  represents the constant column $[1]$. For `affine`, prepend 1 to
  each tuple. Select `characterChart` and `classChart` by zero-based
  index whenever more than one translate is offered.
- Cyclic domains specify normalizer actions and any excluded kernel.
  On a root or affine chart, apply the numerator and divide by the
  denominator in turns. Every exclusion root must evaluate nonintegrally.
  Affine coordinates are modulo the column lattice of `relations`.
  Page the ambient actions with `normalizer(family.id, page)`.

### Spin coordinates and comparison marks

The two sides use [four-set coordinates](spin-assembly.md). For a slot
of degree $d$ and sign $s$, let $M=q^d-s$ and
$\mu=\text{multiplier}/(q-1)$ in turns. Its start is
$(k+e/2+[s=-1]\mu)/M$, where $e$ is the exchange bit. Use canonical
primitive starts under Frobenius, inversion relative to $\mu$ and
negation. Retain the specified quadratic side and use increasing
residues where `increasing` is true. On the class side `orderFour`
fixes the additional variable `i` at $1/4$. The displayed primaries
already incorporate the choice between the two central translates.

A `spin` phase uses reduced logarithms in $[0,1)$ before applying even
fractional powers. Multiply a power by its designated zero-based dual
coordinate when present. Exponentiate the sum in turns and multiply
by the optional return sign. The sign makes the signed lower terms plus
the signed leading term divisible by the displayed modulus. The formula
retains these polynomials even when divisibility is checked later.

If a column lists `comparisons`, supply `selection.columns` with one label
from each slot's `choices`. A type-B Cayley partition can have several
connected SO labels. A comparison fixes the reference used by the Green
column. The signs of a covering lift, spinor transport and the proper
orthogonal frame remain separate.

## Paging

Each page accepts `{ offset, limit }`, initially zero and 32. A null
`nextOffset` ends the sequence. Pass the same pair and a page as the
second argument to `expression` to continue a long sum. Each branch has
its own end marker. Keep successive pages in order to reuse the running
torus iterator. Seeking backwards replays the sum.

E₈ opens one chamber at a time. Browsing its identity series uses
Springer labels and the Fourier order. Degree and centralizer fields
can be omitted from catalog pages. Asking for a value loads the needed
Green data and returns the degree. The first proper chamber also needs
the root-system incidence counts. These operations can be expensive
even for a one-item request.

## Remaining inputs

The [ordinary coverage matrix](ordinary-coverage.md) lists the native
routes beyond this selector. The following tasks concern parameter
generation and transfer to the shared interface.

- For SL, SU and central type-A variants, send primary shapes through
  the determinant fibres and self-twist orbits of the native catalogs.
  Keep the rational generator, lifting coset and constituent origin.
- Similitudes need compatible multiplier returns, scalar twists and
  kernel conditions. Even orthogonal variants also require the product
  of the Witt signs, the two fork frames when distinct, and their
  component action. Characteristic-two full isometries have separate
  Dickson components.
- Split Spin restrictions need the ordered packet member and the
  reference comparisons on its Levi positions. Half-spin extensions
  also need the diagonal matching and independent lifting and Levi
  obstructions. The native [half-spin catalogs](half-spin-classes.md)
  distinguish the image from the full rational group.
- Central tori, triality and the remaining exceptional catalogs use
  their own chart and transport inputs. The shared selector does not
  infer a primary decomposition from a matrix or identify an external
  table generator.

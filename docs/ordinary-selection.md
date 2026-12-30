# Selecting ordinary characters before choosing a field

The [UI consumer guide](ordinary-ui.md) gives a compact workflow and support matrix.

Use `ordinarySelectionGroups()` for the initial menu. Each choice has a
usable group, a field condition and, for a variable size, a key, minimum
and step. Replace the indicated size to select another rank or natural
dimension. For a determinant family, refresh the branch choices with
`ordinaryTypeABranches` after resizing. Opening a selector creates no
table of character values.

For a browser, use the [on-demand loader](browser.md) from `tschevie/ordinary`.
After awaiting `loadOrdinaryCharacterSelector`, the same synchronous
methods, field conditions and ordering conventions apply.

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

### Checking existence at a given field

Call `selector.multiplicity(id, q)` with either family ID. The result
is an exact decimal string. For the split principal series above,
`gl.multiplicity(characterId, 2)` gives `'0'` and
`gl.multiplicity(characterId, 5)` gives `'6'`. An invalid prime power
or a field outside the selected branch raises a `RangeError`.

This operation tests every orbit capacity and evaluates the family count,
including determinant, stabilizer and fusion conditions. It counts the
whole family across its permitted charts. A positive count does not
certify a particular chart, tuple or comparison. Use `specialize` to
check a supplied point. Neither operation is needed to form the symbolic
expression.

Use a decimal string for a field size beyond the safe integer range.
Family counts use bigint sizes and primes. The prime test uses the first
twelve bases in the range proved by
[Sorenson and Webster, Theorem 1.1](https://arxiv.org/abs/1509.00864).
Larger candidate primes can be slow because the exact fallback uses
trial division. The standalone torus pairing also accepts bigint primes.
Native routines that store the characteristic as a safe integer can use
much larger extension fields, subject to
the memory and indexing costs of any explicit cyclotomic conductor.

## Compact labels

Import `parseOrdinaryLabel`, `formatOrdinaryLabel` and `ordinaryPair` from
`tschevie/ordinary/notation`. This separate browser entry has no runtime
dependency on the group providers. Call `parseOrdinaryLabel(s, side, text)`
on the selected branch. The result includes the resolved family, parameter
relations and a canonical spelling. `formatOrdinaryLabel(s, id, options)`
accepts `names` for a symbolic label or `point` for a native half-point.
`ordinaryPair(row, column)` produces a selection, and a merged point if
both sides have the same fixed field. Use `selector.nextComparison` for
any extra pair-dependent geometric data.

- For GL and GU use the [Green tuple convention](https://langlandsprograms.com/apps/gln/).
  In `(2,[1],\theta),(1,[1],a)` the first number is the orbit degree.
  Write one backslash before a Greek name. The third entry is optional.
  Character partitions transpose on conversion to native data, so
  `(1,[3])` is a Steinberg twist on a row and one length-three Jordan
  block on a column. Parts are sorted and blocks return in catalog order.
  Aliases are distinct letters or letter strings with optional numeric
  suffixes, or Greek commands. They only name variables.
- On determinant groups the tuples describe compressed slots. Leave out
  the third entry on a dependent block. Append `h=2 r=0,1` for order two
  with two indicated residues, `i=0/2` for a constituent, `o=1` for a
  nonzero obstruction or `j=1/2` for a determinant mark. Include the
  index even at zero when there are several choices.
- Signed tuples `(+d,[partition],x1)` and `(-d,[partition],x1)`
  represent reciprocal pairs with split or unitary return. On a row
  replace x by k. A suffix `e` or `o` on the degree fixes exponent
  parity. A four-set has two partitions separated by a bar and an
  optional `~` before the sign for an exchanged return. Place variable
  names or independent digits directly in the third entries. For
  example, `rho (+1,[1],a) (-1,[1],b)` is a GSp₄ class with a split
  pair and a unitary pair. A specialization is
  `rho (+1,[1],1) (-1,[1],1) {0} q=5`. The remaining digit sets
  the root exponent to zero. The corresponding orbit syntax on rows
  allows names such as `+S(0|) (+1,[1],\theta) (-1,[1],b) omega`.
- Fixed spaces use an unsigned degree and the actual eigenvalue, as in
  `(1,[4],-rho,+)`. A string of signs gives the rational components.
  A quadratic return uses `~rho`. The factors `O+`, `O-`, `d+` and
  `d-` give the orthogonal form and discriminant. Use `eps0` for
  characteristic-two marks, `frame` for a proper orientation, `z` for
  a scalar stabilizer and `b` for a multiplier solution. Dual symbols
  have ordered rows, for example `+S(0|)`. Keep both spinor and lift
  signs where specified.
- Exceptional labels combine the rational centralizer or torus return
  and local name, for example `long-split.2 {x1}` on a G₂ class.
  In F₄ and the E-series, `T(1) {x1,x2,x3,x4}` illustrates a split
  rank-four torus. For other returns, `T(s0s1)` denotes the product
  of two simple reflections followed by Frobenius. A proper subsystem
  lists its ambient simple-root indices in brackets and `F(...)` gives
  a nonidentity return word. Both lists use zero-based indices, as in
  the local node's `embedding`. Use `chart=1` for a particular chart.
  In E₆ and E₇, `rj` denotes reflection in positive root number
  $j$ (also zero-based). To shorten long words, reflect the image
  of the regular dominant coweight $ρ^∨$ back to the chamber,
  choosing the most negative pairing and breaking ties by root
  number. A disconnected centralizer has a suffix `C3(word)` or
  `C2(word)` giving its actual cyclic stabilizer. In odd E₇ the
  connected torus locus uses `C1` to preserve earlier links to
  nontrivial stabilizers. On regular E₆ columns the nonzero cubic
  obstruction appears as `obs(1)` or `obs(2)`. Unabbreviated
  earlier return words remain valid input.
  A principal E-series row `phi28,8` identifies a Weyl character of
  degree 28 and first fake degree 8. For example this is the third
  principal row of E₈, with `A0:1` the identity column.
- E₆ columns use Bala–Carter labels in each prime branch, including
  on E₆ factors of E₇ and E₈. For example, Malle's `u16` and `u17`
  are `D4:+` and `D4:-` in characteristic two. Signs distinguish
  the two local-system columns in positive, negative order.
  The three S₃ classes on `D4(a1)` use `:1`, `:(12)` and `:(123)`.
  In E₇ use `:[1]`, `:[12]`, `:[123]` for the corresponding cycle
  types on `D4(a1)` and `E7(a5)`. In characteristic two use
  `D4:+` and `D4:-` for `D4:y85@0` and `D4:y85@1`, and
  `E7:z4(j)` for the regular Lang exponent $j$. A paired support
  without a signed origin uses `:+` for the identity component
  and `:-` for the nonidentity component. Singleton labels omit
  the component. For example, `D6(a1)+A1:1` becomes `E7(a4)`.
  In characteristic three
  use `E6 reg(1)` on the second adjoint regular E₆ column and
  `E7:z3(1)` on the second regular column before diagonal splitting.
  The earlier numbered forms are accepted as input.
- The remaining E-series rows use their ordinary Harish-Chandra labels.
  On E₆ (including a twisted factor) use the common split numbering
  of [the E₆ paper](https://github.com/darkl/TsChevie/blob/5416a34f7d9b4ba86f3423a087f77fd9de764294/papers/exceptional/e6-adjoint-even/coordinates.tex),
  e.g. `D4[r]` or `E6[zeta3]`. The relative character on the D₄ series
  is a signed bipartition on E₇, e.g. `D4[11|1]`, and a Weyl character
  on E₈, e.g. `D4[phi1,0]`. Write `E6[zeta3].eps` for the relative
  sign of A₁ and `E6[zeta3].phi2,1` for the relative reflection
  character of G₂. Here `zetaN` means $\exp(2\pi i/N)$. The two E₇
  cuspidals `E7[i]` and `E7[-i]` suppress the common $\sqrt q$ factor.
  `E8^2[1]` distinguishes the second cuspidal with eigenvalue one.
  The [E₇](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl#L2991-L3006)
  and [E₈](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle8.jl#L3104-L3138)
  lists specify the relative orders. These names apply equally in
  products. Earlier local `χN` names remain valid input.
- On [large Ree groups](ree-f4.md#torus-coordinates-and-phases) a pure
  label such as `F4(a3)_(21)` needs no ambient prefix. Use `T(P1^2)`
  for a split torus, `Sz[P4+].+ {x1}` for the positive Suzuki mark
  with centre of order $Q+1+\sqrt{2Q}$ and `SU3.regular z3(1)` for
  a nonreal cubic mark. `Pn` denotes the cyclotomic polynomial at $Q$.
  With $r=\sqrt{2Q}$, `P4±` denotes $Q+1\pm r$ and `P12±` denotes
  $Q^2+Q+1\pm r(Q+1)$. For Tits restrictions join parents by `/`
  and retain nonempty starts and Clifford signs, e.g.
  `T(P12+)(1) tits-lift(-)`. Earlier numbered Ree spellings remain
  valid input. Central and component marks follow the local name.
- `ordinaryLabelNodes(s,id)` and a parsed label's `nodes` expose the
  typed atoms behind the spelling. Orbit slots are zero-based. Braces
  assign the remaining aliases or digits in independent parameter
  order. A full assignment list is accepted when the signed slots keep
  their default variable names. On
  non-Green families `{legacy:true}` requests the original
  `series/label #index` syntax. It is also used on collisions lacking
  a mathematical discriminator. The parser verifies both the index
  and the full name. Old symbolic native input lists are accepted
  for symplectic similitudes and projected to the free coordinates.
- Append `q=5` for fixed digits. The SL₂ character `(1,[1],1),(1,[1]) q=5`
  has ratio exponent one. The class `(1,[2]) j=0/2 q=5 root=0`
  fixes both a determinant cut and a root. Use `e=` for an independent
  extension, `w=` for comma-separated central weights and `t=` for
  central turns. Fixed input uses the point coverage below. Unknown
  marks, aliases in numeric input and unsupported fixed charts throw.

Use `URLSearchParams` to encode the complete canonical spelling, in
particular the plus, hash and backslash characters. Keep the group, side
and field branch with the URL.

## Choosing a point before pairing

`selector.family(id)` reopens a family. Its `inputs` are native **lift**
coordinates. Use `selector.parameters(id)` to build a parameter form
before choosing the other side of the table. `free` gives the slot indices
in input order. The determinant chart below can eliminate one slot
entirely. On a primary orbit chart enter cyclic exponents for both sides.
A class digit $j$ means $j/(q^d-s)$ turns, with $s=1$ for GL,
$s=(-1)^d$ for GU and the marked sign for a reciprocal orbit. Use exact
periods under the indicated Frobenius, modulo inversion for reciprocal
orbits (excluding fixed roots), and distinct orbits within each pool.
`interchangeable` lists the groups of equal decorations.

`points(id,q,{offset,limit})` streams one canonical point per orbit.
Each item includes the family ID, a stable `key` for `selector.replay(key)`,
the independent `parameters` and one native side `point`. Keep the key
intact in a URL, e.g. with `URLSearchParams`. To convert without scanning
a page use `fromParameters(id,q,parameters)` or `fromPoint(id,point)`.
Both validate and canonicalize. When pairing a row and a column of the
same field, combine both central records as well as both input lists.
A missing ambiguous extension raises an error in these conversions.
The older `specialize` convention of choosing the first compatible
extension is unchanged.

The point operations cover GL, GU, all determinant families, Sp, odd SO
and rational tori, with Smith digits for the torus relation matrix on
each side. On plane, Suzuki, Ree, Tits, G₂ and F₄ catalogs,
`torus-orbits` uses the displayed residues or lattice coordinates.
The same lattice model applies to E₆, E₇ and E₈.
The normalizer acts in the original torus. Include `chart`
when more than one Smith component is present. Canonicalization
searches in chart order and then in reduced Smith digit order, so the
returned chart may change. Keep the returned `classChart` or
`characterChart` with the point and use it in the selection as well.
The label parser and `ordinaryPair` do this automatically. A cubic E₆
fibre checks its chart congruence and requires the canonical lift to
keep the indicated central mark. A final scalar on a regular embedding
has the period of its own input. Odd-field E₇ prepends the scalar
lift. Its parity is derived from the projected point and the range
depends on the isogeny and component stabilizer. For a `native` description use the original domain
and evaluator. Unsupported point operations throw a RangeError.
Paging bounds the number of results, though reaching a page may require
searching many candidates.

### Similitude coordinates

For GSp₄ the class with one negative regular block has spelling
`(1,[4],-rho,+)`. The primitive mark is a canonical choice in the joint
similitude orbit. Its two Sp labels `4(11)` and `4(2)` are fused.
The single parameter is $\rho$ and $\mu=\rho^2$. With $t=q-1$ take
$\rho=(2r+e)/(2t)$ turns, where $e=0$ on the square branch and $e=1$
on the nonsquare branch. In odd characteristic $0\le r<t/2$. This
section fixes which root is called positive. A sign change that swaps
distinct fixed blocks belongs to the opposite family. In even
characteristic $e=0$ and $0\le r<t$. At $q=5$ the fixed label
`(1,[4],-rho,+) {1} q=5` gives $\rho=1/4$ and $\mu=1/2$ turns.
The parser accepts `ρ` and `\rho` as well. The field branch stays
in the selector, including its residue modulo four.

For a free block let $M=q^d-s$. Its turn is $j/M$ for $s=1$ or
$(j+\mu)/M$ for $s=-1$ with $\mu$ in turns. This imposes the
similitude norm. Identify $x$ with $x^q$ and $\mu/x$ in multiplicative
notation. Reject fixed roots, short periods and collisions, and sort
equal decorations. For PSp fix $\mu=1$. For PGSp normalize its square
class. In both quotients use simultaneous negation only if the rooted
labels permit it, and check the full decorated stabilizer.

Dual starts have the same full-period and disjointness tests under
$q$ and inversion. For GSp changing the orientation changes the
multiplier digit. In particular passing one complete negative period
adds the partition size to the multiplier exponent. A PGSp row
retains its selected solution of the central equation. Reorienting
a lift into the other solution raises an error. The parsed family
parameters retain the weights, scalar offset and parity constraints.

### Vector orthogonal coordinates

For SO, O, GSO, GO, their projective groups and finite images, the
signed tuples are in the specified proper frame. Use the least
reciprocal starts, increasing on repeated equal decorations. Both the
proper and full scalar stabilizers are recorded when they differ.
For odd-dimensional GO the last independent parameter is its scalar.
For even-dimensional similitudes the scalar root comes first. Its
exponent runs modulo $(q-1)/h$ with $h$ the **full** scalar
stabilizer. In the square chart the free eigenvalues refer to the
normalized isometry. On a nonsquare chart take the canonical
multiplier of exponent one first, then scale the entire lift by the
chosen scalar. The adjoint model fixes this scalar at exponent zero.
A noncanonical lift that may alter the proper frame is rejected.

### Spin coordinates in odd characteristic

The `four-sets` chart has one primitive residue for each orbit of
$\{x,-x,\mu/x,-\mu/x\}$ under Frobenius. The multiplier exponent
is `domain.multiplier` in the group of order $q-1$. Each slot fixes
the degree, signed return, exchange bit and any quadratic character.
Starts increase in each marked pool. On a central quotient the
source congruences in `domain.sources` select the allowed starts.
On a nonlifting half-spin column use the indicated negative returns.
Extra scalar digits in the general and regular embeddings follow the
orbits, with the periods given by their input moduli. The expanded
turns refer to the marked orbit starts.

### Triality coordinates

On a cyclic stratum, take the smaller of a residue and its negative
and omit the self-inverse and excluded returns. On a regular torus,
choose the least Smith vector in the normalizer orbit after testing
the positive roots (coroots on rows) and the stabilizer. The returned
values are expressed in the original lattice. On a positive-dimensional
centre give the weight on a row or the torus turns on a class. The
point iterator includes the entire product with this central factor.

## Rational matrix representatives

Import `ordinaryClassRepresentative` from `tschevie/ordinary/representatives`.
Call `ordinaryClassRepresentative(s, classId, q)` for the first canonical
point of the family, or supply a fourth argument `{ key }`, `{ parameters }`
or `{ point }` to choose a specialization. The routine revalidates the
class, field branch and all central data. It throws for empty families,
unsupported models or inconsistent choices. The result includes the
replayable point, commuting semisimple and unipotent matrices and their
product, acting on columns. All entries are field codes, including in
the Gram matrix. The deterministic ordering favors a standard chain
basis and sparse shifts. It makes no minimum-support claim.

The constructions use the following models, subject to the
finite-field size bounds below. Parameter selection and label
parsing are independent of matrix availability.

| Family                                                             | Construction and coverage                                                                                                                                              |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tori, GL, GU, type A isogenies                                     | Power-basis operators and Jordan chains. The determinant chart keeps the central lift and the rational class cut.                                                      |
| Classical vector groups, planes, similitudes and projective images | Reciprocal primaries with Witt forms, multiplier, component and orientation where applicable. A projective matrix is a lift.                                           |
| Spin, Ω, half-spin and central extensions                          | The vector projection and Clifford word specify the lift over odd fields. Use `ordinarySpinMatrix` for exterior matrices. At two use the rational vector isogeny.      |
| Triality                                                           | The eight-dimensional model with its Frobenius return and the specified central correction.                                                                            |
| G₂, F₄, Suzuki, both Ree families and Tits                         | Natural matrices for the full family catalogs, including nontrivial rational marks.                                                                                    |
| E₆, ²E₆ and E₇                                                     | Semisimple classes in all four central forms. Pure classes and central translates in E₆ and in even E₇. In odd E₇ the derived groups have the comparison bounds below. |
| Mixed E₆ and E₇                                                    | Linear and unitary cycles, D₄ through D₆, E₆ factors in E₇ and marked cubic, quadratic and order-four packets. The descent and comparison requirements below apply.    |
| E₈                                                                 | No matrix constructor.                                                                                                                                                 |

**Field arithmetic.** Start with ordinary residues modulo
`field.characteristic`. A tower step with base size $b$ and polynomial
$f$ represents the field $K[z]/f$ over the preceding field $K$.
Read coefficients in ascending powers of $z$. A field code is the
integer with these coefficient codes as its base-$b$ digits, constant
coefficient first. In prime fields choose the least primitive residue.
In extensions choose the first primitive polynomial in coefficient-code
order with the prescribed norm of the generator. The algorithm checks
the full multiplicative order. Towers built for several primary factors
also check compatibility on intermediate fields over the entry field. The exact search uses trial division and requires
each **individual** extension order to fit a safe integer. Large degrees
or large fields can therefore be expensive or out of range. The
E₆ and E₇ trace calculation searches through splitting degree 30
over the entry field.

**E₆ and E₇.** Use the [Cass–Gu–Zelingher weight order](https://github.com/cgz2026/tsprograms/blob/66dedc69491439e76d5b61765f66c3def1046f50/src/lib/weyl-representations.ts#L40-L123)
and [simple SL₂ blocks](https://github.com/cgz2026/tsprograms/blob/66dedc69491439e76d5b61765f66c3def1046f50/src/lib/root-sl2.ts#L197-L239).
The highest weights are $ω_1$ and $ω_7$, of dimensions 27 and 56.
Twisted E₆ uses the quadratic field with the Hermitian pairing of
longest-element partners. Its regular centre has norm one.
The E₇ pairing is alternating. The regular embedding acts by
similitudes. Read simple and adjoint answers in PGL, including
nonlifting adjoint classes.

The `minuscule` data records the weight lattice point and the scalar
turn to add to every weight. The field `splitting` uses the first
primitive polynomial of the required norm directly over the entry
field. Use its single generator for the **whole** weight orbit.
Keep the unreduced Smith chart when lifting through the Cartan
matrix, as in the [cubic](e6-cubic-even.md)
and [quadratic](e7-odd.md#parameters-and-phases) descriptions.
For a cyclic order $N=q-δ$ in E₆ the scalar of a regular lift
is $-(δe_y+3l)/(3N)$ if $3$ divides $N$, and $-l/N$ otherwise.
For odd E₇ use $m/(2(q-1))$. Check the resulting Frobenius defect
before constructing any matrix.

On a rational diagonal use the torus itself. Otherwise invert
the Steinberg section with blocks $x_i(t_i)n_i$ in the reported
zero-based node order. Here $n_i$ sends the high vector to the low
one and the low vector to minus the high one. In E₆ use the first
three exterior traces, the first two dual traces and the adjoint
trace. In E₇ use four exterior traces, the first two adjoint exterior
traces and $χ_{ω_2}$, whose weights are the orbit of $ω_2$ and six
copies of the minuscule orbit. These triangular identities determine
all fundamental characters integrally, including in bad characteristic.
For a central twist scale the parameters and multiply on the right
by the reported diagonal. Raise the result to `section.exponent`.
Check the characteristic polynomial, period, determinant, forms
and commuting Jordan factors. The section also realizes unmarked
type A products where a common characteristic power of the regular
unipotent has precisely the requested partitions on every return
cycle. Other local labels require one of the constructions below. Unsupported
rational labels raise `RangeError`.

For a split diagonal with type A centralizer, use successive simple
root chains within each partition and omit the boundary between
parts. For other unmarked type A returns, normalize the chamber
in the connected centralizer and factor the Weyl operator. A
simple descent of an involution either shortens by conjugation
or reverses a simple root. A cycle of orthogonal roots with a
negative return needs one quadratic change of basis over its
return field. A rotation of an A₂ or A₄ chain uses a Vandermonde basis
of degree three or five. With opposition, order the conjugates
so the square of Frobenius advances by two places, then transport
the Hermitian form.
The construction checks the resulting normalizer action. Each
cycle of simple root spaces is pinned by an additive trace with
the actual root multipliers. Assemble the requested partitions
separately using linear or unitary chains, and carry them around
the cycle. In these charts `roots.rotation` conjugates **both**
the weight diagonal and the root word over its indicated field.
A Weyl return without this factorization or a component mark
requiring an additional choice can still be unsupported.

At two, use sign-free Weyl representatives on each cubic support.
Choose trace-one columns on the quadratic switches and adjust a
row of the cubic basis so that its column return is the actual
permutation. The origin on each active block has simple
coefficients one, with equal regular blocks on partition 33.
This fixes the origin by opposition after inversion. See
[the determinant comparison](e6-adjoint-even.md#rational-comparisons)
and [the E₇ cubic component](e7-even.md#rational-marks).
The optional `roots.cubic` records the two exponents already
applied to the word. For determinant $j$ and translation $k$
use the Lang cocycle $s^j z^{δk}$, with $k=0$ on E₇. If $x$ is
the semisimple lift, $v/3$ is the central generator in E₆ and
$τ$ the based Weyl return including the graph, the multiplier on
a root $α$ of orbit length $d$ has turn

$$
\frac{\sum_{a=0}^{d-1} q^a (τ^{-a}α)(jx+δkv/3)}{q^d-1}.
$$

All pairings in the numerator are integral on the local diagram.
This rule works on exchanged factors as well as fixed ones.

In odd characteristic on the cubic supports, normalize the
normalizer entries and rational pinning to have 2-power order.
On a quadratic switch take $z^Q=-z$ with $2z$ of 2-power order.
For a cyclic basis absorb the odd part of its determinant correction
on a row. It lies in the ground field in the linear case and has
norm one in the unitary case. Absorb the remaining correction on
an eigenline. A change of pinning in the 2-primary torus is
invisible to cubic components by the
[descent comparison](https://github.com/darkl/TsChevie/blob/486a3d9adca8ea3f5f49138ad17f5a3a3723eac7/papers/exceptional/e6-odd/descent.tex).
This gives the same two Lang coordinates as at two. On the paired
A₅A₁ support use a nonsquare of 2-power order for the quadratic
mark. On A₂A₅ the triple comparison is made after applying the
cubic coordinate. The tests read back the returning characters
of order three from the actual simple entries and the weight
diagonal, including the two separate blocks on $33$.

On odd type A products with a quadratic mark, use the four
orthogonal simple roots whose half-sum $θ$ is a root. They span
a D₄ after saturation. The positive scalar is the split primitive
three-chain plane on $3311$ in the [quadratic comparison](e7-odd.md#the-quadratic-mark).
Write $p_i$ for the rationally pinned coordinates, $c$ for the
Frobenius multiplier of $X_θ$ and $σ$ for the sign taking $X_θ$
to $X_{-θ}$ under the four commuting Weyl lifts. Then
`roots.quartet.sign` is

$$
c\left(σ\prod p_i\right)^{(q-1)/2}.
$$

Indeed in the vector frame $e_1±e_2,e_3±e_4$ the two chain
determinants are $-2p_1p_2,-2p_3p_4$ up to squares and $σ=-1$.
A fork exchange fixing $θ$ gives the same calculation over the
base field. An order-three return can be checked over the cubic
extension, which preserves quadratic signs. Rescaling the four
arrows changes their product and the opposition coefficient
inversely. Rescaling $X_θ$ contributes a square to the opposition
coefficient and its reciprocal correction to the return.
A nonsquare on one orbit reverses the result by the norm map.

Use the consecutive two-dimensional layers on each active
even partition. In the unitary case take the Cayley transform
with linear term one, using the alternating antidiagonal form.
The local comparison with the compressed Green column is positive
except on $42$. One way to check the signs is to sum the determinant
character over isotropic paired flags with regular projections.
At return field size $Q$, equal two-chains have a single flag
orbit and regular chains a unique flag. For $42$ the first
isotropic plane is a graph with parameter $d$ over the quadratic
field, giving $\sum_d κ(1-\operatorname{Norm}d)=-Q$.
For $62$ the zero graph gives $Q(Q+1)$ and the nonzero norms
cancel. For $44$ the anisotropic and isotropic first lines give
$Q^3(Q-1)+Q^2(Q+1)^2$. For $422$ projection onto a nonzero
isotropic line of the two-chain multiplicity space gives
$(Q+1)Q^5$. The remaining graphs give $Q(Q+1)$ times the sum of
$κ(1-h(d,d))$ on the Hermitian plane, namely $Q^2$.
The tests independently enumerate these flags over small fields.
In twisted E₆ the A₅A₁ position contributes a further minus
sign from the [involution comparison](https://github.com/darkl/TsChevie/blob/486a3d9adca8ea3f5f49138ad17f5a3a3723eac7/papers/exceptional/e6-odd/transport.tex).
Multiply the transported sign by `roots.quartet.comparison` for
the actual column.

In the regular order-four packet A₃²A₁ use the
[Coxeter cell](e7-odd.md#the-quadratic-mark) separately in each
adjoint coset. The scaled Steinberg section belongs to that cell.
Write it as $SU$, with $S$ semisimple. The section exponent now
returns $S$. Construct the unipotent factor as follows.

1. In the Lie algebra on the 56 take the 33-dimensional centralizer
   of $S$ and its seven-dimensional subalgebra commuting with $U$.
   The common nullspace of the latter consists of the four highest
   lines. On a four-space the centralizer contains the first three
   powers of the regular nilpotent. On its exterior square the
   actions of the first two powers already isolate the highest
   line, including at three. The four highest weights together
   involve every simple root. The stabilizer of the nullspace in
   the 33-space is the 20-dimensional Borel.
2. In this Borel take successive commuting semisimple lifts by
   matrix powers $q^{2k}\ge56$. The graph and factor returns
   have order at most two. Split the Lie radical into thirteen
   Cartan lines over the quadratic field. The seven outside its
   derived algebra are simple. Normalize their operators $X_i$
   by the projection of $\operatorname{Ad}(U)h-h$ at any Cartan
   element with $α_i(h)\ne0$. This projection is $-α_i(h)X_i$.
3. Match the action of $S$ without its scalar on the four highest
   lines to the centre of $\mathrm{SL}_4^2\times\mathrm{SL}_2$.
   These lines determine the image of the lift. A central entry
   $a/n$ in turns on a factor of dimension $n$ has trace-zero
   coordinates $(a/n,\ldots,a/n,a/n-a)$. Solve the torus Lang
   equation for the requested power of this lift. Record the three
   paths, their simple-root permutation and resulting simple
   coefficients in `section.coxeter`. Each Frobenius orbit consists
   of commuting roots. The corresponding rational product has the
   prescribed class since regular elements with the same simple
   entries are conjugate by the unipotent radical.
4. On the derived forms, the two exterior-square summands have
   opposite scalar eigenvalues. These identify the triples in
   catalog order. Check both moving-space signs and, if necessary,
   include a central Lang defect of $-1$ in the coefficients.

The tests recover each simple coefficient by applying the matrices
to a two-step weight string. Differences of highest weights detect
all four powers of the semisimple component. On a trivial A₁
factor retain the calibrated pair of A₃ factors from index zero
or one, according to the quadratic mark. In each sector the
first lift at this index has positive primitive sign. Only the
ordinary A₁ Green multiplier changes. The flag `omitA1` in
`section.coxeter` records this deletion.

For the remaining [primitive positions](e7-odd.md#primitive-order-four-differences)
take this same pair and write $β=α_2$. The weight-lattice
coordinate in these alcoves is $ω_4^\vee/4+hβ$ modulo coroots.
Keep $h$ modulo one, since adding a half-period can change the
lift. Let $a$ have turn $h$, and write $R$ for the semisimple
factor of the order-four reference. In the perpendicular SL₂
the 56 consists of twelve doublets and 32 trivial lines.
Recover the negative arrow by inverting the positive one on
the two weight spaces. Use a companion of determinant one and
trace $a+a^{-1}$ on each doublet in a lifting A₃² position.
It commutes with both A₃ factors and preserves the Spin projection.

At $h=1/4$ use the quarter turn with infinitesimal operator
$J=X-Y$ on the doublets. Here $X,Y$ are the two root arrows.
Write $V$ for $R$ times this quarter turn. Then $V^2=-I$ and
its connected centralizer has type A₇. The pair gives partition
$44$ on its natural eight-space, and $J$ acts there with
eigenvalues $±i/2$, where $i$ has turn $1/4$. Put
$τ=(-1)^{(q-1)/2}$. This torus has return $τ$.

To obtain the position with the two blocks exchanged, take the
15-dimensional Lie centralizer of the pair in the A₇ algebra.
On the eight-space over the algebraic closure it is the
trace-zero part of the two-by-two matrices over $k[t]/(t^4)$ with trace taken on the eight-space.
Project to the off-diagonal blocks by bracketing with $J$.
The product of their two constant coefficients is a nonzero
quadratic form. Test basis vectors and pairwise sums, taking a
large $q^2$-power of the matrix to remove nilpotent parts.
For a resulting nonzero semisimple operator $W$ on the 56,
$W^3=dW$. Replacing it by $W+c[J,W]$ multiplies $d$ by
$1+c^2$. Choose $d$ of square character $-τ$. Then
$H=W/\sqrt d$ is conjugate to $J/i$ in the connected
centralizer of the pair. Indeed its two eigenspaces on the
eight-space are free rank-one summands over the local ring.
Rescale one generator to give determinant one on the
multiplicity space. This realizes the block interchange
comparison in the [primitive orientation proof](https://github.com/darkl/TsChevie/blob/486a3d9adca8ea3f5f49138ad17f5a3a3723eac7/papers/exceptional/e7-odd/primitive-orientation.tex).
The local sign changes. Accordingly start from the opposite
diagonal lift for a nonlifting A₃² column.

Remove the new quarter turn $I-H^2+iH$ from $V$. The
resulting Spin factor and the replacement line factor have
the same central Frobenius defect. For either return $δ$ the
replacement has eigenvalues $a,a^{-1}$ with $a^{q-δ}=-1$.
When the required return differs from $-τ$, change the torus
in this perpendicular SL₂. Project the ambient Lie algebra onto
maps between the two opposite nonzero weight spaces using
$Z\mapsto H^2 Z H^2-HZH$. This isolates both arrows even at
three. A linear combination of the new arrows gives the
other square class, without changing the Spin factor. Both
quadratic choices exist by surjectivity of the norm on the
split or nonsplit quadratic algebra.

For partition $8$ choose the split line in the same finite
orbit of the $44$ pair. The weight-one space of the Lie
centralizer of $V$ is the 16-dimensional radical of the
four-space parabolic. Append $1+X+X^2/2$ for the first basis
vector giving centralizer dimension seven in this Lie algebra.
This is the exterior square and its dual of the elementary
extension on the eight-space. Joining the two Jordan chains
requires a single nonzero linear coefficient. There is a
successful basis vector and projection to the pair preserves
the primitive component.

In these cases `section.exponent` gives $R$. Right multiply
by `section.coxeter.primitive.change` for the requested
semisimple matrix. The field `turn` gives $h$, `returnSign`
the line return in the stated position, and `step` the extra
factor on the right of the unipotent pair for partition $8$.

In odd E₇ a proper Levi can carry one or two active triples.
The negative half-sum of each triple is a weight of the 56. On
the corresponding lowest line take a rational vector $v$ by
normalizing a column of the conjugator at its first nonzero entry.
The product of the three commuting simple operators $X_i$
has rank one. Take the square class of
$\langle v,X_1 X_2 X_3 v\rangle$, relative to the pinned product
on nodes 2, 5 and 7. The line and its opposite are paired, so this
value is nonzero. Using the three operators separately works also
in characteristic three. The quadratic sign flips on changing a
simple orbit by a nonsquare and is invariant under rational inner
conjugation. This computes the inducing sign in
[the two-triple rule](e7-odd.md#two-active-triples).
Apply the same unitary comparisons on the active factors.
The first product of `sign` and `comparison` in `roots.triples`
is $(-1)^{\mathrm{lift}}$. If there are two, check their product
against `tripleComparison`. To change the lift, solve the toral
Lang equation with central defect $-1$. This preserves the weight
diagonal and the full quadratic mark.

An order-twelve triality return can obstruct the factorization
of the perpendicular D₄. For the regular triple itself, use
the Steinberg section and compare the determinant of
$(v,w)\mapsto\langle v,(u-1)w\rangle$ modulo its radical with
the pinned seed. Both radicals are $\ker(u-1)$, so the determinant
class is intrinsic. Its rank is 29 from 24 doublets and the tensor
of three doublets, also at three. The adjoint diagonal has
nonsquare multiplier and reverses this sign. Read `section.wallSign`
before applying `section.translation` to both Jordan factors.
The semisimple lift retains its rational class by connectedness
of its simply connected centralizer.

For D₄ through D₆, including commuting A₁ cycles,
`minuscule.orthogonal` records the rational label, vector matrix
in a hyperbolic basis and the signed ambient root word. Read
`negative` as the opposite root. The first two nodes in the local
frame are the fork. In the nonsplit case the last hyperbolic pair
returns by exchange. In characteristic two transport the quadratic plane by a trace-one
vector with the prescribed norm. The connected orientation and
component bits come from the orthogonal vector construction below.
On a triality return use the [published class order](triality-character-values.md)
and include the cubic field in the splitting field. A twisted
return can also exchange two orthogonal A₂ planes and act by
a 3-cycle on each after the second step. Eliminate the vector
one hyperbolic pair at a time and lift the elementary operations
through the embedded roots. The diagonal correction uses the
unique square root in characteristic two.

In odd characteristic retain the weighted diagram and match the
entire ordinary Green column against the special orthogonal table.
When several vector columns have the same adjoint image use the
first one, subject to any further rational marks. The surviving
component can be on a different primitive space for different
partitions, as on $5311$ and $5331$. Choose an invariant isotropic
flag and split the final anisotropic plane $\operatorname{diag}(2,-2d)$
by the coordinates $x\pm\sqrt{d}y$. Here $d$ is the field generator.
A middle exchange sets the very-even orientation while preserving
the positive roots. For triality use the seven odd-field words
$u_0,\ldots,u_6$ in their published order.

Restriction to a vector summand of the 27 or 56 determines each
root sign and scale by matching the simple arrows to the elementary
orthogonal matrices. Check the full vector action on this summand
before adjoining any complementary factors. The positive radical
lifts isomorphically to Spin. This fixes the lift, including when the
vector action alone would allow multiplication by a central sign.
Check the resulting unipotent order, Frobenius descent, commuting
factors and ambient forms.

On the odd E₇ supports with further rational marks, read
`orthogonal.quartet` and `orthogonal.triples` as for type A above.
The two forks together select the vector system. On a pinned
regular element the one-chain has norm $-2$ up to squares.
A graph twist changes both this and the first SO norm by
a nonsquare, preserving the comparison $κ(-2)$.

Alternating nodes starting at one fork select a half-spin system.
Use the two-plane reductions of
[Lübeck–Shoji, §§3.8–3.13](https://arxiv.org/abs/2408.16960).
Build a skew nilpotent in the hyperbolic flag, starting with
the matching $31$ or $22$ in dimension four. At each extension
the first two-plane has coefficient one and its perpendicular
quotient is the preceding matrix. The successive partitions are

| Quotient | Extensions         |
| -------- | ------------------ |
| $31$     | $71,3221$          |
| $22$     | $53,44,2222$       |
| $71$     | $(11,1),75$        |
| $53$     | $93,5322$          |
| $3221$   | $7221,4431,322221$ |
| $44$     | $66,4422$          |
| $2222$   | $222222$           |

The identity transporter at each restriction therefore lifts
to Spin. Use the Cayley transform with linear term one.
Exchange the final hyperbolic pair for the sum fork. For two
odd parts $d>e$ the shorter primitive coefficient is
$-2(-1)^{(e-1)/2}$ up to squares. The vector comparison in
this construction is one and the other half-spin comparison is
$κ(-1)^{(e-1)/2}$ by the [two-triple theorem](e7-odd.md#two-active-triples).
Check the very-even family by the parity of the dimension
lost from the first maximal isotropic space.

For pure classes and their central translates, `minuscule.roots`
lists the positive root indices and coefficients in product order.
Transport the simple root arrows by signed simple reflections, going
breadth first from all simple roots in increasing order within the
positive roots. The first path fixes the sign. The geometric products
use the [CHEVIE E₆](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle6.jl#L593-L646)
and [E₇](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/tbl/weyle7.jl)
tables on supports with unique rational label. In characteristic two
the graph-stable D₄, D₅ and E₆ origins follow [Hetz, §§8.7–9](https://arxiv.org/abs/2309.09915).
The four regular E₇ labels start at the simple product in
[Hetz, (5.2)](https://arxiv.org/abs/2003.04757).

A `descent` word gives $H$ with $H^{-1}F(H)=u^j$ for the indicated
power of the origin. Conjugate by $H$ and finally apply the
`translation` power of $Δ$. Use the tower of degree-$p$ steps
$z^p-z=t$ up to the stated degree. Initially $t$ is the first
prime-basis vector of nonzero absolute trace, divided by that trace.
At the next step use $-tz^{p-1}$. Read products in mixed radix
with the latest variable slowest. Solving by increasing root height
checks the whole cocycle, including over nonprime fields.

For the E₆ class A₂ the three graph-fixed mirrors orthogonal to
$α_2+α_4$ exchange the two standard nodes after descent. The
`rotation` record gives the quadratic change of basis when needed.
The two possible reductive centralizers have factors of type A₂
which Frobenius either preserves or exchanges. Check the resulting
centralizer order, including the ambient scalar quotient.
For D₄(a₁) the weight-two space on the Levi of diagram 000200
consists of pairs of 3 by 3 matrices. The three singular members
of the pencil carry the S₃ action. A symmetric pencil gives
graph descent as well. Use the specified cubic factorization even
when two centralizer orders coincide.

For E₆(a₃) use diagram 200202. In the tensor product of three
standard two-spaces take two decomposable summands, either rational
or exchanged by Frobenius. Choose an outside vector on each arm
away from both lines. This records the sign by the action on the
pair of summands. For E₆(a₁) use diagram 222022 with three distinct
lines at node four, choosing the outside pair conjugate in the
twisted case. Symmetric simple products and the graded charts
choose the graph-inverse origin for the cubic translation.
For the twisted A₂+A₁ and A₄ charts conjugate by a single mirror
over the quadratic field and solve the trace equation in the
middle A₂. These constructions cover the pure unipotent classes
and their central translates in both forms of E₆. As a check,
the tests count rational Borels on the E₆(a₃) pair and on E₆(a₁)
at $q=2,3,5$ by walking the Bruhat cells.

In E₇ the pairs on A₂, A₂+A₁, A₄, A₄+A₁, D₅(a₁) and E₆(a₁)
come from split and opposite Levi returns. In characteristic two
this includes A₆. At odd primes include A₃+A₂. The longest element
acts by inversion on the
connected centre of the Levi, and its correction inside the Levi
reverses each A chain. Use a regular unitary block for a reversed
chain. For the fork take three distinct lines in the two-space at
node four and order the factors by layer so they return together.
For D₄(a₁) the longest elements of the two adjacent D₅ subgroups
give the transpositions generating the permutation action on the
three perpendicular A₁ factors. Fixing one such factor and placing
a regular element there gives D₄(a₁)+A₁. Compare the resulting
order of the centralizer with the selected column, including the
central quotient. These charts apply to merged labels and to
classes without an additional diagonal splitting.

For E₇(a₃) add node seven to the E₆(a₃) tensor chart. For E₇(a₅)
add a covector to the pencil, nonzero on each of the three singular
directions. The characteristic-two table uses the labels
`(A5+A1)'`, `D6+A1` and `D6(a2)+A1` on E₆(a₃), E₇(a₃) and
E₇(a₅) respectively.

The [signed E₇ labels](e7-even.md#rational-marks) refer to the
Mizuno origins. To calibrate the root words over the prime field,
count rational Borels fixed by the matrix. Among these take the ones
whose standard D₄ projection is regular. Each corresponding parabolic
contributes exactly one Borel. Count the projections conjugate to the
pinned regular product with sign +1 and the rest with sign −1.
Multiplication by $q^2$ must give the split D₄ induction, the
combination of almost rows 61 through 70 with coefficients
$(1,2,1,3,3,3,1,3,2,1)$. This distinguishes the two classes even
though all ordinary Green values agree. For example the positive
D₄ word at two gives 32,185,755 Borels and signed count 181,440.
The split origins extend from the prime field. Apply the Lang shift
over the requested field, since extending a nontrivial shift through
an even degree would lose its sign.

These constructions cover the pure E₇ classes in characteristic two.
In odd characteristic use the tensor at E₇(a₄) of diagram
2002002 to identify the dual three-space with symmetric 2 by 2
matrices. Contract with the remaining covector to obtain
$\operatorname{diag}(1,-d)$, taking $d=1$ or a nonsquare. The
isotropic lines give the ordinary component sign. At three the
three marks on both E₆ and E₇ use the inverse-stable origin and
powers of the unipotent itself. These charts cover the pure
unipotent classes of the adjoint and regular forms.

On the simple and simply connected forms the signed 3A₁
projection distinguishes the diagonal lifts. Its value in the
standard Borel is the quadratic character of the product of
simple-root coordinates 2, 5 and 7 in one-based numbering.
For regular products in a proper standard Levi containing these
nodes the pinned word gives the first lift. The other proper-Levi
comparisons use D₅A₁ or D₆. The table gives the active partition,
the local signed value at one on the first local lift and the
corresponding ambient value.

| Orbit              | Levi | Column       | Local | Ambient |
| ------------------ | ---- | ------------ | ----: | ------: |
| D₄(a₁)+A₁, split   | D₅A₁ | $5311(11),2$ |     6 |     144 |
| D₄(a₁)+A₁, twisted | D₅A₁ | $5311(2),2$  |    −4 |     −96 |
| D₅(a₁)+A₁          | D₅A₁ | $73,2$       |     2 |      48 |
| D₆(a₁)             | D₆   | $93$         |     1 |      24 |
| D₆(a₂)             | D₆   | $75$         |     4 |      96 |

Use the vector comparison $κ(-2)$ for the two D₅ forks and
the sum-fork half-spin construction on D₆. The two $5311$
columns enlarge the D₄ partition $53$ by a plane on which the
unipotent is trivial. The Witt type of the primitive one-plane
pair gives the return. The signed values also distinguish them.

To verify the comparison, let a split one-parameter subgroup
central in the Levi have precisely this Levi as centralizer.
It acts on the fixed flags and preserves their signs. Pass to
fields of size $Q=q^d$ for arbitrarily large $d$ congruent to
one modulo the component and Frobenius orders in the Green
formulas. This preserves the marks and replaces $q$ by $Q$.
In Bruhat coordinates every nonfixed torus orbit has size
$(Q-1)/a$ where $a$ divides a fixed common multiple of the
nonzero root weights. Thus after clearing this multiple the
signed sum equals its torus-fixed part modulo $Q-1$. Since the
counts are polynomial, they agree at one.

The torus-fixed flags are copies of the Levi flag variety indexed
by minimal left coset representatives. A nonzero projection must
carry the triple to three simple roots of the Levi. The only
simple triple with half-sum a weight is the original one.
The transporter preserves the pinned sign by invariance of
the extremal pairing. Thus the comparison at one is a positive
multiple of the local sign. For a regular Levi product there
is a unique fixed Levi flag. For D₅A₁ and D₆ this gives the
factor 24 from the regular ambient signed rows at one. It is
independent of the unipotent element.

For a distinguished orbit use the rank-one faithful IC reference
constant on its entire ordinary component packet. In the zero-based
F₄ row order of `oddE7Green.faithful` these references are

| Orbit  | IC row |
| ------ | -----: |
| E₇(a₁) |      4 |
| E₇(a₂) |     16 |
| E₇(a₃) |      1 |
| E₇(a₄) |     17 |
| E₇(a₅) |     15 |

After the Tate factor is removed, the reference has trace one on
the first lift and minus one on the second. Its component character
is trivial on the ordinary packet. If the actual pinned matrix is
defined over the prime field and $q=p^{2e}$, restriction of Frobenius
raises its trace to the power $2e$. It is therefore on the first
lift over $q$, independently of which lift it defined over $p$.
The constructor checks every matrix entry for membership in the
embedded prime field. It then applies the rational adjoint diagonal
only for the requested second lift. This avoids fixed-flag traversal
on these matrices. In particular all five split distinguished
references at nine and twenty-five take this path.

This argument uses the stated rank-one IC references and their
Frobenius normalization. It does not infer a rational lift from
a geometric Jordan partition. A field-dependent nonsplit reference
can require the comparison below even in a square field.

For other distinguished references sum the projection over
the fixed Borels. A regular projection has
a unique fixed Borel in its Levi. Check the ordinary count and
the signed sum against the two Green tables. If the sign must
change, conjugate by the adjoint torus element taking $α_2$ to
the generator and all other simple roots to one. This gives
`roots.translation = 1`. The scalar on the 56 is independent.

The fifth argument to `ordinaryClassRepresentative` can set
`{ maxFixedBorels }` for this comparison. The default remains 100,000.
The bound applies when traversal is required. Prime-field descent and
the proper-Levi constructions can run with a zero traversal budget.
Certified sums are cached for at most eight actual matrices, so the two
diagonal lifts and central translates share their comparison.
To use the default specialization with a different budget, pass
`undefined` in fourth position. An over-budget class raises
`RangeError` with the exact count before traversal. Time grows
at least linearly in that count, which can exceed the safe-integer
range for large fields. This bound is unnecessary on the proper
Levi supports above.

At $q=3$ the first point of each nonempty adjoint family
round-trips through the fixed notation and the matrix constructor.
This checks 263 families in E₆, 335 in ²E₆ and 1,543 in E₇.
A family may contain several specializations. The checks do not
bound the splitting field needed for other points.

In the odd simple and simply connected E₇ groups the traversal
bound can apply to the distinguished classes $E_7(a_i)$,
$1\leq i\leq5$. At three the three $E_7(a_5)$ columns
require 3,027,262, 1,051,294 and 338,872 fixed Borels. At
five the two $E_7(a_4)$ columns already require 744,711 and
650,961. The count is independent of the central translate.
These are counts for traversal, including references for which the
prime-field argument can avoid it.

On the connected E₆ factor the 56 restricts to the 27, its
contragredient and two fixed lines for the derived group. The `minuscule.levi` chart
records the matrix on the 27, the embedded nodes, their
parameters and the common conjugator. The coefficients on every
weight string must intertwine the indicated simple arrows. This
also applies to twisted E₆ returns.

At an adjoint involution with an E₆ factor, write $S$ for the
semisimple lift and $\mu$ for its multiplier. Then $S^2=-\mu I$.
Its two 28-dimensional eigenspaces each contain a fixed line
and a minuscule summand. Frobenius exchanges the spaces exactly
when $-\mu$ is nonsquare. This distinguishes the twisted and
split returns even though their projected torus point is the
same. The graph component fixes every unipotent column, including
the order-three marks at three, and conjugates $S$ to $-S$.
Thus its factor two in the centralizer order survives on the
adjoint and simple quotients. In the simply connected and regular
groups it identifies the scalar translates. A mixed input outside the listed constructions raises a range error if the required return cannot be factored or calibrated.

**Rational tori.** In the input basis write the point as
$t=(qF-I)^{-1}j$ in turns. In increasing coordinate order take the
orbit of each basis weight under right multiplication by $F$,
skipping those already encountered up to sign. For an orbit of length
$d$ starting at $i$, act by multiplication by the element with turn
$t_i$ on the prescribed power basis over the field of order $q^d$.
These weights determine the original point. The `torus` record gives
the turns, starting slots and orbit lengths. `primary` records the
actual degree and multiplicity after specialization. A trivial torus
uses the empty matrix with determinant one.

**Orthogonal planes.** Use the [plane catalog sections](orthogonal-plane.md#characters-and-class-digits)
for invariant and outer digits. The split algebra acts diagonally and
the nonsplit algebra acts by multiplication. Spin and GSpin here act
faithfully by their even Clifford units. The rotation generator is
$(g,g^{-1})$ in split coordinates and $z^{q-1}$ for the compatible
quadratic generator $z$ of norm $g$ in the nonsplit case. Use squares
for Ω and the scalar quotient specified by the selected model. A full
rational projective class lifts the exponent $a$ by $(g^a,1)$ or $z^a$.

Outer lifts multiply the unit matrix by coordinate exchange or field
conjugation on the right. They square to the multiplier. In characteristic
two the semisimple factor is its unique scalar square root. On the
nonsplit plane the second basis vector is $z^{(q+1)/2}$ for odd fields
and $z/(z+z^q)$ at two. The latter yields the trace-one norm form
$x^2+xy+d y^2$ where $d$ is the norm of that basis vector.

**Reciprocal orbits.** The symplectic form has upper-right block $w_n$
and lower-left block $-w_n$. In odd characteristic SO uses $w_{2n+1}$, following
[Yost-Wolff and Zelingher, §2.1.3](https://arxiv.org/pdf/2512.06588#page=8).
A positive degree-$d$ trace orbit uses a linear operator and its
contragredient. For a negative one restrict a unitary Jordan chain
from the field of order $q^{2d}$ and take the trace of its form.
For Sp multiply the Hermitian form first by a trace-zero element
over the field of order $q^d$. Transport the resulting orthogonal sum
by ordered hyperbolic pairs for Sp or symmetric diagonalization for SO.

On a fixed Sp eigenspace in odd characteristic, use the
[split IC convention](symplectic-gelfand-graev-ordering.md).
For a chain of length $d=2i$ in position $k$ from the largest, the
anti-diagonal starts at $(-1)^{k-i}$ and alternates. A negative
component multiplies the first such chain by a nonsquare. The Cayley
transform of half the shift has the same primitive values as the
shift. Odd lengths occur in dual pairs.
For SO in odd dimension and odd characteristic, the
constructor inverts the connected Green component index on every
fixed eigenspace, including the changes of coordinates for three
or four single odd chains. The ambient signed determinant is one.
The last primitive determinant is prescribed by the Witt sign.
Odd-dimensional O and GO include their central sign or scalar.
Their projective groups use the determinant-one lift.

**Symplectic and odd orthogonal groups in characteristic two.**
For Sp use the split alternating chains in
[Shoji, §§2.4–2.7](https://arxiv.org/pdf/math/0611415#page=9).
For paired odd lengths and epsilon-zero blocks take the orthogonal
quotient by the first one or two diagonal vectors in two longer
chains. The ordered proper intervals of the Springer symbol
$X^{4,2}$ give the component bits, most significant first.
Twist the first chain of each selected interval.

Explicitly, write $J=1+N$ on one longer chain or a single even chain,
and let $H$ be its split form. Take the first power basis element
$t$ of absolute trace one. Replace $H$ by
$H(1+tN^2/(1+N))$. Over the quadratic extension this is the pullback
by $1+aN$ with $a^2+a=t$. The Frobenius cocycle has coefficient one
at $N$, as does $J$. Indeed the coefficient map to the additive
group of order two follows by comparing the quadratic coefficients
in the isometry condition on a polynomial in $N$. It detects the
nonidentity component of the single chain. In the odd paired case
the transformation fixes the first vector, so it descends through
the diagonal quotient and realizes Shoji's generator there too.

In odd dimension lift the symplectic action on the
[polar quotient](orthogonal-character-values.md#odd-so-in-characteristic-two)
to $Q(c,w)=c^2+Q_0(w)$ with the radical in the middle and $Q_0$
the sum of the products of opposite coordinates. The lift of $A$
adds the unique square root of $Q_0(Aw)+Q_0(w)$ to $c$. Lift both
Jordan factors before applying the scalar. The result includes
the upper triangular matrix `quadratic` of $Q$, its polar form
`gram` and the extra one-dimensional Jordan block on the radical.
For odd-dimensional Spin, Ω and PΩ in characteristic two the central
isogeny is bijective on rational points. Use this same SO matrix.
GSpin uses GSO in the scalar convention of the selector. The returned
key always belongs to the requested target.

**Even orthogonal groups in characteristic two.** Use the same
opposite-coordinate products as in odd dimension, with no radical.
In the nonsplit form replace the middle product by the trace-one
norm form of the plane above. The matrix `quadratic` is upper triangular.
The polar pairing alone would lose the distinction between the forms.

On an isometry chain $J=1+N$ the values $Q(e_i)=B(e_i,e_{i+1})$
are forced except at the terminal vector. Choose terminal value
zero, or $t$ on a nonsplit cyclic plane. Use the same diagonal
quotients and twists as for Sp. Read component bits in order of
increasing active clusters. The final bit completes the even sum.
For a nonsplit fixed space in the connected group, reverse the first
cluster. In the outer component, reverse once for **each** cyclic
summand, including repeated copies, as in the
[outer class coordinates](https://github.com/darkl/TsChevie/blob/5416a34f7d9b4ba86f3423a087f77fd9de764294/docs/classical-theory/outer-even.md).
For a nonfixed primary with semisimple isometry $S$, use
$Q((S-I)v)=B(v,(S-I)v)$.

Normalize each polar pair by solving $x^2+x=a$ with the absolute
trace, and combine two anisotropic planes by their singular diagonal.
On separate proper classes compare the ruling of the forward half
with the coordinate half by intersection parity. Take the first $d$
embeddings of a negative degree-$d$ return and the positive filtration
of each epsilon-zero pair. On a nonsplit middle plane the forward
line is $(\eta,1)$ with $\eta=z/(z+z^q)$. Combining two anisotropic
planes reverses the ruling once. A final exchange of the outside
coordinates selects the required proper frame.

For GSO and GO multiply the semisimple factor by $\mu^{q/2}$.
The checks include the quadratic form on the basis and its polar
pairings, the multiplier, and the Dickson invariant
$\operatorname{rank}(g/\sqrt\mu-I)\bmod 2$. The projective groups
use isometry lifts. At two the Spin, Ω, PΩ and both half-spin
isogenies induce bijections on rational points. The output in these
cases is the SO matrix of the corresponding point. GSpin uses GSO.

**Even orthogonal groups over odd fields.** For split forms use $w_{2n}$.
For nonsplit forms replace its two middle rows and columns by the
anisotropic plane $\operatorname{diag}(1,-d)$ with $d$ the field
generator, as in [Yost-Wolff and Zelingher, §2.1.3](https://arxiv.org/pdf/2512.06588#page=7).
A square multiplier scales the normalized isometry. A nonsquare
multiplier uses the actual trace orbits and restriction from the
quadratic field on its exchanged fixed spaces.

On separate proper orientations the forward Frobenius lists specify
one member of each hyperbolic pair. For a negative return, evaluate
the power basis at all conjugates in that order, then normalize
and reverse the dual columns. Compare the determinant of the
resulting Witt basis after transport with that of the target frame.
In the nonsplit plane take the forward vector $(1,1/\sqrt d)$,
with the square root fixed by the compatible quadratic generator.
One pair reversal changes the orientation. On a very-even fixed space
write $N=u-I$. The positive-weight space is the maximal isotropic
space $\sum_i N^i\ker N^{2i}$. Its ruling distinguishes the two
weighted diagrams in the [type D frame](https://github.com/darkl/TsChevie/blob/5416a34f7d9b4ba86f3423a087f77fd9de764294/src/unipotent/type-d/TypeDClassFrames.ts).
For each hyperbolic pair of chains of length $d$, passing from one
whole chain to both positive halves reverses $d/2$ pairs. The minus
diagram reverses one further pair. In the
[ordered tensor convention](so4-class-signs.md) the label `11,2`
uses the second simple root and thus the negative diagram.
Combine the local rulings with the torus orientation before applying
one global reversal for the odd frame. Full-isometry and fused
orbits need no such choice.

**Spin forms over odd fields.** For Spin, Ω, PΩ, GSpin and the
lifting part of either half-spin group, read `matrix` as the vector
projection of a chosen lift. Its form $J$ is the same as above.
The record `clifford` supplies the actual lift as a scalar times an
ordered even product of nonsingular vectors with $v^2=v^tJv$.
The product of their reflections recovers the vector matrix.
The scalar squared times the product of the vector norms gives
the Clifford norm, equal to one on Spin. Both tests run before
returning. For Ω use the vector projection, and for PΩ take its
class modulo rational central signs in Ω. For a half-spin image
the word represents a coset modulo the specified volume.

The [Cayley determinants](spin-class-catalog.md) refer to the
quadratic form. Relative to the returned $J$, recover them on
$(-1)^r J$ in dimension $2r+1$ and on $J/2$ in even dimension.
The reference has fixed spaces in order $+1,-1$, followed by the
free primaries in their marked order. Use the ordered orthogonal
transport of these chains, preserving the first local very-even
frame. The proper diagonal $(\gamma,1,\ldots,1,\gamma^{-1})$
applies the negative transporter mark. The sign of the scalar
applies the covering mark. Build the second central projection by
multiplication by $V_0$ on this first reference. In particular the
two signs and the side have independent meanings. A comparison
with another source's positive reference can still require a
[transport](#constructing-the-local-isometry).

To choose the lift on a forward eigenvalue $x$, halve its reduced
logarithm. Away from $-1$ the scalar part of the Clifford element
is the product of $(1+x)/(2\sqrt{x})$ with multiplicities, unchanged
by the commuting unipotent. Reduce the isometry by reflections on
successive orthogonal axes and divide by the scalar part of the
resulting word, computed as a Pfaffian. On each negative plane the
normalized volume is $i(e\wedge f)$ in its Witt basis, with $i$ at
one quarter turn. GSpin includes its selected scalar before checking
descent to the base field.

`ordinarySpinMatrix(result)` expands the word on the exterior algebra.
The basis consists of subsets in increasing binary order. Left exterior
multiplication represents $e_j$ and twice contraction represents its
partner. Use the parity operator for the odd middle line. Nonsplit D
uses the quadratic splitting field, reported with the matrix. This is a
faithful representation of the Spin or GSpin lift. For either half-spin
quotient the result keeps the parity on which the killed volume acts
trivially. For Ω and PΩ the expansion still acts on the chosen Spin
lift. The optional second argument limits the full exterior dimension
(default 1024), since materialization uses exponential space.

**Negative Frobenius and regular Spin.** In the nonlifting half-spin
coset and outside $CJ$ for [regular Spin](#two-centre-regular-spin),
the vector projection $A$ satisfies $F(A)=-A$. Read `matrix` as the
rational similitude $\sqrt{\gamma}A$ with multiplier $\gamma$.
The same scale is included in `semisimple` and `primary`. It is
absent from `unipotent`. The record `clifford.descent` specifies the
field of the Clifford word, the factor `projectionScale` multiplying
the product of reflections and the extra `oddScale` on exterior
degrees of odd parity. Read all three over the indicated quadratic
field. Use `ordinarySpinMatrix` for the action of the actual quotient
or regular embedding.

For a forward logarithm $y$ use the negative return $qy+1/2$.
Build rational blocks after adding $1/(2(q-1))$ to the starts.
Transfer the fixed space with its Cayley signs from the quadratic
field by trace. Its second embedding gives the negative space.
In the power basis $1,z$ place each conjugated volume axis in the
second summand by multiplying by $(-z,1)/(z^q-z)$. The individual
cycle scalars can contain a square root of the quadratic generator.
Accumulate its turn before descending the full product. The
constructor tests the vector image, the norm and the scalar of
$(V_0X)^{-1}F(X)$ on the Clifford word $X$. In half-spin this
scalar must be $(-1)^{\mathrm{volumeIndex}}$. Both exterior
quotients then descend to the base field.

In the two-centre group take the full exterior algebra, with
central turns $\lambda$ on even degrees and $\lambda-t$ on odd
degrees. Here $t$ is the quotient turn in the class chart. On
$CJ$ the GSpin scalar is already in the word, so use the additional
$\lambda=gqt/Q$ with `projectionScale` one. On the outer coset
use $\lambda=(j+gqt+n/4+P/2)/Q$ with the unreduced volume sum.
In both cases `clifford.scalar` includes the even factor and
`oddScale` has turn $-t$. These two actions separate the central
torus. In the graph form Frobenius exchanges the parity spaces,
so the exterior matrix is reported over the quadratic field.

**Symplectic similitudes.** GSp, PSp and PGSp use the same supported
chain types as Sp. A free split pair uses the multiplier times the
contragredient on the second space. A nonsquare multiplier can exchange
two fixed spaces. In that case restrict one symplectic space over the
quadratic field with its ordinary trace pairing. The returned
`multiplier` is a field code. The checks include the determinant
$\mu^n$ and the similitude identity. For PSp and PGSp the `quotient`
record identifies the scalar kernel and the stabilizer of the selected
class. For example, `(1,[4],-rho,+) {1} q=5` in GSp₄ has semisimple
part $3I$ with multiplier 4 in the prime field model.

**Suzuki and small Ree groups.** For [Suzuki](suzuki.md) take the
four-dimensional antidiagonal symplectic frame. With
$\theta=\sqrt{2q}$ the lower Sylow elements are

$$
S(x,y)=\begin{pmatrix}
1&0&0&0\\
x&1&0&0\\
x^{\theta+1}+y&x^\theta&1&0\\
x^{\theta+2}+xy+y^\theta&y&x&1
\end{pmatrix}.
$$

The order-four frame is $S(1,0)$ for `+` and its inverse for `-`.
The split generator has diagonal exponents
$(\theta+1,1,-1,-\theta-1)$ on the field generator. For a nonsplit
orbit take its digit on the order-$M$ generator in the quartic field,
where $M=q+1\pm\theta$. If its trace is $c$, use $S(0,c^{\theta/2})$
times the antidiagonal permutation.

For [the small Ree group](ree-g2.md#root-coordinates-and-table-labels)
use the seven-space below. The `natural.ree` data specify the product
$J^j A(t) B(u) Z(v) w^k$, with the two bits `involution` and `longest`.
The longest representative is the alternating antidiagonal starting
at one. In the divided-power string the pinned maps for
$\mu,\nu,\delta,\gamma$ are $-\gamma_1,\gamma_3,\gamma_2,\theta$
respectively, where the minus sign negates the parameter.
Use the selected torus lattice point for the semisimple spectrum.
For trace $c$ solve $(-1)^j v^{2d}=c+1$, $d=\sqrt{q/3}$, taking the
$(q+1)/4$ power followed by the $3d$ power. The two constructors
check the entire nonsplit characteristic polynomial. Conjugate
cyclic generators in an external table must use the same dual pairing.

**Large Ree and Tits groups.** Use the same 26-dimensional integral
model as split F₄ at two. In the notation of [Himstedt–Huang,
§§2–3](https://doi.org/10.1112/S1461157000000012), $Q=2^{2m+1}$,
$t=2^m$, and the paper's positive root $r_i$ has index $i-1$.
The root group formulas for $\alpha_i$ already include the correction
term where the two roots do not commute. The chosen field point
determines the whole torus spectrum. `natural.reeSemisimple` is its
rational root word and `natural.f4` gives the commuting unipotent
word with any field and conjugator needed for descent.

Write $L=n_0 n_3$ and $S=n_1 n_2 n_1 n_2$ for the two relative
reflections. On the regular locus use
$\alpha_3(a)L\alpha_2(b)S$. Its first two exterior traces are
$a^t,1+a+b$, giving both parameters directly. These give the other
two fundamental characters by the exceptional isogeny. On a singular
locus use $\alpha_2(k)S$ for a Suzuki centralizer, $\alpha_3(k)L$
for SL₂ or SU₃, with $k$ the $t$-th power of the first trace.
Check all 26 coefficients of the monic characteristic polynomial
and the odd period. The commuting rank-one choices are $\alpha_{10}(1)$
for a transvection and $\alpha_{12}(1)$ for a Suzuki involution.
Multiply $\alpha_5(1)$ by that involution for the positive Suzuki
mark and use $\alpha_5(1)$ alone for the negative one.

For $P_6,P_{12}^\pm$ compute over the cubic field with an extra
root of $Z^2+Z+1$ or $Z^4+Z+1$, respectively. The cubic field has odd
absolute degree, so both polynomials remain irreducible. For an order
$N$ take the first nonzero element in cubic-field digit order whose
projection by the exponent $(Q^d-1)/N$ has exact order $N$ in the
degree $d=6,12$ field. Use this one generator for all weights.
The splitting field need not fit a single integer.

At the unique order-three parameter choose $z$ of order three from
the quadratic field generator. On node 0 take eigenvectors $(z,1)$,
$(z^2,1)$ and on node 3 take their $t$-th powers. The new Frobenius
is $n_0 F$. On the short A₂ factor it returns with the unitary
involution. Use the roots $(8,10)$ for $t\equiv1\bmod3$ and $(12,6)$
otherwise in the paper's indexing. This order fixes the sign of the
central scalar. With $v$ the quadratic generator to power $j$, take
short coordinates $v,v^Q,zv^{Q+1}$ and their returning long partners.
The determinant correction to $\operatorname{diag}(v,1,v^{-Q})$
has Lang scalar $v^{-(Q^2-1)/3}=z^{-j}$, giving the ambient mark $j$
in the [cubic formula](https://github.com/darkl/TsChevie/blob/5416a34f7d9b4ba86f3423a087f77fd9de764294/papers/exceptional/ree-f4/mixed.tex).

The pure words follow [Table B.8](https://arxiv.org/abs/1003.1337).
For the three-cycle in $F_4(a_3)$ take the first missing value of
$x^{2t-1}+x^{t-1}$, or one at $Q=2$. Two registrations need care.

- For the two nonreal $F_4(a_2)$ columns multiply
  $\alpha_2(1)\alpha_4(1)\alpha_5(1)$ by $\alpha_8(\delta)$.
  On the adjacent flags the Suzuki coordinate has sign
  $-(-1)^{\operatorname{Tr}(x^{2t+1}+x+\delta)}$. In a self-dual
  normal basis over the binary field the quadratic term is a single
  cycle, since $\gcd(m+1,2m+1)=1$. The sign sum at zero is
  $-2\operatorname{Re}(1+i)^{2m+1}$ by the two-state transfer matrix
  with rows $(1,1),(-1,1)$. Choose the positive sum for `F4(a2)_(1)`
  and the negative one for `F4(a2)_(121)`. This uses the signed
  Suzuki induction in the selected field.
- In order of increasing regular Lang step, the words over two
  have Table B.8 subscripts $16,15,18,17$. The test solves the
  Lang equation in the positive radical and checks each transition
  by conjugation inside the Borel. Extension to $Q$ multiplies
  the step by $2m+1$ modulo four.

The [Tits restriction](https://github.com/darkl/TsChevie/blob/5416a34f7d9b4ba86f3423a087f77fd9de764294/papers/exceptional/ree-f4/boundary.tex)
has five split positions. The full-group construction chooses the
positive lift, using its inverse for the paired order-sixteen class.
Conjugation by $\alpha_5(1)$ selects the negative lift. Independent
checks at two use the 4,096 elements of the Borel and all 8,775
flags to count unipotent centralizers and their intersections with
the derived subgroup. Other registrations of the positive lifts must
transport the corresponding character differences as well.

**Natural G₂ and F₄ models.** The weight and root-string conventions
follow the [Cass–Gu–Zelingher companion program](https://github.com/cgz2026/tsprograms/blob/66dedc69491439e76d5b61765f66c3def1046f50/src/lib/root-sl2.ts#L314-L440).
`natural.weights` lists the seven or 26 fundamental-weight tuples.
A split torus acts diagonally by their integral simple-root expansions.
The indices in `natural.word` give positive simple-root elements at
one, numbered from zero, long roots first.

A simultaneous action needs both F₄ short strings on the same
zero-weight space. Use integral middle vectors $u_2,u_3$ with
$x_i(t)e_{-i}=e_{-i}+tu_i+t^2e_i$ for the short simple roots.
The increments on $u_i$ and $u_j$ for $j\ne i$ are $2te_i$ and
$te_i$ respectively. At odd primes take the zero basis
$u_i/2,u_j-u_i/2$, giving the companion program's symmetric square
and fixed line for root $i$. Use $i=2$ unless the simple word
contains root 3 but omits 2. At two retain the integral basis.
The invariant symmetric pairing is checked on both factors when
provided. It may be degenerate at bad primes.

For a nonsplit point, evaluate the natural elementary symmetric
functions and the adjoint trace on the marked torus over its
splitting field. Invert them on the Steinberg section
$S=\prod x_i(a_i)n_i$ in increasing order, where
$n_i=x_i(1)x_{-i}(-1)x_i(1)$. For G₂ with digits $x,z$ the first
two elementary functions are $-1-z,-x+z$. For F₄ with digits
$x,y,w,z$ the first three are $-1-z,1-w+2z,x-y+w-2z-z^2$
and the adjoint trace is $-x+z$. These triangular formulas determine
the fundamental characters in every characteristic. Check the whole
natural characteristic polynomial. The connected semisimple
centralizer gives a unique rational semisimple class. Raise $S$
to a power of the splitting field size at least the matrix dimension
to remove the unipotent factor. For a unique rational regular local
class retain $S$ itself. The result records `natural.steinberg`
and the decimal power `natural.exponent`. The field-size bound
above applies to this computation too, with degrees up to 12.

The constructors accept semisimple classes with labels made of
ones and commas, the long-root unipotent, both rank-one regular
Levi families and regular unipotents above characteristic three.
In F₄ they also give regular local classes in Levi subgroups of
type A₂, the two-component A types with long and short factors,
and, in odd characteristic, B₂, B₃ and C₃. A characteristic-$p$
power of a regular chain of length $n$ has parts
$\lceil(n-j)/p\rceil$ for $0\le j<\min(n,p)$. Use this on the
unipotent part alone when the resulting local partition has a
single rational label. The recorded exponent still reproduces
the whole matrix.

For an F₄ unipotent with connected centralizer in odd characteristic,
the additional principal Levi words are as follows.

| Bala–Carter label | Simple nodes |
| ----------------- | ------------ |
| `A1+~A1`          | 0, 3         |
| `~A2`             | 2, 3         |
| `A2+~A1`          | 0, 1, 3      |
| `~A2+A1`          | 0, 2, 3      |
| `B3`              | 0, 1, 2      |
| `C3`              | 1, 2, 3      |

At two, the exceptional isogeny exchanges the long-root class
with `(~A1)2`. Use node 2 for this smaller short orbit.
For split mixed classes in type A factors of distinct root lengths
use the first $k-1$ consecutive ambient simple roots for a single
nontrivial part $k$ when available. The odd split cases also
include B₂ `211`, B₃ `22111` and `322`, and C₃ `21111`, `33`,
`222` and `411`.

All B₂, B₃, C₃, B₂+A₁ and C₃+A₁ mixed classes have matrices.
For a class beyond the simple and Steinberg words, `natural.f4.word`
gives signed root elements over `natural.f4.field`. Indices refer to
the positive roots of `rootdatum('F4')`, starting at zero. Use the
first half of the palindromic reflection word to conjugate its middle
simple root group, lifting each prefix letter by
$x_i(1)x_{-i}(-1)x_i(1)$. Conjugate the torus diagonal and root product
by `natural.f4.conjugator` when present, then change both to the CGZ
basis. Both factors are checked over the requested field.

The optional `classical` matrix is the local vector unipotent, using
the symplectic polar quotient for B₃ at two. Take the first line
from the last nonzero power of $u-I$, then repeat on its perpendicular
quotient. Eliminate in increasing root height. In a paired symplectic
factor fix the external transvection by interchanging its plane with
the terminal symplectic plane. On the complementary torus use rational
rank-one frames or four Frobenius-conjugate lines for a negative
two-cycle. The resulting frame also determines the signs on fixed
short root groups.

For the B₄ involution centralizer the chart's `classical` matrix acts on
the nine-space with the antidiagonal form. Pin both inducing planes by
the same transvection, taking the second to the first via the short
roots with indices 14 and 7. Use the [split flag sum](#maximal-two-plane-flags)
on the ordered standard frame to test the sign, including the trace
pairing over extension fields. If needed, conjugate by a diagonal
isometry of nonsquare spinor norm before lifting the positive radical
to Spin₉. This also distinguishes the two central classes over 531.

All mixed F₄ classes with linear factors are included. Cubic and
sextic returns use three Frobenius-conjugate eigenlines in the
perpendicular A₂, with Hermitian transport on the sextic return.
For two active long roots the sign is $R(c_1 c_2)^{(q-1)/2}$, including
the scalar on the off-diagonal short root in the common plane frame.
This applies to exchanged planes and to the outer two roots of A₃.

For `4,2@j` use the vector summand for the square of the semisimple
part. The even origin has partition 531 and split flag sign
$(-1)^{(q-1)/2}$. For `3,3@j` use unit first coefficients on the two
A₂ factors and the coefficients required by Frobenius on the opposite
ends in a unitary pair. This is the real origin. Inversion followed by
the based diagram interchange changes these four leading coefficients
only by signs. In the unitary frame use the normalizer element
$H^{-1}F(H)$ for the interchange. Its square is a product of coroots
at $-1$. The correcting torus element exists on the two-torsion since
the root index is three. Its remaining Frobenius discrepancy is both
two-torsion and in the order-three centre, hence trivial. Higher root
coefficients are conjugate under the rational radical.

On either isolated support, translating the origin by the Lang
cocycle $s^j$ multiplies the last long end by $z^j$, and on a unitary
return the first by $z^{qj}$ too. Here $z$ generates the split or
quadratic field respectively. This uses the actual omitted-node turn
$1/4$ or $1/3$ in the isolated Smith chart. See
[the rational mark conventions](f4-semisimple.md#rational-marks).
**Unipotent F₄ packets.** The 0200 grading realizes the leading
coordinates of F₄(a₃) as a pencil of symmetric three-by-three
matrices. In odd characteristic the four common zeros carry the
requested permutation. In characteristic two use the three singular
members of the pencil. A quadratic trace block takes the equations
$c x^2=y^2$ with $x$ quadratic and $y$ rational. A nonsquare $c$
gives the four-cycle. For the cubic block use the trace pairings
with coefficients $1/f'(z)$ and $z/f'(z)$ for the minimal polynomial
of the cubic generator. The three diagonal squares then agree.
The calibration in the root basis uses the divided-square vector
of $(1,1,1)$, including at two.

For the two A₂ classes the nonsplit word exchanges the ends by
a quadratic return inside the grading Levi. The dual construction
gives the extra pair for short A₂ at two. In odd characteristic the
remaining doublets use split or nonsplit binary forms in the
weight-two space. The split words for F₄(a₁) and F₄(a₂) are from
[Geck, §§5.2–5.3](https://arxiv.org/abs/1904.06970).
Tests enumerate fixed flags by reduced galleries and compare the
counts with the split Green row. This check distinguishes the marks
even when the natural Jordan partitions coincide. In characteristic
two the additional connected classes use root words distinguished by
their flag counts, Levi specializations and exceptional duality.
At the bad primes use the following origins in the opposite
Bruhat cells. A digit denotes the corresponding simple root element
at one. The relative-position counts from the principal series and
the Hecke traces select a unique rational class in each packet.

| Characteristic | Class      | Word         |
| -------------- | ---------- | ------------ |
| 2              | `(B2)2`    | `12`         |
| 2              | `B3`, `C3` | `012`, `123` |
| 2              | `F4(a1)`   | `012312`     |
| 2              | `F4(a2)`   | `01230123`   |
| 2 or 3         | `F4`       | `0123`       |

Use the image of the origin for the generator of a cyclic component.
In particular `E3` and `E4` correspond to the positive Lang step.
For the dihedral component write $r$ for the word `0123` and
$s=x_0(1)x_2(1)x_8(1)$. In the order
`11.`, `1.1`, `.11`, `2.`, `.2` use $1,rs,r^2,s,r$.
The two reflections give 60 and 36 flags in relative position
$s_0$ at two. The middle B₂ projection separates the two central
elements.

For origin $u$ and commuting lift $c$, solve $H^{-1}F(H)=c$ by
clearing the positive root coordinates in order of increasing
height. At each step conjugate $u$ by the same root element.
The Artin–Schreier tower has degree the order of $c$. Its coordinates
are kept in the entry field, so the order of this auxiliary field
need not fit a machine integer. Only the descended root product
appears in the returned chart.

**Rational G₂ packets.** The seven-space also covers the remaining
G₂ local labels. For a product beyond the simple word at one, read
`natural.g2.roots` in order over `natural.g2.field`. Apply the
conjugator, if given, to the torus diagonal and the root product.
Both matrices then have entries in the original field.
Write $\alpha$ for the short simple root and $\beta$ for the long
one. In the [divided-power pinning](https://github.com/darkl/TsChevie/blob/5416a34f7d9b4ba86f3423a087f77fd9de764294/papers/exceptional/g2/marks.tex)
use $\gamma_i=\beta+i\alpha$ and $e_\theta=[e_\beta,e_{\gamma_3}]$.
The long-root element is `A1`. At three a short-root element is
`(~A1)_3` and $x_\beta(1)x_{\gamma_1}(1)$ gives `~A1`.

- The two involution factors and the subregular pair at three
  use $\beta,\gamma_2$. Their joint mark is the quadratic sign of
  the product of the parameters. At the bad primes, normalize the
  regular word as $x_\beta(1)x_{\gamma_p}(P)x_\alpha(1)$ with
  the prescribed absolute trace of $P$.
- Away from three, identify the radical modulo its highest root with
  binary cubics $v_0X^3+3v_1X^2Y+3v_2XY^2+v_3Y^3$ in the
  $\gamma_i$ coordinates. The three projective roots carry the
  subregular permutation mark. Take $3XY(X-Y)$, $X$ times the
  homogenized primitive quadratic, or the homogenized primitive cubic.
- In the long A₂ write $A,B,L$ for the upper entries in order
  $12,23,13$. Use $x_\beta(A)x_{\gamma_3}(B)x_\theta(L-AB)$.
  For a split cubic mark $j$ take $A=1,B=\gamma^j,L=AB$.
  In the unitary case take the quadratic generator $z$ and
  $A=z^{-j},B=A^q,L=ABz/(z+z^q)$. Then
  $(B/A)^{-(q+1)/3}=\alpha(s)^j$. Put $\Delta=z^q-z$.
  Conjugate by $x_{-\alpha}(z)x_\alpha(1/\Delta)D$ where
  $\alpha(D)=-1/\Delta,\ \beta(D)=1$. Its Frobenius cocycle
  exchanges the two pinned long roots. For the unitary `21`
  use the same conjugator on $x_\theta(\Delta)$.

**Triality.** The standard torus gives the published families
$[1,*]$ through $[6,*]$, including every unipotent and involution
column. The eight-space has opposite-coordinate pairing over
$\mathbb F_{q^3}$. At two use the sum of opposite-coordinate products
for the quadratic form. For the standard numbering of the three
arms use $e_3+e_4,e_3-e_4,e_1-e_2$ in increasing node order, with
$e_2-e_3$ at the fixed node. For a custom lattice use the derived
pinning in `domain.pinning`. The returned `triality` record
gives the fundamental-weight turns, the node permutation $\phi$
and the actual simple root word, in product order. A positive
root $e_i-e_j$ acts by $I+t(E_{ij}-E_{-j,-i})$. Replace $j$ by
$-j$ for a sum and transpose for a negative root.

Write $A(t)$ for the commuting arm factors with parameters
$t,t^{q^2},t^q$ in $\phi$ order, and $B$ for the fixed simple
element at one. With $s$ the product of arm Weyl representatives
and $r$ the fixed one, set $C(t)={}^{r}A(t)$ and
$D(t)={}^{sr}A(t)$. Each factor is fixed by the triality
Frobenius. Use $A(1)C(z)$ for the subregular class with $z$
the cubic generator. For the two odd-field $3311$ classes use
$BD(t)$ for $t=1,\gamma$ respectively. In the
[published relative pinning](triality-character-values.md#ordered-signs-and-the-primary-representative-anchor)
the second parameter is $-t$. The corresponding involution products
square to these same rational classes.

At two the two $3311$ words are $A(1)C(1+t)D(t)$, and the two $62$
words are $A(1)BC(t)$, with $t$ zero or of absolute trace one.
The ranks and the residual planes on $\ker(u-I)$ or
$\ker(u-I)^2$ distinguish the ordered marks. The connected centre,
if present, has its own `centralFactor` over $\mathbb F_q$.

For the other Weyl twists (families 7 through 15) use the
Steinberg product $X=\prod x_i(a_i)n_i$ with the three arms
first and the fixed node last. The commuting arm factors have
$a_{\phi(i)}^q=a_i$. The three minuscule traces are $-a_i$ and
the exterior-square trace is $-1-a_c$ for the central node $c$.
Evaluate all four on the selected torus before descending to the
cubic field. This determines the simply connected torus orbit
and keeps the three representations in their marked order.
The record `triality.steinberg` gives the parameters indexed by
node, and the decimal exponent producing the semisimple part
$S$ from $X$. For regular local unipotents take $U=S^{-1}X$.

For the local `21` in family 9 the unitary A₂ acts on the
natural three-space, its dual and two lines. Write $\xi$ for
the first multiplicity-three eigenvalue of $S$. Choose
$\delta=z^q-z$ with $z$ the compatible quadratic generator.
Take $c=\delta/(\xi-\xi^{-1})$ and replace $U$ by
$I+c(S-S^{-1})(U-I)^2$. This is the highest root element on
the three-space, with its dual on the opposite summand. The
trace-zero factor gives the unitary return, including at two.
The field code of $c$ is `triality.steinberg.transvection`.

**Type A.** All GL, GU and determinant families use their actual signed
orbits. The `primary` turns are those of the expanded spectrum. In GL a
degree-$d$ eigenvalue acts by multiplication in a power basis over the
entry field. Tensor it with the identity on each Jordan chain. The
unipotent factor uses consecutive upper Jordan blocks. Conjugate the
two factors together by a diagonal matrix of determinant
$\gamma^{\mathrm{labelPower}}$ to apply the [rational mark](split-sl-traces.md).

In GU the entry field is quadratic and the Gram matrix is $w_n$, the
anti-diagonal matrix of ones, as in
[Yost-Wolff and Zelingher, §2.1.3](https://arxiv.org/pdf/2512.06588#page=7).
Odd signed degrees use the Hermitian trace form. Even ones use a pair
of conjugate dual operators over the degree-$d/2$ extension. The
[Hermitian chain model](unitary-clifford-traces.md#a-determinant-mark-for-the-class)
transports the cut to the regular reference on the multiplicity spaces.
Take the trace-zero chain coefficient $z^{(q+1)/2}$ in odd characteristic
and one in even characteristic, with $z$ the quadratic generator.
For the ambient change of form keep the leading isotropic vectors
fixed. The final diagonal isometry has determinant
$(z^{q-1})^{\mathrm{labelPower}}$. This procedure also works in
characteristic two.

For a determinant family read `matrix` as the full-group lift $g$.
Use the complete `lift` record to recover the quotient point
$[t,\xi^{-1}g]$, with `scalar` the turn of $\xi$ and `torus` the turns
of $t$. The constructor checks $\det g=\xi^n$ and the prescribed
obstruction exponent. For a finite image take the image of the
special matrix. The class ID retains its determinant cut even when
central translations identify several spectra.

## Choosing a family

| Group input                                                              | Families and parameters                                                                                                                                                                                  |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `torus` with `frobenius`                                                 | [Paired torus digits](#rational-tori) in any supported integral basis, including rank zero.                                                                                                              |
| `gl`, `gu` with `dimension`                                              | All primary profiles on both sides. The unitary action is $x\mapsto x^{-q}$. Odd lengths $d$ use norm one over the degree-$d$ subfield.                                                                  |
| `sl`, `su`, `psl`, `psu`, `pgl`, `pgu` with `dimension` and `fieldIndex` | Special groups, their finite projective images and the full rational adjoint groups.                                                                                                                     |
| `type-a` with `dimension`, `form`, `kernelOrder` and `fieldIndex`        | Intermediate quotients and central tori. Supply the attachment vector and central Frobenius for a torus.                                                                                                 |
| `sp` with `rank` and `characteristic`                                    | Use 0 for odd fields or 2 for even. The reciprocal spectrum carries the two summands of each trace, $x$ and $x^{-1}$. The ordered negative symbol distinguishes the diagonal pair.                       |
| `gsp`, `psp`, `pgsp` with `rank` and `characteristic`                    | [Similitudes, finite images and rational adjoints](#symplectic-similitudes-and-central-quotients). For odd fields set `characteristic: 0` and `qMod4: 1` or `3`. At two use `characteristic: 2` alone.   |
| `orthogonal` with `group`, `dimension`, `form` and field branch          | [Orthogonal frames and scalar descent](#orthogonal-frames-and-scalar-descent) for isometries, similitudes, finite images and full rational quotients in both characteristics.                            |
| `so-odd` with `rank`                                                     | SO of dimension $2r+1$ over odd fields. Keep the discriminant on the positive space and the form of the negative space. A lone negative dual block uses the native free coordinates before spinor twist. |
| `plane` with `form`, `group` and applicable `qMod4`                      | Both forms and the [plane isogenies](orthogonal-plane.md), including both extensions and the inversion orbits.                                                                                           |
| `regular-spin` with `dimension` and `form`                               | [The two-centre regular embedding](#two-centre-regular-spin) in even dimension at least four. Use `qMod8` in odd characteristic or `characteristic: 2`.                                                  |
| `gspin` with `dimension` and `form`                                      | [General spin](#general-spin) in both Witt forms. Use `qMod8` in odd characteristic or `characteristic: 2`.                                                                                              |
| `spin`, `omega`, `pomega` with `dimension` and `form`                    | [Ordered restrictions and central images](#spin-coordinates-and-comparison-marks) in both Witt forms. Use `qMod8` in odd characteristic or `characteristic: 2`.                                          |
| `half-spin-image`, `half-spin` with `quotient: 0` or `1`                 | [The two half-spin lattices](#half-spin-images-and-rational-quotients) in split dimension divisible by four, starting at eight. Use the same field options as for Spin.                                  |
| `suzuki`                                                                 | Full fixed groups $q=2^{2m+1}$, including $q=2$. Optional `mParity` restricts the branch.                                                                                                                |
| `g2`                                                                     | Split G₂. Characteristic 0 means $p>3$. Give `qMod3` except at three. In odd characteristic an omitted `qMod4` leaves the quadratic phase symbolic.                                                      |
| `ree-g2` with `mParity`                                                  | [²G₂](ree-g2.md) at $Q=3^{2m+1}$. The parity of $m$ fixes the sign at the pinned representative $B(1)$.                                                                                                  |
| `ree-f4` with `mParity`                                                  | [²F₄](ree-f4.md) at $Q=2^{2m+1}$. Both branches include the signed Suzuki returns and the isolated unitary labels.                                                                                       |
| `f4` with `qMod12`                                                       | [Split F₄](f4-semisimple.md#ordinary-character-values) on the nine prime-power residues. Select the two Smith charts independently.                                                                      |
| `tits`                                                                   | The derived subgroup of ²F₄(2), with ordered restrictions and their marked class lifts.                                                                                                                  |
| `triality` with `isogeny`, `characteristic` and optional `orientation`   | [Both triality orientations and central tori](#triality-and-central-tori). Choose `adjoint`, `simply-connected`, `regular` or a based `lattice`.                                                         |
| `e6` with `form`, `isogeny`, `characteristic`, `qMod3`                   | `split` or `twisted` and `adjoint`, `simple`, `simply-connected` or `regular`. Use 0 for odd characteristic and 2 for even. At powers of three give `qMod3: 0`.                                          |
| `e7` with `isogeny` and `characteristic`                                 | Choose any of the four central forms. Give `qMod3` at two and `qMod12` for [odd E₇](#odd-e₇-and-fused-classes).                                                                                          |
| `e8`                                                                     | Give `qMod15` for powers of two or `qMod60` for odd fields. The congruence determines the rational returns.                                                                                              |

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
  argument and multiplies by the prescribed powers and any dependent
  multiplier in PGSp, PSO or PGO. The expression tree keeps products, inversion, norms and Frobenius explicit.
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

### Rational tori

Give the finite-order integral matrix $F$ acting on point columns.
The [torus constructor](symbolic-deligne-lusztig.md#select-a-torus-and-character-parameters)
accepts actions of order at most 1024. This is a bound on the matrix
order, independent of $q$. Use `[]` in rank zero. The single row family
and single class family each have multiplicity $\det(qI-F)$. The two
domains give the following relation matrices and their inverse charts.

| Input column           | Relation columns |
| ---------------------- | ---------------- |
| `character` $k$        | $qF^t-I$         |
| `classCoordinates` $j$ | $qF-I$           |

Every integral tuple is admissible and represents a coset modulo the
displayed column lattice. There is no further normalizer quotient.
The coefficient is one and the exponent in turns is $k^t(qF-I)^{-1}j$.
The two tuples need the same choice of paired bases. For example, the
cubic norm-one torus has $q^2+q+1$ points. On the first coordinate of
both sides the pairing is $-(q+1)/(q^2+q+1)$ turns.

```ts
import { ordinaryCharacterSelector } from 'tschevie';

const s = ordinaryCharacterSelector({
  kind: 'torus',
  frobenius: [
    [0, -1],
    [1, -1],
  ],
});
const characterId = s.characters().items[0].id;
const classId = s.classes().items[0].id;
const expression = s.expression({ characterId, classId });
console.log(expression.value.kind, s.multiplicity(classId, 2));
```

```text
generic 7
```

### Special, projective and intermediate type A

For a determinant chart put $Q=q-\epsilon$, $M_i=q^{e_i}-\epsilon^{e_i}$
and $h=$ `domain.order`. The weights $w_i$ are partition sizes.
For compressed starts $k_i$, the full determinant exponent modulo $Q$ is

$$
 E=\sum_i w_i k_i + [\mathrm{sign}=-1]Q/2.
$$

The sign is $(-1)^{(h-1)n/h}$. It accounts for the product of the
$h$ translates at each compressed eigenvalue. The target on a column
is the actual `target.exponent` of the obstruction. The target on a row
is $-b\cdot w-m\,\mathrm{extension}$ with central weight vector $w$,
attachment $b$ and kernel order $m$. Keep the torus weight or point in
`parameters.central`. A nonlifting torus point uses the discrepancy
fibre, so Smith digits and actual turns need separate input fields.

- In a `common-twist` chart a twist by $t$ adds
  $t h\epsilon^{e_i-1} M_i/Q$ in slot $i$ (the `normStrides`).
  Reduce the pivot modulo the absolute stride. A linear pivot then has
  just its prescribed residue. Otherwise its free digit is the reduced
  start minus its residue, divided by $h$. The inverse solves for the
  compatible extension and common twist. PSL and PSU require extension
  zero. On a split SL₂ row this gives one ratio up to inversion, excluding
  its square being one. For the ratio digit 1 at five the native starts
  are `[0,3]` with extension 1. A split SL₃ row has two ratios.
- In a `determinant` chart the pivot digit in degree greater than one
  is $\lfloor k_i/Q\rfloor$, retaining the norm kernel. The equation
  on the residue $k_i=r_i+h z$ has $g=\gcd(w_i,Q/h)$ roots when
  consistent. If $g>1$, supply `root` from zero through $g-1$ in
  increasing order of $k_i\bmod Q$. For `target.extension === 'select'`
  supply `central.extension`. The translation subgroup in the domain
  acts on these solutions as well. In either chart nonpivot digits are
  the compressed starts themselves.
- `expansion[i]` is the entry for `sourceCoordinate: i` or the named
  class variable. Its turn before Frobenius is
  $\epsilon^{e-1}k/(h M)+\mathrm{copy}/h$ using the same root throughout
  a slot. Apply $(\epsilon q)^a$ to this entire turn, then the phase
  power and its separate shift. Equivalently use `slope` and `stride`
  in the expanded cyclic modulus. The order-two residue-zero SL₂
  column has variables $x,-x$ with $x^2=-1$.

Use `ordinaryTypeABranches(request)` after changing the dimension, kernel
or central attachment. For a based root datum, pass the datum directly.
The resulting choices include the central basis coordinates and Frobenius
of the [recognized presentation](central-descent.md). The field index is
$\gcd(2n,q-\epsilon)$ with $\epsilon=1$ for linear and $-1$ for unitary.
A required characteristic is part of the field condition.

For example, select the three constituents of a self-twist orbit on
PSU₃ for even $q$ with $3\mid q+1$. The last two lines specialize the
same three expressions on the regular class of determinant label zero.

```ts
import { ordinaryTypeABranches, ordinaryCharacterSelector } from 'tschevie';

const choices = ordinaryTypeABranches({ kind: 'psu', dimension: 3 });
const group = choices.find((c) => c.group.fieldIndex === 3)!.group;
const picker = ordinaryCharacterSelector(group);
const rows = picker
  .characters()
  .items.filter(
    ({ domain: d }) => d.kind === 'determinant' && d.order === 3 && d.slots[0].residue === 0,
  );
const regular = picker
  .classes()
  .items.find(
    ({ domain: d, marks }) =>
      d.kind === 'determinant' &&
      d.slots.length === 1 &&
      d.slots[0].partition.join() === '3' &&
      marks.some((m) => m.kind === 'determinant-class' && m.labelPower === 0),
  )!;
const pairs = rows.map((r) => ({ characterId: r.id, classId: regular.id }));
console.log(...pairs.map((pair) => picker.expression(pair).value.kind));
const point = { fieldSize: 2, character: [0], classCoordinates: [0] };
console.log(...pairs.map((pair) => picker.specialize(pair, point).a.coefficients[0]));
```

```text
generic generic generic
1 -1 -1
```

- Supply one integer per compressed slot in `character` and
  `classCoordinates`. In degree $e$ a start $k$ represents
  $\epsilon^{e-1}k/(q^e-\epsilon^e)$ turns. Require its indicated residue
  modulo `domain.order` $h$, exact orbit length under $\epsilon q$ and
  disjoint orbits. The decorated spectrum must have exactly the stated
  symmetry. See [orbit reduction](central-descent.md#orbit-reduction-and-counts)
  for the maximality test and scalar translations.
- Expand each slot to `copies` exponents `slope` times the start plus
  `stride` times the zero-based copy number, using `period` as the new
  degree. The class starts must give the recorded `determinantExponent`.
  `obstruction` zero denotes a lifting class. The separate `labelPower`
  distinguishes determinant cuts. The row index orders the eigenspaces
  of the normalized intertwiner. Use `selection.determinant` to change
  `originPower` or `additiveCharacterSquareClass` for a known comparison.
- To form PSL or PSU, divide SL or SU by its centre of order
  $d=\gcd(n,q-\epsilon)$. At a fixed cut, the centre acts on special
  classes in orbits of size $d/h$. The selector divides the class
  multiplicity and centralizer order by this size. On the dual side,
  $d/h$ scalar-trivial lifts restrict to the same packet. The displayed
  row multiplicity counts **one** constituent index after this reduction.
  PGL and PGU include the other determinant cosets as well.
- A `determinant` phase pairs each indicated argument with the dual
  turn at `sourceCoordinate` in the expanded list, multiplied by
  `power` and $(\epsilon q)^{\mathrm{frobeniusPower}}$, then shifted
  by `shift`. Convert a degree-$e$ turn to its exponent by multiplying by
  $\epsilon^{e-1}(q^e-\epsilon^e)$. When `condition.kind` is `gauss`,
  match $q\bmod 4$ and one pair of residues $(p,f)\bmod 4$ for $q=p^f$.
- Multiply the whole sum once by the
  [central factor](central-descent.md#central-characters-and-rational-marks)
  $\exp(2\pi i(w\cdot t+s\xi))$. Here $m$ is `kernelOrder`, $b$ is
  `kernelCoordinates` and $s=b\cdot w+m\cdot\mathrm{extension}$.
  The extension must make $s+\sum_i |\lambda_i|k_i$ zero modulo
  $q-\epsilon$ on the expanded row. The normalized scalar $\xi$
  uses the obstruction $j$. For the
  prime-to-characteristic part $u$ of $m$, take
  $j(m/u)^{-1}$ modulo $u(q-\epsilon)$ and divide by that modulus.
  Supply `central.weight` and either `central.torus` in turns or
  `central.digits` in Smith coordinates. The defaults are zero weight,
  zero digits in this coset and the first compatible extension.

### Symplectic similitudes and central quotients

Use `psp` for the image of Sp modulo its rational centre. In odd
characteristic this retains the ordered Sp constituents. Use `pgsp`
for GSp modulo all rational scalars. This includes a second multiplier
coset and allows simultaneous similitude conjugacy of the rational
unipotent labels. The two quotient groups coincide at even q.

```ts
import { ordinaryCharacterSelector } from 'tschevie';

const p = ordinaryCharacterSelector({ kind: 'pgsp', rank: 1, characteristic: 0, qMod4: 3 });
const row = p
  .characters()
  .items.find(
    (x) =>
      x.domain.kind === 'symplectic-dual' &&
      x.domain.slots[0]?.sign === -1 &&
      x.domain.multiplier?.solution === 0,
  )!;
const column = p
  .classes()
  .items.find(
    (x) =>
      x.domain.kind === 'symplectic-class' &&
      x.domain.multiplierSquareClass === 'nonsquare' &&
      x.domain.slots[0]?.sign === -1,
  )!;
const pair = { characterId: row.id, classId: column.id };
const result = p.expression(pair);
console.log(row.inputs.map((x) => x.name).join(','), column.inputs.map((x) => x.name).join(','));
if (result.value.kind === 'generic') {
  console.log(result.value.terms.items.length);
}
```

```text
k1 mu,x1
2
```

Here $x_1^{q+1}=\mu$. The two terms use $x_1$ and $\mu/x_1$.
The available dual orbits number $(q-3)/4$, so this choice first
occurs at seven. One compatible point has turns `mu: '1/6'`,
`x1: '1/48'` and `character: [2]` at seven. The selector supplies
the multiplier exponent $-1$.

**Classes.** Use one `mu` for the whole lift to GSp. For each trace
pair, sign $+1$ gives $x^{q^d}=x$ and sign $-1$ gives
$x^{q^d}=\mu/x$. In PSp the multiplier is one. For occupied roots
of $x^2=\mu$ the odd similitude chart names one root `rho`. Fix it
consistently for that multiplier. Its opposite exchanges the labels
on the two roots. Over a nonsquare multiplier the roots form one
degree-two orbit. In characteristic two the root is automatic.
Each tuple in `representatives` is a simultaneous placement of the
labels in `selfDual` order. In a projective family `scalarOrder`
tests whether negation preserves the decorated spectrum, including
the rational tuple and the free partitions. Require positive
multiplicity as well as the separate capacity inequalities.

**Rows.** A free digit $k$ on a slot of degree $d$ and sign $s$
uses modulus $q^d-s$. Choose one representative modulo Frobenius
and inversion, for instance the least nonnegative residue in the
orbit. Use distinct orbits and sort equal decorations by their
chosen starts. In odd characteristic `quadratic`, when present,
is $(-1)^k$. If $A$ is the supply of primitive reciprocal orbits
and $F$ the supply fixed by negation, the even and odd pools have
sizes $(A-F)/2$ and $(A+F)/2$. Indeed squaring two opposite orbits
in the signed torus gives one primitive even orbit. The square
loses orbit length exactly when negation fixes the source orbit.

GSp appends one digit `omega` modulo $(q-1)/h$, where `twistStabilizer`
is $h$. For a unitary slot in odd characteristic, raising its generator
to $q^d+1$ gives the multiplier character to `multiplierPower`. Thus
changing a start can require changing the multiplier digit as well.
The fixed negative plane contributes a prescribed power in the phase.
For a negative space of rank $j$ and Witt sign $\epsilon$, put
$E_D=(j(q-1)+1-\epsilon)/2$, with zero for the empty space.
The odd quotient rows satisfy $E_D+\sum m_i k_i\equiv0\pmod 2$,
where $m_i$ are the free partition sizes. In PGSp each `multiplier`
in the phase contributes its argument raised to

$
b=(\text{constant}-\text{weights}\cdot k)/2,\qquad
\text{constant}=\text{solution}\,(q-1)-E_D.
$

There are two choices when $h=1$ and one when $h=2$. In the latter
case all nonsquare class values vanish. In characteristic two free
determinants use $g/\sqrt\mu$ and PGSp has trivial multiplier twist.
See [the symplectic character formulas](symplectic-character-formulas.md)
for the fixed symbol ordering and scalar normalization.

### Orthogonal frames and scalar descent

Use `kind: 'orthogonal'` with the natural `dimension` from three on.
In even dimension choose `form: 'split'` or `'nonsplit'`.
In odd dimension use `'split'`. For odd fields set `characteristic: 0`
and choose `qMod4: 1` or `3`. At two set `characteristic: 2` alone.

| Proper      | Full       | Lifts                                        |
| ----------- | ---------- | -------------------------------------------- |
| `SO`        | `O`        | Isometries                                   |
| `PSO-image` | `PO-image` | Isometries modulo rational scalar isometries |
| `GSO`       | `GO`       | Similitudes                                  |
| `PSO`       | `PGO`      | Similitudes modulo all rational scalars      |

For instance, on the split four-space each of the two tensor axes
gives a different Steinberg factor. The nonsquare multiplier class
with a quadratic return of rank one has two proper orientations.
The following code evaluates the first factor on both classes before
choosing the field size.

```ts
import { ordinaryCharacterSelector } from 'tschevie';

const p = ordinaryCharacterSelector({
  kind: 'orthogonal',
  group: 'PSO',
  dimension: 4,
  form: 'split',
  characteristic: 0,
  qMod4: 3,
});
const row = p
  .characters({ limit: 128 })
  .items.find(
    ({ domain: d }) =>
      d.kind === 'orthogonal-dual' &&
      d.positive?.rank === 2 &&
      d.positive.degenerate &&
      d.orientation === 'even' &&
      d.connectedExtension === 1,
  )!;

for (const c of p.classes({ limit: 128 }).items) {
  const d = c.domain;
  if (d.kind === 'orthogonal-class' && d.exchanged?.rank === 1) {
    const { value } = p.expression({ characterId: row.id, classId: c.id });
    if (value.kind === 'generic') {
      const [term] = value.terms.items;
      console.log(d.orientation, term.coefficient.terms[0].coefficient.coefficients[0]);
    }
  }
}
```

```text
even 1
odd -1
```

**Even-dimensional classes.** In `orthogonal-class`, `component` is the
relative determinant sign at odd $q$ and the Dickson sign at even $q$.
The selector supplies the compatible Witt forms, discriminants, local
unipotent labels and any component coordinates. Keep each tuple of
`representatives` together. A tuple gives simultaneous local labels,
in positive then negative order when both occur. A square outer
similitude tuple appends the negative discriminant. `orientation` records
the proper frame. `fused` indicates that the two frames describe one
class in the selected group.

In an odd-field similitude chart supply turns for the multiplier
`mu` and its marked root `c`, with $c^2=\mu$. For a square multiplier,
$c^q=c$ and the slots are those of $g/c$. For a nonsquare multiplier,
$c^q=-c$, the occupied roots $\pm c$ give one block `exchanged`,
and the slots belong to $g$. Their pairs are $x,\mu/x$. A slot
of degree $d$ returns to $x$ or its partner under $q^d$ according
to its sign. At two the square root is unique and the slots use the
isometry. Follow the listed inputs even on a projective lift.

For odd-field quotient classes `fullScalarOrder` tests whether negation preserves
the decorated spectrum in the full group. `scalarOrder` also accounts
for the chosen frame. Negation can reverse a proper frame, giving
orders two and one respectively. Require the selected order in addition
to the orbit capacities. See [orthogonal similitudes](orthogonal-similitudes.md).

**Even-dimensional rows.** In `orthogonal-dual` multiply the fixed
Witt signs by each free sign raised to its partition size. This gives
the ambient sign.
Use the [free starts](#symplectic-similitudes-and-central-quotients)
before any indicated `spinorTwist`. Keep `orientation` for the fork and
`constituent` for an ordered SO pair. A lift has a `connectedExtension`
when the multiplier acts, and an `extension` on the full group.
Each can be a sign or `'induced'`. In the latter case the selector
takes the orbit sum on restriction.

At odd $q$ the free multiplier digit `omega` on GSO and GO runs
modulo $(q-1)/2$.
Its quadratic twist is already accounted for by the Clifford choices.
For the finite images and rational quotients the quantity
$E=\text{offset}+\text{weights}\cdot k$ must be even. The selector
generates the eligible parity pools. PSO and PGO use the signed
exponent $-E/2$ on the multiplier argument. Reducing it modulo $(q-1)/2$
can change the extension sign. At two the free `scalar` digit on
GSO and GO evaluates on the unique root of $\mu$.

**Odd dimension.** The projective groups reduce to SO. In odd
characteristic O has a separate central sign on each side. GSO and
GO use one scalar $c$ and a character modulo $q-1$. At two the polar
quotient supplies the symplectic coordinates. These families reuse the
reciprocal domains and record any extra sign in `marks`.

### Triality and central tori

Choose `kind: 'triality'` with `characteristic: 0` for odd fields or `2`
for even fields. The adjoint and simply connected forms have the same
finite points. The regular embedding `3gpin8` adds a torus of order
$q^2+q+1$. The two orientations retain the order of the three arms.

```ts
import { ordinaryCharacterSelector } from 'tschevie';

const picker = ordinaryCharacterSelector({
  kind: 'triality',
  isogeny: 'regular',
  characteristic: 2,
});
const row = picker.characters().items.find((r) => r.label === 'phi2,2')!;
const column = picker
  .classes()
  .items.find((c) => c.marks.some((m) => m.kind === 'triality' && m.square?.plane === 'split'))!;
const pair = { characterId: row.id, classId: column.id };
const formula = picker.expression(pair);
console.log(formula.central?.numerator.length);
```

```text
2
```

The derived coefficient here is $-q^2/2$. Multiply the whole sum by
the phase in `formula.central`. Its chart pairs the central weight
and the class digits as $k^T(qF-I)^{-1}j$ in turns. At specialization,
pass `central: { weight, digits }` or `central: { weight, torus }` with
rational turns. These central inputs are independent of the derived coordinates. For example, at $q=2$, weight `[1,0]` and
digits `[1,-1]` contribute a seventh root with exponent $1/7$.

- A `fixed` orbit has no free derived parameters. The square mark
  includes the ambient centralizer order, including every central factor.
- A `cyclic` orbit takes one residue up to inversion on each side.
  On the class side $x$ has turn `j1 / modulus`. Omit self-inverse
  residues and multiples of `excludedStep` when present.
- A `regular` orbit takes four lattice digits. The chart gives
  the turns $x_1,\ldots,x_4$ in the class conditions and phases.
  On the dual side the chart uses the transposed pencil. Test root
  exclusions and retain one representative per free normalizer orbit.
  Page the matrices with `picker.normalizer(id)`.

For an additional direct torus supply its finite `centralFrobenius`.
Use `isogeny: 'lattice'` with `simpleRoots`, `simpleCoroots` and
`frobenius` for the entire based datum. The selector applies
[central transport](central-descent.md#triality-with-a-central-torus)
and reports the saturated central basis. The [generic family
marks](triality-character-values.md) retain the intrinsic parameters.
An external generator still requires an independent anchor.

### Exceptional torus parameters

For the Ree groups the polynomial variable is the field size $Q$.
An even branch includes $m=0$ and uses the full fixed group. The Tits
subgroup at $Q=2$ has its own [boundary catalog](ree-f4.md#the-boundary-at-q--2).
In a ²G₂ cyclic domain, exclude multiples of `excludedStep` in the
first coordinate, for either choice of the second. For ²F₄ read the
series as the semisimple type and local factor, for example
`8:Suzuki`. Apply the `root-torus` chart to the residues, or to $[1]$
for a fixed family. The matrices in `actions`, or the scalar multipliers
in `powers`, act on the resulting point modulo integral translations.

In split F₄ a `smith` domain uses the same affine coordinates and
`normalizer` pages as E₈. Display each chart's `mark` but send the
zero-based index in `characterChart` or `classChart`. For instance,
the two allowed marks can be 1 and 3. The column records the native
split-flag and transposition signs wherever they occur.

For a mixed class over $F_4(a_3)$, pass the commuting permutations
`{ semisimple, frobenius }` to `ordinaryF4ComponentClasses(selector, data)`.
Use letters 0 through 3 in the same frame for the image of $s$ and the
inner action of Frobenius. For an order-four image $r$, the routine
finds $j$ from $\gamma=r^j$, distinguishing inverse generators. For a
double transposition it separates the two central lifts of $531$ and
the rotation class. A reflection or a transposition leaves two candidates.
The returned families keep their own Smith chart choices.

To distinguish the candidates pass `primary` as well. It also works
alone when component permutations are unavailable. For a double
transposition give `primary: { orthogonal }` with the [Jordan operator](#matrix-comparisons)
on the nine-space. Its 531 Cayley signs select the orthogonal column.
Only the central pair still needs the component frame or a split flag.
For a transposition use `primary: { six, plane }` with the two symplectic
operators of partitions 42 and 2. Give `fieldSize`, an alternating
`gram` in the same pinning on both spaces and `unipotent` or `cayley`.
Use the trace of the pairing when restricting scalars. In both cases
the function checks consistency with any supplied permutations.

Write $D_j$ for the quadratic sign of $B(L^{j-1}x,y)$ on the primitive
quotient for $L=(u-1)/(u+1)$, and $E$ for the analogous sign on the
external plane. By [the split origin formula (2)](symplectic-gelfand-graev-ordering.md)
the two signs in `42(a,b),2` are $\kappa(-1)E(D_2,D_4)$ in this order.
Both internal chains have odd $k-j/2$, while the external one has
zero. Normalizing the external transvection to the square class cancels
the common $\kappa(2)$ and any simultaneous change of symplectic scale.

On the five Spin₉ split-flag supports $9,531,522,441,22221$, use
`ordinaryF4SpinClass(selector, input)` with the [ordered inducing
frame](#maximal-two-plane-flags) and one Jordan operator. The partition
comes from the operator. The signed polynomial selects (1) or (z) by
comparison with the entire first row of the split flag formula in
Proposition 8.2 of the split F₄ paper (`papers/exceptional/f4/local.tex`), including the
factor two at $531$. For a known positive reference one may also use
`ordinaryF4SpinClass(selector, partition, transport)` with a proper
isometry or a pair of operators. A vector partition alone leaves
the split mark undetermined.

The Tits subgroup uses `kind: 'tits'` and a fixed field of size two.
Each `domain.parents` entry names its full-group torus type, label and
cyclic start. A two-parent orbit gives one restriction. The five fixed
parents each give two rows distinguished by `tits-constituent`. The
`tits-lift` mark on a split class fixes the independent column sign.
Both signs use the paired inverse convention of the boundary catalog.

In an `exceptional-centre` domain for E₆ or E₇, use the same affine
coordinates as for E₈. Each chart gives a map from the integer parameters
to the ambient point. In addition to the root exclusions, remove any
point fixed modulo the lattice by a matrix in `excludedStabilizers`.
The two chart indices and the indicated rational marks are independent.

For the [E₆ central forms](e6-cubic-even.md), the `cubic` field gives
a row of `congruences` for each chart. Pair it with $(1,k)$ and require
the indicated `residue` modulo three. Use `defaultChart` as an initial
choice. In the regular embedding, append the extra `kCentre` or
`jCentre` digit **after** this test. Its modulus gives the number of
consecutive representatives in this chart. The phase matrix acts on
the complete tuples including those digits. The isolated coset on a
chart, the determinant on its unipotent column, the central lift and
the translation carry distinct information. In [odd characteristic](e6-odd.md)
keep the involution sign or the regular Lang exponent at three.

At two both [E₇ lattices](e7-even.md) use the same finite group with
different ambient coordinates. A `component` mark of order three
selects a cubic unipotent return separately from its torus chart.
The `simple` and `regular` options use the simply connected lattice.
For `regular` the domain's `splitScalar` names the final digit,
`kCentre` on the character and `jCentre` on the class. Use these
digits modulo $q-1$ after the chart exclusions. The phase already
includes their pairing. Both digits are zero at $q=2$.

### Odd E₇ and fused classes

Choose `characteristic: 0`, an odd `qMod12` and one of `adjoint`,
`simply-connected`, `simple` or `regular`. The residues 3 and 9
select powers of three. The selector uses the [fused rational
families](e7-odd.md#rational-class-families) of that group. Each
`e7-row` carries its connected indices, their component translate
and the constituent sign when the restriction splits. Each
`e7-column` retains the diagonal `lift` and a marked `reference`.
The multiplicities already account for fusion.

Prepend the scalar exponents `b` and `m` to the row and class
digits respectively, even on a zero-dimensional projected chart.
For $N=q-1$, both exponents are taken modulo $2N$. Apply the
projected chart to the remaining digits. In `domain.quadratic`,
multiply `defectRow` by that point in turns. The result modulo two
is the required parity of the exponent. Check the following conditions.

- `liftOnly` requires even parity. `trivialSimilitude` also requires
  divisibility by $N$ on that side.
- `scalarPeriod` bounds the class representative by `scalarPeriod`
  times $N$, with the upper bound excluded.
- `identify: 'twists'` identifies scalar twists adding two to `b`.
  For `'scalar'`, forget the scalar of an admissible class lift.
  The component action on the connected labels remains in force.

Use the full phase matrix on $(1,b,k)$ and $(1,m,j)$. The scalar term
$bm/(2N)$ can change the sign. For instance the trivial connected row
of the regular embedding at $b=2$ takes value $-1$ on the identity
return with $m=2$ at $q=5$.

After choosing charts, a native odd E₇ pair evaluates without further
comparisons. When checking partial external transports, call
`nextComparison(pair)`. Record each answer as
`pair.e7.answers[request.id]` and repeat until it returns `null`.
The request identifies the relevant return in `position`.

On a fixed split simple-image origin, `translation.bit` gives the computed
action on the two lifts of `translation.origin`. Zero preserves them and
one exchanges them. The selector has already applied the action to
`reference`. To check it, supply `pair.e7.answers.translation` or the
finite component transport in `pair.e7.lang`. Use permutations in a common faithful action with
letters starting at zero and products acting from left to right. Give
`generators` of the component group upstairs, its `central` involution,
the `cocycle`, the `frobenius` element acting by conjugation, the rational
`transporter` and the `comparison` of the two origins. Omit the last only
for coincident origins. The selector computes `oddE7LangTranslation`
and checks the resulting bit. The [twisted conjugacy test](e7-odd.md#rational-class-families)
needs the finite action on the component group. The action on simple
roots alone can lose the translation of the origin.

Read `reference.primitiveSector` and `reference.primitiveSigns` for the
[order-four systems](e7-odd.md#primitive-order-four-differences) on
the lifting locus. The two local signs on A₇ are opposite. They refer
to the first diagonal lift, before scalar translation. To [identify
an actual lift](e7-odd.md#recovering-a-column-and-lift), use
`oddE7PrimitiveClass`. To check the first lift, supply one or both
applicable positions in `pair.e7.answers`.

| Position        | Comparison coordinates                                                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `e7-lifting`    | Give `lifting.spinor` and either `lifting.positive` or `lifting.negative`. The product of the two primitive signs is fixed by the sector. |
| `e7-nonlifting` | Give `nonlifting.spinor`. The quadratic-field sign `nonlifting.primitive` is minus the sector.                                            |

When the sector is negative, include the kernel sign `lifting.lift`
or `nonlifting.lift` for each position being checked. Explicit redundant
signs are checked. Use `answers.referenceSign` for the sign of the
positive Coxeter reference in an independently ordered staircase
frame. Its default is 1 for an aligned frame. An inconsistent check
raises an error. Set `pair.e7.gaussSign` independently to reverse the
default [Gauss orientation](e7-odd.md#ordering-a-split-restriction).

When [matrix comparisons](#matrix-comparisons) are available, set
`pair.e7.transports.fieldSize` to $q$. In `transports.lifting` use
`positive` and `negative` for the two six-dimensional Jordan inputs
over $q$. In `transports.nonlifting` use `primitive` for one such
input over $q^2$. Each must have partition $(5,1)$ with equal primitive
signs. In either record `transporter` is the proper isometry of the
twelve-space over $q$. Include the two Clifford words there to compute
the kernel translate as well. Supply just the positions that contribute
and use `nextComparison` to obtain any outstanding requests.

For two active triples the selector derives `tripleComparison` from the
full quadratic mark. Read it on `reference`. Neither an answer nor transport data
is required. When the folded sum uses both triples, an explicit
`pair.e7.answers.tripleComparison` is checked against the derived sign.

For an independent geometric check, use the two ordered lists of
active components in `tripleFactors` on that same return. Supply the
corresponding lists in `pair.e7.transports.triples` in place of an explicit
sign. Each entry compares the positive open
reference **of that system** to the actual class, with `fieldSize`
$q^e$ for the indicated component degree $e$.

- For `linear` and `unitary`, use a determinant comparison, either the
  change of basis or [two even Jordan operators](#even-jordan-cuts).
- For `vector` and `half-spin`, give the [proper isometry](#matrix-comparisons)
  or the two orthogonal operators. For a nonsquare multiplier use the
  [diagonal comparison](#constructing-the-local-isometry). On the
  vector system two Jordan operators alone determine the multiplier
  sign. On a half-spin system give the first isotropic space as well
  when the multiplier is nonsquare.

If every active component in a list is regular, that list can instead
be `{ planes }`. Project onto each simple rank-one group of the triple
and use one linear `{ fieldSize, reference, actual }` Jordan pair per
Frobenius cycle in `tripleCycles`. For a cycle of
length $a$ the plane is defined over $q^a$. The reference is the
inducing regular element in the positive finite orbit. The actual
element is the parabolic projection in that same frame.
See [odd E₇ triple comparisons](e7-odd.md#two-active-triples) for the
precise normalization and the limits of this conversion.

### General spin

Use `ordinaryCharacterSelector({ kind: 'gspin', dimension: 6, form: 'nonsplit', qMod8: 3 })`
for the nonsplit group on this branch. Start at dimension three and
use the split form in odd dimension. At two the unique square root of
a scalar identifies the group with SO times the split scalar torus.
The selector uses the GSO coordinates in that case.

In odd characteristic use the [four-set coordinates](#spin-coordinates-and-comparison-marks)
followed by one digit. On a row, `a` twists the character by the
$a$-th power of the Clifford norm. The scalar exponent is $m+2a$,
where `multiplier` is $m=0$ for a vector row and $m=1$ for a faithful
row. On a column, `jScalar` gives the scalar logarithm
$t=(2j+e)/(2(q-1))$ in turns. The bit `generalSpin.normParity` is
$e=0$ for square spinor norm and $e=1$ for nonsquare spinor norm.
Keep the indicated orientation and the same reference for the lift.

Each last digit runs from zero up to $(q-1)/\mathrm{index}$ exclusively.
The row index is two precisely on spectra fixed by the quadratic twist.
The column index is two when both fixed eigenspaces have odd Jordan
chains. A simultaneous determinant reversal then conjugates opposite
lifts. In all other cases the corresponding index is one. The selector
includes both covering signs and both spinor norms.

### Two-centre regular Spin

For a paired datum in the marked B or D order, use
`ordinarySpinExtensionSelector(datum, { qMod8: 3 })` or pass
`{ characteristic: 2 }`. It chooses `gspin` or `regular-spin` from the
saturated central lattice and verifies the full Frobenius. The catalog
uses model coordinates. Its `presentation` gives integral maps to and
from the supplied bases. An optional `centralBasis` fixes which compatible
central generators to use. For the named two-centre model, use for example
`ordinaryCharacterSelector({ kind: 'regular-spin', dimension: 8, form: 'nonsplit', qMod8: 3 })`.

Write $Q=q-1$, $g=0$ in the split case and $g=1$ in the graph case,
$M=q-1+2g$ and $2n=$ `dimension`. At two, append two digits of periods
$Q,M$ on each side of the SO parameters. The common phase `central` pairs
these final two digits by $(qF-I)^{-1}$, where
$F(\lambda,t)=(\lambda-gt,(1-2g)t)$. The parameter description
records this action as `centralFrobenius`. The point iterator includes
each pair of digits, in lexicographic order, after the vector parameters.
The class point stores them as `classCoordinates` and the row appends
them to `character`. The matrix representative is an ordered pair.
Use `matrix` for the SO operator and `centralFactor.matrix` for the
central torus over the same field. This second factor uses the
coordinate-weight orbits of $F$ and records their turns. It is
two-dimensional for split $F$ and four-dimensional for graph $F$.

In odd characteristic the row starts with the GSpin digits and appends
`h`. On the [two-centre lattice](spin-assembly.md#regular-embeddings)
the scalar exponent is $s=m+2a$. The exponent $w$ on the second central
coordinate is `regularSpin.secondWeight.offset` plus the dot product of
`secondWeight.weights` with all row digits. This chooses an integral
solution of $2w\equiv ns+v\pmod4$ and adds $2h$. The selector derives
the route from the ordered return symbols.

- An exchanged pair of GSpin rows induces from $CJ$, the product of the
  centre and GSpin. Its degree is the sum of the two degrees. The
  period of `h` is $M/2$ and the character vanishes outside $CJ$.
- A stable row has period $M$. Outside $CJ$, a vector row uses the
  proper nonsquare similitude formula with the scalar character removed.
  A faithful row uses connected torus projection. The symbol and the
  linear and unitary partitions determine the principal multiplicities.

The column ends in `jScalar` and `jB`. Put $b=$ `jB`, with period $M/2$,
and $t=(2b+e)/(2M)$, where $e=0$ on the inner coset and $e=1$ on the
outer coset. The returned common phase is a matrix $N/d$ on the **full**
character and class digit lists, each with a final 1 appended. Multiply
every term by the root of unity at $k^tNj/d$ turns.

1. On $CJ$ take the GSpin column, including its own scalar. A nonsquare
   similitude reverses determinant signs on odd primitive lengths of odd
   multiplicity. Keep the first changing sign positive. The extra phase
   is $s gqt/Q+wt$.
2. Outside $CJ$ the slots specify cyclic starts before the negative
   Frobenius $z\mapsto qz+1/2$. The two fixed spaces are exchanged.
   Read `fixed` over the quadratic field. Both proper orientations occur,
   since a transferred reflection reverses both spaces. The scalar period
   is $Q/2$ when the transferred partition has odd chains and $Q$ otherwise.
   Use $P=$ `volume.offset` plus `volume.weights` dotted with the starts
   and one more for the odd orientation, without reducing the sum.
   The common phase is $s(j+gqt+n/4+P/2)/Q+wt$, with $j=$ `jScalar`.
   For vector terms put $\mu=1/Q$, $c=\mu/2$ and add $c$ to each
   normalized return logarithm in `returns` order. The independent
   `half-spin` pairings on the uniform route use the normalized logarithms.

### Spin coordinates and comparison marks

For Spin, Ω and PΩ start at dimension three. Choose `form: 'split'` in
odd dimension. In even dimension choose either Witt form. At two the
central isogenies are bijections on rational points and the selector
uses the SO parameters. In odd characteristic choose `qMod8` from
1, 3, 5 and 7. The default includes all rows. Set `sector: 'split'` to
browse individual members of split restrictions or `'unsplit'` to
browse restrictions that stay irreducible. The `packet` mark records
the ordered pair and the spinor sign within that pair.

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

In type B, `domain.connected` gives the native SO columns obtained from
the Cayley determinants. The same conversion applies in the subgroups
used to order primitive differences. A very-even negative space has two
proper orientations. Reversing the odd positive space compensates their
interchange. The covering reference uses the first label in the full
isometry orbit. To use the other reference set `selection.columns.minusOne`
from the indicated `comparisons` and keep the lift in that same frame.
The signs of a covering lift, spinor transport and the proper orthogonal
frame remain separate.

For an odd ambient space of dimension $2n+1$, write $D$ for the
determinant sign of the quadratic pairing on the **whole** space.
The bilinear normalization of the negative fixed space scales each
odd primitive of multiplicity $m$ by $(D\kappa(-1)^n)^m$. This is
the scale forced by signed determinant one in the ambient space.
For example the [cuspidal value in SO₅](orthogonal-character-values.md#fixing-the-two-so₅-labels)
on a positive line and negative chains $(3,1)$ of signs $a,b$ is
$(qb-ab)/2$ in the catalog frame $D=1$. The standalone even-space
conversion uses the polar form and scales by $\kappa(2)^m$.

For an individual space use `spinCayleyColumn({ partition, signs }, qMod8)`.
To see the conversion in odd dimension $2n+1$, let $D$ be the product
of the given determinants, $d$ the square-class sign of $-1$ and
$c=Dd^n$. Process the odd lengths $j$ in **increasing** order. Write
$m$ for the multiplicity and $t$ for the number of preceding odd chains.
The split-origin primitive sign is

$$
c^m d^{m((j-1)/2+t)+m(m-1)/2}.
$$

Indeed the middle norms alternate in the split model. Moving from the
middle to the primitive pairing adds $(j-1)/2$ signs per chain. The
unscaled determinant is $d^n$, so the common rescaling gives determinant
$D$. Read disagreements with this origin as binary digits, omitting the
last, which the determinant fixes. On three single odd chains the
Springer character masks change from $(u,v)$ to $(u+v,u)$, so the
point digits change from $(a,b)$ to $(b,a+b)$ modulo two. For instance
$(-1,1,-1)$ at $531$ gives `531(11,2)` in the
[nonuniform source calculation](classical-theory/ordinary-sources.md#exact-checks).

Call `nextComparison(selection)` after choosing the connected columns.
A request gives a local position, an ID and its choices. Write the
chosen value to `selection.spin.answers[request.id]` and repeat
until the result is `null`. Keep these answers with this pair. In
an external frame, a chain test can need several subgroup spinor
signs, each with its own connected column. Use `spin.transport` only when one
sign applies to every transported reference. Individual answers take
precedence. The [primitive sign tests](mixed-spin.md#later-primitive-signs)
remain polynomial until specialization. An `absoluteGauss` factor uses
the normalized Gauss sum for the absolute trace, which can vary within
a single residue class.

### Returning planes

The default `spin.leviFrame` is `'tensor'`. It uses a common regular
two-plane with a symplectic multiplicity space. Signs, cyclic permutations
and changes of field act on that multiplicity space. On linear and
unitary factors the cut of the full chain fixes the local origin.
When the returning planes of degrees $d_i$ and their duals account
for $4\sum_i d_i$ dimensions and at most a line remains, the selector
also places the regular tuple and the two maximal families. These
operations require neither a field size nor matrices.

On a lifting class the first occupied sign space carries the end of
the inducing word, preferring the positive space. When both occur,
the opposite position reverses both ends. Reversing a negative
coordinate changes the covering lift. On a nonlifting half-spin
class the two exchanged sign spaces return over the quadratic field.
The opposite end there has an extra spinor factor $-1$ from the
trace form. On all-even classes the same ordered frame determines
the [diagonal action](half-spin-classes.md#diagonal-action-on-the-image)
and the pullback by the standard nonsquare similitude. See
Proposition 7.7 and Corollary 7.8 in `papers/odd/spin/spin.pdf`.

With a nonempty triangular seed the residual lift stays fixed
while the added planes are permuted. A volume translate uses
the translated lift. The opposite position reverses the family
on an enlarged empty end and contributes the covering character
on the kernel. This includes the regular residual three-space
in odd dimension. On the second primitive pattern of a faithful
D return, complete the flag with the scaled primitive forms.
The selector uses [the ordered diagonal action](spin-assembly.md#matching-unequal-nonsquare-returns)
on the result. See Propositions 8.5 and 8.6 in `papers/odd/spin/spin.pdf`.

For a mixed vector word the selector also constructs
[the chain subgroup](mixed-spin.md#later-primitive-signs)
from the two lists of lengths, keeping the two occurrences of
any common length distinct. The symbolic expression retains the
ordinary sum, lower terms and leading coefficient for the finite
integrality test at specialization.

Use `spin.leviFrame: 'external'` to request the individual Levi
comparisons for other origins. Explicit signs and compatible
geometry take precedence over a default. On the nonlifting
half-spin coset the default also compares a nonempty staircase
with its [calibrated rotation](half-spin.md#transporting-a-staircase).
The sign changes exactly when the two killed volume indices differ.
Keep the actual lift and spinor of the class in the selected frame.

### Maximal two-plane flags

The selector uses the ordered Cayley chain frame by default. The
partition, primitive signs and local residue modulo eight suffice.
For instance the two ends on $(3,1)$ differ by reflection of the
short chain, with spinor the primitive sign.

```ts
import { spinSplitFlagValues } from 'tschevie';

const flags = spinSplitFlagValues({ qMod8: 3, partition: [3, 1], signs: [-1, -1] });
console.log(flags.positive.toRationalPolynomial().toString());
console.log(flags.negative.toRationalPolynomial().toString());
```

```text
1
-1
```

Proposition 7.6 of the Spin paper (`papers/odd/spin/spin.pdf`)
fixes the determinant of the ordered frame. The two lists of odd
lengths congruent to 1 and 3 modulo four are paired in descending
order. A reversal on the first fixed space realizes the odd proper
orientation. On the exchanged primary the local field has residue 1.
The same rule computes completion signs in the selector for nonempty
triangular seeds. The remaining spinor and lift on a rational class
are still measured from its reference. Transport into another
inducing subgroup can require a comparison with that reference.

For a different convention, `spin.flagFrame: 'external'` requests
individual flag comparisons via `nextComparison`. Alternatively, on
a fixed primary in dimension $4r$ or $4r+1$ supply a single
`SpinSplitFlagInput` at the class reference. Use `spin.splitFlags.plusOne`
or `spin.splitFlags.minusOne` as appropriate. On a nonlifting half-spin
column use `plusOne` over $q^2$ for the exchanged pair. This supplies
the flag spinors and maximal families for all the surviving maximal
two-plane flags on that primary. A subgroup test or a nontrivial residual
seed can have a different reference. The class's own spinor and covering
lift still refer to the chosen representative.

Use `gram`, `fieldSize` and one of `unipotent` or `cayley` in the
[matrix convention](#matrix-comparisons) below. For $q=p^f$ with $f>1$
supply `generator`, the self-adjoint matrix for multiplication by a field
generator. The optional `origin` gives the ordered isotropic half of the
inducing frame, one **row per vector over the local field**, in
prime-field coordinates. In the standard basis it defaults to coordinate
vectors $e_0,e_f,\ldots,e_{(m-1)f}$ with $m=\lfloor \dim V/2\rfloor$.
The opposite end uses the image under reflection in a square line.
The following split five-space has flag value $q(q+1)$ in the branch
of 3. Each of the $q+1$ first lines admits $q$ second lines, one per
coordinate on the fixed line.

```ts
import { spinSplitFlagValues } from 'tschevie';

const input = {
  fieldSize: 3,
  gram: [
    [0, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [0, 0, 0, 0, 1],
  ],
  cayley: [
    [0, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, -1, 0, 0],
    [0, 0, 0, 0, 0],
  ],
};
const { positive } = spinSplitFlagValues(input);
console.log(positive.toRationalPolynomial().toString());
```

```text
q^2 + q
```

`spinSplitFlagValues` gives separate `positive` and `negative` sums
for the two ends in even dimension. In odd dimension `positive` holds
the whole signed sum. Its name specifies the family, so **either sum
can be negative**. The routine uses the surviving domain of distinct
odd lengths with equal primitive signs. Each term uses the graded
representatives from “The flag sum for a single plane” in
`papers/odd/spin/expansion.tex`.
On each perpendicular quotient the shift is $2(u-1)/(u+1)$. A regular
plane contributes the ordered pair $(Lw,w)$ for that shift. The first
line and both types of second-line graphs are retained with their signed
polynomial weights. No enumeration of the field's flags is needed.

For an already constructed ordered frame use `spinFlagCompletion`
with `image` in the same row convention as `origin`. Align the intersection
of the two frames and take complements of dimension $k$. Multiply the
quadratic signs of both basis changes by the sign of the cross-pairing
determinant on those complements and by $\kappa(-2)^k$. Indeed swapping
a pair of isotropic vectors uses the reflection in their difference.
In odd dimension and odd $k$, reflection in the remaining line restores
properness and contributes $\kappa((-1)^m\det G)$. A different lift of
the same flag through earlier planes acts by a unitriangular matrix.
These computations fix the relative sign once the inducing pinning
is given.

### Matrix comparisons

On odd fields, matrices act on columns. Use integer entries or decimal
strings modulo the characteristic $p$. For `fieldSize` $q=p^f$ use
restriction of scalars to a common prime-field basis. Supply the
symmetric matrix `gram` for $\operatorname{Tr}_{q/p} Q(x)=x^t G x$,
so $2G$ represents the polar form. The caller identifies the local
spaces and supplies maps linear over the stated field. Matrix identities
alone do not identify a field action or a reference class.

Use `spinCayleyClass({ fieldSize, gram, unipotent })` after removing the
scalar on a fixed space. Alternatively supply `cayley` for
$L=(u-1)(u+1)^{-1}$. The function checks skew adjointness and nilpotence
and gives `partition` and `signs` in descending order, one determinant
sign per distinct odd length. At length $r$ the multiplicity space is
the nonsingular quotient of $x^t G L^{r-1} y$ on $\ker L^r$. For a
quotient of rank $m$ over the local field the factor $(-1)^{m(f-1)}$
removes the discriminant of the trace pairing. Pass the result directly
to `spinCayleyColumn` with the field residue.

For a request, put the appropriate data in
`selection.spin.geometry[request.id]` in place of its explicit answer.
Use the actual local reference at this position. Expressions keep the
computed sign as a constant. Specialization with these matrices requires
the same base field throughout.

- For `flag-spinor`, `pullback-spinor` and `subgroup-spinor` supply
  `{ fieldSize, gram, matrix }` for the proper isometry $g$.
  `spinorNorm` computes the determinant sign of Wall's form
  $[(1-g)x,(1-g)y]=B((1-g)x,y)$, even when $1+g$ is singular.
  Alternatively give two orthogonal Jordan operators as described below.
- For `flag-family`, `positive-family`, `negative-family` and
  `maximal-family` supply `{ fieldSize, gram, reference, image }` with
  bases in **rows**. `spinMaximalFamily` gives $+1$ for even codimension
  of their intersection in either maximal isotropic space.
- For `determinant-cut`, use the return field $Q=q^e$ as `fieldSize`.
  In a linear block supply `matrix` for the change of basis of the whole
  block. In a unitary block supply the [Hermitian cut isometry](unitary-clifford-traces.md#a-determinant-mark-for-the-class)
  with `gram` for the underlying quadratic form $h(x,x)$ over $Q$.
  `spinDeterminantSign` uses the prime-field determinant in the linear
  case and the spinor norm in the unitary case. On a Hermitian line
  multiplication by $a/\bar a$ has spinor norm $a\bar a$ modulo
  squares. Its quadratic sign equals the determinant character on
  the norm-one group.
  For a pair of Jordan operators use the alternative below.
- For `transport` give `{ fieldSize, factors }` as in
  [regular references](#regular-references). This is the one trace on
  the tuple, with the twist and Levi position fixed by the request.

#### Constructing the local isometry

`spinJordanTransport({ fieldSize, gram, generator, reference, actual })`
accepts two operators in the same space. Give each as `{ unipotent }`
or `{ cayley }` after removing the semisimple scalar. For a prime field
omit `generator`. Over an extension give the matrix of multiplication by
one field generator in the common restricted basis. This specifies
which maps are linear over the extension. The constructor checks its
minimal polynomial and self-adjointness.

At a maximal length take a cyclic summand, or a pair of dual cyclic
summands at even length, then continue on the orthogonal complement.
Match the primitive pairings using one field square root at each odd
length. The resulting module map $X$ need only be an isometry on the
primitive quotients. Thus $T=X^*X$ acts there as the identity, so $T-1$
is in the nilpotent radical of the module endomorphism algebra. For
$p^a$ at least the restricted dimension, $XT^{(p^a-1)/2}$ is an
isometry intertwining both operators. Negating an odd summand corrects
an improper match. Without one, the two very-even ends must agree.

The spinor sign is unique when all odd lengths have multiplicity one
and all their primitive signs agree, including the case of no odd
lengths. Otherwise the proper centralizer has both spinor signs and the
constructor rejects the pair. Give an actual transporter in that case.
The positive reference fixes the rational origin inside the connected
orbit. A partition alone cannot fix this origin. `ordinaryF4SpinClass`
also accepts such a pair on the nine-space and checks the partition.

For `diagonal-cocycle` use `spinDiagonalCocycle` or put its input in
the geometry slot. Give the whole ambient `gram`, `fieldSize` and
`generator` as above, the proper nonsquare similitude `matrix` of
(32.2) before scalar normalization, and a basis in rows of the first
maximal isotropic space as `reference`. For multiplier $\mu$, scaling
this space by $\mu$ and fixing an isotropic complement gives $h_0$.
Changing the complement changes $h_0$ by a unipotent isometry. The
spinor sign of $hh_0^{-1}$ is therefore $(-1)^j$ independently of this
choice. The selector [computes the cocycle in its own ordered frame](spin-assembly.md#matching-unequal-nonsquare-returns).

In dimensions divisible by four, if the spinor comparison is unique,
the input can instead be the two Jordan operators with `first` for a
basis of the first maximal space. The function scales that space by a
nonsquare and carries the resulting reference to the actual operator
by a proper isometry. Its spinor norm gives the bit. Changing the
nonsquare by a square multiplies the normalized isometry by a torus
element with the same entry on an even number of hyperbolic planes,
so preserves the bit.

`spinCliffordTransport` takes a proper isometry $g$ together with
`reference` and `actual` in that frame. It returns `{ spinor, lift }`
with $\mathrm{actual}=\mathrm{lift}\cdot g(\mathrm{reference})$.
For a pullback use the words **after** the similitude and take these
two results as `conjugateSpinor` and `conjugateLift`. Each word has
an even product of anisotropic `vectors` with $v^2=Q(v)$ and an optional
`scalar` defaulting to one. The projections are checked by reflections.
The scalar part of the quotient is computed by a Pfaffian of the vector
pairings. A ratio different from $1$ and $-1$ is rejected.

For $f=1$ give one row per vector. For $f>1$ choose a common ordered
field basis $\beta_i$ and supply `traceGram` with entries
$\operatorname{Tr}(\beta_i\beta_j)$. Give each vector $v$ by the $f$
successive rows $\beta_i v$. A scalar outside the prime field is its
multiplication matrix acting on columns in the same field basis.

#### Even Jordan cuts

`spinJordanDeterminant` accepts `{ fieldSize, reference, actual }` for GL.
Supply two Jordan operators on the whole return block after removing
its semisimple part. Use the reference with determinant mark one. Write
$K_i=\ker L^i$. Lifting bases of
$K_i/(K_{i-1}+LK_{i+1})$ and taking the successive powers of $L$
produces two full bases. Their determinant ratio has a well-defined
quadratic sign, since changing the top basis of length $i$ contributes
an $i$th power and all lengths are even. Restriction to the prime
field repeats the chain lengths and takes the norm of the determinant.

For U include `gram` of the underlying quadratic space as for the
matrix cut. Use Jordan operators of actual unitary elements in the
same Hermitian space. All Jordan lengths are still even after restricting
scalars. The full orthogonal centralizer is therefore spinor-trivial.
Any proper orthogonal conjugator over the prime field gives the sign
of the unitary conjugator. Neither cut needs a field generator.
Linearity and the common Hermitian structure are part of the input.

#### Regular references

`spinRegularTraceSign({ fieldSize, factors })` compares the transported
tuple of §17.5. Give the base field at the top level. On each factor
give the return field $q^e$ and two Jordan operators `reference` and
`actual`. The former is the normalized inducing origin. The latter
is the image of the local regular representative transported back to
the same space. Use one entry per cycle, including on a twisted return.
For a tuple consisting entirely of planes, `nextComparison` reports
`regularDegrees` in the order expected by the evaluator. A cycle of
length $k$ on a primary of degree $d$ in a block of degree $e$ uses
$q^{edk}$. A signed cycle of the word already records its full length.
Thus two exchanged planes require one pair over $q^2$.

- `kind: 'plane'` uses the determinant comparison on a regular
  two-chain. For a Hermitian plane include its underlying `gram`.
- `kind: 'vector'` on a quadratic four-space compares the primitive
  signs of length three for two regular classes of partition $(3,1)$.
  This gives the product of the two rank-one characters in §17.7.
- `kind: 'spinor'` applies the proper Jordan comparison on a residual
  space whose local character is the spinor sign. Give the quadratic
  `gram` and, over an extension, `generator`.

The product evaluates a quadratic trace in the specified frame. It
requires compatible local origins and an actual Levi identification,
including the connected-centralizer choice of twist. Use an explicit
comparison when other local characters or primitive phases are involved.

### Half-spin images and rational quotients

`half-spin-image` divides the finite Spin group by the specified kernel.
`half-spin` takes all rational points of the algebraic quotient. For odd
fields the latter fuses image classes under the diagonal action
(`volume: 0`) and adds a nonlifting coset (`volume: 1`). Omitting `volume`
includes both. A stable row has two extensions distinguished by their
`clifford` sign. A pair interchanged by the action induces a single row
that vanishes on the nonlifting coset. At odd characteristic,
`coveringSign` filters rows by their central sign. Two further
optional filters select the primary dimensions before expanding
the free orbits.

- `dualFixedRank` is the total rank of the two orthogonal factors
  at the roots of the dual multiplier. It ranges from zero through
  half the dimension. For nonsquare multiplier, Frobenius exchanges
  the roots and an odd total gives an empty row stream.
- With `volume: 1`, `fixedDimension` is the dimension of **one**
  exchanged sign space over $\mathbb F_{q^2}$. Take an even integer
  from zero through half the dimension. Zero leaves only the free
  returns, including the order-four primary.

At two omit the coset and central filters and both dimension filters.

The following example selects a staircase row in dimension twelve and
the negative lift of the order-four $[5,1]$ return. Neither side
has an orthogonal fixed factor in its semisimple spectrum.

```ts
import { ordinaryCharacterSelector } from 'tschevie';

const group = ordinaryCharacterSelector({
  kind: 'half-spin',
  dimension: 12,
  form: 'split',
  quotient: 0,
  qMod8: 3,
  sector: 'split',
  coveringSign: -1,
  dualFixedRank: 0,
  volume: 1,
  fixedDimension: 0,
});
const row = group
  .characters()
  .items.find(
    (r) =>
      r.marks.some((m) => m.kind === 'packet' && m.label.exceptional?.join() === '3,2,1') &&
      r.marks.some(
        (m) => m.kind === 'clifford' && m.label.kind === 'extension' && m.label.sign === 1,
      ),
  )!;
const column = group
  .classes()
  .items.find(
    (c) =>
      c.domain.kind === 'four-sets' &&
      c.domain.nonlifting?.orderFourPartition.join() === '5,1' &&
      c.domain.nonlifting.marks.lift === -1 &&
      c.domain.nonlifting.marks.spinor === 1,
  )!;
const pair = { characterId: row.id, classId: column.id };
const { value } = group.expression(pair);
if (value.kind === 'generic') {
  console.log(value.terms.items[0].phase.kind);
}
console.log(group.specialize(pair, { fieldSize: 3 }).a.coefficients.join());
```

```text
half-spin
-3
```

The domain records both the kernel's lattice index and its killed
volume. For a `spin-frame` alternative test the character digits
against the indicated affine congruence modulo four. When present,
`orientation` tests the parity of the separate affine form on class
digits. The class lifting bit, a local determinant cut and the diagonal
cocycle answer different questions. Preserve all requested comparisons.

In a `half-spin` phase sum the products of the two logarithms and
`factor` in turns before exponentiating. The [quotient pairing](spin-character-catalog.md)
uses orbit logarithms $q^j x-\mu/2$ with an extra $1/2$ on a negative
side and $j/2$ on the class side, reduced modulo one. A `residue`
denotes the actual digit and a `shift` denotes
$(d\bmod 2)/(2(sq^d-1))$. Apply the indicated rotation and Gauss
factors. For a vector extension the `spin` phase instead uses
$\mu=1/(q-1)$, $c=\mu/2$ and `a0`, `a1`, … from
`domain.nonlifting.returns` in order. Add $c$ to the specified class
start, adding $1/2$ for a negative return. A null index uses $1/4$
as its start. The power of the multiplier already cancels the scalar.

## Certified cancellations

`selector.simplify(selection, maximumTerms)` reads each sum from offset zero.
It throws if any branch continues past the bound (default 100,000 terms).
The result contains a reduced `value` and `certifiedZero`, true only when
every branch cancels. A false result leaves vanishing undecided. Exact
cyclotomic coefficients combine only for equal phases in the same branch.
The original expression and the specialization validators remain available.

For symplectic similitudes the reducer expands norms into conjugates and
uses $\rho^2=\mu$, $\rho^q=\pm\rho$ with the sign of the multiplier
square class. In particular $N_{2/1}(-\rho)$ reduces to $\mu$ on a
square class and $-\mu$ on a nonsquare class. For GSp₄ on the odd branch
$q\equiv1\pmod4$, row `(0 | ) +1[1,1]` gives zero on `square minus 4(11)`
and $q\theta_1(\mu)\omega(\mu)$ on `square minus 22(11)`.

## Paging

Each page accepts `{ offset, limit }`, initially zero and 32. A null
`nextOffset` ends the sequence. Pass the same pair and a page as the
second argument to `expression` to continue a long sum. Each branch has
its own end marker. Keep successive pages in order to reuse the running
torus iterator. Seeking backwards replays the sum.

Type A, symplectic, orthogonal and Spin selectors expand the expression
before paging its terms. This includes the odd-dimensional SO shortcut
and both cosets of the full rational half-spin groups. Use
`ordinaryCharacterSelector(group, { maximumTerms: 250000 })` to adjust
the default limit of 100,000 terms. A larger budget preserves the family
IDs, so a worker can retry the same selection. An insufficient budget
raises a range error before returning any part of the sum.

Load the exceptional catalogs in a worker. The first page of E₆ or E₇
constructs the corresponding native catalog. Further pages reuse it.
The Tits subgroup also needs the fixed parent restrictions at two.

E₈ opens one chamber at a time. Browsing its identity series uses
Springer labels and the Fourier order. Degree and centralizer fields
can be omitted from catalog pages. Asking for a value loads the needed
Green data and returns the degree. The first proper chamber also needs
the root-system incidence counts. These operations can be expensive
even for a one-item request.

## Remaining inputs

The [ordinary coverage matrix](ordinary-coverage.md) lists the native
routes for custom inputs. For a GSpin spectrum with a prescribed norm
and twist use `vectorSpinCharacterExpression` or
`faithfulGSpinCharacterExpression`. For a [general two-centre
embedding](spin-assembly.md#regular-embeddings) use
`regularSpinExpression` with the actual central lattice and marked
subgroup when needed. For a one-centre or two-centre paired datum,
[`spinExtensionPresentation`](faithful-spin.md#integral-changes-of-basis)
recovers the integral coordinate maps and a compatible central basis.
These native interfaces are available outside the named Spin quotients.

A rational comparison is part of the input whenever different
transports give different values. A raw matrix needs a primary
decomposition and its rational marks. To translate an external
table numbering, supply independent generator or class anchors.

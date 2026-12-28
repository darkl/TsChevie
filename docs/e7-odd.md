# Ordinary characters of E₇ in odd characteristic

Use `oddE7Catalog` to select the form and the residue of the field size
modulo twelve. Residues 3 and 9 cover the powers of three. The other four
residues cover odd fields of good characteristic. The catalog and the
coefficients of each expression are independent of the choice of a
particular field in the branch.

| `form`             | Group                                | Dual and class conditions               |
| ------------------ | ------------------------------------ | --------------------------------------- |
| `adjoint`          | Full adjoint group A                 | Trivial scalar character                |
| `simply-connected` | Simply connected group G             | Trivial similitude                      |
| `simple`           | Derived image P                      | Trivial similitude, even central weight |
| `regular`          | Connected-centre regular embedding C | Both scalar coordinates available       |

## An ordered comparison

```ts
import { oddE7Catalog } from 'tschevie';

const g = oddE7Catalog({ form: 'simply-connected', qMod12: 5 });
const row = g.characters.find(
  (r) =>
    r.domain.type === 'E6' &&
    r.domain.centralizer.phi[0] === 0 &&
    r.label === 'χ3' &&
    r.constituent === 1,
)!;
const c = g.columns.find((c) => c.regularSix && c.cubic === 0)!;
const value = row.expression(c);
const terms = Array.from(value.terms);
const exact = value.specialize(5); // −42 + 40√5
```

The first lift has the positive 3A₁ seed. Passing `{ lift: 1 }` to
`expression` conjugates the class diagonally. Choosing `constituent: -1`
selects the second row. The two operations exchange the same two values.
Central translation has a separate scalar coordinate.

`oddE7Comparison` exposes the parent, folded projection, residual correction,
difference and both halves on the two supports of Theorem 9.1. The common
E₆ slots are 3, 6, 17, 18, 19, 28, 29, 30. Set `delta` to 1 for E₆ and
−1 for ²E₆. The default Gauss choice is √q for q ≡ 1 mod 4 and i√q
otherwise. Changing `gaussSign` exchanges the orientation throughout.

- On E₇(a₅), `order` is 1, 2 or 3 in the ordinary S₃ component.
  At the positive origin relative Weyl row 16 has positive normalized trace.
- On the regular order-six fibre, `cubic` counts powers from the inverse-stable
  origin. The generator is the order-three semisimple part in good
  characteristic. At three it is the regular unipotent element itself.
  The projection vanishes there, while the two cubic lines survive.

## Parameters and phases

`series` and `semisimple` describe the dual and class points projected to
the adjoint torus. The base in `centralizer`, the entire return and the
component action distinguish families with the same abstract type.
Coordinates are in turns. For a chart with numerator U and denominator d,
take the column U(1,k) / d modulo integers. Use integer k modulo the
columns of `relations`, impose the root and stabilizer exclusions and
identify orbits under `actions()`. The action can move a chart. The value
of `domain.multiplicity` counts projected orbits and
`domain.liftingMultiplicity` counts the ones of defect zero. These
polynomials may vanish at small fields.

For a character point x and a class point y choose integers b and m
modulo 2N, where N = q − 1. They represent the scalar coordinates
b/(2N) and m/(2N) of the regular embedding. Each exponent has the parity
of the sum of coordinates 2, 5 and 7 of (qF − I) times the corresponding
point in its own frame. `domain.defect(q, k, chart)` checks this bit.
Changing the chosen weight lift by a weight outside the root lattice
adds N to the corresponding scalar exponent.

For A require b divisible by N. For G and P require m divisible by N.
For P require b even. Quotient twists add 2k to b. The component
translating a lift by the central involution transports the connected
label from `indices` to `transported`. For G and P the catalog takes this
orbit and distinguishes the two halves exactly for invariant labels
on the disconnected locus. Sum `row.multiplicity` once per row.

Choose `characterChart` and `classChart` in the expression options.
Each term has a cyclotomic polynomial in √q and a phase matrix in turns.
Evaluate the phase on (1,b,k) and (1,m,j). With Cartan matrix K and
matched Weyl transport A the phase is

```text
xᵀ K⁻¹ (qD − I) A y + b m / (2N).
```

Use `polynomialValue(q, [b, ...k], [m, ...j])` for the coefficients with
phases evaluated, or `specialize` for the exact number. For a chart of
dimension zero an omitted tuple means exponent zero. For example, the
regular embedding's trivial connected row at b = 2 has value −1 on
the central class of m = 2 at q = 5. Specialization verifies both points
and the form conditions.

## Rational class families

Use `columns` to work in a chosen connected Jordan frame. Use `classes`
to enumerate rational families of the selected finite group. Each family
accounts for scalar fusion, transport of returning factors and the D₄
arm action. Sum `multiplicity` once per family, including each diagonal
lift. The product of `centralizerOrder` and `classSize` is the group order.

```ts
import { oddE7Catalog } from 'tschevie';

const a = oddE7Catalog({ form: 'adjoint', qMod12: 5 });
const family = a.classes.find((c) => c.column().coxeter === 1)!;
const row = a.characters.find((r) => r.domain.type === 'E7' && r.label === 'χ1')!;
const value = row.expression(family.column(), { lift: family.lift });
console.log(value.kind);
```

```text
irreducible
```

For C and G take admissible m in the interval from zero inclusive to
`scalarPeriod` times N exclusive. A translating component that fixes
the connected label halves the interval. On G it can simultaneously
exchange the diagonal lifts, so keep the chosen m when using `lift`.
For A and P the central scalar disappears. Take any admissible lift.

In P a translating component can fix a split connected column. On this
locus `family.translation` records the action at `family.origin`, with
0 for preservation and 1 for exchange of its two G-lifts.
`family.column()` returns the resolved representative. An optional bit
in `family.column(bit)` checks the calculation.

For two active triples the transporter exchanges the triples. The
product of their signs detects its action on the lifts. On the primitive
support use the central sign `primitiveSector`, equal to $\tau k$ with
$\tau=(-1)^{(q-1)/2}$ and $k$ the full quadratic mark. The tests agree
where both apply. See §8.3 of the odd E₇ paper for the proofs, including
the induction at partition $44$ of A₇.

For a rational transporter n returning zs to s and a comparison a of
the unipotent origins, §2 sends a Lang cocycle c to
`a⁻¹ n c n⁻¹ F(a)`. Compare its twisted conjugacy class with those of c
and zc in the component group upstairs. A permutation of simple roots
alone does not supply this comparison.

Multiplying the cocycle by s interchanges the two outcomes, since
n conjugates s to zs. This changes the quadratic sign or advances the
Coxeter mark by one. Thus one member of each adjacent pair contributes
two lifts and the other one. Read the relative sign for two active
triples on the resolved representative after translation.

## Marked inputs and current scope

| Calculation            | Scope                                                                                                                                                      |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Torus projection       | Every connected return, including cycle products, D₄ triality and E₆ returns. Select `projection: 'uniform'` explicitly.                                   |
| Ordinary parent values | All rows on the adjoint group and regular embedding, including the two cubic terms at three. The same formula gives the parent sum on both derived groups. |
| Quadratic induction    | All ten targets in §5, including exchanged factors, unitary returns and both D₄ arm orders.                                                                |
| Split restrictions     | Both ordered values on every marked class. Use `projection: 'parent'` for their sum and `projection: 'difference'` for their signed difference.            |

`coxeter` counts powers of the semisimple
component from the class meeting the rational Coxeter cell in **each**
adjoint coset. For the cubic systems use the element's own component
and the indicated inverse-stable origin. Ordinary unipotent marks follow
Lübeck's column order. `oddE7Green` includes both positive-rank Springer
blocks. Its faithful rows 18 and 7 on E₇(a₄) use ε′ and
(−1)^((q−1)/2) ε″ respectively. The common Gauss cube and the external
permutation sign are outside the displayed relative Green matrix.

### Ordering a split restriction

On the lifting locus `column.split` says whether the two diagonal
lifts are distinct. Use `lift: 0` for the positive one, `lift: 1`
for its diagonal conjugate. Changing m by q − 1 multiplies the value
by (−1)ᵇ. These two operations are independent. The default Gauss
choice is √q or i√q according to q modulo four. `gaussSign: -1`
reverses this choice throughout.

The translating dual involution singles out three orthogonal roots.
Fold the stabilizer along its action on the base. For each parabolic
average in §7 we divide by the subgroup order before reducing modulo
two. The calculation minimizes the row norm using integer units of
1/|B|, and verifies the column Gram matrix. The first nonzero entry is
positive in increasing order of folded centralizer size, breaking ties
by breadth-first traversal of the folded simple generators in local
node order. The eight E₆ labels instead use the projector and Coxeter
sign in (19). On the two comparison fibres `oddE7Comparison` includes
both terms of the difference.

For mixed classes `column.triples` lists the rational inducing Levis
with active quadratic local systems, in lexicographic node order.
The positive lift uses the positive local coordinates below on the
first triple, with inducing origin in the ambient positive finite orbit
of §6. For **two** active triples the column gives `tripleComparison`,
equal to 1 for equal signs and −1 for opposite signs. This compares
two transports of the same element. It stays fixed under diagonal
conjugation.
An inactive factor contributes its ordinary Green value. Each fixed
double coset uses its own torus character and permutation sign.

### Two active triples

Let $k$ be `column.quadratic`, the [full quadratic mark](#the-quadratic-mark)
including the transported D₄ scalar. Write $\tau=(-1)^{(q-1)/2}$. For
two individually stable active triples the relative sign is

| Target and vector partition | `column.tripleComparison` |
| --------------------------- | ------------------------- |
| D₄ on 53, D₆ on 93 or 5322  | $k$                       |
| All other double supports   | $\tau k$                  |

In particular the Coxeter exponent enters through $k$, which also
includes the based permutation sign. No further input is needed for
the folded sum. This rule leaves the [primitive fourth-order
transports](#primitive-order-four-differences) separate.

To see the sign, the two triples share one root. The other two pairs
act on orthogonal four-spaces in the split Spin₁₂ perpendicular to it.
At a regular projection their three-chain determinant signs multiply
to the relative triple sign. The primitive plane of the quartet in D₄
has Witt sign $\tau$ times that product. For other unipotent arguments
compare each open system with its regular value. The A factors cancel
in pairs, including unitary returns. On D₄ or D₆ the two half-spin
ratios multiply to the change of determinant sign on the shorter odd
chain of length $e$. The vector ratio cancels this change and leaves
$\tau^{(e-1)/2}$. Thus the prefactor there is $\tau^{(e+1)/2}$.
See [Theorem 6.3 of the odd E₇ manuscript](https://github.com/darkl/TsChevie/blob/414ad5b3804ab4b3cffce2e0e83b31b3f145a466/papers/exceptional/e7-odd/two-triples.tex)
for the proof and the comparison
under relative Weyl twists.

The [ordinary selector](ordinary-selection.md#odd-e₇-and-fused-classes)
can check this sign against two supplied classical transports. The
reference for each system is the positive open column in its own
Green product, with the inducing regular element in the positive
finite orbit of §6. Both images must represent the same element.
In particular, taking the first column of two unrelated tables does
not establish compatibility. The shared diagonal translation of the
images reverses the two signs together, leaving their product fixed.

For a rational adjoint transporter, the central obstruction to lifting
acts on the open system by its inducing character. This follows by
equivariance on the inducing orbit and commutation with induction.
It can be evaluated on the adjoint torus since the simply connected
image acts trivially. In a split torus frame the character is the
product of the quadratic signs on the selected simple roots. A cycle
of components contributes one character on the return. Equivalently
one evaluates the character on the product of the conjugate factors
over a cycle. The Weyl permutation sign is already in the Green
formula. This gives the following matrix tests.

- On the even type A blocks the central character is the quadratic
  determinant, on the norm-one determinant group for a unitary
  return. It kills scalar changes because the dimension is even.
- On a split D component use fork-first simple nodes. On the first
  maximal space let the torus entries be $t_1,\ldots,t_n$, with
  complementary entries $\mu/t_i$. The first fork has root
  $t_{n-1}t_n/\mu$, the second $t_{n-1}/t_n$. The vector system uses
  both, giving $\kappa(\mu)$. The primitive forms on simple odd
  Jordan chains scale by this sign. An alternating set of nodes
  contributes $\kappa(\prod t_i)$, times $\kappa(\mu)$ if the
  first fork is present (`sumFork`). Since $n$ is even the first
  factor is the spinor sign after dividing out the similitude that
  scales the first maximal space by $\mu$.
- On regular active factors one may use the actual rank-one
  projections. The split parabolic projection is the inducing trace
  of [§6](https://github.com/darkl/TsChevie/blob/e3e88dd305fe28e5d05a5f49e1f37df107e47a14/papers/exceptional/e7-odd/differences.tex). Each plane
  contributes the determinant sign of its two-chain comparison. On
  a nonregular active factor use the open reference itself.

### Primitive order-four differences

The folded projection vanishes for A₅ partition 321, A₇ partitions 32111
and 521 and the E₆ labels χ22 and χ23. On the simply connected group
and its simple image, `projection: 'difference'` returns the chosen
constituent minus its partner. Omit `projection` for the individual
value. Off the following support these five differences vanish.

| Connected factors and partitions       | `column.halfSpin`         | Rational positions                                                      |
| -------------------------------------- | ------------------------- | ----------------------------------------------------------------------- |
| Two regular A₃ factors (type 15)       | `lifting` or `nonlifting` | Both orientations of the perpendicular line, with the prescribed return |
| Two regular A₃ factors and A₁ (type 4) | `lifting`                 | The same Spin reference for both tori in A₁                             |
| A₇ with partition 8 or 44 (type 5)     | `both`                    | The two four-blocks can be fixed or exchanged                           |

On the lifting locus the selector returns `primitiveSector` and
`primitiveSigns`. The sector is $\omega=\tau k$, with $k$ the full
quadratic mark. A row in the other sector has zero difference.
Read the signs at the first diagonal lift, before the scalar
translation, central-line phase and Green factors. Passing
`lift: 1` negates all of them.

- On the regular type 4 product take the first triple positive.
  For each sector choose the common staircase ordering positive
  at the first Coxeter index in that sector. The resulting lifting
  signs at indices 0, 1, 2, 3 are $+,+,-,-$. A step of two preserves
  the triple and negates both primitive characters.
- On the other supports there is no active triple. Choose the
  first lift positive at the lifting position if present, otherwise
  at the only nonlifting position.
- On A₇ the two positions are in the same finite orbit. The connected
  block interchange has trace 8 on the 56 minuscule weights. This
  distinguishes the lift with the nonsquare rotation translate in
  the classical comparison. The two signs are therefore $+,-$ on
  both 8 and 44. The sign of the Green multiplier is separate.

The proofs and the rotation calculation are in
[§§8.3–8.4 of the odd E₇ paper](https://github.com/darkl/TsChevie/blob/decc902d38dd3db531cb812b0c5fc0a3bae764ac/papers/exceptional/e7-odd/odd7.pdf#page=24).
Geck's Table 7 distinguishes the powers of the Coxeter
mark. Its entries are identical on the two diagonal lifts at each
power. Aligning an independently ordered staircase frame therefore
requires a reference in that frame.

To check such a comparison, supply `halfSpin` with either or both
applicable positions. Use the [half-spin convention](half-spin.md#one-multiplicity-suffices)
and one reference for the entire sector. In `lifting` give the common
primitive sign on each (5,1) space as `positive` and `negative`.
Their product must be $\omega$. In `nonlifting` give `primitive` over
the quadratic extension, which must be $-\omega$. In each supplied
position give the proper conjugator sign `spinor` and the kernel
translate `lift` (1 or −1). The latter can be omitted if $\omega=1$.

Set `halfSpin.referenceSign` to the sign in that frame at the positive
Coxeter reference of the sector, defaulting to 1 for an aligned frame.
Multiply this by `spinor`, by $\omega$ for a negative kernel translate
and, for a lifting position, by `positive`. The result must equal the
listed local sign. These inputs only check the chosen first lift.

For example, in the simple group at three the sector of a descending
row is positive, so its regular difference can contribute only at odd
Coxeter indices.

```ts
import { oddE7Catalog } from 'tschevie';

const p = oddE7Catalog({ form: 'simple', qMod12: 3 });
const r = p.characters.find((r) => r.label === '32111' && r.constituent === 1)!;
const column = p.columns.find((c) => c.coxeter === 1)!;
console.log(r.expression(column, { projection: 'difference' }).specialize(3).toBigInt());
```

```text
54n
```

#### Recovering a column and lift

Use `oddE7PrimitiveClass(domain, input)` when the transports describe
the **actual** lift before scalar translation. Choose a class domain
on the lifting locus and give at least one full `lifting` or
`nonlifting` observation in the notation above. The domain fixes the
embedded factors and their Frobenius return. Use `partition` equal to
`'8'` or `'44'` on A₇ and `'2'` or `'11'` for the extra A₁. Omit it on
A₃+A₃. Each A₃ must be regular.

Supply `reference: 1` for the catalog frame or the alignment sign for
another frame. The function can compute the latter from a `reference`
object containing `coxeter`, `firstTriple` and `lifting` at a known
regular type 4 product in the same field and sector. If its index is
$j$, its first open triple sign is $t_I$ and its local lifting sign
in that frame is $L$, the alignment sign is
$(-1)^{\lfloor j/2\rfloor}t_I L$. The result returns it as
`referenceSign` for reuse.

On a regular A₁ product the observed local sign and sector leave two
possibilities. Give either the actual `coxeter` or `firstTriple` to
distinguish them. Supplying both checks their consistency. The result
provides `column` and `lift` for `row.expression(column, { lift })`.
Keep the torus coordinates and scalar of the original semisimple lift.

```ts
import { oddE7Catalog, oddE7PrimitiveClass } from 'tschevie';

const g = oddE7Catalog({ form: 'simply-connected', qMod12: 5 });
const d = g.semisimple.find((x) => x.type === 'A7')!;
const hit = oddE7PrimitiveClass(d, {
  partition: '44',
  reference: 1,
  nonlifting: { primitive: -1, spinor: 1 },
});
console.log(hit.column.label, hit.lift);
```

```text
44+ 1
```

#### The two line returns

Write τ = (−1)^((q−1)/2), η for the sign of the A₅ return and δ for the
return on the root β perpendicular to D₆. In the catalog charts all
five selected simple roots vanish exactly. In the adapted frame of
[§8.2](https://github.com/darkl/TsChevie/blob/e3e88dd305fe28e5d05a5f49e1f37df107e47a14/papers/exceptional/e7-odd/half.tex)
the six coordinates thus coincide before reduction. Their common value
is an odd quarter, so the point differs from (1/4)⁶ by a multiple of
the half-sum in X₀. This gives quotient 0, positive end and positive
dual lift. The vector-kernel sign ω = τη must equal the product of the
lifting signs or the negative of the nonlifting sign.

The staircase (321) has reference difference 2ξq³, with ξ = 1 for
ω = 1 and ξ = i otherwise. The nonlifting rotation test gives the
same sign on both lifts of the field residue modulo eight. For a
matched target line β′ the twist in turns is
`(δq − 1) β(x) β′(y) / 2`, in addition to the scalar pairing.
The two primitive characters of the cyclic component have the same
Green multiplier. Fourier inversion therefore uses the staircase
difference at the transported mark directly. In type 4 the multiplier
is 1 or 1 + δq for regular or trivial A₁. In type 5 it is δ on 8
and δq³(1 + δq) on 44, including the block interchange sign.

#### Eigenspace ordering

Let Jδ denote this induction. The A₅ row uses the prescribed return.
Orient the other pairs positively on J₊. The combinations (J₊ + J₋)/2
give 32111 and χ22, and (J₊ − J₋)/2 give 521 and χ23.

Here is a way to verify the assignment. Take s of order four in type 4
and u regular in all three factors as in §8.2. In D₆ the two six-spaces
have partition (5,1), so the doubled partition is 5511. The two
multiplicity planes have Witt sign τω = η. The corresponding ambient
class is A₄+A₁, from doubling (5,1) in the linear Levi and adjoining
the regular A₁. For the parent traces at u, su, s²u and s⁻¹u one obtains

| Probe | u    | su  | s²u  | s⁻¹u |
| ----- | ---- | --- | ---- | ---- |
| 32111 | 2q¹¹ | 0   | 2ηq⁴ | 0    |
| χ23   | 0    | 0   | 0    | 0    |

These identities can be checked by summing the torus traces over the
72 and 56 points of the lifted dual orbits, respectively, with the
ordinary Green columns at A₄+A₁ and at (5511,2) in D₆A₁. The opposite
A₄+A₁ mark gives zero at 32111 and would fail divisibility by four.
Both inductions have traces (0, 2ξq³, 0, 2ωξq³) on the common lifting
reference. In the ξ-eigenspace of s, eight times the trace of u on a
constituent is the parent numerator χ(u) + ωχ(s²u), plus 4q³ for the
sum or zero for the difference. The parent numerators are 4 and 0
modulo eight. Integrality selects the sum for 32111 and the difference
for χ23. Orthogonality gives the partners.

### The quadratic mark

The embedded simple roots select the four mutually orthogonal nodes
whose half-sum belongs to the E₇ root lattice. Their saturation is D₄.
On the three perpendicular root lines the stabilizer of the oriented
frame is precisely its Weyl group. Thus the 48 signed permutations
of the lines account for the positions in §5. Divide on the target
side by the relative reflections. Each omitted node either commutes
with the quartet or exchanges two nodes through an A₃. The latter
reflections give Bonnafé’s minus sign. This procedure retains the
transporter in the weight pairing, even for two equal torus types.

The column sign `quadratic` includes the sign of the D₄ almost
character at the transported regular product, divided by q².
Use the finite orbit in §4 of the paper to compare inducing origins.
On 3311 in D₄ its positive mark is (11), as in the
[odd E₆ calculations](https://github.com/darkl/TsChevie/blob/e3e88dd305fe28e5d05a5f49e1f37df107e47a14/papers/exceptional/e6-odd/checks.tex).
On the target multiply by the open local-system mark in the following
coordinates. Changing the rational class by the nontrivial component
negates the product.

- On a cycle of length a with partition 2λ use the compressed column
  `q^{a n(λ)} Q_w^λ(τqᵃ)`, with n(λ) = Σ (i−1)λᵢ. Here w permutes the
  blocks on first return, including reversal for a unitary chain, and
  τ is −1 on a unitary return. This defines the positive column by
  the Ennola substitution. Conversion from a pinned representative
  includes the unitary comparison of Lübeck–Shoji, Theorem 2.19.
  An extra perpendicular A₁ uses the ordinary Green function.
- The split D₄ and D₆ factors use the faithful half-spin Springer
  series with active nodes (1,3) and (0,3,5) respectively, with the
  forks numbered 0 and 1. In twisted D₄ the two active arms are
  exchanged. Use the vector series of SO₈⁻ on (0,1). In each case
  take the first local mark and remove the inducing half-power for
  every active node. The common q² enters once, in the D₄ value.

### Comparing the inducing origins

Here is why one sign suffices for all the returns in a fixed target.
Consider the action of automorphisms of D₄ fixing the product v
on the torus of the reductive quotient of its centralizer.
In the orthogonal model 3311 this torus has dimension two and the
nonidentity inner component acts by simultaneous inversion, from
S(O₂ × O₂). The component group of the automorphism stabilizer is
a central extension of S₃ by this involution. It splits. The lifts
of a three-cycle contain a unique element of order three. A diagram
transposition has a lift of order two fixing a regular product in
the A₂ on the two fixed nodes. This product also has partition 3311
on the eight-space, so one can conjugate to v. The involution
inverts the order-three lift.

Take v split on 3311. The torus just described is split. The
order-three lift acts with eigenvalues the primitive cube roots,
as is also seen from the two triality centralizer factors
q² + q + 1 and q² − q + 1. Hence this action of S₃ × C₂ on the
torus is faithful and split Frobenius acts trivially on components.
The (11) mark selects the first of those two factors in triality,
so its sign is positive on the order-three lift. Above a transposition
the two signs are opposite. Consequently the sign on a twisted
product is a character of S₃ × C₂. Indeed its restriction to the
inner C₂ is nontrivial and its remaining choice is a sign on S₃.
Lang’s theorem on the identity component makes the sign depend
only on that component conjugacy class.

For an orthogonal relative generator a lift centralizes D₄. For a
block exchange choose the lift centralizing v in the connected
centralizer on the A₃ enlargement. Its action on D₄ has positive
sign as well. To see this, saturate the enlargement in the ambient
group, giving a split D₅. At the regular partition the two D₅
induction values have opposite signs by the odd E₆ involution
theorem and its D₅ check (index 1). The normalized regular Green
factors already have opposite signs by §4. Thus the two transported
D₄ scalars agree. This tests the lift in the split frame, where
the pair of rational positions has returns 1 and the transposition.
By the character property the same comparison holds after any
based return. Products of these lifts therefore preserve the
scalar. They give precisely the finite-orbit origins of §4.

Finally on the order-four fibre the Coxeter cell determines the
remaining common sign. In the Hecke sum of §3 the coefficients
of almost rows 61, 64, 68, 70 are −q², q³, −q⁴, q⁵, respectively.
These follow by applying the Fourier matrix to the Coxeter traces
`χ(c) q^{7(1+χ(s)/χ(1))/2}`, with s a simple reflection (take the
eighteenth power, the full twist, and specialize at one).
The other six quadratic coefficients vanish. Averaging over the
three relative reflections with the block sign leaves only row
70 among these four. Its character is the permutation sign on
the three lines, equivalently on the quartet since S₄ → S₃ has
even kernel. The contribution is therefore q⁷ times the based
permutation sign times `quadratic`. The Fourier coefficient of
(−1)ʲ in the Coxeter sum is q⁷ by §3. This fixes `quadratic` as
the based sign times (−1)ʲ in both cosets.

## Sources and checks

See the [odd E₇ paper and handoff](https://github.com/darkl/TsChevie/tree/decc902d38dd3db531cb812b0c5fc0a3bae764ac/papers/exceptional/e7-odd)
for the normalization, the Coxeter convention of Geck and Hetz and the
Lübeck–Shoji comparison. The implementation uses Springer correspondence
data from [CHEVIE](https://github.com/jmichel7/Chevie.jl/blob/main/src/tbl/weyle7.jl)
and calculates the Green matrices by factorization. At the order-four
Coxeter marks the four ordered ordinary rows on the cover are checked
against [Geck, Table 7 and Proposition 6.5](https://pnp.mathematik.uni-stuttgart.de/idsr/idsr1/geckmf/PAMQ-21-1-a6-GECK.pdf#page=34).
The [characteristic-two comparison](https://arxiv.org/pdf/2003.04757#page=17)
uses Hetz §5.11 on regular unipotents.

The tests compare every coefficient and class length in Lübeck's
[good characteristic](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE7good.g)
and [characteristic three](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE7char3.g)
files. They compare all six odd branches of each of the
[adjoint, simply connected and simple degree lists](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en#E7ad)
after aggregating equal degree polynomials. Counts and squared-degree sums
also cover the regular embedding. The class tests compare the polynomials
of §10 and sum the class sizes with multiplicity in all four groups. These checks and individual entry tests
do not constitute a comparison against a full ordinary character table.

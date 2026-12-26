# Outer orthogonal class families in characteristic two

`evenOrthogonalOuterClassTypes` describes Dickson-odd classes over all
powers of two. Start with the SO vector datum for O or GO, or the
adjoint datum for PGO. Both Witt forms use the same primary and mark
conventions. Supply a marked profile to `classInfo`, or iterate
`classTypes` to see the families in a given rank.

## From a family to a value

In $\mathrm{PGO}_4^-(q)$ take one nontrivial norm-one pair and a
symmetry on the remaining plane. The trace of the pair has degree one,
and the complementary plane is split. There are $q/2$ such classes.
For the indicated extension the two terms are
$-\xi(x_1)-\xi(x_1^{-1})$. Only the last calculation needs a field size.

```ts
import { evenOrthogonalOuterClassTypes, Rational, rootdatum } from 'tschevie';

const classes = evenOrthogonalOuterClassTypes(rootdatum('pso-', 4), 'PGO');
const family = classes.classInfo({
  primary: [{ degree: 1, sign: -1, partition: [1] }],
  fixed: 'reflection',
});
const value = classes.expression(
  {
    characteristic: 2,
    factors: [{ degree: 1, sign: -1, partition: [1], character: 'xi' }],
    residual: { rank: 1, form: 'split', characterIndex: 0 },
  },
  family.profile,
  1,
);
console.log(String(classes.classCountFormula), String(family.classMultiplicity));
console.log(family.fixedForm, String(family.centralizerOrderPolynomial));
console.log(value.terms.map((term) => String(term.coefficient)).join(', '));
const point = { fieldSize: 2, eigenvalues: { x1: new Rational(1, 3) }, character: [1] };
console.log(String(value.specialize(point).value));
```

```text
q + 1 (q)/2
split 2q + 2
-1, -1
1
```

Use `1`, `-1` or `'induced'` as in the
[ordinary outer evaluator](outer-orthogonal-traces.md#ordered-extensions-in-characteristic-two).
The catalog accepts either `family.profile` to create fresh coordinates
or `family.parameter` to retain the chosen ones. The latter also works
with the [individual torus traces](outer-orthogonal-traces.md#signed-outer-tori-on-mixed-classes)
on the vector datum `classes.specialOrthogonal`.

## Reading a Jordan class

Each entry of `primary` stands for a distinct Frobenius orbit of a
nonzero trace $y=x+x^{-1}$. Its degree $d$ and the splitting sign of
$X^2-yX+1$ specify a GL or unitary factor over $q^d$. A partition
$\lambda$ occupies rank $d|\lambda|$. Each unitary factor contributes
$(-1)^{|\lambda|}$ to the Witt sign. This determines the form of the
remaining 1-primary, which has positive rank because the Dickson
invariant is odd.

- With actual orthogonal summands, pass `fixed` as in the
  [Springer catalog](outer-orthogonal-traces.md#principal-green-values).
  The shorthands `'reflection'` and `'regular'` select $[2,1^{2m-2}]$
  and $[2m]$ in the local rank $m$.
- With intrinsic marks, pass `partition`, `epsilonZeroParts` and
  `componentCoordinates` under `fixed`. The partition has an odd
  number of parts. Odd parts occur with even multiplicity, as does
  each even size selected for epsilon zero. The coordinates are in the
  common split frame, in the basis $s_i+s_{\mathrm{last}}$ of the
  ordered `componentBlocks`. Transport to the actual form happens
  before the evaluator uses the summands.
- With a partition alone, `refinements` lists the possible epsilon
  functions and rational marks. Supplying `epsilonZeroParts` fixes
  the geometric support. An empty list makes all even sizes active.

For example, size four links two and six when it is active. Removing
it separates two component generators and leaves one rational bit.

```ts
import { evenOrthogonalOuterClassTypes, rootdatum } from 'tschevie';

const classes = evenOrthogonalOuterClassTypes(rootdatum('so-', 20));
const primary = [{ degree: 1, sign: -1, partition: [1] }] as const;
const partition = [6, 4, 4, 2, 2];
const choices = classes.refinements({ primary, fixed: { partition } });
console.log([...choices].length);
const pair = classes.refinements({ primary, fixed: { partition, epsilonZeroParts: [4] } });
for (const family of pair) {
  const recovered = classes.recognize(family.parameter);
  console.log(
    recovered.fixedForm,
    recovered.localClass.componentClass,
    recovered.name === family.name,
  );
}
```

```text
5
split 0 true
split 1 true
```

`recognize` reads marked Jordan data. It combines symbolically identical
Frobenius and reciprocal orbits by direct sum, then sorts the profile.
It retains the representative variables in `parameter` and gives their
trace keys in `traceOrbits`. The family name identifies the decorations
and rational mark. Different polynomials in the same pool can give
different classes with that name. `localClass` looks up the native
Springer label of the 1-primary on demand. Extracting these data from
a matrix and matching external table numbers are separate steps.

## Scalar coordinates and existence

Over every finite field of characteristic two the square map is bijective.
For $g\in\mathrm{GO}$ the multiplier $\mu$ determines $c^2=\mu$ uniquely,
so $g=c h$ with $h\in\mathrm O$. This gives a direct product with
$\mathbb F_q^\times$. Dividing by the scalars identifies PGO with O.
All eigenvalues in the catalog refer to $h$. Every PGO class has
`scalarFiber` equal to $q-1$ GO classes. Centralizer orders and class
multiplicities both acquire that factor in GO, leaving class sizes unchanged.

| Target          | Datum           | Arguments to `expression`                                             |
| --------------- | --------------- | --------------------------------------------------------------------- |
| `'O'` (default) | `so` or `so-`   | SO character, profile or isometry, extension                          |
| `'GO'`          | `so` or `so-`   | `{ orthogonal, extension, scalarCharacter }`, profile or GO parameter |
| `'PGO'`         | `pso` or `pso-` | Same as O in the certified vector fork                                |

On a plane use GL₁ or U₁ as the vector datum. The adjoint D chart
starts in dimension four. A GO profile introduces the multiplier
`mu`. For a supplied GO parameter give `orthogonal` and `multiplier`.
The [scalar character](orthogonal-similitudes.md) is evaluated on $c$.
Any additional `scalarRoot` coordinate must satisfy its square relation.

`conditions` records characteristic two and one capacity inequality for
each occupied pool. For $k$ distinct traces from a pool of size $M$,
the factor in `classMultiplicity` is the falling factorial
$M(M-1)\cdots(M-k+1)$ divided by the factorials of the multiplicities
of equal decorations. Thus two identical split degree-one decorations
give $(q-2)(q-4)/8$ in O. `classExists(q)` checks this family condition.
`validateRepresentative` also checks actual field degrees, norms,
orbit separation and scalar relations. Use `specialize(q)` on the catalog
to stream the nonempty families and their finite counts.

## Counting and centralizers

The following coefficient gives `classCountFormula` for either form of O
and PGO in dimension $2n$.

$$
[t^n]\;\frac{\sum_{d>0\;\mathrm{odd}}t^{d^2}}
{\prod_{j\ge 1}(1-t^j)(1-qt^j)}.
$$

For the fixed primary, the [Springer series](outer-orthogonal-traces.md#principal-green-values)
of defect $d$ has bipartitions of rank $m-d^2$. On each support the
binary component group has as many characters as elements, so counting
the local systems counts the rational classes. This gives the numerator
times $\prod_j(1-t^j)^{-2}$. For each Jordan part size $j$ on the other
primaries, the multiplicities of the irreducible trace polynomials
specify a monic polynomial with nonzero constant term by unique
factorization. Both splitting signs together include each such irreducible
once. There are $q^r-q^{r-1}$ monic polynomials of positive degree $r$
with nonzero constant term, giving $(1-t^j)/(1-qt^j)$. Multiplication
gives the displayed coefficient.

For `centralizerOrderPolynomial`, multiply the usual GL and unitary
centralizers by the full orthogonal
centralizer on the 1-primary.
[Fulman–Saxl–Tiep, Theorem 2.5(ii) and (7)](https://arxiv.org/abs/1004.2678)
give the rational signs and reductive factors. At each active even
size leave one or two cyclic blocks according to parity, grouping
the remaining equal blocks in pairs. At all other sizes pair every
block. For $a>0$ pairs use $\mathrm{Sp}_{2a}$, except that an isolated
odd size has $\mathrm{SO}_{2a}$ of its actual marked form. Include
one factor two per component block, counting the disconnected factors
exactly once. The power of $q$ for the unipotent radical is the
centralizer dimension in
[De Franceschi–Liebeck–O’Brien, (5.2.2)](https://arxiv.org/abs/2401.07557)
minus the sum of the reductive dimensions. Dividing the full group
order by this centralizer gives `classSizePolynomial`.

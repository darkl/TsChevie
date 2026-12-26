# Full orthogonal class families in characteristic two

`evenOrthogonalFullClassTypes` covers both Dickson components of O,
GO and PGO in either Witt form over every field of characteristic two.
Use `classInfo` for a single family, `classTypes` to iterate the families,
or `classCountFormula` for their total number of rational classes as a
polynomial in $q$. Only specialization requires a field size.

## Connected classes and fusion

In split dimension four, an isometry interchanges the two factors of
SO. A unipotent element supported on either factor represents the same
O class. The character induced from Steinberg on the first factor and
the trivial character on the second has value $q$ on this class and
vanishes on the outer component.

```ts
import { evenOrthogonalFullClassTypes, rootdatum } from 'tschevie';

const classes = evenOrthogonalFullClassTypes(rootdatum('so', 4));
const axis = classes.classInfo({
  primary: [],
  plusOne: { rank: 2, form: 'split', unipotentLabel: '11,2' },
});
const row = { characteristic: 2, factors: [], residual: { rank: 2, characterIndex: 1 } } as const;
const inside = classes.expression(row, axis.profile, 'induced');
const outside = classes.expression(row, { primary: [], fixed: 'reflection' }, 'induced');
console.log(axis.connectedClasses.map((c) => c.plusOne?.unipotentLabel).join(' / '));
console.log(axis.centralizerIndex, String(inside.terms[0].coefficient), outside.terms.length);
console.log(String(classes.classCount(2)));
```

```text
11,2 / 2,11
1 q 0
9
```

- On `component: 'connected'`, use an SO profile with `primary` and,
  when present, the native `plusOne` mark. The full catalog retains the
  selected representative in `parameter`. Its `connectedClasses` list
  contains the one or two SO families in the full orbit, in orientation
  order. Either choice gives the same full family `name` and multiplicity.
  Without a 1-primary the default orientation is `'even'`.
- On `component: 'outer'`, use `primary` and `fixed` as below. The
  subcatalogs `classes.connected` and `classes.outer` give direct access
  to the SO families before fusion and to the Dickson-odd families.
- For an invariant SO row the two extensions agree on SO and have
  opposite traces outside it. For an exchanged pair, `'induced'` sums
  the two SO values on the connected component.

Fusion uses the native SO orbit and its rational mark. For example,
`62(11)` and `62(2)` in nonsplit dimension eight remain distinct, as
do `3311(11)` and `3311(2)`. See the
[twisted D normalization](even-twisted-d-normalization.md).

## From a family to a value

Use `evenOrthogonalOuterClassTypes` for the Dickson-odd component alone.
Both catalogs accept a profile or a marked parameter in `expression`.
A profile creates standard variable names. To keep the eigenvalue names
and scalar root of a supplied chart, pass `classes.recognize(chart).parameter`.
For an invariant row, the [extension matrix](outer-orthogonal-traces.md#reading-the-fourier-row)
gives the sign for connected induction.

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
remaining 1-primary. On the outer component it has positive rank
because the Dickson invariant is odd. Here are three ways to specify it.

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

The outer count $K_{\rm out}$, available as `classes.outer.classCountFormula`,
is the following coefficient for either form of O and PGO in dimension $2n$.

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
exactly once. When a connected label involves several component blocks
and an isolated odd factor, the native SO column supplies the order with
its individual rational signs. The power of $q$ for the unipotent radical is the
centralizer dimension in
[De Franceschi–Liebeck–O’Brien, (5.2.2)](https://arxiv.org/abs/2401.07557)
minus the sum of the reductive dimensions. Dividing the full group
order by this centralizer gives `classSizePolynomial`.

### Fusion and the total count

Write $H=\mathrm{SO}_{2n}^\eta(q)$ and $G=\mathrm O_{2n}^\eta(q)$,
with $\eta=1$ for the split form and $-1$ otherwise. On a class
contained in $H$, the number of $H$-classes is
$2/[C_G(x):C_H(x)]$. Thus `centralizerIndex` is two for a single
connected class and one for a pair. For $x$ outside $H$ it is always
two, since $x$ itself centralizes $x$. The $H$- and $G$-orbits outside
$H$ therefore agree. By the orbit-counting lemma their number is

$$
K_{\rm out}=\frac{1}{|H|}\sum_{h\in H}|C_G(h)\setminus C_H(h)|.
$$

The summand equals $|C_H(h)|$ exactly when the $H$-class of $h$ is
$G$-stable, and is zero otherwise. Each stable class therefore
contributes one. Let $S_n^\eta$ count the $G$-classes that split into
two $H$-classes. The full class count is $2K_{\rm out}+S_n^\eta$.

To compute $S_n^\eta$, the nonfixed primary centralizers are connected
and have trivial Dickson invariant. By
[Fulman–Saxl–Tiep, Theorem 2.5](https://arxiv.org/abs/1004.2678),
the splitting 1-primaries are exactly the sums of paired even blocks
$W(2j)$, including the empty sum. Their local form is split and their
series is $\prod_{j\ge1}(1-t^{2j})^{-1}$.

For the nonfixed primaries count the monics above both with and without
their Witt sign. At even Jordan sizes the sign is always positive. At
an odd size $j$, an irreducible trace polynomial $f$ with root $y$
contributes the sign $(-1)^{\operatorname{Tr}_{q/2}(f'(0)/f(0))}$.
Indeed, $X^2-yX+1$ splits over the trace field precisely when $1/y^2$
has zero absolute trace. This trace equals that of $1/y$, and the sum
of the conjugates of $1/y$ is $f'(0)/f(0)$ in characteristic two.
The logarithmic derivative makes the sign multiplicative. In degree
one the sum over nonzero constants is $-1$. In every higher degree the
sum vanishes by varying the linear coefficient with the nonzero constant
fixed. The signed factor at odd $j$ is therefore $1-t^j$.

Multiplying by the fixed series gives the unsigned and signed products,
respectively. Selecting the required Witt form yields

$$
2S_n^\eta=[t^n]\left(
\frac{\prod_{j\ {\rm odd}}(1-t^j)}{\prod_{j\ge1}(1-qt^j)}
+\eta\,\frac{\prod_{j\ {\rm odd}}(1-t^j)}{\prod_{j\ge1}(1-qt^{2j})}
\right).
$$

PGO has the same count. GO has $q-1$ times as many classes.
For example, the two full groups $\mathrm O_{12}^{\pm}(2)$ have
respectively 221 and 204 classes in the connected component, and 171
in the outer component in either form.

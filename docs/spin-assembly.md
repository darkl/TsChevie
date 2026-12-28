# From a marked spectrum to Spin character values

In odd characteristic, start with the decorated dual spectrum and the rational
Jordan class in its chosen frame. Build vector rows, faithful GSpin rows
and ordered Spin pairs on a residue class of fields. For fixed field phases,
`spinPacket` evaluates the same marked classes. On a `CyclotomicHalfPolynomial`
in $q^{1/2}$, use `toCanonical` to read exact coefficients and `evaluate` to
specialize the polynomial.

| Target                                             | Entry point                                                                              | Output                                                 |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Spin or GSpin with positive covering sign          | [`vectorSpinCharacterExpression`](#vector-restrictions-before-choosing-a-field)          | Formal SO restriction or GSpin norm twist              |
| Faithful GSpin with only GL and U returns          | [`faithfulGSpinCharacterExpression`](#faithful-gspin-rows-with-type-a-returns)           | Formal phases and polynomial coefficients              |
| Faithful GSpin with a quadratic return             | [`faithfulGSpinCharacterExpression`](#the-quadratic-return-in-faithful-gspin)            | One formal row with its source signs                   |
| Ordered Spin pairs for either covering sign        | [`signedSpinPacketExpression`](#signed-spin-packets-on-a-residue-class)                  | Formal signed differences and individual rows          |
| Ordered faithful Spin rows with a quadratic return | [`faithfulSpinPacketExpression`](#ordered-faithful-spin-packets-before-choosing-a-field) | Two or four formal rows on an odd residue class        |
| Ordered Spin rows with exchanged GL and U factors  | [`exchangedSpinPacketExpression`](#exchanged-linear-and-unitary-four-sets)               | Formal phases and individual constituents              |
| Standard general spin $J$                          | `generalSpinCharacter`                                                                   | One or two ordinary rows and the splitting test        |
| Spin, including the vector image $\Omega$          | `spinPacket`                                                                             | One, two or four individual values                     |
| Spin classes over a class in Ω                     | [`spinClassFibre`](#lifts-over-one-proper-vector-class)                                  | Marked representatives and stabilizer                  |
| Spin, Ω, PΩ and half-spin row families             | [`spinCharacterCatalog`](spin-character-catalog.md)                                      | Degrees, kernel conditions and diagonal orbits         |
| Spin and finite image classes                      | [`spinClassCatalog`](spin-class-catalog.md)                                              | Class sizes, multiplicities and marked representatives |
| Full rational half-spin classes                    | [`halfSpinFamilies` and `halfSpinClasses`](half-spin-classes.md)                         | Marked representatives and sizes on both cosets        |
| Finite PΩ and half-spin images                     | [`spinClassFusion`](spin-class-fusion.md)                                                | Central class orbits and centralizer orders            |
| Regular embedding with two central coordinates     | [`regularSpinExpression`](#regular-embeddings)                                           | One value with the prescribed central character        |
| Half-spin                                          | [Diagonal orbits and extensions](#diagonal-orbits-and-extensions)                        | An induced row or two extensions                       |

The spectrum determines which sum or pair to evaluate. The class marks
fix the signs at the chosen lift. In particular, `lift` selects a point
above the vector class, while `spinor` records the proper conjugator.
Keep both choices when combining an ordinary column and a signed difference.

## Vector restrictions before choosing a field

Start with an [odd-field SO character](orthogonal-character-values.md#coverage-of-supplied-labels-and-classes)
in dimension at least three. `vectorSpinCharacterExpression(source)` restricts
it to the spinor kernel Ω and pulls it back to Spin. For an individual
GSpin row, pass the Clifford norm $N$ of the point and a character name
as the second argument. Both maps have covering sign $+1$ and work in
either Witt form. The SO component and orientation marks stay on `source`.

In dimension three the split principal series has degree $q+1$. In the
model $\mathrm{GSpin}_3=\mathrm{GL}_2$, diagonal entries $A,B$ give $x=A/B$
and $N=AB$. The formula has two arguments $(x,N)$ and $(x^{-1},N)$,
each with coefficient one. The same SO family can give an irreducible
Spin restriction or a sum of two constituents.

```ts
import {
  orthogonalCharacterExpression,
  Rational,
  rootdatum,
  symbolicElement,
  vectorSpinCharacterExpression,
} from 'tschevie';

const source = orthogonalCharacterExpression(
  rootdatum('so', 3),
  { factors: [{ degree: 1, sign: 1, partition: [1], character: 'a' }] },
  {
    kind: 'odd-orthogonal',
    stratum: 'regular-cycles',
    minusOne: 'absent',
    cycles: [{ length: 1, sign: 1, element: symbolicElement('x', { fieldDegree: 1 }) }],
  },
);
const spin = vectorSpinCharacterExpression(source);
const general = vectorSpinCharacterExpression(source, {
  norm: symbolicElement('N', { fieldDegree: 1 }),
  normCharacter: 'nu',
});
console.log(spin.kind, general.kind, String(general.degree));
for (const k of [1, 2]) {
  const result = spin.specialize({
    fieldSize: 9,
    eigenvalues: { x: new Rational(1, 4) },
    character: [k],
  });
  console.log(result.kind, String(result.value));
}
const twisted = general.polynomialValue({
  fieldSize: 7,
  eigenvalues: { x: new Rational(1, 6), N: new Rational(1, 2) },
  character: [1, 1],
});
console.log(String(twisted.evaluate(7)));
```

```text
conditional individual q + 1
individual 0
pair-sum -2
-1
```

Read `terms`, `degree`, `conditions` and `characterConditions` before
specialization. Use `polynomialValue` to resolve just the phases and
signs. Use `specialize` for the exact value, the same polynomial and
the splitting test.

For GSpin the last entry of `character` is the exponent
$k$ modulo $q-1$ of the character on $N$. In the marked-point convention
below take `twist: k` and give `scalar` either half of the phase of $N$.
Thus a scalar $t$ contributes the exponent $2k$. On Spin set $N=1$.
The extra `normCondition` on the class is

$$
N^{(q-1)/2} = s \, \eta(-1)^b \prod_j x_j^{e_j}.
$$

Here $s$ is `sign`, $b$ is the bit `quadraticMinusOne` and
$\eta(-1)=(-1)^{(q-1)/2}$. The entries of `powers` specify the
[spinor norm](orthogonal-character-values.md#spinor-norm-twists)
on the remaining primaries. This test applies even if the class misses
every torus in the expansion.

For the restriction, `restriction.fixed` compares the two fixed labels.
If they agree, each free return $i$ of degree $d$ and sign $\delta$ must
have a partner $j$ of the same type and partition. With $m=q^d-\delta$
the test recorded in `restriction.orbits` is

$$
k_i + m/2 \equiv \pm q^a k_j \pmod m, \qquad 0\le a<d.
$$

When `excludeOrderFour` is set in type D, also exclude $2k_i\equiv m/2$
modulo $m$ to preserve the proper frame. The restriction splits exactly
when the fixed labels and all orbit tests agree. This is the quadratic
self-twist criterion of §34.1. A `conditional` restriction leaves the
residue tests open. `specialize` returns the resolved `kind` on the
requested group, `splits` on Spin and, for a split, the zero-based
`negationPermutation`. A split Spin value and its degree describe the **pair sum**. Use `spinConstituentDegree` for one degree and
[the marked packet](#individual-spin-rows) for ordered values.

## Faithful GSpin rows with type A returns

Use `faithfulGSpinCharacterExpression` when the dual multiplier is nonsquare
and the centralizer has only GL and U factors (Proposition 34.1). Supply the
SO vector datum, the return partitions and a marked `semisimple-cycles`
class. The vector class may include both fixed spaces, repeated primaries
and arbitrary compatible unipotent labels. In D, `character.orientation`
chooses the dual frame independently of `vector.orientation`. In B, keep
the actual connected label on the negative space. Exchanging the two labels
of a very even partition reverses the covering sign.

For example, the principal series of $\mathrm{GSpin}_3=\mathrm{GL}_2$ on
$\operatorname{diag}(X,1)$ has weights $k$ and $m-k$ before a determinant
twist. The vector projection records $X$ and the scalar satisfies $t^2=X$.

```ts
import { faithfulGSpinCharacterExpression, Rational, rootdatum, symbolicElement } from 'tschevie';

const x = symbolicElement('x', { fieldDegree: 1 });
const t = symbolicElement('t', { fieldDegree: 2 });
const row = faithfulGSpinCharacterExpression(
  rootdatum('so', 3),
  {
    factors: [{ degree: 1, sign: 1, partition: [1], character: 'k' }],
    multiplierCharacter: 'm',
    normCharacter: 'a',
  },
  {
    vector: {
      kind: 'odd-orthogonal',
      stratum: 'semisimple-cycles',
      cycles: [{ length: 1, sign: 1, multiplicity: 1, element: x }],
      plusOne: { rank: 0 },
    },
    scalar: t,
    lift: 1,
  },
);
console.log(row.terms.length);
const result = row.specialize({
  fieldSize: 5,
  eigenvalues: { x: new Rational(1, 4), t: new Rational(1, 8) },
  character: [1, 1, 0],
});
console.log(result.value.toString());
```

```text
2
Cyclotomic(4; 1, 1)
```

The entries of `characterCoordinates` are the primary residues $k_i$, the
multiplier residue $m$ and the optional norm exponent $a$. Use odd $q$ and
reduce $m$ to an **odd** integer in $[0,q-1)$ before taking halves. Write
$\mu=m/(q-1)$ in turns. For a degree-$d$ return of sign $\epsilon$ the dual
phase is

$$
y=\frac{k+\delta\mu}{q^d-\epsilon},\qquad
\delta=\frac{1-\epsilon}{2}.
$$

The coordinate's `multiplierPower` records the unitary shift $\delta=1$.
The $2d$ entries $q^j y,\mu-q^j y$ for $0\le j<d$ must be distinct modulo one,
and the lists for different primaries must be disjoint. These are the
`characterConditions`. In particular $2y=\mu$ is excluded, while
$2y=\mu+1/2$ is allowed. For a quadratic return $c^2=\mu$ in multiplicative
notation add [the return symbol](#the-quadratic-return-in-faithful-gspin).

Each `theta.powers` entry multiplies a residue indexed by `coordinate`,
a rational polynomial `exponent` and the phase of `argument` in $[0,1)$.
Sum in turns before reducing modulo one. For a torus cycle of length $L$
and sign $s$, let $b_j$ be the marked vector phases with inversion signs
applied **after** choosing representatives. The normalized dual logarithms
are $q^j y-\mu/2$ modulo one since $m$ is odd. In the pairing with
$qF-1$ the $y$ terms telescope. The cycle contributes

$$
(sq^L-1)y\,b_{L-1}
-\frac{m}{2}\sum_{j=0}^{L-1} b_j
+\frac{1-s}{2}q\mu\,b_{L-1}.
$$

The scalar adds $(m+2a)\log(t)$ in turns. Its square must be rational
and satisfy `normCondition`. Changing $t$ to $-t$ and reversing `lift`
leaves the value unchanged. Omit `scalar` for a Spin point.
`polynomialValue` resolves only the phases. `specialize` also returns the
degree, the exact value and the restriction test `splits`. On Spin a split
row still gives the sum of the two constituents.

## The quadratic return in faithful GSpin

Suppose the dual multiplier is nonsquare and its two square roots occur
in the spectrum. Frobenius interchanges these roots. Their common multiplicity
is $2r$, and the corresponding factor is defined over $\mathbb F_{q^2}$.
Pass its two increasing beta sets as `symbol` and keep all other returns in
`factors`, including those with square equal to the negative multiplier.
A rank-$r$ symbol uses $2r$ of the ambient vector rank. The remaining factors
use $\sum_i d_i |\lambda_i|$.

- In B the symbol has odd defect and gives one GSpin row.
- In D the symbol has even defect $d$. Its Witt sign $\delta=(-1)^{d/2}$
  times $\prod_i\epsilon_i^{|\lambda_i|}$ must equal the ambient sign.
  Equal rows give one character. For unequal rows choose `constituent: '+'`
  or `'-'` for $S_+$ or $S_-$ in the largest-single convention of §33.
  This choice is independent of the dual frame `orientation` and the class lift.

For example, the nonsplit six-dimensional group has a quadratic return
of negative sign and a linear line. On the indicated connected column the
two ordinary polynomials are $(-1-q)/2$ and $(-1+q)/2$.

```ts
import { faithfulGSpinCharacterExpression, rootdatum } from 'tschevie';

const row = faithfulGSpinCharacterExpression(
  rootdatum('so-', 6),
  {
    symbol: [[0, 1], []],
    constituent: '+',
    factors: [{ degree: 1, sign: 1, partition: [1], character: 'k' }],
    multiplierCharacter: 'm',
  },
  {
    vector: {
      kind: 'even-orthogonal',
      stratum: 'semisimple-cycles',
      cycles: [],
      orientation: 'unique',
      plusOne: { rank: 3, form: 'nonsplit', unipotentLabel: '4(11)' },
    },
    lift: 1,
  },
);
console.log(row.terms[0].coefficient.toString());
const result = row.specialize({ fieldSize: 3, character: [1, 1], eigenvalues: {} });
console.log(result.value.toBigInt());
console.log(result.splits);
```

```text
(-q - 1)/2
-2n
true
```

Use the native connected labels for the fixed spaces. The vector class
and its marks follow the same conventions as for [type A returns](#faithful-gspin-rows-with-type-a-returns).
On Spin, a split value is a pair sum. Ordering its two members requires
the [signed difference](#ordered-faithful-spin-packets-before-choosing-a-field).

### Reading the return phases

A return cycle over $q^2$ doubles its length in the ambient torus.
The normalized dual logarithms alternate between $0$ and $1/2$.
The negative doubled cycle in D starts at $1/2$. The entries in
`theta.powers` pair these halves with the integer edges $q b_{j-1}-b_j$
of the marked torus, including the final edge sign. Multiplying a half
edge by the odd residue $m$ preserves its phase. This puts all powers in
the same multiplier coordinate. A negative residual space at odd height
also contributes $(-1)^{(q-1)/2}$.

The [symplectic sources](classical-theory/ordinary-sources.md) and
[orthogonal sources](classical-theory/ordinary-return.md) determine
the remaining sign by a triangular congruence. If `theta.sourceSign`
is present, multiply the term by the unique sign $\sigma$ for which

$$
\sum_i P_i(q)\sigma_i + \sigma\,L(q) \equiv 0 \pmod M.
$$

Here `lower` gives the $P_i$ and any earlier signs, `leading` gives
$L$ and `modulus` gives $M$. An absent sign is $+1$. Sum the rational
coefficients before taking the residue. Both `specialize` and
`polynomialValue` resolve this condition at the specified odd prime power.

## Signed Spin packets on a residue class

Use `signedSpinPacketExpression` for a splitting spectrum in odd
characteristic. Choose $q$ modulo eight and supply the
[marked Jordan class](mixed-spin.md#marking-the-two-factors).
Each entry of `differences` is a sum of signed monomials. The two
corresponding entries of `rows` give $(S+\Delta)/2$ and $(S-\Delta)/2$
in that order. A zero difference is an empty sum.

For example, evaluate the pair with a one-box self-opposite slot
at a transvection in $\mathrm{Spin}_3$. The normalized quadratic Gauss
sum changes between $3$ and $27$, although the two fields have the same
residue modulo eight.

```ts
import { signedSpinPacketExpression } from 'tschevie';

const pair = signedSpinPacketExpression(
  { symbol: [[0], []], exceptional: [1], coveringSign: 1 },
  {
    primary: [{ eigenvalue: 1, partition: [3], signs: [1] }],
    column: { plusOne: '2' },
    spinor: 1,
    lift: 1,
    domino: { complete: () => ({ spinor: 1, family: 1 }) },
  },
  3,
);
console.log(pair.differences[0][0].theta.absoluteGauss);
console.log(pair.differences[0][0].coefficient.toCanonical(1));
console.log(pair.specialize({ fieldSize: 27, eigenvalues: {} }).differences[0].toCanonical(4));
```

```text
true
[ [ 1, [ '1' ] ] ]
[ [ 1, [ '0', '-1' ] ] ]
```

**Choosing a spectrum.** The default covering sign is $-1$.
Choose $+1$ for a row trivial on the covering kernel. Put $m=1$ for
$-1$ and $m=0$ for $+1$. Give the common
symbol at $c^2=\mu$, or the rank-zero symbol `[[0], []]` in B and
`[[], []]` in D when that slot is absent. The partition `exceptional`
selects $x^2=-\mu$ on the side $m/(2(q-1))+1/4$ in turns. All three
cases below admit additional [GL and unitary blocks](#exchanged-linear-and-unitary-four-sets).

- With only the $x$ slot fixed, its [two-runner quotient](domino-spin.md#choosing-the-spectrum-and-the-order)
  determines the formula. For an empty or one-box core, give the pinned
  flag comparisons in `domino` and the product `additiveScaleProduct`
  of the additive square classes (default $+1$). The fixed Weyl sum
  already includes the free cycles. Larger cores use `referenceLift`
  (default $+1$) and `staircaseTransport` or a common `transport` off
  the reference, with determinant cuts on the free blocks. In D use
  `orientation` for the embedded end. On a faithful central translate
  of a unipotent class the volume character `beta` acts on both members.
- With a positive-rank symbol and positive covering sign, use `matching`
  on relative forks in D. The [graph order](graph-spin.md#which-difference-goes-with-which-sum)
  includes the rational factor $\kappa(2)$. A later exterior line
  carries `theta.primitiveSign`. Pass a fourth argument to
  `signedSpinPacketExpression` or `exchangedSpinPacketExpression` to
  inspect the tests in `primitiveComparisons`. Use `{}` for the automatic
  graph test and `{ calibrationPoint }` for the
  [chain subgroup](mixed-spin.md#later-primitive-signs). Omitting the
  argument leaves the comparisons for specialization.
- With a positive-rank symbol and negative covering sign, use the
  [faithful return conventions](#ordered-faithful-spin-packets-before-choosing-a-field).
  Both Witt forms retain the rational marks of the supplied class.

## Ordered faithful Spin packets before choosing a field

Use `faithfulSpinPacketExpression(label, point, residue)` for a nonsquare
multiplier with a positive-rank symbol on $c^2=\mu$ and an optional
partition on $x^2=-\mu$. These are the two dual slots. The **class** can
have arbitrary reciprocal primaries. The odd residue of $q$ modulo eight
fixes $\kappa(-1)$, $\kappa(2)$ and the volume phase for a whole field
family. In D the return form must have sign $(-1)^{|\lambda|}$, where
$\lambda$ is the partition on $x$. The ambient form is in `packet.form`.

```ts
import { faithfulSpinPacketExpression } from 'tschevie';

const packet = faithfulSpinPacketExpression(
  { symbol: [[2], [0]] },
  { primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }], lift: 1, spinor: 1 },
  3, // q ≡ 3 (mod 8)
);
console.log(packet.differences[0].toCanonical(1));
console.log(packet.rows[0].terms[0].coefficient.toCanonical(1));
const values = packet.specialize({ fieldSize: 27, eigenvalues: {} }).values;
console.log(values.map((v) => v.toBigInt()));
```

```text
[ [ 2, [ '-1' ] ] ]
[ [ 0, [ '1/4' ] ], [ 2, [ '-3/4' ] ] ]
[ -20n, 7n, 7n, 7n ]
```

Here the differences are $(-q,0)$ and the attached sums are
$((1-q)/2,(1+q)/2)$. In each pair the two rows are $(S+\Delta)/2$
and $(S-\Delta)/2$. Thus reversing `spinor` exchanges the members of
each pair. Reversing `lift` negates all four values.

**Choosing the marks.** Give the primitive Cayley determinants on the
fixed spaces as in [the marked calculation](mixed-spin.md). In B the
[default SO labels](ordinary-selection.md#spin-coordinates-and-comparison-marks)
use the primitive forms and the first negative fork. In D the signs
determine the fixed columns up to the specified SO orientation. Keep the
chosen dual frame and volume, and supply `conjugateLift` and
`conjugateSpinor` when the translated reference changes them.
For a free class primary use `{ degree, sign, partition, element, quadratic }`.
The last sign is the quadratic character of `element` in the torus of
order $q^d-\epsilon$. Over a cycle of length $l$ this contributes
$\texttt{quadratic}^{l/d}$ on the $c$ axis. A tuple transport receives
each start as a primary index, a block index, a Frobenius power and an
inversion bit. Use a common `transport` only when the comparisons agree.

**Reading a row.** Each term has a cyclotomic coefficient in powers of
$\sqrt q$ and a `theta`. Its powers use the
[marked logarithms](#reading-the-return-phases) with $m=1$ and
$k=(q-\epsilon+2)/4$ on the indicated $x$ side, where
$\epsilon=-\kappa(-1)$. Multiply by the optional `sourceSign` and
`attachment` signs. The latter implements the
[reference congruence of Theorem 33.5](orthogonal-spin-return.md#ordinary-values-and-pair-order)
when the residue modulo eight leaves it undecided. The reference
determines which ordinary sum goes with each difference even on zero
signed support. `polynomialValues` resolves all signs and phases while
retaining the polynomial coefficients. `specialize` evaluates those
polynomials and gives the common individual degree.

## Exchanged linear and unitary four-sets

Use `exchangedSpinPacketExpression` for a nonempty list of paired free
orbits. Pure four-sets allow either covering sign in B and split D. Use
`symbol: [[0], []]` in B and `symbol: [[], []]` in D for these rows.
Use the same `blocks` on a [signed packet](#signed-spin-packets-on-a-residue-class)
to include a quadratic symbol, an order-four partition or both.

```ts
import { exchangedSpinPacketExpression } from 'tschevie';

const pair = exchangedSpinPacketExpression(
  {
    symbol: [[0], []],
    blocks: [{ degree: 1, sign: -1, partition: [1], exchanged: false, character: 'k' }],
  },
  {
    primary: [{ eigenvalue: 1, partition: [5], signs: [1] }],
    column: { plusOne: '5' },
    lift: 1,
    spinor: 1,
    cut: () => 1,
    free: {
      transport: () => ({ sign: 1 }),
      complete: () => ({ spinor: 1 }),
    },
  },
  3,
);
console.log(pair.differences[0][0].theta.absoluteGauss);
console.log(pair.specialize({ fieldSize: 3, character: [0], eigenvalues: {} }).degree);
```

```text
true
20n
```

**Dual coordinates.** Write $Q=q^e$, $\epsilon=\texttt{sign}$ and
$b=1$ for `exchanged: true`, $b=0$ otherwise. Set $m=1$ for the default
faithful sign and $m=0$ for `coveringSign: 1`. One residue $k$ modulo
$Q-\epsilon$ specifies a marked side in turns,

$$
v=\frac{k+(1-\epsilon)m/(2(q-1))+b/2}{Q-\epsilon}.
$$

The four-set consists of $v,v+1/2,m/(q-1)-v,m/(q-1)-v+1/2$ modulo one.
Its first $e$ Frobenius translates must contain $4e$ distinct points,
disjoint from every other block. The bit records whether the return
negates the selected side. `characterConditions` retains these tests
even on zero signed support.

**Reading the terms.** Use the [determinant cuts and regular transports](paired-spin.md)
of the same labelled Levi. Supply `free` for a pure packet, and
`transport` or `transportTuple` for a quadratic return. Each start
records the target primary, its Frobenius power and inversion, the orbit
length over the return field and the compressed multiplicity. A power
with `coordinate` multiplies its exponent by the corresponding $k$.
The compressed determinant twist and its scalar extension have joint
weight $\epsilon(2k+b-m(Q-1)/(q-1))+(Q-\epsilon)/2$. The auxiliary
extension cancels. The common phase therefore passes unchanged through
the Green inversion of Proposition 18.3.

An `absoluteGauss` factor means $G_q/\sqrt q$ for the absolute-trace
additive character. For instance the same residue branch gives $i$
at $3$ and $-i$ at $27$. `polynomialValues` resolves the phases while
retaining powers of $\sqrt q$. `specialize` also returns the evaluated
rows, common degree and phase-resolved differences.

## Ordinary rows and the splitting test

For a vector row set `kind: 'vector'`, supply the dimension, Witt form, ordinary SO
label and residues on its linear and unitary factors. For a negative covering character
set `kind: 'faithful'`, give the nonsquare multiplier $\mu$ in turns and the symbol
on the quadratic return $c^2=\mu$. List **every** remaining orbit in `factors`,
including $x^2=-\mu$. Use the empty symbol `[[0], []]` in B or `[[], []]` in D
when $c$ is absent. A factor of degree $d$ and sign $-1$ returns to $\mu/y$ after
$d$ steps. The orientation in D refers to this full rational list.

Write $j=tg$, with $g$ a geometric Spin lift. Give the phase of $t$ as `scalar` and
the central translate of $g$ as `lift`. The scalar defaults to zero turns on Spin.
The norm $t^2$ must be rational and its square class must agree with the vector
spinor norm. A norm twist by $k$ adds $2k$ to the scalar exponent. Changing
$(t,g)$ to $(-t,-g)$ preserves every entry.

```ts
import { generalSpinCharacter, Rational } from 'tschevie';

const row = generalSpinCharacter(3, {
  kind: 'faithful',
  multiplier: new Rational(1, 2),
  symbol: [[0, 1], []],
  factors: [{ degree: 1, sign: 1, phase: new Rational(1, 2), partition: [1] }],
});
const values = row.values({
  primary: [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }],
  lift: 1,
});
console.log(row.splits, row.scalarExponent);
console.log(...values.map((value) => value.evaluate(3).toBigInt()));
```

```text
true 1n
-2n 1n
```

When `splits` is false, pass the same label to `spinPacket`. When it is true, each
ordinary entry restricts to a pair. In the example the two sums are in largest-single
order. The [attachment of the differences](orthogonal-spin-return.md#ordinary-values-and-pair-order)
can permute them in the ordered Spin result.

## Individual Spin rows

For `kind: 'paired'`, choose one side of each exchanged four-set in
[`blocks`](paired-spin.md). Retain the common partition, the multiplier
and the common symbol on the two $c$ spaces. Use `exceptional` for the
partition on $x$, with phase $\arg(\mu)/2+1/4$ in turns. Odd symbol defect selects B,
even defect selects D. Thus a symbol of rank $r$, a partition of size $a$ and
blocks of degrees $d_i$ and sizes $m_i$ give dimension
$4r+2a+4\sum_i d_i m_i$, plus one in B.

```ts
import { spinPacket, Rational } from 'tschevie';

const rows = spinPacket(3, {
  kind: 'paired',
  multiplier: new Rational(1, 2),
  symbol: [[2], [0]],
});
const point = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
} as const;
for (const spinor of [1, -1] as const) {
  const values = rows.values({ ...point, spinor });
  console.log(...values.map((v) => v.evaluate(3).toBigInt()));
}
```

```text
-2n 1n 1n 1n
1n -2n 1n 1n
```

Each pair occupies consecutive positions, positive involution first. The lift records
the central translate and the spinor sign compares rational proper conjugators.
The order uses the marked reference, independently of external table numbering.

- With $c$ present, use the [mixed class marks](mixed-spin.md) and
  `column.plusOne` and `column.minusOne` for native SO labels as needed.
  The [nonsquare D return](orthogonal-spin-return.md) uses its own primitive
  signs, volume coordinate and diagonal pullback. At a unitary exchange
  straightening the second half of a four-set inverts $d_i m_i$ coordinates.
  The ordinary sum includes this change of frame.
- With $c$ absent, give the ordinary Spin column as `coveringColumn`.
  Use `free` for [purely exchanged factors](paired-spin.md), `domino` for the
  [minimal core](domino-spin.md), or `staircase.transportTuple` for a
  [higher core](domino-spin.md#staircase-cores). The latter also accepts a
  common `transport` sign. In D, `orientation` chooses the selected end.
- For a mixed column, the vector primaries, native labels, transport callbacks
  and covering column must describe the same element. Use the specialized
  selectors for local terms, source coefficients and calibration data.

## Lifts over one proper vector class

Use `spinClassFibre(point, residue)` for an SO class in Ω, with vector
dimension at least three. Supply the Cayley primaries and the SO end.
For each free primary give its degree, return sign, partition and
quadratic character. The answer holds whenever the indicated distinct
reciprocal orbits exist. The residue of $q$ modulo eight determines the
Witt convention.

For example, the opposite primitive signs below make a simultaneous
change of both marks invisible. Changing just the covering lift gives
another Spin class.

```ts
import { spinClassFibre } from 'tschevie';

const fibre = spinClassFibre(
  {
    primary: [
      { eigenvalue: 1, partition: [3, 1], signs: [1, 1] },
      { eigenvalue: -1, partition: [3, 1], signs: [-1, -1] },
    ],
  },
  3,
);

console.log(fibre.classIndex({ spinor: -1, lift: -1 }));
console.log(fibre.classIndex({ spinor: 1, lift: -1 }));
```

```text
0
1
```

Choose a lift $x$ of a representative $g$ of the vector class.
The marks of $z^i{}^h x$ are $(\eta(h),(-1)^i)$, where $\eta$ is
the spinor character on $H=\mathrm{SO}(V)$. By the
[spinor kernel theorem](classical-theory/spinor-kernel.md#the-class-record),
the stabilizer of these marks up to Spin conjugacy is the image of
$C_H(g)$ under $(\eta,\det_{V_-})$. To recover this subgroup of
$\{\pm1\}^2$, intersect the kernels of the characters trivial on it.
The two signed support tests detect $\eta$ and $\eta\det_{V_-}$.
The determinant alone can be negative exactly when one can reflect
an odd chain on each fixed space.

If the stabilizer has size $s$, its cosets give the $4/s$ entries of
`representatives`. The kernel of the map on $C_H(g)$ lifts twice to
the Spin centralizer, giving `centralizerRatio` $=2/s$. The indices
are local to this SO class and its reference. Translation by a volume
also changes the vector element from $g$ to $-g$. To compare those
frames and fuse their classes, use [`spinClassFusion`](spin-class-fusion.md)
with an eigenvalue on each free primary. The comparison includes the
case where the two proper vector classes coincide.

## Central quotients of marked packets

All members of a restriction have the same central character. For
an irreducible row $\chi$ and a central kernel $K$, descent amounts
to $\chi(z)=\chi(1)$ on generators $z$ of $K$. The row can then be
evaluated at any marked lift. The centre test is independent of the
class, including at a zero of $\chi$.

For a split restriction, `signedSpinCentre(label, residue)` takes the
same label and odd residue modulo eight as [the signed packet](#signed-spin-packets-on-a-residue-class).
It computes the tests without constructing a class. Its conclusions
apply wherever the specified dual orbits exist with their full lengths.
Both signed and faithful packet expressions expose the same result as
`centre`, as do `spinPacket` and `generalSpinCharacter` at a finite field.

```ts
import { signedSpinCentre } from 'tschevie';

const centre = signedSpinCentre({ symbol: [[1], [1]], coveringSign: 1 }, 3);
console.log(centre.projectiveOmega);
console.log(centre.halfSpin[0]);
console.log(centre.halfSpin[1]);
```

```text
true
{ quotient: 0, volumeIndex: 0, orbits: [ [ 0 ], [ 1 ], [ 2, 3 ] ] }
{ quotient: 1, volumeIndex: 1, orbits: [ [ 0, 1 ], [ 2 ], [ 3 ] ] }
```

Here the first two rows each extend twice for the first quotient and
induce together for the second. The other two rows reverse these roles.
The orbits refer to the packet's own order.

- **Finite PΩ.** Require `coveringSign: 1` to pass to Ω and trivial
  action of $-I$ whenever it lies in Ω. `projectiveOmega` combines
  these tests. Rational PSO has its own
  [similitude description](orthogonal-similitudes.md#route-map).
- **Half-spin.** In split D of even rank $n\ge4$, `halfSpin` lists
  precisely the eligible kernels, in order of the
  [weight lattice index](half-spin.md#choosing-the-marks) $\eta$.
  The quotient kills $V_\rho=h+\rho e_1$ in cocharacter coordinates,
  with $h=(1/2,\ldots,1/2)$ and $\rho=\eta+n/2\bmod 2$.
  The field `volumeIndex` records $\rho$. This selection concerns the
  image of rational Spin. To reach the full rational half-spin group
  use the [diagonal action](#diagonal-orbits-and-extensions).

### Reading the central congruences

For vector Spin and faithful GSpin expressions, `centralConditions`
gives the four field branches before choosing the character residues.
Each test is a boolean or a congruence
$\text{offset}+\sum_j\text{weights}_j k_j\equiv0\pmod4$ in
`characterCoordinates` order. Apply the usual dual conditions first.
The `volume` exponent gives the phase at $V_0$ in quarters of a turn.
After specialization, `centre.volumes` gives the two phases at $V_0,V_1$
in this order. The packet property `beta` instead follows the supplied
volume mark.

In type B the vector kernel $\langle z\rangle$ is the full centre.
In dimension $2n$, Frobenius carries $V_0$ to
$z^{n(q-1)/2+t}V_0$, where $t$ is 0 for split and 1 for nonsplit.
Indeed the twist changes the sign of one coordinate of $h$, and the
parity of the integral difference distinguishes the two lifts.
A volume occurs precisely when the exponent is even. Then
$V_1=zV_0$ and $V_0^2=z^n$. This keeps the fourth roots in odd D rank.

For a vector row the exponent is twice the SO scalar exponent at
$-I$. For faithful GSpin with multiplier residue $m$, quadratic rank
$r$, frame $o=\pm1$ and GL or unitary factors $(d_j,\epsilon_j,\lambda_j)$,
the exponent at $V_0$ is

$$
  1-o + m r(q-1) + \sum_j |\lambda_j|
  \bigl(2\epsilon_j k_j+(1-\epsilon_j-d_j)m\bigr)
  \pmod4.
$$

To see this, use the [torus powers](#reading-the-return-phases) on
the central argument, taking singleton cycles in the relative groups.
Each alternating $0,1/2$ pair contributes $m(q-1)$ quarters. A free
cycle has final edge $2\epsilon_j k_j$ and shift $-d_j m$.
The unitary return adds $2m$. A frame reversal multiplies the
character by the covering sign. The norm twist evaluates to one on
Spin. Reduce $m$ modulo $q-1$ before pairing, even when the volume
has order four. For a signed spectrum the slopes of the compressed
determinants are even at $-1$, so only their constant terms survive.
This recovers [the marked return formula](orthogonal-spin-return.md#the-marked-volume)
and the square-multiplier sign in (30.1).

## Diagonal orbits and extensions

In split type D of even rank, fix the volume $v$ killed by the quotient.
Use members trivial on $v$. Record the coset by $F(g)=v^e g$, with
`volume: 0` on the rational Spin image and `volume: 1` outside it.
The [full rational class catalog](half-spin-classes.md) gives one
representative per class in each coset. Use its `obstruction` method on
the actual selected determinants at each Levi position.
The [full rational row catalog](spin-character-catalog.md#full-rational-half-spin-rows)
combines the three rules below. Pass a catalog class to `row.value`
to keep the quotient torus and signed comparison in the same frame.

1. For an exchanged orbit use
   `halfSpinOrbitValue(packet, { quotient, member }, argument)`.
   Choose either zero-based member. The induced character is the sum
   on the image and zero outside. You can also supply the two indices
   of an independently marked orbit.
2. For a member fixed by both diagonal actions, use `stableHalfSpinExpression`
   with a vector or uniform [regular embedding](#regular-embeddings)
   expression at $t^e g$ where $F(t)=vt$. Mark `quotient` by $\eta$,
   `volume` by $e$ and `rootSign` by $\pm1$. In (34.1) the first root
   $\gamma$ has the chosen sign relative to halving the turn in $[0,1)$.
   The ordered extensions multiply the common value by $\gamma^{-e}$
   and $(-\gamma)^{-e}$. In `polynomialValues(options, square)` give
   the integral weight of the actual central character and digits for
   $t^2$. Indeed $v$ has central coordinates $(\eta/2,1/2)$ in turns,
   so the digits have parity $(\eta,1)$ and the weight kills this pair.
   For a uniform row the weight must agree with the pullback along
   $(R,t)\mapsto(R,2t;t,\ldots,t)$. The vector route needs the weight
   after the inverse twist. With the square and root already evaluated
   use `stableHalfSpinValues`.
3. For a stable member of a spinor pair, use [half-spin pairs and matching
   forks](half-spin.md) or the [quadratic fork](orthogonal-spin-return.md#equal-rows-and-half-spin-descent).
   The additional `blocks` use the selected Levi frame. On the nonlifting
   coset `transportTuple` receives both the geometric positions under
   $y\mapsto-y^q$ and the rational positions after removing $d$.
   The determinant cut uses the latter. Removing free summands of total
   dimension $4j$ shifts the residual lattice index by $j$ modulo two.
   Supply the ambient quotient index. The evaluator applies the shift.

The automatic orbit selection uses the [graph order](graph-spin.md)
for a square-multiplier four-row packet. For unequal symbols the second
difference uses the pullback by $h_0$, scaling the first maximal isotropic
space, with cocycle $V_0$. Changing to $V_1$ reverses the spinor sign.
For relative forks the two eigenvalues are opposite. On a single pair
the [negating component](half-spin.md#choosing-the-marks) has sign
$o(-1)^{a/2+\rho}$, with $a$ the size of the self-opposite slot.
Each exchanged four-set contributes zero to the sum of coordinate
differences. Its central character can still change the eligible lattice.
These are the lattice tests of §§21, 31, 32 and 34 of the manuscript.

### Matching unequal nonsquare returns

Use the [ordered return](orthogonal-spin-return.md) in the frame of
(32.2). Write $H=s h$, with $s=(-\kappa(-1))^l(-1)^m$.
Here $l=r-d^2/4$ and $m$ is the number of dominoes outside the core.
The mark `diagonalCocycle: j` specifies the cocycle $V_j$ of the actual
similitude $h$ before multiplication by $s$. Use the representative for
the chosen initial orientation, including the reflected vacuum convention.
With free returns use the ambient cocycle in the selected Levi frame.

The ordinary selector records the native index on each unequal
packet label as `diagonalCocycle`. Put $\beta_0=\chi_Z(V_0)$ on
the $c,x$ part alone, omitting every free return. In the ordered
frame of Propositions 8.5 and 8.6 in `papers/odd/spin/spin.pdf`,
the index satisfies

$
(-1)^j=(-1)^{l+m}
\begin{cases}
\beta_0 & d=0,\\
1 & d>0.
\end{cases}
$

At defect zero the initial eigenvalue is fixed by the component
pairing on the staircase or by the chosen formal vacuum. At
positive defect the starting supports are disjoint. We choose
the unscaled starting similitude of cocycle $V_0$. The class
origin with negative primitive sign on the larger terminal
space is the inverse $V_0$ translate of the first origin.
Each inserted regular plane changes the cocycle by $z$. The
additional free factors extend it by their connected scalar
tori. Their central characters still affect eligibility.

Changing the original orientation or the order of the second
pair requires a consistent change of comparison. For an external
reference use `spin.leviFrame: 'external'` and supply the actual
comparisons. The low-level packet APIs retain the marked
pullback interface.

The two ordinary sums interchange. Since $V_1=zV_0$, the two diagonal
actions differ by the spinor interchange within each pair. Hence the
pullback for $V_\rho$ takes the ordered differences to

$$
   s(-1)^{j+\rho}\big(H\Delta,\,(-1)^a\Delta\big).
$$

The second sign follows from $H^2=(-1)^a$. Read the two permutations
in `centre.volumeActions`, indexed by $\rho$. In even rank the eligible
kernel's `orbits` now give the partners for `halfSpinOrbitValue`. In odd
rank both permutations are four-cycles and there is no half-spin quotient.

To recover $j$ from a marked comparison, use a class with nonzero
$H\Delta$ and supply the [actual pullback](orthogonal-spin-return.md#equal-rows-and-half-spin-descent)
for the label's `volume` (default 0). Here the similitude scaling the
selected isotropic space centralizes the linear class and preserves its lift.

```ts
import { signedSpinCentre, signedSpinDiagonalCocycle, symbolicElement } from 'tschevie';

const label = { symbol: [[3], [0]] } as const;
const element = symbolicElement('x', { fieldDegree: 1 });
const block = { degree: 1, sign: 1, partition: [6], quadratic: -1, element } as const;
const marks = { lift: 1, spinor: 1, transport: 1 } as const;
const point = { ...marks, primary: [block], orientation: 'even' } as const;
const diagonalCocycle = signedSpinDiagonalCocycle(label, point, marks, 5);
console.log(diagonalCocycle);
const centre = signedSpinCentre({ ...label, diagonalCocycle }, 5);
console.log(centre.halfSpin[0]);
```

```text
1
{ quotient: 1, volumeIndex: 0, orbits: [ [ 0, 2 ], [ 1, 3 ] ] }
```

The comparison requires one sign across all coefficients and
determinant phases. At fixed field phases use
`row.diagonalCocycle(point, pullback)` on the ordered return.
Reuse the mark in the same frame and field branch, including on
classes where both differences vanish. Without a mark the kernel
test still applies and the permutation remains unspecified.

### Lifting and Levi obstructions

At a separated Levi position the simultaneous kernel bit $i$ is independent
of $e$. Compute it with `halfSpinObstruction` from the actual selected
determinants before removing $d^e$. For a return of dimension $2j$ the
correction to the determinant exponent is $ej(d_i\bmod 2)$.
`halfSpinLeviValues` applies (34.2) to the ordered free pair at $d^{-e}y$
and the two residual members at one marked lift. At $i=0$ the two
tensor sums have equal and opposite involution signs respectively, with
common factor $\gamma_f^e$. Both vanish at $i=1$.

## Regular embeddings

For automatic selection from the ordered symbols and Jordan data, use
the [ordinary selector](ordinary-selection.md#two-centre-regular-spin).
It obtains the norm twists, inducing pair and principal multiplicities
from the spectrum. The explicit routes below also accept external data.

Use `regularSpinExpression` to keep the central phase separate from the
source polynomials. On the vector route pass the GSO expression and
optionally `twist: { frobenius }` for the inverse twist. For induction
give the even SO datum, the nonsquare symbol with unequal ordered rows,
its free factors and the coset. Inside $CJ$ also supply the marked point.
The two source expressions retain the same spectrum and class coordinates.
The complement has empty support.

The integral point digits $j$ and character weight $w$ pair by
$w^t(qF-I)^{-1}j$ turns, as in [central descent](central-descent.md#triality-with-a-central-torus).
On $CJ$, `restriction` gives the scalar and marked volume tests.
Write $F(R,t)=(R+Lt,et)$ with $(L,e)=(0,1)$ or $(-1,-1)$
for the split or twisted frame. Let $s=m+2a$ be the scalar exponent
of the GSpin row with reduced multiplier digit $m$ and norm twist $a$.
First require $w_0-s=(q-1)\ell$ for an integer $\ell$. Then require

$$
2(w_1-L\ell)\equiv ns+v\pmod 4,
$$

where $2n$ is the dimension and $v$ is the [volume exponent](#reading-the-central-congruences).
Indeed the second generator of the intersection has $t=1/2$ and
$R=-L/(2(q-1))$. In $J$ this is $V_0$ times the scalar $R+n/4$.
Equating the two turns gives the displayed test even if those two factors
are separately nonrational.

### Uniform characters on the two-centre lattice

Use `kind: 'uniform'` with the full `gpin` datum. An
[integral change of basis](faithful-spin.md#integral-changes-of-basis)
is allowed. The expression reports the two chosen central cocharacters
in `centralBasis`. Supply the same option to specify their correspondence
with a given presentation. Supply the dual root
indices and one marked entry per rational torus class of the connected
dual centralizer, as in [faithful Spin](faithful-spin.md). Include zero
multiplicities. The class mark gives its own vanishing roots, a word
for the rational return and a connected unipotent column. The following
example uses a regular dual point and a class with centralizer of type A₁.

```ts
import { regularSpinExpression, rootdatum } from 'tschevie';

const value = regularSpinExpression({
  kind: 'uniform',
  group: rootdatum('gpin', 8),
  dualRoots: [],
  tori: [{ word: [], normalizerOrder: 1n, multiplicities: [1n] }],
  column: { roots: [2], unipotent: '2' },
});
console.log(value.terms.length, value.terms[0].theta.denominator.toString());
```

```text
96 q - 1
```

With $E_0$ the first torus return and $H$ the class return, let
$x=(qE_0^t-I)^{-1}k$ and $y=(qH-I)^{-1}j$. The integral inputs
`character` and `digits` give $k$ and $j$. Their charts are
`dual` and `point`. The vanishing roots on each side must be exactly
the ones in `conditions`. Each $x^t(qE-I)$ must be integral with odd
scalar weight, retaining the covering sign.

Both centralizers are connected in this regular embedding. Hence each
left coset $W(C)w$ gives one possible point $w^{-1}y$. It contributes
precisely if $wEw^{-1}H^{-1}$ belongs to $W(C)$, and that relative
word selects the Green row. Pair the coefficient with
$x^t(qE-I)w^{-1}y$ turns. Changing either lift by a lattice vector
changes the turn by an integer, by the return condition and integrality
of the torus weight. This gives the same transports as evaluating
`connectedValue` at a fixed field. The orbit norm test excludes a
proper projection or constituent sum.

### Specialized inputs

For already specialized data `regularSpinValue` uses the three cases of Proposition 34.3 of the manuscript
(`manuscript/assembly.tex` in the source tree).

- `vector` takes the connected similitude expression on the common cover,
  its specialization and the inverse central twist.
- `uniform` takes an [individual torus row](faithful-spin.md) on the
  full two-centre datum and a column of that datum.
- `induced` takes the two ordinary $J$ rows at $j$ and the central pairing
  at $t$ in $tj$ on $CJ$. The value is zero on the other coset.

Give central phases and integer character weights in the same coordinates
$(R,t)$. The optional matrix acts on phase columns before multiplication
by $q$. The supplied pairing must restrict to the chosen character on
the common centre.

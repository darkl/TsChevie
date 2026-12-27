# Faithful Spin characters

A class in the vector group loses the distinction between two central
lifts. A faithful character takes opposite values there. Use
`faithfulSpinCharacter(group, fieldSize, parameter)` with the actual
covering datum and a rational dual point. It works in odd characteristic,
including characteristic three. Here faithful means that the image of the
Spin covering sign acts by −1.

The total `degree` and the common `constituentDegree` are available from
the torus orders alone. Read `kind` before interpreting any other value.

| Kind         | Meaning                                                                    |
| ------------ | -------------------------------------------------------------------------- |
| `individual` | One ordinary irreducible character.                                        |
| `sum`        | The sum of all `constituentCount` distinct constituents, each once.        |
| `projection` | The uniform part of the fibre sum. The complementary part is undetermined. |

The [torus formula and proof](classical-theory/faithful-uniform.md) give
the norm test, signs and lattice conventions. The
[spinor-kernel calculation](classical-theory/spinor-kernel.md) explains
where a pair of constituents can differ. For irreducible rational
parabolic products with factorwise quadratic self-twist, use
[signed induction](signed-spin-induction.md) with the chosen embedding
and residual trace to recover the ordered pair. For a free paired
spectrum with negation-stable partitions, [paired Spin rows](paired-spin.md)
also handle elliptic returns. The [minimal-core](domino-spin.md) and
[staircase](domino-spin.md#staircase-cores) formulas allow an
additional self-opposite pair with $x^2=-\mu$ and any partition.
For two [exchanged symplectic factors](quadratic-spin.md), the
ordinary sum is available on every odd defect. The ordered formulas
cover defect one with additional exchanged factors and every higher
odd defect on a pure return.

In split even rank, [half-spin characters](half-spin.md) keep the dual lift
modulo the weight lattice of the quotient. For the empty core and for a
pure self-opposite staircase, the selector also evaluates the ordered
difference on the nonlifting coset.

## From a dual logarithm to a row

Use exact phases in turns. In Spin or half-spin the entries are logarithms
of $x_i/c$, where $c^2=\mu$ for the nonsquare multiplier of a vector
similitude lift on the dual side. Supply the entries in the natural
coordinates of the B chain or D fork, with the distinguished roots first.
Keep the original logarithms through the lattice change. In a half-spin
group changing a single entry by an integer can change the dual point.

For example, take $q=3$, $\mu=-1$, and a primitive eighth root $x$ with
$c=x^2$. In dimension five choose $x$ and $1$ as the two representatives.
The character has degree $q^4-1$ and degree 80 at the given field.

```ts
import { faithfulSpinCharacter, Rational, rootdatum } from 'tschevie';

const G = rootdatum('spin', 5);
const row = faithfulSpinCharacter(G, 3, {
  logarithm: [new Rational(-1, 8), new Rational(-1, 4)],
});
console.log(row.kind, row.terms[0].character.join(','));
for (const [i, label] of row.unipotent.columnNames.entries()) {
  console.log(label, row.unipotent.values[i].toRationalPolynomial().toString());
}
```

```text
individual -1,1
11111 q^4 - 1
311(11) -q - 1
311(2) q - 1
221(1) q^2 - 1
221(z) q^2 - 1
5(1) -1
5(z) -1
```

With no exceptional eigenvalues, the evaluator groups entries into
unordered reciprocal pairs. In additive coordinates Frobenius sends
$y$ to $qy+1/2$. The first return to $y$ or $-y$ gives a linear or
unitary factor. Supply one descending `partitions` entry for each orbit in
order of first appearance, with size equal to its multiplicity.
Omitting `partitions` gives the trivial unipotent label on every factor.

| Datum                                | Entries of `logarithm` in multiplicative notation                  |
| ------------------------------------ | ------------------------------------------------------------------ |
| `spin`, `spin-`, `halfspin`          | $x_1/c,\ldots,x_n/c$                                               |
| Odd `gpin`, even `gspin` or `gspin-` | $\mu,x_1,\ldots,x_n$                                               |
| Even `gpin` or `gpin-`               | $\mu,B,x_1,\ldots,x_n$ with the second central coordinate retained |

### Integral changes of basis

`spinExtensionPresentation(group)` accepts a paired datum or coset with
the indicated B chain or D fork in model order. It returns the model,
dimension, Witt form, central cocharacter rows, character map $L$ and
inverse. Use $kL$ for a model character row and $L^{-1}j$ for a model
point column. The input to `faithfulSpinCharacter` stays in the physical
coordinates of the table. Its output weights use the supplied lattice.
In a [uniform regular expression](spin-assembly.md#uniform-characters-on-the-two-centre-lattice),
both specialization tuples already use the supplied lattice.

Write $B_0$ for the model matrix of central cocharacters followed by the
simple coroots and $B$ for the corresponding input rows. The unique
rational candidate satisfies $B_0L^{-t}=B$. The test requires an integral
unimodular map, agreement of the simple roots and $F_0L=LF$ on the full
lattice. The scalar row divided by two gives the covering translation.
The ordered central rows also pull the weight back to the central torus
for a stable half-spin restriction.

With one central generator the default uses the positive Hermite basis.
With two generators in the split case, start with the Hermite basis and
try unimodular lifts modulo four. This suffices because the model rows
have index four. In the twisted case take primitive generators $a,b$ of
the fixed and negative central eigenlines and test $(a,(b-a)/2)$ with
both signs on each line. These rules choose a compatible presentation.
An external identification of the scalar and second central direction
may be different. Pass the desired rows as the second argument to
`spinExtensionPresentation` and as `centralBasis` to the row or uniform
expression. They must span the saturated central cocharacter lattice.

### Half-spin stabilizers

The graph involution interchanges the two half-spin kernels. Use a
stable quotient with its actual paired simple roots. For split $D_6$ the
following label has a negation symmetry in Spin. The word exchanging
the triples fails the lattice test in the first half-spin quotient.
Changing one partition also breaks the stabilizer of the row.

```ts
import { Rational, rootdatum } from 'tschevie';
import { faithfulSpinCharacter } from 'tschevie/unipotent';

const logarithm = [-1, -1, -1, 3, 3, 3].map((x) => new Rational(x, 8));
const G = rootdatum('spin', 12);
const H = rootdatum('halfspin', 12);
for (const row of [
  faithfulSpinCharacter(G, 5, { logarithm }),
  faithfulSpinCharacter(H, 5, { logarithm }),
  faithfulSpinCharacter(G, 5, { logarithm, partitions: [[3], [2, 1]] }),
]) {
  console.log(row.kind, row.componentOrder, row.orbitSize, row.constituentCount);
}
```

```text
sum 2 1 2
individual 1 1 1
individual 2 2 1
```

## Evaluating a supplied class

`fieldSize` fixes the rational dual point, torus intersections, phases and
Green table branch. The values keep exact polynomial coefficients in the
formal field variable. Evaluate at the specified field for a numerical
value. At another field construct the row there so that all rationality
and branch conditions are checked again.

Use `row.mixedValue(mixed, cl)` with a [mixed class](mixed-classes.md)
from the same datum, Frobenius and field. To start with a rational
semisimple class and a unipotent label in its connected centralizer,
use `connectedValue`. It also accepts the pair of geometric and
component indices. Every matching torus point contributes once per
component transport. This includes rational half-spin classes without
a rational Spin lift.

```ts
import {
  faithfulSpinCharacter,
  Rational,
  rationalSemisimpleClasses,
  rootdatum,
  ss,
} from 'tschevie';

const H = rootdatum('halfspin', 8);
const a = new Rational(-1, 4);
const row = faithfulSpinCharacter(H, 3, { logarithm: [a, a, a, a] });
const b = new Rational(1, 2);
for (const point of [ss(H, [b, 0, 0, 0]), ss(H, [0, b, 0, 0])]) {
  const classes = rationalSemisimpleClasses(H, point, 3);
  const value = row.connectedValue(classes, 0, '4(11)');
  console.log(row.kind, value.evaluate(3).toBigInt().toString());
}
```

```text
sum 1
sum -1
```

Class evaluation uses the ordinary Green rows of the indicated connected
centralizer. Their availability depends on the embedded root datum and
return action. The torus expansion itself is available independently.

## Marking the connected centralizer

If either exceptional eigenvalue $c,-c$ occurs, supply `tori` instead of
`partitions`. This is also an alternative for the other labels. Use
one entry for each rational torus class of the **connected** dual
centralizer. Include zero multiplicities. In every entry give the
ambient `word` for the paired torus, the connected rational Weyl
`normalizerOrder` and the integer `multiplicities` against $R_T(1)$ of
each distinct member of the component orbit, chosen label first.

The supplied list and scalar products are mathematical inputs. The
evaluator checks the full lattice pairing, common rational frame,
distinct ambient actions, normalizer divisibility and mass, projected member
norms and pairings with the orbit sum. It derives the rational component
order by descent. Uniformity holds exactly when `orbitNorm` equals
`orbitSize`. The coefficient in each term uses the chosen member's
multiplicity, even when the norm test uses a longer orbit.

For two $C_2$ factors exchanged by Frobenius, place a torus word on the
return arrow. The cuspidal $C_2$ multiplicities in the five signed
cycle classes leave one quarter of the connected norm outside the
principal series. For the full sum use [quadraticSpinSum](quadratic-spin.md#the-ordinary-terms).

```ts
import { faithfulSpinCharacter, Rational, rootdatum } from 'tschevie';

const half = new Rational(1, 2);
const exchange = [2, 1, 3, 2];
const normalizers = [8n, 4n, 8n, 4n, 4n];
const cuspidal = [0n, 0n, -2n, 0n, 1n];
const tori = [[], [0], [0, 1, 0, 1], [1], [0, 1]].map((word, i) => ({
  word: [...word, ...exchange],
  normalizerOrder: normalizers[i],
  multiplicities: [cuspidal[i]],
}));
const row = faithfulSpinCharacter(rootdatum('spin', 9), 3, {
  logarithm: [0, 0, half, half],
  tori,
});
console.log(row.kind, row.orbitNorm.toString(), row.constituentCount);
```

```text
projection 3/4 2
```

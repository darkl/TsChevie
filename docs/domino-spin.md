# Ordered Spin characters for a self-opposite pair

Use `dominoSpinCharacter(q, label)` when the negation-stable dual
spectrum has a slot $\{x,-x\}$ with $x^2=-\mu$. Negation sends
this space to its dual. The ordinary torus calculation gives the
sum $S$ of the two characters. [Theorem 19.1](classical-theory/exceptional-slots.md#choosing-a-formula)
computes the difference $\Delta$ using a signed permutation group.
The returned order is $(S+\Delta)/2,(S-\Delta)/2$. For a semisimple
label the first character is $\rho_1$ for the chosen pinning.

## A marked class in Spin₅

Take $\mu=1$ and $x$ of order four. Phases are in turns. The
partition $(2)$ has one removable domino, and its signed permutation
character is trivial. The two signed cycles on one letter have
normalized local values $q(q+1)$ and $-q(q-1)$ at the class
$(2,2,1)$. Their average is $q$. At field size five the pinned
coefficient is $-\sqrt q$.

```ts
import { dominoSpinCharacter, Rational } from 'tschevie';

const row = dominoSpinCharacter(5, {
  dimension: 5,
  multiplier: new Rational(0),
  exceptional: { phase: new Rational(1, 4), partition: [2] },
  blocks: [],
});
const [a, b] = row.values(
  {
    primary: [{ eigenvalue: 1, partition: [2, 2, 1], signs: [1] }],
    lift: 1,
    spinor: 1,
    complete: () => ({ spinor: 1 }),
  },
  '221(1)',
);
console.log(row.ordinary.constituentDegree.evaluate(5).toBigInt());
console.log(a.add(b).toRationalPolynomial().toString());
console.log(JSON.stringify(a.add(b.scale(-1)).toCanonical(1)));
```

```text
78n
q^2 + q + 1
[[3,["-1"]]]
```

The exponents in `toCanonical` count half-powers. Thus the individual
values here are $(q^2+q+1\mp q^{3/2})/2$. A nonsquare spinor
conjugation interchanges the two values. Translating by the kernel
element multiplies both by `coveringSign`, the quadratic sign of $\mu$.

## Choosing the spectrum and the order

Write $m=2k+l$ with $l=0$ or $1$ for the multiplicity of the
self-opposite pair. Its partition must reduce to $l$ boxes by
successive rim-domino removals. For example $(3)$ and $(1,1,1)$
are allowed and $(2,1)$ has larger core. To get `quotient`, pad to
an even length $N$ and sort the numbers $\lambda_j+N-j$ by parity.
Read their integer halves as beta sets, taking the runner of parity
$l-1$ modulo two first. These are the two colours of the signed
character, including in relative rank two.

Each entry of `blocks` gives a chosen side $\{y,-y\}$ of a free
four-set $\{y,-y,\mu/y,-\mu/y\}$ as in the
[paired spectrum](paired-spin.md#choosing-the-label-and-the-order).
Give its `phase`, orbit `degree` $e$, return `sign` and common
`partition` of size $d$. Either order of the two entries on return
is allowed. The dimension is $2m+4\sum ed$ in type D and one more
in type B. In type D negation requires even rank, and these slots
give the split form. Supply `form: 'split'` and the sign `end`
relative to the uniform choice of $x$ and the selected free sides.
Taking one opposite coordinate per domino changes the maximal family
by $(-1)^k$. Slots with $y^2=\mu$ have different centralizers.

The two permutations entering `row.twists` play different roles.

- `exceptional` is the signed cycle type on the $k$ pairs **before**
  the based Frobenius. On unitary return the based action $-w_0$
  fixes the relative torus. The ordinary sum still uses the actual
  permutation, including the reversal $w_0$.
- `returns` contains the **actual** permutation on the matched
  multiplicities of each exchanged orbit. An $r$-cycle on a return
  of sign $\epsilon$ induces a cycle of length $er$ and sign
  $\epsilon^r$ on the hyperbolic two-spaces.

The absolute-trace additive characters give
$c_a=(-1)^{n-h}G^h$ for rank $n$ and $h=\lceil n/2\rceil$, with
$G$ the quadratic Gauss sum. To change them use `additiveScaleProduct`,
the product of the quadratic signs on the $h$ active simple roots.
The ordinary sum is unchanged. For a free spectrum one may omit
`exceptional`. The determinant involutions of `pairedSpinCharacter`
can choose the opposite order. Compare the two differences at a
point where they are nonzero.

## A mixed class and its two lifts

Supply the [Cayley chains and signs](signed-spin-induction.md#marking-a-class-and-completing-the-frame)
and the ordinary rational column at the same point. A string selects
the column above the identity, with `lift` applied to its ordinary
value. A mixed column already includes the actual lift. Use the group
of `row.ordinary` to construct it.

The following class has a positive line and a negative four-space
of type $(2,2)$. Both lifts of the semisimple part are conjugate.
Reversing the two fixed spaces exchanges the two maximal families in
the four-space. Label the family of the chosen completion by $+1$.
Only the first transported family contributes.

```ts
import {
  dominoSpinCharacter,
  mixedClasses,
  rationalSemisimpleClasses,
  Rational,
  ss,
} from 'tschevie';

const row = dominoSpinCharacter(9, {
  dimension: 5,
  multiplier: new Rational(0),
  exceptional: { phase: new Rational(1, 4), partition: [2] },
  blocks: [],
});
const group = row.ordinary.group;
const s = ss(group, [0, new Rational(1, 2)]);
const mixed = mixedClasses(rationalSemisimpleClasses(group, s, 9));
const selected = mixed.classes.find((c) => c.representative.name === '11,2(11)');
if (selected === undefined) {
  throw new Error('Missing A₁ product column');
}
const pair = row.values(
  {
    primary: [
      { eigenvalue: 1, partition: [1], signs: [1] },
      { eigenvalue: -1, partition: [2, 2], signs: [] },
    ],
    lift: 1,
    spinor: 1,
    complete: () => ({ spinor: 1, family: 1 }),
    transport({ opposite }) {
      if (opposite) {
        return { sign: 1, negativeFamily: -1 };
      }
      return { sign: 1, negativeFamily: 1 };
    },
  },
  { mixed, selected },
);
for (const value of pair) {
  console.log(value.evaluate(9).toBigInt());
}
```

```text
-8n
19n
```

Use `complete` at the reference representative. It gives the spinor
sign of each proper frame completion and, for a maximal flag, its
family. A residual three-space uses the reference $\mathrm{SL}_2$
transvection of the [marked local Green calculation](spin-local-green.md).
The sign `spinor` is applied once to the entire product.

On a noncentral semisimple class, `transport` gives the original
regular trace on the chosen local tuple with $Y(v_h)=1$. Include
the transported families of nonempty even fixed spaces. Its argument
identifies each central point by the scalar on each labelled cycle
and the choice `opposite`. The `lift` sign is relative to the
[doubled determinant lift](paired-spin.md#marking-an-input-class).
The same convention works for a self-opposite slot. Its two oriented
logarithms sum to zero, so it contributes zero scalar exponent.
On a free orbit of phase $v$ and multiplier phase $u$, the sum is
$2v-u+1/2$ modulo one. Applying $qF-1$ around a signed cycle of
length $D$ and sign $\delta$ gives the integral exponent
$(\delta q^D-1)(2v-u+1/2)$ on its first scalar. The remaining
coordinates cancel in pairs by Frobenius transport.

For intermediate results, `trace(point)` retains the normalized terms
and their contributions to $\Delta$. Use `trace(point).constituents(S)`
when $S$ has already been evaluated on the same marked lift. `column`
pairs differences at two points and is unchanged by reversing both rows.

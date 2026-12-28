# Inversion of finite Hecke sums

`await invertHeckeElement(h, options?)` returns an exact inverse in the
existing rational multivariate Laurent coefficient ring. Import it from
`tschevie/hecke/algebra`, `tschevie/hecke` or `tschevie`.
The original synchronous `h.inverse()` remains the efficient single-T-term
operation. The new facade uses that path automatically when applicable;
a general sum loads its arithmetic module on demand.

```ts
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  invertHeckeElement,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke/algebra';

const a = P.variable('a'),
  b = P.variable('b');
const H = new HeckeAlgebra(new Coxeter('A', 1), [[a, b]]);
const h = H.generator(0).sub(a.add(b));
const inverse = await invertHeckeElement(h);
console.log(inverse.coefficient([]).toString(), inverse.coefficient([0]).toString());
console.log(h.mul(inverse).equals(H.one), inverse.mul(h).equals(H.one));
```

```text
0 -a^-1*b^-1
true true
```

This sum has a nonmonomial coefficient. The quadratic relation gives
`(T−a−b)T=−ab`, so its inverse is `−T/(ab)`.

## Which ring is inverted?

All named variables in coefficients and ordered parameters belong to
`R=Q[x_1^±1,...,x_r^±1]`. Its units are the nonzero rational multiples of
single Laurent monomials. The algorithm permits nonunit individual
coefficients and nonunit generator determinants when the whole sum is a
unit. It does not replace R with its rational-function field.

For example, with roots (q,−1), `T+2` satisfies

`(T+2)(q+1−T)=(q+1−T)(T+2)=q+2`.

Its inverse exists over Q(q), but not over Q[q,q^(-1)]. The distinction is
checked exactly, without substituting values for q:

```ts
import { Coxeter } from 'tschevie/coxeter';
import {
  HeckeAlgebra,
  invertHeckeElement,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke/algebra';

const q = P.variable('q');
const H = new HeckeAlgebra(new Coxeter('A', 1), q);
const h = H.generator(0).add(2);
const numerator = H.scalar(q.add(1)).sub(H.generator(0));
console.log(h.mul(numerator).equals(q.add(2)));
try {
  await invertHeckeElement(h);
} catch (error) {
  if (!(error instanceof RangeError)) {
    throw error;
  }
  console.log('Laurent nonunit');
}
```

```text
true
Laurent nonunit
```

A zero determinant is also rejected. After an exact specialization the
answer can change: at q=1 the same expression has inverse `(2−T)/3`
over Q. No singular-specialization semisimplicity assumption is used.
Zero or coincident quadratic roots are allowed.

## Support parabolics and ordered frames

The input's canonical T-support determines a set I of simple generators.
The calculation uses their standard parabolic in ascending ambient order,
inheriting the actual ordered quadratic roots. It transports the result
back into the original parent object and generator frame. Products and
interleaved components use the same construction.

This reduction preserves unit status. Let E_I discard all T_w with
w outside W_I. Multiplication by a simple generator in I keeps the span
of those outside words stable: both w and sw (or ws) remain outside W_I.
The standard multiplication rule therefore makes E_I an H_I-bimodule map
with E_I(1)=1. If h in H_I has inverse g in the parent, E_I(g) is a
two-sided inverse in H_I. Conversely a local inverse remains an inverse
in the parent. Thus no inverse is lost by reducing to I.

A sum supported on an A₂ edge inside E₈ needs only six group elements.
This API does not enumerate the ambient E₈ group for that calculation.

## Finite regular-action algorithm

Let n=|W_I| and L_h be left multiplication on the standard basis over R.
The regular trace is `tr(L_h)`, computed as the sum of its diagonal
coefficients. It is distinct from the canonical trace `H.trace(h)`,
which takes only the identity coefficient.

The implementation uses the matrix-free Faddeev–LeVerrier recurrence

`b_0=1, a_k=h b_(k−1), c_k=−tr(L_(a_k))/k,
  b_k=a_k+c_k 1`.

Newton identities give
`det(tI−L_h)=t^n+c_1 t^(n−1)+...+c_n`, with
`c_n=(−1)^n det(L_h)`. Cayley–Hamilton gives `b_n=0`.
When c_n is a Laurent unit,

`h^(-1)=−c_n^(-1)b_(n−1)`.

These steps divide only by rational integers and by the final verified
Laurent unit. They do not require polynomial pivots or a nondegenerate
symmetrizing trace. The existing T-basis multiplication computes all
products, with memoized regular traces of reached basis words; no dense
n-by-n matrix or full multiplication table is retained.

The determinant criterion is necessary and sufficient. A unit h gives
an invertible L_h. Conversely, a unit determinant makes L_h invertible
over R. If h g=1, injectivity of L_h applied to `g h−1` yields g h=1.
The returned candidate is additionally checked in both multiplication
orders with exact coefficients.

## Bounds and errors

`HeckeInverseOptions` supplies two independent allowances:

| Option              | Default | Meaning                                             |
| ------------------- | ------: | --------------------------------------------------- |
| `maximumElements`   |      64 | Support-parabolic order, checked before enumeration |
| `maximumOperations` | 1000000 | Word/basis visits and coefficient term work         |

Polynomial multiplication charges its monomial-pair count before
convolution; additions and negations charge input terms. Input visits,
parameter visits and enumeration also count. The allowance includes the
final two-sided checks. Cached transitions and basis traces are reused.
It does not bound rational bit complexity or elapsed time, and existing
safe-integer exponent limits still apply to intermediates.

Both allowances accept exact nonnegative numbers or bigints. An invalid
option record or bound raises RangeError. Zero/nonunits also raise
RangeError with a ring-specific diagnosis. A message naming an exhausted
allowance gives no conclusion about unit status; callers may explicitly
raise that allowance. No q cutoff is introduced.

For a single nonzero term, the old path inverts its scalar and reverses
its generators. Only that scalar and the encountered generator
determinants must be Laurent units. It neither enumerates nor spends the
finite-sum allowances, including when both are zero.

The [validation inventory](oracles.md#finite-sum-hecke-inversion) separates
pinned literal products, elementary nilpotent-unit formulas and structural
checks. The [source notes](provenance.md#finite-sum-hecke-inversion)
distinguish the existing upstream inverse from this general extension.
Run `npm run test:hecke-inverse-package` after a build for the installed
facades, declaration contracts and lazy-loading checks. It also checks
production ESM initial/cold-load budgets in raw, gzip and Brotli bytes,
without a browser run or the full ordinary-picker build.

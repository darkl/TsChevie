# From a marked spectrum to Spin character values

For an odd prime power `q`, start with the decorated dual spectrum and the rational Jordan
class in its chosen frame. The field determines the Frobenius orbits, signs and roots of
unity. Each value is a `CyclotomicHalfPolynomial` in $q^{1/2}$. Use `toCanonical` to
read exact coefficients and `evaluate` to specialize the polynomial.

| Target                                         | Entry point                                                       | Output                                          |
| ---------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------- |
| Standard general spin $J$                      | `generalSpinCharacter`                                            | One or two ordinary rows and the splitting test |
| Spin, including the vector image $\Omega$      | `spinPacket`                                                      | One, two or four individual values              |
| Regular embedding with two central coordinates | `regularSpinValue`                                                | One value with the prescribed central character |
| Half-spin                                      | [Diagonal orbits and extensions](#diagonal-orbits-and-extensions) | An induced row or two extensions                |

The spectrum determines which sum or pair to evaluate. The class marks
fix the signs at the chosen lift. In particular, `lift` selects a point
above the vector class, while `spinor` records the proper conjugator.
Keep both choices when combining an ordinary column and a signed difference.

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

## Diagonal orbits and extensions

In split type D of even rank, fix the volume $v$ killed by the quotient.
Use members trivial on $v$. Record the coset by $F(g)=v^e g$, with
`volume: 0` on the rational Spin image and `volume: 1` outside it.

1. For a supplied two-member orbit of $h_v$, `halfSpinOrbitValue` takes its two
   zero-based indices in the packet. The induced character is their sum on
   the image and zero outside. The marking certifies the action and the
   volume character.
2. For a member fixed by both diagonal actions, `stableHalfSpinValues`
   evaluates (34.1) from a regular-embedding row at $t^e g$ where $F(t)=vt$.
   Supply the central value at $t^2$ and the phase of the chosen square root.
   Changing the root interchanges the two extensions.
3. For a stable member of a spinor pair, use [half-spin pairs and matching
   forks](half-spin.md) or the [quadratic fork](orthogonal-spin-return.md#equal-rows-and-half-spin-descent).
   The additional `blocks` use the selected Levi frame. On the nonlifting
   coset `transportTuple` receives both the geometric positions under
   $y\mapsto-y^q$ and the rational positions after removing $d$.
   The determinant cut uses the latter. Removing free summands of total
   dimension $4j$ shifts the residual lattice index by $j$ modulo two.
   Supply the ambient quotient index. The evaluator applies the shift.

At a separated Levi position the simultaneous kernel bit $i$ is independent
of $e$. Compute it with `halfSpinObstruction` from the actual selected
determinants before removing $d^e$. For a return of dimension $2j$ the
correction to the determinant exponent is $ej(d_i\bmod 2)$.
`halfSpinLeviValues` applies (34.2) to the ordered free pair at $d^{-e}y$
and the two residual members at one marked lift. At $i=0$ the two
tensor sums have equal and opposite involution signs respectively, with
common factor $\gamma_f^e$. Both vanish at $i=1$.

## Regular embeddings

`regularSpinValue` uses the three cases of Proposition 34.3 of the manuscript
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

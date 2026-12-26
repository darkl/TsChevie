import { rootdatum, Rational, symbolicElement } from 'tschevie';
import {
  faithfulSpinCharacter,
  dominoSpinCharacter,
  staircaseSpinCharacter,
  halfSpinCharacter,
  halfSpinForkCharacter,
  graphSpinCharacter,
  mixedSpinCharacter,
  orthogonalSpinReturn,
  generalSpinCharacter,
  faithfulGSpinCharacterExpression,
  faithfulSpinPacketExpression,
  exchangedSpinPacketExpression,
  signedSpinPacketExpression,
  signedSpinCentre,
  signedSpinDiagonalCocycle,
  spinClassFibre,
  spinClassFusion,
  spinCharacterCatalog,
  spinClassCatalog,
  vectorSpinCharacterExpression,
  regularSpinValue,
  spinPacket,
  halfSpinOrbitValue,
  halfSpinObstruction,
  graphSpinCalibration,
  pairedSpinCharacter,
  signedSpinInduction,
  signedSpinStartingPair,
  spinGreenTerm,
  spinLocalGreen,
} from 'tschevie/unipotent';

const catalog: import('tschevie').SpinCharacterCatalog = spinCharacterCatalog(8, 3);
const target: import('tschevie/unipotent').SpinCharacterTarget = { quotient: 1 };
for (const family of catalog.families(target)) {
  const source: import('tschevie').SpinCharacterSource = family.source;
  const eligible: true | import('tschevie').SpinVolumeCongruence = family.eligibility;
  if (source.kind === 'paired') {
    signedSpinCentre(source.label, family.residue);
  }
}
for (const row of catalog.rows(3, 'projectiveOmega')) {
  const image: import('tschevie').SpinCharacterRow = row;
  spinPacket(image.fieldSize, image.parameter);
}
for (const orbit of catalog.halfSpinOrbits(3, 1)) {
  const marked: import('tschevie').HalfSpinRowOrbit = orbit;
  if (marked.kind === 'exchanged') {
    const pair: readonly [
      import('tschevie').SpinCharacterRow,
      import('tschevie').SpinCharacterRow,
    ] = marked.rows;
  }
}
// @ts-expect-error The two half-spin lattices have indices zero and one.
catalog.rows(3, { quotient: 2 });
// @ts-expect-error The branch belongs to an odd field.
spinCharacterCatalog(8, 2);

const columnCatalog: import('tschevie').SpinClassCatalog = spinClassCatalog(8, 3);
const imageTarget: import('tschevie/unipotent').SpinImage = { quotient: 0 };
for (const f of catalog.halfSpinFamilies(0)) {
  const full: import('tschevie/unipotent').HalfSpinRowFamily = f;
  const degree: import('tschevie').RationalLaurentPolynomial = full.degree;
  for (const c of columnCatalog.halfSpinFamilies(0)) {
    if (c.volume === 0) {
      const image: readonly import('tschevie').HalfSpinImageFormula[] = full.imageExpressions(c);
    } else {
      const other: import('tschevie').HalfSpinNonliftingFormula = full.nonliftingFormula(c);
      if (other.kind === 'torus') {
        const marks: import('tschevie').HalfSpinTorusMarks = {
          transportTuple(position: import('tschevie').HalfSpinTorusPosition): 1 | -1 {
            if (position.opposite) {
              return -1;
            }
            return 1;
          },
        };
        const formula: import('tschevie/unipotent').HalfSpinTorusExpression =
          other.expression(marks);
        const domain: import('tschevie').HalfSpinTorusDomain = formula.eigenvalues;
        const terms: readonly import('tschevie').HalfSpinTorusTerm[] = formula.branches[0].terms;
        const pairing: readonly import('tschevie').HalfSpinTorusPairing[] = terms[0].pairing;
        const result: import('tschevie').CyclotomicHalfPolynomial = formula.polynomialValue(
          3,
          [1],
          [1],
        );
      }
    }
  }
}
for (const row of catalog.halfSpinRows(3, 1)) {
  const full: import('tschevie').HalfSpinCharacterRow = row;
  for (const column of columnCatalog.halfSpinClasses(3, 1)) {
    const value: import('tschevie').CyclotomicHalfPolynomial = full.value(column);
  }
}
const cosets: import('tschevie').HalfSpinClassCounts = columnCatalog.halfSpinCounts(0);
for (const full of columnCatalog.halfSpinClasses(3, 0)) {
  const column: import('tschevie').HalfSpinCatalogClass = full;
  const position: import('tschevie').HalfSpinObstruction = column.obstruction([]);
  if (column.volume === 1) {
    const point: import('tschevie/unipotent').HalfSpinPoint = column.point;
    const twisted: import('tschevie').HalfSpinNonliftingFamily = column.family;
  } else {
    const image: import('tschevie').SpinCatalogClass = column.image;
  }
}
// @ts-expect-error Cosets use the lifting bit independent of the kernel index.
columnCatalog.halfSpinFamilies(1, 2);
for (const family of columnCatalog.families(imageTarget)) {
  const entry: import('tschevie').SpinClassFamily = family;
  const size: import('tschevie').RationalLaurentPolynomial = entry.classSize;
}
for (const column of columnCatalog.classes(3, 'projectiveOmega')) {
  const selected: import('tschevie').SpinCatalogClass = column;
  const point: import('tschevie/unipotent').SpinPacketPoint = selected.point;
}
// @ts-expect-error A rational coset is not a finite central image.
columnCatalog.families('nonlifting');
// @ts-expect-error A class field branch must be odd.
spinClassCatalog(8, 6);

const signedLabel: import('tschevie').SignedSpinPacketLabel = {
  symbol: [[0], []],
  exceptional: [1],
  coveringSign: 1,
};
const pinnedPoint: import('tschevie').SignedSpinPacketPoint = {
  primary: [{ eigenvalue: 1, partition: [3], signs: [1] }],
  column: { plusOne: '2' },
  lift: 1,
  spinor: 1,
  domino: {
    complete: () => ({ spinor: 1 }),
    transport(position: import('tschevie').SpinDominoPosition) {
      if (position.opposite) {
        return { sign: -1 };
      }
      return { sign: 1 };
    },
  },
};
const pinnedRow: import('tschevie').SignedSpinPacketExpression = signedSpinPacketExpression(
  signedLabel,
  pinnedPoint,
  3,
);
const diagonalLabel = { symbol: [[3], [0]] } as const;
const anchor: import('tschevie').SpinClassProjection = {
  primary: [{ degree: 1, sign: 1, partition: [6], quadratic: -1 }],
  orientation: 'even',
};
const fibre: import('tschevie/unipotent').SpinClassFibre = spinClassFibre(anchor, 5);
const primary = [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }] as const;
const fusion: import('tschevie').SpinClassFusion = spinClassFusion({ primary }, 3);
const conversion: import('tschevie').SpinOppositeLift | undefined = fusion.oppositeLift;
const translated: import('tschevie/unipotent').SpinFusionMarks = fusion.translate(
  { side: 0, spinor: 1, lift: 1 },
  'V0',
);
const columnBranch: import('tschevie').SpinClassFusionBranch = fusion.branches[0];
const image: import('tschevie').SpinQuotientFusion = columnBranch.projectiveOmega;
columnBranch.classIndex(translated);
// @ts-expect-error Fusing the opposite class requires the eigenvalue on every free return.
spinClassFusion(anchor, 5);
const comparison: import('tschevie').SignedSpinPullback = { lift: 1, spinor: 1, transport: 1 };
const cocycle = signedSpinDiagonalCocycle(
  diagonalLabel,
  {
    ...comparison,
    orientation: 'even',
    primary: [
      {
        degree: 1,
        sign: 1,
        partition: [6],
        quadratic: -1,
        element: symbolicElement('z', { fieldDegree: 1 }),
      },
    ],
  },
  comparison,
  5,
);
const actions: import('tschevie/unipotent').SpinVolumeActions | undefined = signedSpinCentre(
  { ...diagonalLabel, diagonalCocycle: cocycle },
  5,
).volumeActions;
const representative: import('tschevie').SpinClassMarks =
  fibre.representatives[fibre.classIndex(comparison)];
// @ts-expect-error The cocycle is an index, independent of the sign on a covering lift.
signedSpinCentre({ ...diagonalLabel, diagonalCocycle: representative.lift }, 5);
// @ts-expect-error A chosen pullback requires the marks of both lifts.
signedSpinDiagonalCocycle(diagonalLabel, pinnedPoint, { spinor: 1 }, 3);
const selection: import('tschevie').SpinCentralCharacter = signedSpinCentre(signedLabel, 3);
const kernel: import('tschevie/unipotent').EligibleHalfSpinKernel = selection.halfSpin[0];
const orbit: import('tschevie').HalfSpinOrbit | undefined = kernel.orbits?.[0];
const chosen: import('tschevie/unipotent').HalfSpinOrbitSelection = {
  quotient: kernel.quotient,
  member: 0,
};
// @ts-expect-error A lifting obstruction belongs to the class, separate from the quotient index.
const wrongKernel: import('tschevie').HalfSpinOrbitSelection = { volume: 1, member: 0 };
// @ts-expect-error The formal central character needs an odd field branch.
signedSpinCentre(signedLabel, 4);
const signedOptions: import('tschevie/unipotent').SignedSpinSpecialization = {
  fieldSize: 27,
  eigenvalues: {},
};
const rule: import('tschevie').SpinPrimitiveSign | undefined =
  pinnedRow.differences[0][0].theta.primitiveSign;
pinnedRow.polynomialValues(signedOptions);
// @ts-expect-error A covering and a spinor mark must both be supplied.
signedSpinPacketExpression(signedLabel, { primary: pinnedPoint.primary, spinor: 1 }, 3);
// @ts-expect-error A residue branch is odd modulo eight.
signedSpinPacketExpression(signedLabel, pinnedPoint, 2);

const spinPair: import('tschevie').SpinPairParameter = {
  logarithm: [new Rational(-1, 8), new Rational(-1, 4)],
};
const faithful: import('tschevie/unipotent').FaithfulSpinCharacter = faithfulSpinCharacter(
  rootdatum('spin', 5),
  3,
  spinPair,
);
const conditionalKind: 'individual' | 'sum' | 'projection' = faithful.kind;
const faithfulTerms: readonly import('tschevie').SpinTorusTerm[] = faithful.terms;
const faithfulValues: import('tschevie').SpinUniformValues = faithful.unipotent;
const returnBlock: import('tschevie').PairedSpinBlock = {
  degree: 1,
  sign: -1,
  phase: new Rational(1, 8),
  partition: [1],
};
const pairedLabel: import('tschevie/unipotent').PairedSpinParameter = {
  dimension: 5,
  multiplier: new Rational(1, 2),
  blocks: [returnBlock],
};
const paired: import('tschevie').PairedSpinCharacter = pairedSpinCharacter(3n, pairedLabel);
const framedPoint: import('tschevie').PairedSpinClass = {
  primary: [{ eigenvalue: 1, partition: [5], signs: [1] }],
  lift: 1,
  spinor: 1,
  cut: (_tuple: import('tschevie').PairedSpinCut) => 1,
  transport: (
    _source: import('tschevie').PairedSpinSource,
  ): import('tschevie').PairedSpinTransport => ({ sign: 1 }),
  complete: (_flag: import('tschevie').PairedSpinFlag) => ({ spinor: 1 }),
};
const pairedTrace: import('tschevie/unipotent').PairedSpinTrace = paired.trace(framedPoint);
const pairedOrdinary: import('tschevie').FaithfulSpinCharacter = paired.ordinary;
const pairedTerms: readonly import('tschevie').PairedSpinTerm[] = pairedTrace.terms;
const pairedColumn: import('tschevie').CyclotomicHalfPolynomial = pairedTrace.column(pairedTrace);
// @ts-expect-error The sign of the actual spin lift is mandatory.
paired.trace({ ...framedPoint, lift: undefined });
// @ts-expect-error A return has a linear or unitary sign.
const invalidReturn: import('tschevie').PairedSpinBlock = { ...returnBlock, sign: 0 };
const signedProduct: import('tschevie').SignedSpinProduct = {
  group: 'SO',
  linear: { factors: [{ degree: 2, partition: [1], character: 'b' }] },
  character: [5],
  residualDimension: 1,
};
const signedPoint: import('tschevie/unipotent').SignedSpinClass = {
  primary: [{ eigenvalue: 1, partition: [5], signs: [1] }],
  spinor: 1,
  complete: (
    frame: import('tschevie').SignedSpinFrame,
  ): import('tschevie').SignedSpinCompletion => ({ spinor: 1 }),
};
const signedTrace: import('tschevie').SignedSpinTrace = signedSpinInduction(
  9,
  signedProduct,
  signedPoint,
);
const signedColumn: import('tschevie/unipotent').CyclotomicHalfPolynomial =
  signedTrace.column(signedTrace);
const signedPair: readonly [typeof signedColumn, typeof signedColumn] =
  signedTrace.constituents(signedColumn);
// @ts-expect-error A parabolic trace has different marked terms from a paired Levi trace.
pairedTrace.column(signedTrace);
// @ts-expect-error The ordered pair retains its immutable tuple type.
signedPair[0] = signedColumn;
const greenParameter: import('tschevie').SpinGreenParameter = {
  residualDimension: 6,
  form: 'nonsplit',
  primitive: 1,
  cutZeroSign: 1,
  spinor: 1,
  partition: [5, 2, 2, 1],
  signs: [1, 1],
  complete(flag: import('tschevie').SpinGreenFlag): 1 | -1 {
    const residual: import('tschevie/unipotent').SignedSpinFixed = flag.residual;
    return residual.signs[0];
  },
};
const marked: import('tschevie').SpinLocalGreen = spinLocalGreen(3n, greenParameter);
const twist: import('tschevie/unipotent').SpinGreenValue = marked.twist([[], [1]], 3);
const mixedPoint: import('tschevie').SpinGreenPoint = {
  theta: 1,
  transport: twist.regularValue,
  factors: [twist.value],
};
const greenCoefficient: import('tschevie').SpinGreenTerm = spinGreenTerm(twist, {
  gaussProduct: signedColumn,
  centralizerRankSign: -1,
  points: [mixedPoint],
});
const regularTerm: import('tschevie/unipotent').CyclotomicHalfPolynomial = greenCoefficient.regular;
// @ts-expect-error A quartic return requires its primitive and reference cut.
spinLocalGreen(3, {
  residualDimension: 6,
  form: 'nonsplit',
  spinor: 1,
  complete: () => 1,
  partition: [5, 1],
  signs: [1, 1],
});
// @ts-expect-error Two-block returns require a frame completion.
spinLocalGreen(9, { residualDimension: 3, spinor: 1, partition: [3], signs: [1] });
// @ts-expect-error Local twisted values are immutable.
twist.value = marked.untwisted;
const dominoLabel: import('tschevie').DominoSpinParameter = {
  dimension: 7,
  multiplier: new Rational(0),
  exceptional: { phase: new Rational(1, 4), partition: [3] },
  blocks: [],
};
const domino: import('tschevie/unipotent').DominoSpinCharacter = dominoSpinCharacter(
  9n,
  dominoLabel,
);
const dominoPoint: import('tschevie').DominoSpinClass = {
  primary: [{ eigenvalue: 1, partition: [3, 2, 2], signs: [1] }],
  spinor: 1,
  lift: 1,
  complete(flag: import('tschevie/unipotent').DominoSpinFlag): { readonly spinor: 1 | -1 } {
    return { spinor: flag.residual?.signs[0] ?? 1 };
  },
};
const dominoTrace: import('tschevie').DominoSpinTrace = domino.trace(dominoPoint);
const dominoCoefficient: Rational = dominoTrace.terms[0].twist.coefficient;
const dominoPair: readonly [typeof signedColumn, typeof signedColumn] = domino.values(
  dominoPoint,
  '322(1)',
);
// @ts-expect-error The two ordered constituents are an immutable tuple.
dominoPair[0] = signedColumn;
// @ts-expect-error The exceptional pair has an actual similitude phase.
dominoSpinCharacter(5, { ...dominoLabel, exceptional: { partition: [3] } });
// @ts-expect-error Negation in even rank forces the split vector form in this domain.
dominoSpinCharacter(5, { ...dominoLabel, form: 'nonsplit' });
const staircaseLabel: import('tschevie').StaircaseSpinParameter = {
  dimension: 7,
  multiplier: new Rational(1, 2),
  exceptional: { phase: new Rational(1, 2), partition: [2, 1] },
  blocks: [],
};
const staircase: import('tschevie/unipotent').StaircaseSpinCharacter = staircaseSpinCharacter(
  3n,
  staircaseLabel,
);
const halfSpinLabel: import('tschevie').HalfSpinParameter = {
  dimension: 12,
  multiplier: new Rational(1, 2),
  end: 1,
  dualLift: 1,
  exceptional: { phase: new Rational(1, 2), partition: [3, 2, 1] },
  blocks: [],
};
const graphLabel: import('tschevie/unipotent').GraphSpinParameter = { symbol: [[2], [0]] };
const mixedLabel: import('tschevie').MixedSpinParameter = {
  symbol: [[1], []],
  multiplier: new Rational(1, 2),
  exceptional: { phase: new Rational(1, 2), partition: [1] },
};
const mixedSpin: import('tschevie/unipotent').MixedSpinCharacter = mixedSpinCharacter(
  3n,
  mixedLabel,
);
const mixedSpinPoint: import('tschevie/unipotent').MixedSpinPoint = {
  primary: [{ eigenvalue: 1, partition: [7], signs: [1] }],
  lift: 1,
  spinor: 1,
  transportTuple(
    tuple: import('tschevie').MixedSpinPosition,
  ): import('tschevie/unipotent').PairedSpinTransport {
    return { sign: tuple.large };
  },
};
const mixedWords: readonly import('tschevie').MixedSpinWord[] = mixedSpin.weights;
if (mixedSpin.kind === 'spinor') {
  const difference: import('tschevie/unipotent').MixedSpinTrace = mixedSpin.trace(mixedSpinPoint);
  const both: readonly [typeof signedColumn, typeof signedColumn] = mixedSpin.values(
    mixedSpinPoint,
    {
      plusOne: '7',
    },
  );
  // @ts-expect-error The cyclic even-dimensional component does not occur in type B.
  mixedSpin.cyclic;
} else {
  const four: import('tschevie').GraphSpinValues = mixedSpin.values(mixedSpinPoint, {});
  const pairTrace: import('tschevie').MixedSpinGraphTrace = mixedSpin.trace(mixedSpinPoint);
}
// @ts-expect-error The mixed trace requires the covering mark.
mixedSpin.trace({ primary: mixedSpinPoint.primary, spinor: 1 });
const graph: import('tschevie').GraphSpinCharacter = graphSpinCharacter(3, graphLabel);
const graphPoint: import('tschevie').GraphSpinPoint = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  spinor: 1,
  transportTuple(
    tuple: import('tschevie/unipotent').GraphSpinPosition,
  ): import('tschevie').PairedSpinTransport {
    if (tuple.opposite) {
      return { sign: -1 };
    }
    return { sign: 1, positiveFamily: 1 };
  },
};
const graphTrace: import('tschevie').GraphSpinTrace = graph.trace(graphPoint);
const graphValues: import('tschevie/unipotent').GraphSpinValues = graph.values(graphPoint, {
  plusOne: '71(2)',
});
const graphTest: import('tschevie/unipotent').GraphSpinCalibration = graphSpinCalibration(9n, 4, 1);
if (graph.kind === 'ordered') {
  const sigma: readonly [1, -1] = graph.sigma;
  // @ts-expect-error Only an equal-row symbol has relative forks.
  graph.matchingSign;
}
// @ts-expect-error A vector class alone does not select a proper spinor mark.
graph.trace({ primary: graphPoint.primary });
const halfSpin: import('tschevie/unipotent').HalfSpinCharacter = halfSpinCharacter(
  3n,
  halfSpinLabel,
);
const exchangedPoint: import('tschevie').HalfSpinPoint = {
  fixed: { partition: [5, 1], signs: [1, 1] },
  spinor: 1,
  lift: 1,
  free: [],
  transportTuple(tuple: import('tschevie').HalfSpinPosition): 1 | -1 {
    if (tuple.opposite) {
      return -1;
    }
    return 1;
  },
};
if (halfSpin.kind === 'staircase') {
  const calibration: import('tschevie/unipotent').HalfSpinCalibration = halfSpin.calibration;
  const exchangedTrace: import('tschevie').StaircaseSpinTrace = halfSpin.nonlifting(exchangedPoint);
}
// @ts-expect-error The two dual lifts give different extensions.
halfSpinCharacter(3, { dimension: 12, multiplier: new Rational(1, 2), end: 1, blocks: [] });
// @ts-expect-error Only a surviving pair has an ordered difference.
halfSpin.nonlifting(exchangedPoint);
const forkLabel: import('tschevie/unipotent').HalfSpinForkParameter = {
  partition: [1],
  exceptional: [2],
  dualLift: 1,
  quotient: 1,
};
declare const suppliedSpinTotal: import('tschevie').CyclotomicHalfPolynomial;
const assembled: import('tschevie').SpinPacket = spinPacket(3, {
  kind: 'paired',
  symbol: [[2], [0]],
  multiplier: new Rational(1, 2),
});
const suppliedPoint: import('tschevie/unipotent').SpinPacketPoint = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
};
assembled.values(suppliedPoint);
const ordinaryLabel: import('tschevie').FaithfulSpinPacketLabel = { symbol: [[2], [0]] };
const markedSpin: import('tschevie/unipotent').FaithfulSpinPacketPoint = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
};
const symbolicPacket: import('tschevie').FaithfulSpinPacketExpression =
  faithfulSpinPacketExpression(ordinaryLabel, markedSpin, 3);
const pairedBlock: import('tschevie').ExchangedSpinBlock = {
  degree: 1,
  sign: -1,
  partition: [1],
  character: 'k',
  exchanged: false,
};
const exchangedLabel: import('tschevie/unipotent').ExchangedSpinPacketLabel = {
  symbol: [[0], []],
  blocks: [pairedBlock],
};
const pairedPoint: import('tschevie').ExchangedSpinPacketPoint = {
  primary: [{ eigenvalue: 1, partition: [5], signs: [1] }],
  column: { plusOne: '5' },
  lift: 1,
  spinor: 1,
  cut: ({ primaries }) => {
    const start: import('tschevie').ExchangedSpinStart = primaries[0];
    return 1;
  },
  free: { complete: () => ({ spinor: 1 }), transport: () => ({ sign: 1 }) },
};
const exchangedRows: import('tschevie').ExchangedSpinPacketExpression =
  exchangedSpinPacketExpression(exchangedLabel, pairedPoint, 3);
const powers: readonly import('tschevie').SpinPacketPower[] =
  exchangedRows.differences[0][0].theta.powers;
const ordered: import('tschevie/unipotent').SpecializedExchangedSpinPacket =
  exchangedRows.specialize({ fieldSize: 3, character: [0], eigenvalues: {} });
// @ts-expect-error Every free orbit needs the Frobenius exchange bit.
const incompleteBlock: import('tschevie').ExchangedSpinBlock = {
  degree: 1,
  sign: 1,
  partition: [1],
  character: 'k',
};
// @ts-expect-error A determinant cut is a required rational mark.
exchangedSpinPacketExpression(exchangedLabel, markedSpin, 3);
const rowTerms: readonly import('tschevie').FaithfulSpinPacketTerm[] = symbolicPacket.rows[0].terms;
const signedPacket: import('tschevie/unipotent').SpecializedFaithfulSpinPacket =
  symbolicPacket.specialize({ fieldSize: 27n, eigenvalues: {} });
// @ts-expect-error The field branch is a residue class modulo eight.
faithfulSpinPacketExpression(ordinaryLabel, markedSpin, 27);
// @ts-expect-error The Spinor comparison cannot be inferred from the covering lift.
faithfulSpinPacketExpression(ordinaryLabel, { primary: markedSpin.primary, lift: 1 }, 3);
halfSpinOrbitValue(assembled, [0, 2], { volume: 0, point: suppliedPoint });
declare const projection: import('tschevie/unipotent').OrthogonalCharacterExpression;
const vectorTwist: import('tschevie').VectorSpinTwist = {
  norm: symbolicElement('N', { fieldDegree: 1 }),
  normCharacter: 'nu',
};
const normRow: import('tschevie').VectorSpinCharacterExpression = vectorSpinCharacterExpression(
  projection,
  vectorTwist,
);
const centreBranch: import('tschevie/unipotent').SpinCentralCondition =
  normRow.centralConditions[0];
const phase: import('tschevie').SpinVolumeCongruence | undefined = centreBranch.volume;
const restriction: import('tschevie/unipotent').VectorSpinRestriction = normRow.restriction;
const specialized: import('tschevie').SpecializedVectorSpinCharacter = normRow.specialize({
  fieldSize: 7,
  eigenvalues: { N: new Rational(1, 3) },
  character: [1],
});
// @ts-expect-error A norm twist also needs the Clifford norm of the point.
vectorSpinCharacterExpression(projection, { normCharacter: 'nu' });
const faithfulFormula: import('tschevie').FaithfulGSpinCharacterExpression =
  faithfulGSpinCharacterExpression(
    rootdatum('so', 3),
    {
      factors: [{ degree: 1, sign: -1, character: 'k', partition: [1] }],
      multiplierCharacter: 'm',
    },
    {
      vector: {
        kind: 'odd-orthogonal',
        stratum: 'semisimple-cycles',
        cycles: [],
        plusOne: { rank: 1 },
      },
      lift: 1,
    },
  );
const faithfulPowers: readonly import('tschevie/unipotent').FaithfulGSpinPower[] =
  faithfulFormula.terms[0].theta.powers;
const specializedFaithful: import('tschevie').SpecializedFaithfulGSpinCharacter =
  faithfulFormula.specialize({ fieldSize: 3, eigenvalues: {}, character: [0, 1] });
// @ts-expect-error A faithful label includes the nonsquare multiplier.
const incompleteFaithful: import('tschevie').FaithfulGSpinCharacter = { factors: [] };
const withReturn: import('tschevie').FaithfulGSpinCharacter = {
  symbol: [[1], [0]],
  constituent: '+',
  factors: [],
  multiplierCharacter: 'm',
};
const returnRow = faithfulGSpinCharacterExpression(rootdatum('so', 4), withReturn, {
  vector: {
    kind: 'even-orthogonal',
    stratum: 'semisimple-cycles',
    cycles: [],
    orientation: 'unique',
    minusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
  },
  lift: 1,
});
const signRule: import('tschevie/unipotent').SpinReturnSign | undefined =
  returnRow.terms[0].theta.sourceSign;
const selectedReturn: import('tschevie').ClassicalSymbol = returnRow.symbol;
const general: import('tschevie').GeneralSpinCharacter = generalSpinCharacter(3, {
  kind: 'faithful',
  symbol: [[2], [0]],
  multiplier: new Rational(1, 2),
  factors: [],
});
regularSpinValue({ kind: 'induced', row: general, coset: 'outside' });
// @ts-expect-error A point on CJ also needs its central torus pairing.
regularSpinValue({ kind: 'induced', row: general, coset: 'inside', point: suppliedPoint });
// @ts-expect-error A volume coset is one bit.
halfSpinObstruction(5, 2, []);
const returnLabel: import('tschevie').OrthogonalReturnParameter = { symbol: [[1], [1]] };
const orthogonalReturn: import('tschevie/unipotent').OrthogonalSpinReturn = orthogonalSpinReturn(
  3,
  returnLabel,
);
const returnPoint: import('tschevie').OrthogonalReturnPoint = {
  primary: [{ eigenvalue: 1, partition: [3, 2, 2, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
};
if (orthogonalReturn.kind === 'fork') {
  const extension: import('tschevie').HalfSpinReturnFork = orthogonalReturn.halfSpin({
    dualLift: 1,
  });
  const signed: import('tschevie/unipotent').MixedSpinTrace = orthogonalReturn.trace(returnPoint);
  void extension;
  void signed;
  // @ts-expect-error The quotient extension requires the actual dual lift.
  orthogonalReturn.halfSpin({});
} else {
  const packet: import('tschevie').OrthogonalReturnTrace = orthogonalReturn.trace(returnPoint);
  const induced: import('tschevie').HalfSpinInducedReturn = orthogonalReturn.halfSpin();
  const marks: import('tschevie').ReturnPullback = { spinor: 1, lift: -1 };
  void packet;
  induced.lifting(returnPoint, marks, suppliedSpinTotal);
  induced.lifting(returnPoint, marks);
  // @ts-expect-error The diagonal pullback needs its own lift and spinor marks.
  induced.lifting(returnPoint);
  const components: import('tschevie').OrthogonalReturnComponents =
    orthogonalReturn.ordinary.value(returnPoint);
  const sources: readonly import('tschevie/unipotent').OrthogonalReturnSource[] =
    orthogonalReturn.ordinary.sources;
  const computed: import('tschevie').GraphSpinValues = orthogonalReturn.values(returnPoint);
  void components;
  void sources;
  void computed;
}
// @ts-expect-error The spinor mark alone does not identify the lift.
orthogonalReturn.trace({ primary: returnPoint.primary, spinor: 1 });

const forkRow: import('tschevie').HalfSpinForkCharacter = halfSpinForkCharacter(9, forkLabel);
const forkBranch: import('tschevie').HalfSpinBranching = forkRow.branching;
const forkWeights: readonly import('tschevie').HalfSpinForkWeight[] = forkRow.weights;
const forkTrace: import('tschevie/unipotent').HalfSpinForkTrace = forkRow.nonlifting({
  ...exchangedPoint,
  transportTuple(tuple: import('tschevie').HalfSpinPosition): 1 | -1 {
    const selection: import('tschevie').HalfSpinRefinement | undefined = tuple.refinement;
    return selection?.theta ?? 1;
  },
});
const forkTerms: readonly import('tschevie/unipotent').HalfSpinForkTerm[] = forkTrace.terms;
if (forkRow.kind === 'mixed') {
  const mixedForkPair: import('tschevie').MixedSpinForks = forkRow.lifting;
} else {
  const pureForkPair: import('tschevie').GraphSpinForks = forkRow.lifting;
}
// @ts-expect-error The matching pair must retain the lift inside the selected Levi.
halfSpinForkCharacter(3, { partition: [1] });
// @ts-expect-error A quotient character uses the quotient column on the nonlifting coset.
forkRow.values(exchangedPoint, '71(2)');
const corePoint: import('tschevie').StaircaseSpinPoint = {
  ...staircase.reference,
  transportTuple(tuple: import('tschevie/unipotent').StaircaseSpinTuple): 1 | -1 {
    return tuple.primitive;
  },
};
const coreTrace: import('tschevie').StaircaseSpinTrace = staircase.trace(corePoint);
const coreValues: readonly [typeof signedColumn, typeof signedColumn] = staircase.values(corePoint);
const coreCycles: readonly import('tschevie').QuadraticSpinSeriesTerm[] = coreTrace.terms;
// @ts-expect-error A staircase label requires its self-opposite pair.
staircaseSpinCharacter(3, { dimension: 7, multiplier: new Rational(0), blocks: [] });
// @ts-expect-error The two primitive comparisons are signs.
staircase.trace({ ...corePoint, transportTuple: () => 0 });
const spinSeed: import('tschevie').SignedSpinStart = {
  dimension: 6,
  index: 0,
  cutZeroSign: 1,
  coveringSign: 1,
};
const startingPair: import('tschevie/unipotent').SignedSpinStartingPair = signedSpinStartingPair(
  9n,
  spinSeed,
);
const startingProduct: import('tschevie').SignedSpinProduct = {
  ...signedProduct,
  form: 'split',
  residualDimension: startingPair.dimension,
  residual: startingPair,
};
const startingValue: (
  point: import('tschevie').SignedSpinStartingPoint,
) => import('tschevie/unipotent').SignedSpinStartingValue = startingPair.at;
const startingDifference: typeof signedColumn = startingPair.residual(
  [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }],
  'unique',
);
// @ts-expect-error A six-dimensional cut must be calibrated against a primitive sign.
signedSpinStartingPair(5, { dimension: 6, index: 0, coveringSign: 1 });
// @ts-expect-error The two rooted factors in dimension four have distinct labels.
signedSpinStartingPair(5, { dimension: 4, coveringSign: -1 });
// @ts-expect-error Standard general spin must specify the scalar character.
const missingSpinScalar: import('tschevie').SignedSpinProduct = {
  ...signedProduct,
  group: 'GSpin',
};

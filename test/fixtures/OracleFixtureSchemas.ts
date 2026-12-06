// Generated from committed exact oracle structures; regenerate with scripts/generate-fixture-types.ts.
// Numeric coefficients remain in the oracle JSON files with their recorded MIT provenance.
import type { JsonSchema } from './JsonSchema.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
const schema0: JsonSchema = { kind: 'number' };
const schema1: JsonSchema = { kind: 'array', element: schema0 };
const schema2: JsonSchema = { kind: 'array', element: schema1 };
const schema3: JsonSchema = { kind: 'string' };
const schema4: JsonSchema = { kind: 'tuple', elements: [schema0, schema3, schema3] };
const schema5: JsonSchema = { kind: 'array', element: schema4 };
const schema6: JsonSchema = { kind: 'array', element: schema5 };
const schema7: JsonSchema = { kind: 'array', element: schema3 };
const schema8: JsonSchema = { kind: 'boolean' };
const schema9: JsonSchema = { kind: 'literal', value: 'spin' };
const schema10: JsonSchema = { kind: 'literal', value: 'sp' };
const schema11: JsonSchema = { kind: 'literal', value: 'psp' };
const schema12: JsonSchema = { kind: 'literal', value: 'csp' };
const schema13: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema10, schema11, schema12],
};
const schema14: JsonSchema = { kind: 'array', element: schema7 };
const schema15: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema16: JsonSchema = { kind: 'array', element: schema15 };
const schema17: JsonSchema = { kind: 'array', element: schema6 };
const schema18: JsonSchema = { kind: 'tuple', elements: [schema0, schema0] };
const schema19: JsonSchema = { kind: 'array', element: schema18 };
const schema20: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    order: { optional: false, schema: schema0 },
  },
};
const schema21: JsonSchema = { kind: 'array', element: schema20 };
const schema22: JsonSchema = { kind: 'null' };
const schema23: JsonSchema = { kind: 'union', alternatives: [schema0, schema22] };
const schema24: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrame: { optional: false, schema: schema1 },
  },
};
const schema25: JsonSchema = { kind: 'array', element: schema24 };
const schema26: JsonSchema = {
  kind: 'record',
  fields: {
    centralizerOrders: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
  },
};
const schema27: JsonSchema = { kind: 'array', element: schema26 };
const schema28: JsonSchema = { kind: 'literal', value: 'spin-torus' };
const schema29: JsonSchema = { kind: 'literal', value: 'spin-torus-identity' };
const schema30: JsonSchema = { kind: 'literal', value: 'spin-torus-inverse' };
const schema31: JsonSchema = { kind: 'literal', value: 'spin-torus-shear' };
const schema32: JsonSchema = { kind: 'literal', value: 'sp-identity' };
const schema33: JsonSchema = { kind: 'literal', value: 'psp-identity' };
const schema34: JsonSchema = { kind: 'literal', value: 'csp-identity' };
const schema35: JsonSchema = { kind: 'literal', value: 'csp-inverse' };
const schema36: JsonSchema = {
  kind: 'union',
  alternatives: [schema28, schema29, schema30, schema31, schema32, schema33, schema34, schema35],
};
const schema37: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    closureCovers: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema8 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema13 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema16 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema25 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema27 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    variant: { optional: false, schema: schema36 },
  },
};
const schema38: JsonSchema = { kind: 'array', element: schema37 };
const schema39: JsonSchema = { kind: 'literal', value: 'chevie-exact-half-laurent-v1' };
const schema40: JsonSchema = { kind: 'literal', value: 'chevie-bc-extensions-v1' };
const schema41: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema42: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    patch: { optional: false, schema: schema41 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema43: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema38 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema40 },
    source: { optional: false, schema: schema42 },
  },
};
const schema44: JsonSchema = { kind: 'union', alternatives: [schema5, schema3] };
const schema45: JsonSchema = { kind: 'array', element: schema44 };
const schema46: JsonSchema = { kind: 'literal', value: 'pso' };
const schema47: JsonSchema = { kind: 'union', alternatives: [schema46, schema11] };
const schema48: JsonSchema = { kind: 'array', element: schema45 };
const schema49: JsonSchema = { kind: 'union', alternatives: [schema1, schema0] };
const schema50: JsonSchema = { kind: 'array', element: schema49 };
const schema51: JsonSchema = { kind: 'array', element: schema50 };
const schema52: JsonSchema = { kind: 'array', element: schema51 };
const schema53: JsonSchema = { kind: 'array', element: schema52 };
const schema54: JsonSchema = { kind: 'array', element: schema2 };
const schema55: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema47 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    torusBipartitions: { optional: false, schema: schema53 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema56: JsonSchema = { kind: 'array', element: schema55 };
const schema57: JsonSchema = { kind: 'literal', value: 'Q' };
const schema58: JsonSchema = { kind: 'literal', value: 'chevie-exact-laurent-v1' };
const schema59: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema60: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema56 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema61: JsonSchema = { kind: 'union', alternatives: [schema46, schema11, schema12] };
const schema62: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema61 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    torusBipartitions: { optional: false, schema: schema53 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema63: JsonSchema = { kind: 'array', element: schema62 };
const schema64: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema63 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema65: JsonSchema = { kind: 'literal', value: 'sl' };
const schema66: JsonSchema = { kind: 'literal', value: 'pgl' };
const schema67: JsonSchema = { kind: 'literal', value: 'gl' };
const schema68: JsonSchema = { kind: 'literal', value: 'so' };
const schema69: JsonSchema = { kind: 'literal', value: 'gpin' };
const schema70: JsonSchema = { kind: 'literal', value: 'cso' };
const schema71: JsonSchema = { kind: 'literal', value: 'halfspin' };
const schema72: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema10,
    schema11,
    schema12,
    schema65,
    schema66,
    schema67,
    schema46,
    schema68,
    schema9,
    schema69,
    schema70,
    schema71,
  ],
};
const schema73: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema74: JsonSchema = { kind: 'array', element: schema73 };
const schema75: JsonSchema = { kind: 'union', alternatives: [schema22, schema0] };
const schema76: JsonSchema = { kind: 'array', element: schema75 };
const schema77: JsonSchema = { kind: 'union', alternatives: [schema0, schema1] };
const schema78: JsonSchema = { kind: 'array', element: schema77 };
const schema79: JsonSchema = { kind: 'array', element: schema78 };
const schema80: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema14 },
  },
};
const schema81: JsonSchema = { kind: 'array', element: schema80 };
const schema82: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema75 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema83: JsonSchema = { kind: 'array', element: schema82 };
const schema84: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema72 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowDegeneracies: { optional: false, schema: schema76 },
    rowParameters: { optional: false, schema: schema79 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema81 },
    springerSeries: { optional: false, schema: schema83 },
    symbolDegeneracies: { optional: false, schema: schema76 },
    type: { optional: false, schema: schema3 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema2 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema85: JsonSchema = { kind: 'array', element: schema84 };
const schema86: JsonSchema = { kind: 'literal', value: 'D' };
const schema87: JsonSchema = {
  kind: 'record',
  fields: {
    actual: { optional: false, schema: schema3 },
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema0 },
    difference: { optional: false, schema: schema3 },
    expected: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema86 },
    fieldSize: { optional: false, schema: schema3 },
    observedEntry: { optional: false, schema: schema3 },
    observedForm: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    reason: { optional: false, schema: schema3 },
    sourceScalarType: { optional: false, schema: schema3 },
  },
};
const schema88: JsonSchema = { kind: 'array', element: schema87 };
const schema89: JsonSchema = { kind: 'literal', value: 'chevie-classical-p2-values-v1' };
const schema90: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema85 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleLimitations: { optional: false, schema: schema88 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema89 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema91: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: true, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema92: JsonSchema = { kind: 'array', element: schema91 };
const schema93: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema69,
    schema10,
    schema11,
    schema12,
    schema70,
    schema71,
  ],
};
const schema94: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema95: JsonSchema = { kind: 'array', element: schema94 };
const schema96: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema92 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema93 },
    fieldSize: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema97: JsonSchema = { kind: 'array', element: schema96 };
const schema98: JsonSchema = { kind: 'literal', value: 'chevie-classical-class-metadata-v1' };
const schema99: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema97 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema98 },
    source: { optional: false, schema: schema59 },
  },
};
const schema100: JsonSchema = {
  kind: 'union',
  alternatives: [schema46, schema68, schema9, schema70, schema69, schema71],
};
const schema101: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema0 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema102: JsonSchema = { kind: 'array', element: schema101 };
const schema103: JsonSchema = { kind: 'array', element: schema23 };
const schema104: JsonSchema = { kind: 'never' };
const schema105: JsonSchema = { kind: 'array', element: schema104 };
const schema106: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema100 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowDegeneracies: { optional: false, schema: schema76 },
    rowParameters: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema81 },
    springerSeries: { optional: false, schema: schema102 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    type: { optional: false, schema: schema3 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema105 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema107: JsonSchema = { kind: 'array', element: schema106 };
const schema108: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema46 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema109: JsonSchema = { kind: 'array', element: schema108 };
const schema110: JsonSchema = {
  kind: 'record',
  fields: {
    column: { optional: false, schema: schema0 },
    difference: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    expected: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema100 },
    fieldSize: { optional: false, schema: schema3 },
    iccBlocks: { optional: false, schema: schema0 },
    legacy: { optional: false, schema: schema3 },
    legacyReproduction: { optional: false, schema: schema3 },
    legacyScalarType: { optional: false, schema: schema3 },
    patched: { optional: false, schema: schema3 },
    patchedScalarType: { optional: false, schema: schema3 },
    reflectionDegrees: { optional: false, schema: schema1 },
    row: { optional: false, schema: schema0 },
  },
};
const schema111: JsonSchema = { kind: 'array', element: schema110 };
const schema112: JsonSchema = { kind: 'literal', value: 'chevie-split-d-eight-p2-v1' };
const schema113: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema3 },
    patchedSourceSha256: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema114: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    patch: { optional: false, schema: schema113 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema115: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema107 },
    coefficientBasis: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema109 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    regressions: { optional: false, schema: schema111 },
    schema: { optional: false, schema: schema112 },
    source: { optional: false, schema: schema114 },
    status: { optional: false, schema: schema3 },
  },
};
const schema116: JsonSchema = { kind: 'union', alternatives: [schema46, schema70] };
const schema117: JsonSchema = {
  kind: 'record',
  fields: {
    defect: { optional: false, schema: schema0 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema118: JsonSchema = { kind: 'array', element: schema117 };
const schema119: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema116 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema118 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    torusBipartitions: { optional: false, schema: schema54 },
    torusDegeneracies: { optional: false, schema: schema76 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema120: JsonSchema = { kind: 'array', element: schema119 };
const schema121: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema120 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema122: JsonSchema = { kind: 'literal', value: 'so-' };
const schema123: JsonSchema = { kind: 'literal', value: 'pso-' };
const schema124: JsonSchema = { kind: 'literal', value: 'so-torus' };
const schema125: JsonSchema = { kind: 'literal', value: 'sp-reordered' };
const schema126: JsonSchema = { kind: 'literal', value: 'so-shear' };
const schema127: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema10,
    schema11,
    schema12,
    schema68,
    schema46,
    schema122,
    schema123,
    schema32,
    schema35,
    schema124,
    schema125,
    schema126,
    schema9,
    schema71,
  ],
};
const schema128: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema129: JsonSchema = { kind: 'array', element: schema128 };
const schema130: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrame: { optional: false, schema: schema1 },
  },
};
const schema131: JsonSchema = { kind: 'array', element: schema130 };
const schema132: JsonSchema = {
  kind: 'record',
  fields: {
    classes: { optional: false, schema: schema129 },
    closureCovers: { optional: false, schema: schema2 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema131 },
  },
};
const schema133: JsonSchema = { kind: 'array', element: schema132 };
const schema134: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    coset: { optional: false, schema: schema8 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema127 },
    fields: { optional: false, schema: schema133 },
    formal: { optional: false, schema: schema132 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema135: JsonSchema = { kind: 'array', element: schema134 };
const schema136: JsonSchema = { kind: 'literal', value: 'chevie-classical-fields-v1' };
const schema137: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema135 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema136 },
    source: { optional: false, schema: schema59 },
  },
};
const schema138: JsonSchema = { kind: 'union', alternatives: [schema10, schema11, schema12] };
const schema139: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema140: JsonSchema = { kind: 'array', element: schema139 };
const schema141: JsonSchema = {
  kind: 'record',
  fields: {
    a: { optional: false, schema: schema3 },
    b: { optional: false, schema: schema3 },
    radicand: { optional: false, schema: schema3 },
  },
};
const schema142: JsonSchema = { kind: 'array', element: schema141 };
const schema143: JsonSchema = { kind: 'array', element: schema142 };
const schema144: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotent: { optional: false, schema: schema143 },
  },
};
const schema145: JsonSchema = { kind: 'array', element: schema144 };
const schema146: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema147: JsonSchema = { kind: 'array', element: schema146 };
const schema148: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema138 },
    geometricClasses: { optional: false, schema: schema140 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema145 },
    springerSeries: { optional: false, schema: schema147 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema149: JsonSchema = { kind: 'array', element: schema148 };
const schema150: JsonSchema = { kind: 'literal', value: 'chevie-symplectic-values-v1' };
const schema151: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema149 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema150 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema152: JsonSchema = {
  kind: 'record',
  fields: {
    expandedWord: { optional: false, schema: schema1 },
    foldedWord: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
    negative: { optional: false, schema: schema105 },
    positive: { optional: false, schema: schema5 },
    rationalClass: { optional: false, schema: schema0 },
  },
};
const schema153: JsonSchema = { kind: 'literal', value: 'spin-' };
const schema154: JsonSchema = { kind: 'literal', value: 'cso-' };
const schema155: JsonSchema = { kind: 'literal', value: 'gpin-' };
const schema156: JsonSchema = {
  kind: 'union',
  alternatives: [schema123, schema122, schema153, schema154, schema155],
};
const schema157: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema156 },
    frobenius: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema158: JsonSchema = { kind: 'array', element: schema157 };
const schema159: JsonSchema = {
  kind: 'record',
  fields: {
    heckeClass: { optional: false, schema: schema0 },
    mask: { optional: false, schema: schema0 },
    polynomial: { optional: false, schema: schema5 },
    rationalClass: { optional: false, schema: schema0 },
    shiftedPolynomial: { optional: false, schema: schema5 },
    signs: { optional: false, schema: schema1 },
  },
};
const schema160: JsonSchema = { kind: 'array', element: schema159 };
const schema161: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema152 },
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema158 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    freeCoefficients: { optional: false, schema: schema14 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    heckeCharacterParameters: { optional: false, schema: schema54 },
    heckeCharacters: { optional: false, schema: schema17 },
    heckeParameters: { optional: false, schema: schema1 },
    heckeWords: { optional: false, schema: schema2 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUniformUnipotent: { optional: false, schema: schema17 },
    localUnipotent: { optional: false, schema: schema17 },
    negativeWitnesses: { optional: false, schema: schema160 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformAlmostSymbols: { optional: false, schema: schema54 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeCharacters: { optional: false, schema: schema14 },
    sourceErrors: { optional: false, schema: schema7 },
    uniformUnipotent: { optional: false, schema: schema17 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema162: JsonSchema = { kind: 'array', element: schema161 };
const schema163: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotentError: { optional: false, schema: schema3 },
  },
};
const schema164: JsonSchema = { kind: 'array', element: schema163 };
const schema165: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema166: JsonSchema = { kind: 'array', element: schema165 };
const schema167: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema164 },
    springerSeries: { optional: false, schema: schema166 },
    unipotentErrors: { optional: false, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema168: JsonSchema = { kind: 'array', element: schema167 };
const schema169: JsonSchema = {
  kind: 'record',
  fields: {
    result: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema170: JsonSchema = { kind: 'array', element: schema169 };
const schema171: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-higher-v1' };
const schema172: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    almostSymbols: { optional: false, schema: schema54 },
    fourier: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    symbols: { optional: false, schema: schema54 },
    weylCharacterParameters: { optional: false, schema: schema54 },
    weylCharacters: { optional: false, schema: schema14 },
    weylClassParameters: { optional: false, schema: schema54 },
    weylClassSizes: { optional: false, schema: schema7 },
  },
};
const schema173: JsonSchema = { kind: 'array', element: schema172 };
const schema174: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema162 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenInputs: { optional: false, schema: schema168 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema171 },
    status: { optional: false, schema: schema3 },
    symbolInputs: { optional: false, schema: schema173 },
  },
};
const schema175: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-chain-v1' };
const schema176: JsonSchema = { kind: 'literal', value: -1 };
const schema177: JsonSchema = { kind: 'literal', value: 1 };
const schema178: JsonSchema = { kind: 'union', alternatives: [schema176, schema177] };
const schema179: JsonSchema = {
  kind: 'record',
  fields: {
    index: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema178 },
    shiftedBound: { optional: false, schema: schema5 },
    tracePair: { optional: false, schema: schema0 },
  },
};
const schema180: JsonSchema = { kind: 'array', element: schema179 };
const schema181: JsonSchema = {
  kind: 'record',
  fields: {
    columns: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
  },
};
const schema182: JsonSchema = { kind: 'array', element: schema181 };
const schema183: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema175 },
    steps: { optional: false, schema: schema180 },
    tracePairs: { optional: false, schema: schema182 },
    width: { optional: false, schema: schema0 },
  },
};
const schema184: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema152 },
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    comparisonCertificate: { optional: false, schema: schema183 },
    controls: { optional: false, schema: schema158 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    freeCoefficients: { optional: false, schema: schema14 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    heckeCharacterParameters: { optional: false, schema: schema54 },
    heckeCharacters: { optional: false, schema: schema17 },
    heckeParameters: { optional: false, schema: schema1 },
    heckeWords: { optional: false, schema: schema2 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUniformUnipotent: { optional: false, schema: schema17 },
    localUnipotent: { optional: false, schema: schema17 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformAlmostSymbols: { optional: false, schema: schema54 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeCharacters: { optional: false, schema: schema14 },
    sourceErrors: { optional: false, schema: schema7 },
    uniformUnipotent: { optional: false, schema: schema17 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema185: JsonSchema = { kind: 'array', element: schema184 };
const schema186: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema185 },
    certificateRelation: { optional: false, schema: schema3 },
    certificateVariable: { optional: false, schema: schema3 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenInputs: { optional: false, schema: schema168 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema171 },
    status: { optional: false, schema: schema3 },
    symbolInputs: { optional: false, schema: schema105 },
  },
};
const schema187: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema158 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema188: JsonSchema = { kind: 'array', element: schema187 };
const schema189: JsonSchema = {
  kind: 'record',
  fields: {
    authors: { optional: false, schema: schema3 },
    result: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema190: JsonSchema = { kind: 'array', element: schema189 };
const schema191: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-reconstruction-v1' };
const schema192: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema188 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema190 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema191 },
    status: { optional: false, schema: schema3 },
  },
};
const schema193: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema1 },
    componentGroupInvariantFactors: { optional: true, schema: schema1 },
    componentGroupIsAbelian: { optional: false, schema: schema8 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema194: JsonSchema = { kind: 'array', element: schema193 };
const schema195: JsonSchema = { kind: 'array', element: schema14 };
const schema196: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    classSizes: { optional: false, schema: schema1 },
    elementOrderCounts: { optional: false, schema: schema2 },
    generatorPowers: { optional: true, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema197: JsonSchema = { kind: 'array', element: schema196 };
const schema198: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema199: JsonSchema = { kind: 'array', element: schema198 };
const schema200: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema199 },
  },
};
const schema201: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema200 },
  },
};
const schema202: JsonSchema = { kind: 'array', element: schema201 };
const schema203: JsonSchema = { kind: 'union', alternatives: [schema1, schema22] };
const schema204: JsonSchema = { kind: 'array', element: schema203 };
const schema205: JsonSchema = {
  kind: 'record',
  fields: {
    carter: { optional: false, schema: schema3 },
    degree: { optional: false, schema: schema0 },
    kondo: { optional: false, schema: schema3 },
    simpleReflectionTraces: { optional: false, schema: schema7 },
  },
};
const schema206: JsonSchema = { kind: 'array', element: schema205 };
const schema207: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema194 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    components: { optional: false, schema: schema197 },
    fields: { optional: false, schema: schema202 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema200 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceClassNames: { optional: false, schema: schema7 },
    weightedDynkin: { optional: false, schema: schema204 },
    weylCharacters: { optional: false, schema: schema206 },
  },
};
const schema208: JsonSchema = { kind: 'array', element: schema207 };
const schema209: JsonSchema = {
  kind: 'record',
  fields: {
    check: { optional: false, schema: schema3 },
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema210: JsonSchema = { kind: 'array', element: schema209 };
const schema211: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-class-metadata-v1' };
const schema212: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema208 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    independentReferences: { optional: false, schema: schema210 },
    schema: { optional: false, schema: schema211 },
    source: { optional: false, schema: schema59 },
  },
};
const schema213: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    classSizes: { optional: false, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema214: JsonSchema = { kind: 'array', element: schema213 };
const schema215: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema14 },
    fieldSize: { optional: false, schema: schema0 },
    omega: { optional: false, schema: schema14 },
    scalar: { optional: false, schema: schema14 },
  },
};
const schema216: JsonSchema = { kind: 'array', element: schema215 };
const schema217: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema218: JsonSchema = { kind: 'array', element: schema217 };
const schema219: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema195 },
  },
};
const schema220: JsonSchema = { kind: 'array', element: schema219 };
const schema221: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema194 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema214 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema17 },
    icc: { optional: false, schema: schema218 },
    localGreen: { optional: false, schema: schema17 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema220 },
    springerSeries: { optional: false, schema: schema199 },
  },
};
const schema222: JsonSchema = { kind: 'array', element: schema221 };
const schema223: JsonSchema = { kind: 'literal', value: 'chevie-exact-cyclotomic-laurent-v1' };
const schema224: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-green-icc-v1' };
const schema225: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    uclSha256: { optional: false, schema: schema3 },
  },
};
const schema226: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema222 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema223 },
    schema: { optional: false, schema: schema224 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
  },
};
const schema227: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    localUnipotent: { optional: false, schema: schema195 },
    unipotent: { optional: false, schema: schema195 },
  },
};
const schema228: JsonSchema = { kind: 'array', element: schema227 };
const schema229: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema194 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema214 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    regularComponentColumns: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema228 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema199 },
    unipotent: { optional: false, schema: schema17 },
  },
};
const schema230: JsonSchema = { kind: 'array', element: schema229 };
const schema231: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-unipotent-values-v1' };
const schema232: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema230 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema223 },
    schema: { optional: false, schema: schema231 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
  },
};
const schema233: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema14 },
    classSizes: { optional: false, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema234: JsonSchema = { kind: 'array', element: schema233 };
const schema235: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema236: JsonSchema = { kind: 'tuple', elements: [schema198, schema235] };
const schema237: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema236 },
  },
};
const schema238: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema237 },
  },
};
const schema239: JsonSchema = { kind: 'array', element: schema238 };
const schema240: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema194 },
    components: { optional: false, schema: schema234 },
    fields: { optional: false, schema: schema239 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema237 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceClassNames: { optional: false, schema: schema7 },
    weightedDynkin: { optional: false, schema: schema2 },
    weylCharacters: { optional: false, schema: schema206 },
  },
};
const schema241: JsonSchema = { kind: 'array', element: schema240 };
const schema242: JsonSchema = { kind: 'literal', value: 'chevie-f4-class-metadata-v1' };
const schema243: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema241 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema242 },
    source: { optional: false, schema: schema59 },
  },
};
const schema244: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema245: JsonSchema = { kind: 'tuple', elements: [schema217, schema244] };
const schema246: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema14 },
  },
};
const schema247: JsonSchema = { kind: 'array', element: schema246 };
const schema248: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema194 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema234 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema17 },
    icc: { optional: false, schema: schema245 },
    localGreen: { optional: false, schema: schema17 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema247 },
    springerSeries: { optional: false, schema: schema236 },
  },
};
const schema249: JsonSchema = { kind: 'array', element: schema248 };
const schema250: JsonSchema = { kind: 'literal', value: 'chevie-f4-green-icc-v1' };
const schema251: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema14 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    determinantIndex: { optional: false, schema: schema0 },
    fakeDegrees: { optional: false, schema: schema6 },
    kondoNames: { optional: false, schema: schema7 },
    order: { optional: false, schema: schema3 },
  },
};
const schema252: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema249 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema250 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
    weyl: { optional: false, schema: schema251 },
  },
};
const schema253: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema254: JsonSchema = { kind: 'array', element: schema253 };
const schema255: JsonSchema = { kind: 'literal', value: 'harishChandra' };
const schema256: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema255 },
    relativeParameter: { optional: false, schema: schema1 },
  },
};
const schema257: JsonSchema = { kind: 'literal', value: 'harishChandraBipartition' };
const schema258: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema257 },
    relativeParameter: { optional: false, schema: schema2 },
  },
};
const schema259: JsonSchema = { kind: 'union', alternatives: [schema256, schema258] };
const schema260: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema259 },
  },
};
const schema261: JsonSchema = { kind: 'array', element: schema260 };
const schema262: JsonSchema = {
  kind: 'record',
  fields: {
    degrees: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema263: JsonSchema = { kind: 'array', element: schema262 };
const schema264: JsonSchema = {
  kind: 'record',
  fields: { a: { optional: false, schema: schema3 }, b: { optional: false, schema: schema3 } },
};
const schema265: JsonSchema = { kind: 'array', element: schema264 };
const schema266: JsonSchema = { kind: 'array', element: schema265 };
const schema267: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cospecialCharacter: { optional: false, schema: schema0 },
    fourier: { optional: false, schema: schema266 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    specialCharacter: { optional: false, schema: schema0 },
  },
};
const schema268: JsonSchema = { kind: 'array', element: schema267 };
const schema269: JsonSchema = { kind: 'literal', value: 'F4' };
const schema270: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema271: JsonSchema = { kind: 'array', element: schema270 };
const schema272: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema254 },
    canonicalRoots: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema261 },
    degreeSpecializations: { optional: false, schema: schema263 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema269 },
    frame: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema271 },
    parameters: { optional: false, schema: schema105 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema273: JsonSchema = { kind: 'array', element: schema272 };
const schema274: JsonSchema = { kind: 'literal', value: 'chevie-f4-unipotent-v1' };
const schema275: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    localUnipotent: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema14 },
  },
};
const schema276: JsonSchema = { kind: 'array', element: schema275 };
const schema277: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema194 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema234 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema276 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema236 },
    unipotent: { optional: false, schema: schema17 },
  },
};
const schema278: JsonSchema = { kind: 'array', element: schema277 };
const schema279: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema273 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema274 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
    status: { optional: false, schema: schema3 },
    values: { optional: false, schema: schema278 },
  },
};
const schema280: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
  },
};
const schema281: JsonSchema = { kind: 'array', element: schema280 };
const schema282: JsonSchema = { kind: 'literal', value: 2 };
const schema283: JsonSchema = { kind: 'union', alternatives: [schema177, schema282] };
const schema284: JsonSchema = {
  kind: 'record',
  fields: {
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema285: JsonSchema = { kind: 'array', element: schema284 };
const schema286: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema45 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    fourierRows: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema281 },
    green: { optional: false, schema: schema48 },
    normalization: { optional: false, schema: schema3 },
    qMod3: { optional: false, schema: schema283 },
    springerSeries: { optional: false, schema: schema285 },
    unipotent: { optional: false, schema: schema48 },
    weylClassNames: { optional: false, schema: schema7 },
  },
};
const schema287: JsonSchema = { kind: 'array', element: schema286 };
const schema288: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema287 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema289: JsonSchema = { kind: 'union', alternatives: [schema5, schema264] };
const schema290: JsonSchema = { kind: 'array', element: schema289 };
const schema291: JsonSchema = { kind: 'array', element: schema290 };
const schema292: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema290 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    geometricClasses: { optional: false, schema: schema281 },
    green: { optional: false, schema: schema291 },
    relation: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema285 },
    unipotent: { optional: false, schema: schema291 },
  },
};
const schema293: JsonSchema = { kind: 'array', element: schema292 };
const schema294: JsonSchema = { kind: 'literal', value: 'Q(zeta3)' };
const schema295: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema293 },
    coefficientDomain: { optional: false, schema: schema294 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema296: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema45 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    geometricClasses: { optional: false, schema: schema281 },
    green: { optional: false, schema: schema48 },
    normalization: { optional: false, schema: schema3 },
    qMod3: { optional: false, schema: schema283 },
    unipotent: { optional: false, schema: schema48 },
    weylClassNames: { optional: false, schema: schema7 },
  },
};
const schema297: JsonSchema = { kind: 'array', element: schema296 };
const schema298: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema297 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema299: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coroots: { optional: false, schema: schema2 },
    roots: { optional: false, schema: schema2 },
    transport: { optional: false, schema: schema2 },
  },
};
const schema300: JsonSchema = { kind: 'union', alternatives: [schema299, schema22] };
const schema301: JsonSchema = { kind: 'literal', value: 'gspin' };
const schema302: JsonSchema = { kind: 'literal', value: 'gspin-' };
const schema303: JsonSchema = {
  kind: 'union',
  alternatives: [schema301, schema69, schema302, schema155],
};
const schema304: JsonSchema = { kind: 'union', alternatives: [schema17, schema22] };
const schema305: JsonSchema = { kind: 'literal', value: 'partition' };
const schema306: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema305 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema307: JsonSchema = { kind: 'literal', value: 0 };
const schema308: JsonSchema = { kind: 'union', alternatives: [schema307, schema177] };
const schema309: JsonSchema = { kind: 'literal', value: 'symbol' };
const schema310: JsonSchema = {
  kind: 'record',
  fields: {
    degeneracy: { optional: true, schema: schema308 },
    kind: { optional: false, schema: schema309 },
    symbol: { optional: false, schema: schema2 },
  },
};
const schema311: JsonSchema = { kind: 'tuple', elements: [schema310, schema306] };
const schema312: JsonSchema = { kind: 'literal', value: 'product' };
const schema313: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema311 },
    kind: { optional: false, schema: schema312 },
  },
};
const schema314: JsonSchema = { kind: 'union', alternatives: [schema306, schema310, schema313] };
const schema315: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema314 },
  },
};
const schema316: JsonSchema = { kind: 'array', element: schema315 };
const schema317: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema310 },
  },
};
const schema318: JsonSchema = { kind: 'array', element: schema317 };
const schema319: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    cliffordBasis: { optional: false, schema: schema300 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema303 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    invertCenter: { optional: false, schema: schema8 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema304 },
    quotientCoroots: { optional: false, schema: schema2 },
    quotientCoset: { optional: false, schema: schema8 },
    quotientF: { optional: false, schema: schema2 },
    quotientFamily: { optional: false, schema: schema3 },
    quotientLeviFrobenius: { optional: false, schema: schema2 },
    quotientRank: { optional: false, schema: schema0 },
    quotientRoots: { optional: false, schema: schema2 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema316 },
    targetCharacters: { optional: false, schema: schema318 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema320: JsonSchema = { kind: 'literal', value: 'lusztig' };
const schema321: JsonSchema = { kind: 'union', alternatives: [schema310, schema306] };
const schema322: JsonSchema = { kind: 'tuple', elements: [schema321, schema306] };
const schema323: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema322 },
    kind: { optional: false, schema: schema312 },
  },
};
const schema324: JsonSchema = { kind: 'union', alternatives: [schema306, schema310, schema323] };
const schema325: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema324 },
  },
};
const schema326: JsonSchema = { kind: 'array', element: schema325 };
const schema327: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    cliffordBasis: { optional: false, schema: schema300 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema303 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    invertCenter: { optional: false, schema: schema8 },
    kind: { optional: false, schema: schema320 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    quotientCoroots: { optional: false, schema: schema2 },
    quotientCoset: { optional: false, schema: schema8 },
    quotientF: { optional: false, schema: schema2 },
    quotientFamily: { optional: false, schema: schema3 },
    quotientLeviFrobenius: { optional: false, schema: schema2 },
    quotientRank: { optional: false, schema: schema0 },
    quotientRoots: { optional: false, schema: schema2 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema326 },
    targetCharacters: { optional: false, schema: schema318 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema328: JsonSchema = { kind: 'union', alternatives: [schema319, schema327] };
const schema329: JsonSchema = { kind: 'array', element: schema328 };
const schema330: JsonSchema = {
  kind: 'record',
  fields: {
    lattices: { optional: false, schema: schema3 },
    quotients: { optional: false, schema: schema3 },
    rows: { optional: false, schema: schema3 },
    scalars: { optional: false, schema: schema3 },
  },
};
const schema331: JsonSchema = { kind: 'literal', value: false };
const schema332: JsonSchema = {
  kind: 'record',
  fields: {
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema333: JsonSchema = { kind: 'literal', value: 'chevie-gspin-levi-v1' };
const schema334: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema335: JsonSchema = { kind: 'array', element: schema334 };
const schema336: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema329 },
    conventions: { optional: false, schema: schema330 },
    nativeGSpinConstructor: { optional: false, schema: schema331 },
    polynomialSchema: { optional: false, schema: schema58 },
    rootDatumReference: { optional: false, schema: schema332 },
    schema: { optional: false, schema: schema333 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema337: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema338: JsonSchema = { kind: 'array', element: schema337 };
const schema339: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    groupOrder: { optional: false, schema: schema3 },
    regularCentralizers: { optional: false, schema: schema7 },
  },
};
const schema340: JsonSchema = { kind: 'array', element: schema339 };
const schema341: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema338 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    invertCenter: { optional: false, schema: schema8 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: true, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema340 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    twisted: { optional: false, schema: schema8 },
    unipotent: { optional: true, schema: schema17 },
    unipotentErrors: { optional: true, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema342: JsonSchema = { kind: 'array', element: schema341 };
const schema343: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema3 },
    invertedCase: { optional: false, schema: schema0 },
    invertedRegularCentralizers: { optional: false, schema: schema7 },
    splitCase: { optional: false, schema: schema0 },
    splitRegularCentralizers: { optional: false, schema: schema7 },
  },
};
const schema344: JsonSchema = { kind: 'literal', value: 'chevie-gspin-values-v1' };
const schema345: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema342 },
    centralInversionControl: { optional: false, schema: schema343 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema344 },
    source: { optional: false, schema: schema42 },
  },
};
const schema346: JsonSchema = {
  kind: 'record',
  fields: {
    corootCoordinates: { optional: false, schema: schema7 },
    phase: { optional: false, schema: schema0 },
    weightLatticeImage: { optional: false, schema: schema2 },
    word: { optional: false, schema: schema1 },
  },
};
const schema347: JsonSchema = { kind: 'tuple', elements: [schema0, schema7] };
const schema348: JsonSchema = { kind: 'array', element: schema347 };
const schema349: JsonSchema = { kind: 'array', element: schema348 };
const schema350: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    covered: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema0 },
    dynkin: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema351: JsonSchema = { kind: 'array', element: schema350 };
const schema352: JsonSchema = { kind: 'array', element: schema349 };
const schema353: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    classes: { optional: false, schema: schema8 },
    error: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema354: JsonSchema = { kind: 'array', element: schema353 };
const schema355: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    sourceCentralCharacter: { optional: false, schema: schema1 },
  },
};
const schema356: JsonSchema = { kind: 'array', element: schema355 };
const schema357: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema2 },
    normalizedCoroots: { optional: false, schema: schema2 },
    normalizedRoots: { optional: false, schema: schema2 },
    rootPermutation: { optional: false, schema: schema1 },
  },
};
const schema358: JsonSchema = { kind: 'union', alternatives: [schema22, schema357] };
const schema359: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema346 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema349 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema71 },
    fieldBranch: { optional: false, schema: schema0 },
    fieldControls: { optional: false, schema: schema1 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema351 },
    green: { optional: false, schema: schema352 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema352 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    nativeObservations: { optional: false, schema: schema354 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    orientation: { optional: false, schema: schema308 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema356 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    transport: { optional: false, schema: schema358 },
    twisted: { optional: false, schema: schema8 },
    unipotent: { optional: false, schema: schema352 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema360: JsonSchema = { kind: 'array', element: schema359 };
const schema361: JsonSchema = {
  kind: 'record',
  fields: {
    levi: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    supports: { optional: false, schema: schema7 },
  },
};
const schema362: JsonSchema = { kind: 'array', element: schema361 };
const schema363: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema346 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    faithfulSeries: { optional: false, schema: schema362 },
    order: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema307 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rawElementOrders: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema364: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema346 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    faithfulSeries: { optional: false, schema: schema362 },
    order: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema177 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rawElementOrders: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema365: JsonSchema = { kind: 'tuple', elements: [schema363, schema364] };
const schema366: JsonSchema = { kind: 'literal', value: 'chevie-cyclotomic-half-laurent-v1' };
const schema367: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema14 },
    kernelAction: { optional: false, schema: schema3 },
    oddFieldControls: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema308 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema368: JsonSchema = { kind: 'array', element: schema367 };
const schema369: JsonSchema = { kind: 'literal', value: 'chevie-half-spin-values-v1' };
const schema370: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema360 },
    coefficientBasis: { optional: false, schema: schema7 },
    componentCases: { optional: false, schema: schema365 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSource: { optional: false, schema: schema169 },
    polynomialSchema: { optional: false, schema: schema366 },
    polynomialVariable: { optional: false, schema: schema3 },
    rejectionCases: { optional: false, schema: schema368 },
    schema: { optional: false, schema: schema369 },
    source: { optional: false, schema: schema59 },
  },
};
const schema371: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema372: JsonSchema = { kind: 'array', element: schema371 };
const schema373: JsonSchema = { kind: 'array', element: schema372 };
const schema374: JsonSchema = { kind: 'literal', value: 'slmod' };
const schema375: JsonSchema = { kind: 'literal', value: 'tgl' };
const schema376: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema65, schema66, schema374, schema375],
};
const schema377: JsonSchema = { kind: 'union', alternatives: [schema22, schema1] };
const schema378: JsonSchema = {
  kind: 'record',
  fields: {
    blockCharacters: { optional: false, schema: schema373 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema376 },
    groupCharacters: { optional: false, schema: schema372 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeSubgroupDegrees: { optional: false, schema: schema6 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema379: JsonSchema = { kind: 'array', element: schema378 };
const schema380: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-a-v1' };
const schema381: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema379 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema380 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema382: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema309 },
    symbol: { optional: false, schema: schema2 },
  },
};
const schema383: JsonSchema = { kind: 'union', alternatives: [schema306, schema382] };
const schema384: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema383 },
  },
};
const schema385: JsonSchema = { kind: 'array', element: schema384 };
const schema386: JsonSchema = { kind: 'array', element: schema385 };
const schema387: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema10, schema11, schema12, schema46],
};
const schema388: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema382 },
  },
};
const schema389: JsonSchema = { kind: 'array', element: schema388 };
const schema390: JsonSchema = { kind: 'array', element: schema383 };
const schema391: JsonSchema = { kind: 'array', element: schema390 };
const schema392: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema386 },
    family: { optional: false, schema: schema387 },
    groupCharacters: { optional: false, schema: schema389 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviParameters: { optional: false, schema: schema391 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalAgrees: { optional: false, schema: schema0 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema393: JsonSchema = { kind: 'array', element: schema392 };
const schema394: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-bc-v1' };
const schema395: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema393 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema394 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema396: JsonSchema = { kind: 'array', element: schema306 };
const schema397: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema396 },
    kind: { optional: false, schema: schema312 },
  },
};
const schema398: JsonSchema = { kind: 'union', alternatives: [schema306, schema397, schema310] };
const schema399: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema398 },
  },
};
const schema400: JsonSchema = { kind: 'array', element: schema399 };
const schema401: JsonSchema = { kind: 'array', element: schema400 };
const schema402: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema46, schema71, schema70, schema69],
};
const schema403: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema310 },
  },
};
const schema404: JsonSchema = { kind: 'array', element: schema403 };
const schema405: JsonSchema = { kind: 'array', element: schema398 };
const schema406: JsonSchema = { kind: 'array', element: schema405 };
const schema407: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema401 },
    family: { optional: false, schema: schema402 },
    forkOrientation: { optional: false, schema: schema0 },
    groupCharacters: { optional: false, schema: schema404 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviParameters: { optional: false, schema: schema406 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeChain: { optional: false, schema: schema1 },
    nativeInduction: { optional: false, schema: schema17 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeLeviParameters: { optional: false, schema: schema406 },
    nativePrincipalAgrees: { optional: false, schema: schema0 },
    nativeSourceCharacterAction: { optional: false, schema: schema1 },
    nativeTargetCharacterOrder: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema308 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema408: JsonSchema = { kind: 'array', element: schema407 };
const schema409: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-d-v1' };
const schema410: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema408 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema409 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema411: JsonSchema = { kind: 'array', element: schema105 };
const schema412: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema306 },
  },
};
const schema413: JsonSchema = { kind: 'array', element: schema412 };
const schema414: JsonSchema = { kind: 'array', element: schema413 };
const schema415: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
  },
};
const schema416: JsonSchema = { kind: 'array', element: schema415 };
const schema417: JsonSchema = { kind: 'literal', value: '3D4' };
const schema418: JsonSchema = { kind: 'literal', value: '3D4sc' };
const schema419: JsonSchema = { kind: 'literal', value: '3gpin8' };
const schema420: JsonSchema = { kind: 'union', alternatives: [schema417, schema418, schema419] };
const schema421: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema256 },
  },
};
const schema422: JsonSchema = { kind: 'array', element: schema421 };
const schema423: JsonSchema = { kind: 'literal', value: 'borel' };
const schema424: JsonSchema = { kind: 'array', element: schema396 };
const schema425: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema411 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema423 },
    leviCoroots: { optional: false, schema: schema1 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema1 },
    leviSimpleRoots: { optional: false, schema: schema105 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema308 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema426: JsonSchema = { kind: 'literal', value: 'central' };
const schema427: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema426 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema308 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema428: JsonSchema = { kind: 'literal', value: 'arms' };
const schema429: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema428 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema308 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema430: JsonSchema = { kind: 'array', element: schema422 };
const schema431: JsonSchema = { kind: 'literal', value: 'full' };
const schema432: JsonSchema = { kind: 'array', element: schema256 };
const schema433: JsonSchema = { kind: 'array', element: schema432 };
const schema434: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema430 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema431 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema433 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema308 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema435: JsonSchema = {
  kind: 'union',
  alternatives: [schema425, schema427, schema429, schema434],
};
const schema436: JsonSchema = { kind: 'array', element: schema435 };
const schema437: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-triality-v1' };
const schema438: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema436 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema437 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema439: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema383 },
  },
};
const schema440: JsonSchema = { kind: 'array', element: schema439 };
const schema441: JsonSchema = { kind: 'array', element: schema440 };
const schema442: JsonSchema = { kind: 'literal', value: 'spin-torus-' };
const schema443: JsonSchema = { kind: 'literal', value: 'halfspin-' };
const schema444: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema122,
    schema153,
    schema123,
    schema154,
    schema155,
    schema302,
    schema442,
    schema443,
  ],
};
const schema445: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema382 },
  },
};
const schema446: JsonSchema = { kind: 'array', element: schema445 };
const schema447: JsonSchema = { kind: 'literal', value: 'standard' };
const schema448: JsonSchema = { kind: 'literal', value: 'swap03' };
const schema449: JsonSchema = { kind: 'literal', value: 'swap13' };
const schema450: JsonSchema = { kind: 'literal', value: 'preserving' };
const schema451: JsonSchema = {
  kind: 'union',
  alternatives: [schema447, schema448, schema449, schema450],
};
const schema452: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema441 },
    family: { optional: false, schema: schema444 },
    groupCharacters: { optional: false, schema: schema446 },
    groupHCSeries: { optional: false, schema: schema271 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema391 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    modelPowers: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    oddFieldControls: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema308 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    variant: { optional: false, schema: schema451 },
  },
};
const schema453: JsonSchema = { kind: 'array', element: schema452 };
const schema454: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-twisted-d-v1' };
const schema455: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema453 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema454 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema456: JsonSchema = { kind: 'literal', value: 'gl-torus' };
const schema457: JsonSchema = { kind: 'literal', value: 'pgl-torus' };
const schema458: JsonSchema = { kind: 'literal', value: 'pgl-torus-inverse' };
const schema459: JsonSchema = { kind: 'literal', value: 'gl-shear' };
const schema460: JsonSchema = { kind: 'literal', value: 'torus' };
const schema461: JsonSchema = { kind: 'literal', value: 'torus-inverse' };
const schema462: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema67,
    schema66,
    schema375,
    schema374,
    schema456,
    schema457,
    schema458,
    schema459,
    schema460,
    schema461,
  ],
};
const schema463: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema464: JsonSchema = { kind: 'array', element: schema463 };
const schema465: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema462 },
    geometricClasses: { optional: false, schema: schema464 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema466: JsonSchema = { kind: 'array', element: schema465 };
const schema467: JsonSchema = { kind: 'literal', value: 'chevie-icc-a-v1' };
const schema468: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema466 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema467 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema469: JsonSchema = { kind: 'literal', value: 'sp-torus' };
const schema470: JsonSchema = { kind: 'literal', value: 'csp-shear' };
const schema471: JsonSchema = { kind: 'literal', value: 'so-reordered' };
const schema472: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema10,
    schema11,
    schema12,
    schema469,
    schema470,
    schema471,
  ],
};
const schema473: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: true, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: true, schema: schema0 },
    sourceElementOrders: { optional: true, schema: schema2 },
  },
};
const schema474: JsonSchema = { kind: 'array', element: schema473 };
const schema475: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema476: JsonSchema = { kind: 'array', element: schema475 };
const schema477: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema472 },
    geometricClasses: { optional: false, schema: schema474 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema476 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema478: JsonSchema = { kind: 'array', element: schema477 };
const schema479: JsonSchema = { kind: 'literal', value: 'chevie-icc-bc-v1' };
const schema480: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema478 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema479 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema481: JsonSchema = { kind: 'literal', value: 'gspin-inverse' };
const schema482: JsonSchema = { kind: 'literal', value: 'halfspin-torus' };
const schema483: JsonSchema = { kind: 'literal', value: 'cso-shear' };
const schema484: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema70,
    schema69,
    schema301,
    schema71,
    schema481,
    schema28,
    schema482,
    schema471,
    schema483,
  ],
};
const schema485: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
  },
};
const schema486: JsonSchema = { kind: 'array', element: schema485 };
const schema487: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrders: { optional: false, schema: schema1 },
    series: { optional: false, schema: schema486 },
    status: { optional: false, schema: schema3 },
  },
};
const schema488: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema2 },
    inverseBasis: { optional: false, schema: schema2 },
    referenceOnlyNative: { optional: false, schema: schema487 },
    sourceSimpleCoroots: { optional: false, schema: schema2 },
    sourceSimpleRoots: { optional: false, schema: schema2 },
    sourceToInputRoots: { optional: false, schema: schema1 },
    status: { optional: false, schema: schema3 },
  },
};
const schema489: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema490: JsonSchema = { kind: 'array', element: schema489 };
const schema491: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema484 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema474 },
    orientation: { optional: false, schema: schema308 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rootTransport: { optional: true, schema: schema488 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema490 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema492: JsonSchema = { kind: 'array', element: schema491 };
const schema493: JsonSchema = { kind: 'literal', value: 'chevie-icc-d-v1' };
const schema494: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema492 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema493 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema495: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    inputGeneratorWords: { optional: false, schema: schema2 },
    twiceCoweights: { optional: false, schema: schema2 },
  },
};
const schema496: JsonSchema = {
  kind: 'record',
  fields: {
    baseComponentGroupOrder: { optional: false, schema: schema0 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    covered: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: false, schema: schema0 },
    sourceElementOrders: { optional: false, schema: schema2 },
    sourceWeightedDynkin: { optional: false, schema: schema1 },
    weightedDynkin: { optional: false, schema: schema1 },
  },
};
const schema497: JsonSchema = { kind: 'array', element: schema496 };
const schema498: JsonSchema = {
  kind: 'record',
  fields: {
    error: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema499: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema2 },
    normalizedCoroots: { optional: false, schema: schema2 },
    normalizedRoots: { optional: false, schema: schema2 },
    rootPermutation: { optional: false, schema: schema1 },
    sourceToGeometricClasses: { optional: false, schema: schema1 },
  },
};
const schema500: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema331 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    quotientLocalSystems: { optional: false, schema: schema2 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceCentralCharacter: { optional: false, schema: schema21 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema501: JsonSchema = { kind: 'literal', value: true };
const schema502: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema501 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceCentralCharacter: { optional: false, schema: schema21 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema503: JsonSchema = { kind: 'tuple', elements: [schema500, schema502] };
const schema504: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    centerTransport: { optional: false, schema: schema495 },
    centralKernel: { optional: false, schema: schema346 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema71 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema497 },
    nativeICC: { optional: false, schema: schema498 },
    orientation: { optional: false, schema: schema308 },
    rank: { optional: false, schema: schema0 },
    rootFrameTransport: { optional: false, schema: schema499 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema503 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
    twisted: { optional: false, schema: schema501 },
  },
};
const schema505: JsonSchema = { kind: 'array', element: schema504 };
const schema506: JsonSchema = { kind: 'literal', value: 'chevie-icc-half-spin-twisted-v1' };
const schema507: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema505 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema506 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema508: JsonSchema = { kind: 'literal', value: 'sl-torus' };
const schema509: JsonSchema = { kind: 'literal', value: 'slmod-torus' };
const schema510: JsonSchema = { kind: 'literal', value: 'sl-torus-inverse' };
const schema511: JsonSchema = { kind: 'literal', value: 'sl-shear' };
const schema512: JsonSchema = { kind: 'literal', value: 'slmod-shear' };
const schema513: JsonSchema = { kind: 'literal', value: 'sl-roots-reordered' };
const schema514: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema65,
    schema374,
    schema67,
    schema66,
    schema508,
    schema509,
    schema510,
    schema511,
    schema512,
    schema513,
  ],
};
const schema515: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    centralCharacterOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema516: JsonSchema = { kind: 'array', element: schema515 };
const schema517: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    componentCharacterNames: { optional: false, schema: schema14 },
    family: { optional: false, schema: schema514 },
    geometricClasses: { optional: false, schema: schema464 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema516 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema518: JsonSchema = { kind: 'array', element: schema517 };
const schema519: JsonSchema = { kind: 'literal', value: 'chevie-icc-split-a-center-v1' };
const schema520: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema518 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema519 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema521: JsonSchema = {
  kind: 'record',
  fields: {
    characterCentralValues: { optional: false, schema: schema2 },
    componentCharacterFrobenius: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassFrobenius: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    effectiveCharacterLifts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    rationalClassRepresentatives: { optional: false, schema: schema1 },
    retainedCharacters: { optional: false, schema: schema1 },
  },
};
const schema522: JsonSchema = { kind: 'array', element: schema521 };
const schema523: JsonSchema = {
  kind: 'record',
  fields: {
    centerGeneratorImages: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema522 },
  },
};
const schema524: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema331 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema525: JsonSchema = { kind: 'array', element: schema524 };
const schema526: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    componentDescent: { optional: true, schema: schema523 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema420 },
    fieldBranch: { optional: false, schema: schema22 },
    geometricClasses: { optional: false, schema: schema474 },
    orientation: { optional: false, schema: schema308 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema525 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema527: JsonSchema = { kind: 'array', element: schema526 };
const schema528: JsonSchema = { kind: 'literal', value: 'chevie-icc-triality-v1' };
const schema529: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema527 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema528 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema530: JsonSchema = { kind: 'literal', value: 'gspin-inverse-' };
const schema531: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema123,
    schema122,
    schema153,
    schema154,
    schema155,
    schema302,
    schema442,
    schema530,
  ],
};
const schema532: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: true, schema: schema0 },
    sourceElementOrders: { optional: true, schema: schema2 },
  },
};
const schema533: JsonSchema = { kind: 'array', element: schema532 };
const schema534: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema535: JsonSchema = { kind: 'array', element: schema534 };
const schema536: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema531 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema533 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema535 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema537: JsonSchema = { kind: 'array', element: schema536 };
const schema538: JsonSchema = { kind: 'literal', value: 'chevie-icc-twisted-d-v1' };
const schema539: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema537 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema538 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema540: JsonSchema = { kind: 'literal', value: 'u' };
const schema541: JsonSchema = { kind: 'literal', value: 'su' };
const schema542: JsonSchema = { kind: 'literal', value: 'psu' };
const schema543: JsonSchema = { kind: 'literal', value: 'sumod' };
const schema544: JsonSchema = { kind: 'literal', value: 'su-shear' };
const schema545: JsonSchema = { kind: 'literal', value: 'sumod-shear' };
const schema546: JsonSchema = { kind: 'literal', value: 'su-torus' };
const schema547: JsonSchema = { kind: 'literal', value: 'su-torus-central-inverse' };
const schema548: JsonSchema = { kind: 'literal', value: 'sumod-torus' };
const schema549: JsonSchema = { kind: 'literal', value: 'su-roots-reordered' };
const schema550: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema540,
    schema541,
    schema542,
    schema543,
    schema544,
    schema545,
    schema546,
    schema547,
    schema548,
    schema549,
  ],
};
const schema551: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    centralCharacterOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    effectiveLocalSystems: { optional: false, schema: schema2 },
    effectiveRowNames: { optional: false, schema: schema7 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    relativeSimpleRootOrder: { optional: false, schema: schema1 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrobenius: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema552: JsonSchema = { kind: 'array', element: schema551 };
const schema553: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    effectiveComponentCharacterNames: { optional: false, schema: schema14 },
    effectiveComponentOrders: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema550 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema464 },
    geometricComponentCharacterNames: { optional: false, schema: schema14 },
    parameters: { optional: false, schema: schema1 },
    rootFrobenius: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema552 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema554: JsonSchema = { kind: 'array', element: schema553 };
const schema555: JsonSchema = { kind: 'literal', value: 'chevie-icc-unitary-a-v1' };
const schema556: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema554 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema555 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema557: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema373 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema376 },
    groupCharacters: { optional: false, schema: schema372 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema558: JsonSchema = { kind: 'array', element: schema557 };
const schema559: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-a-v1' };
const schema560: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema558 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema559 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema561: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
    unitary: { optional: true, schema: schema501 },
  },
};
const schema562: JsonSchema = { kind: 'array', element: schema561 };
const schema563: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema68, schema9, schema11, schema12, schema46],
};
const schema564: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
  },
};
const schema565: JsonSchema = { kind: 'array', element: schema564 };
const schema566: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema386 },
    factors: { optional: false, schema: schema562 },
    family: { optional: false, schema: schema563 },
    groupCharacters: { optional: false, schema: schema389 },
    groupMetadata: { optional: false, schema: schema565 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviMetadata: { optional: false, schema: schema565 },
    leviParameters: { optional: false, schema: schema391 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema567: JsonSchema = { kind: 'array', element: schema566 };
const schema568: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-bc-v1' };
const schema569: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema567 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema568 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema570: JsonSchema = { kind: 'union', alternatives: [schema306, schema310] };
const schema571: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema570 },
  },
};
const schema572: JsonSchema = { kind: 'array', element: schema571 };
const schema573: JsonSchema = { kind: 'array', element: schema572 };
const schema574: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema71, schema46, schema70, schema69],
};
const schema575: JsonSchema = { kind: 'array', element: schema570 };
const schema576: JsonSchema = { kind: 'array', element: schema575 };
const schema577: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalAction: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    classicalTwisted: { optional: false, schema: schema8 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema573 },
    factors: { optional: false, schema: schema562 },
    family: { optional: false, schema: schema574 },
    forkOrientation: { optional: false, schema: schema0 },
    groupCharacters: { optional: false, schema: schema404 },
    groupMetadata: { optional: false, schema: schema565 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviMetadata: { optional: false, schema: schema565 },
    leviParameters: { optional: false, schema: schema576 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeInduction: { optional: false, schema: schema17 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeLeviParameters: { optional: false, schema: schema576 },
    nativeSourceCharacterAction: { optional: false, schema: schema1 },
    nativeTargetCharacterOrder: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema308 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema578: JsonSchema = { kind: 'array', element: schema577 };
const schema579: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-d-v1' };
const schema580: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema578 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema579 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema581: JsonSchema = { kind: 'literal', value: 'a2-split' };
const schema582: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema581 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema331 },
  },
};
const schema583: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
    unitary: { optional: false, schema: schema501 },
  },
};
const schema584: JsonSchema = { kind: 'array', element: schema583 };
const schema585: JsonSchema = { kind: 'literal', value: 'a2-unitary' };
const schema586: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema584 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema585 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema331 },
  },
};
const schema587: JsonSchema = { kind: 'union', alternatives: [schema582, schema586] };
const schema588: JsonSchema = { kind: 'array', element: schema587 };
const schema589: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-a2-v1' };
const schema590: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema588 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema589 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema591: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema460 },
    leviCoroots: { optional: false, schema: schema1 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema1 },
    leviSimpleRoots: { optional: false, schema: schema105 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema3 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema331 },
  },
};
const schema592: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema426 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema331 },
  },
};
const schema593: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema428 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema331 },
  },
};
const schema594: JsonSchema = { kind: 'literal', value: 'central-nonsplit' };
const schema595: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema594 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema8 },
  },
};
const schema596: JsonSchema = { kind: 'literal', value: 'arms-nonsplit' };
const schema597: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema414 },
    factors: { optional: false, schema: schema416 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema596 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema424 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema8 },
  },
};
const schema598: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema430 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema420 },
    groupCharacters: { optional: false, schema: schema422 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema431 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema433 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema331 },
  },
};
const schema599: JsonSchema = {
  kind: 'union',
  alternatives: [schema591, schema592, schema593, schema595, schema597, schema598],
};
const schema600: JsonSchema = { kind: 'array', element: schema599 };
const schema601: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-v1' };
const schema602: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema600 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema601 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema603: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema398 },
  },
};
const schema604: JsonSchema = { kind: 'array', element: schema603 };
const schema605: JsonSchema = { kind: 'array', element: schema604 };
const schema606: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    classicalTwisted: { optional: false, schema: schema8 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema605 },
    factors: { optional: false, schema: schema562 },
    family: { optional: false, schema: schema444 },
    groupCharacters: { optional: false, schema: schema446 },
    groupHCSeries: { optional: false, schema: schema271 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema406 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    modelPowers: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema308 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema451 },
    within: { optional: false, schema: schema8 },
  },
};
const schema607: JsonSchema = { kind: 'array', element: schema606 };
const schema608: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-twisted-d-v1' };
const schema609: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema607 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema608 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema610: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacterTable: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentElementOrders: { optional: false, schema: schema2 },
    componentGroupInvariantFactors: { optional: false, schema: schema203 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema611: JsonSchema = { kind: 'array', element: schema610 };
const schema612: JsonSchema = { kind: 'union', alternatives: [schema9, schema71] };
const schema613: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema23 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema614: JsonSchema = { kind: 'array', element: schema613 };
const schema615: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema611 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema612 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema614 },
  },
};
const schema616: JsonSchema = { kind: 'array', element: schema615 };
const schema617: JsonSchema = { kind: 'literal', value: 'chevie-odd-orthogonal-classes-v1' };
const schema618: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema616 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema617 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema619: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacterTable: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentElementOrders: { optional: false, schema: schema2 },
    componentGroupInvariantFactors: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema620: JsonSchema = { kind: 'array', element: schema619 };
const schema621: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema122, schema123, schema46, schema10, schema11, schema12, schema155],
};
const schema622: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema623: JsonSchema = { kind: 'array', element: schema622 };
const schema624: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema620 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema621 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema623 },
  },
};
const schema625: JsonSchema = { kind: 'array', element: schema624 };
const schema626: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema625 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema617 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema627: JsonSchema = { kind: 'union', alternatives: [schema67, schema65] };
const schema628: JsonSchema = { kind: 'literal', value: 'split-a' };
const schema629: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema627 },
    geometricClasses: { optional: false, schema: schema464 },
    kind: { optional: false, schema: schema628 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema22 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema630: JsonSchema = { kind: 'literal', value: 'unitary-a' };
const schema631: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema540 },
    geometricClasses: { optional: false, schema: schema464 },
    kind: { optional: false, schema: schema630 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema632: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema11, schema68, schema9],
};
const schema633: JsonSchema = { kind: 'literal', value: 'bc' };
const schema634: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema632 },
    geometricClasses: { optional: false, schema: schema464 },
    kind: { optional: false, schema: schema633 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema22 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema635: JsonSchema = { kind: 'union', alternatives: [schema68, schema9] };
const schema636: JsonSchema = { kind: 'literal', value: 'split-d' };
const schema637: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema635 },
    geometricClasses: { optional: false, schema: schema464 },
    kind: { optional: false, schema: schema636 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema22 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema638: JsonSchema = { kind: 'literal', value: 'twisted-d' };
const schema639: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema122 },
    geometricClasses: { optional: false, schema: schema464 },
    kind: { optional: false, schema: schema638 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema216 },
  },
};
const schema640: JsonSchema = {
  kind: 'union',
  alternatives: [schema629, schema631, schema634, schema637, schema639],
};
const schema641: JsonSchema = { kind: 'array', element: schema640 };
const schema642: JsonSchema = {
  kind: 'record',
  fields: {
    axes: { optional: false, schema: schema3 },
    comparison: { optional: false, schema: schema3 },
    indices: { optional: false, schema: schema3 },
    scope: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema3 },
  },
};
const schema643: JsonSchema = {
  kind: 'record',
  fields: {
    patch: { optional: false, schema: schema3 },
    patchSha256: { optional: false, schema: schema3 },
    scope: { optional: false, schema: schema3 },
  },
};
const schema644: JsonSchema = { kind: 'literal', value: 'chevie-principal-icc-higher-v1' };
const schema645: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema641 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema642 },
    polynomialSchema: { optional: false, schema: schema58 },
    referenceBuild: { optional: false, schema: schema643 },
    schema: { optional: false, schema: schema644 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema646: JsonSchema = { kind: 'tuple', elements: [schema3, schema78] };
const schema647: JsonSchema = { kind: 'array', element: schema646 };
const schema648: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameterTuple: { optional: false, schema: schema647 },
  },
};
const schema649: JsonSchema = { kind: 'array', element: schema648 };
const schema650: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema304 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema649 },
    targetCharacters: { optional: false, schema: schema649 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema651: JsonSchema = { kind: 'array', element: schema650 };
const schema652: JsonSchema = { kind: 'literal', value: 'explicit' };
const schema653: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    factorData: { optional: false, schema: schema651 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    mode: { optional: true, schema: schema652 },
    name: { optional: false, schema: schema3 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema304 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema649 },
    sourceTensorOrder: { optional: false, schema: schema1 },
    targetCharacters: { optional: false, schema: schema649 },
    targetTensorOrder: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema654: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema649 },
    targetCharacters: { optional: false, schema: schema649 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema655: JsonSchema = { kind: 'tuple', elements: [schema3, schema1] };
const schema656: JsonSchema = { kind: 'array', element: schema655 };
const schema657: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameterTuple: { optional: false, schema: schema656 },
  },
};
const schema658: JsonSchema = { kind: 'array', element: schema657 };
const schema659: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema331 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema658 },
    targetCharacters: { optional: false, schema: schema649 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema660: JsonSchema = { kind: 'tuple', elements: [schema654, schema659] };
const schema661: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    factorData: { optional: false, schema: schema660 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema320 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    mode: { optional: true, schema: schema652 },
    name: { optional: false, schema: schema3 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema649 },
    sourceTensorOrder: { optional: false, schema: schema1 },
    targetCharacters: { optional: false, schema: schema649 },
    targetTensorOrder: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema662: JsonSchema = { kind: 'union', alternatives: [schema653, schema661] };
const schema663: JsonSchema = { kind: 'array', element: schema662 };
const schema664: JsonSchema = { kind: 'literal', value: 'chevie-product-levi-v1' };
const schema665: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema663 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema664 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema666: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema667: JsonSchema = { kind: 'array', element: schema666 };
const schema668: JsonSchema = { kind: 'union', alternatives: [schema306, schema382, schema397] };
const schema669: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema348 },
    fakeDegree: { optional: false, schema: schema348 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema668 },
  },
};
const schema670: JsonSchema = { kind: 'array', element: schema669 };
const schema671: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cospecialCharacter: { optional: false, schema: schema0 },
    fourier: { optional: false, schema: schema195 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    specialCharacter: { optional: false, schema: schema0 },
  },
};
const schema672: JsonSchema = { kind: 'array', element: schema671 };
const schema673: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema674: JsonSchema = { kind: 'array', element: schema673 };
const schema675: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema667 },
    characters: { optional: false, schema: schema670 },
    families: { optional: false, schema: schema672 },
    harishChandraSeries: { optional: false, schema: schema674 },
  },
};
const schema676: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema677: JsonSchema = { kind: 'array', element: schema676 };
const schema678: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema352 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema352 },
    scalar: { optional: false, schema: schema352 },
  },
};
const schema679: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema678 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema680: JsonSchema = { kind: 'array', element: schema679 };
const schema681: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema675 },
    classSizes: { optional: false, schema: schema349 },
    classes: { optional: false, schema: schema677 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema352 },
    localGreen: { optional: false, schema: schema352 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema331 },
    series: { optional: false, schema: schema680 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema352 },
  },
};
const schema682: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema683: JsonSchema = { kind: 'array', element: schema682 };
const schema684: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema348 },
    fakeDegree: { optional: false, schema: schema348 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema306 },
  },
};
const schema685: JsonSchema = { kind: 'array', element: schema684 };
const schema686: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema683 },
    characters: { optional: false, schema: schema685 },
    families: { optional: false, schema: schema672 },
    harishChandraSeries: { optional: false, schema: schema674 },
  },
};
const schema687: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema678 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema688: JsonSchema = { kind: 'array', element: schema687 };
const schema689: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema686 },
    classSizes: { optional: false, schema: schema349 },
    classes: { optional: false, schema: schema677 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema352 },
    localGreen: { optional: false, schema: schema352 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema331 },
    series: { optional: false, schema: schema688 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema352 },
  },
};
const schema690: JsonSchema = { kind: 'tuple', elements: [schema681, schema689] };
const schema691: JsonSchema = {
  kind: 'union',
  alternatives: [schema65, schema10, schema540, schema68],
};
const schema692: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema691 },
    parameters: { optional: false, schema: schema1 },
  },
};
const schema693: JsonSchema = { kind: 'union', alternatives: [schema65, schema67] };
const schema694: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema693 },
    parameters: { optional: false, schema: schema1 },
  },
};
const schema695: JsonSchema = { kind: 'tuple', elements: [schema692, schema694] };
const schema696: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema390 },
    kind: { optional: false, schema: schema312 },
  },
};
const schema697: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema348 },
    fakeDegree: { optional: false, schema: schema348 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema696 },
  },
};
const schema698: JsonSchema = { kind: 'array', element: schema697 };
const schema699: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema683 },
    characters: { optional: false, schema: schema698 },
    families: { optional: false, schema: schema672 },
    harishChandraSeries: { optional: false, schema: schema674 },
  },
};
const schema700: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: true, schema: schema2 },
    catalog: { optional: true, schema: schema699 },
    classSizes: { optional: true, schema: schema349 },
    classes: { optional: true, schema: schema677 },
    closure: { optional: true, schema: schema2 },
    error: { optional: true, schema: schema3 },
    green: { optional: true, schema: schema352 },
    localGreen: { optional: true, schema: schema352 },
    localSystems: { optional: true, schema: schema19 },
    localUnipotent: { optional: true, schema: schema352 },
    rank: { optional: true, schema: schema0 },
    rationalClasses: { optional: true, schema: schema19 },
    ree: { optional: true, schema: schema331 },
    series: { optional: true, schema: schema688 },
    simpleCoroots: { optional: true, schema: schema2 },
    simpleRoots: { optional: true, schema: schema2 },
    unipotent: { optional: true, schema: schema352 },
  },
};
const schema701: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    factorData: { optional: false, schema: schema690 },
    factors: { optional: false, schema: schema695 },
    fieldSize: { optional: false, schema: schema0 },
    whole: { optional: false, schema: schema700 },
  },
};
const schema702: JsonSchema = { kind: 'array', element: schema701 };
const schema703: JsonSchema = { kind: 'literal', value: 'chevie-products-v1' };
const schema704: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema702 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    schema: { optional: false, schema: schema703 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
    sourceOverlay: { optional: false, schema: schema334 },
  },
};
const schema705: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema65, schema11, schema66, schema12, schema67],
};
const schema706: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema707: JsonSchema = { kind: 'array', element: schema706 };
const schema708: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema705 },
    geometricClasses: { optional: false, schema: schema707 },
    green: { optional: false, schema: schema17 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    specializations: { optional: false, schema: schema145 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema2 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema709: JsonSchema = { kind: 'array', element: schema708 };
const schema710: JsonSchema = { kind: 'literal', value: 'chevie-rank-one-values-v1' };
const schema711: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema709 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema710 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema712: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema713: JsonSchema = { kind: 'array', element: schema712 };
const schema714: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema348 },
    fakeDegree: { optional: false, schema: schema348 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema256 },
  },
};
const schema715: JsonSchema = { kind: 'array', element: schema714 };
const schema716: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema713 },
    canonicalRoots: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema715 },
    degreeSpecializations: { optional: false, schema: schema263 },
    families: { optional: false, schema: schema672 },
    frame: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema674 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema717: JsonSchema = { kind: 'array', element: schema716 };
const schema718: JsonSchema = {
  kind: 'record',
  fields: {
    comparison: { optional: false, schema: schema3 },
    ordinaryDegrees: { optional: false, schema: schema1 },
    project: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema719: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-characters-v1' };
const schema720: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema717 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    gapControl: { optional: false, schema: schema718 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    schema: { optional: false, schema: schema719 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema721: JsonSchema = {
  kind: 'record',
  fields: {
    characterPermutation: { optional: false, schema: schema1 },
    classPermutation: { optional: false, schema: schema1 },
    stableCharacterIndices: { optional: false, schema: schema1 },
    twistedClassNames: { optional: false, schema: schema7 },
    twistedClassSizes: { optional: false, schema: schema1 },
  },
};
const schema722: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentFrobenius: { optional: true, schema: schema721 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema1 },
    componentGroupInvariantFactors: { optional: true, schema: schema1 },
    componentGroupIsAbelian: { optional: false, schema: schema8 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema723: JsonSchema = { kind: 'array', element: schema722 };
const schema724: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
  },
};
const schema725: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema724 },
  },
};
const schema726: JsonSchema = { kind: 'array', element: schema725 };
const schema727: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema3 },
    m: { optional: false, schema: schema0 },
    matrix: { optional: false, schema: schema14 },
    t: { optional: false, schema: schema3 },
  },
};
const schema728: JsonSchema = { kind: 'array', element: schema727 };
const schema729: JsonSchema = {
  kind: 'record',
  fields: {
    basePullback: { optional: false, schema: schema2 },
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema723 },
    fields: { optional: false, schema: schema726 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema724 },
    permutation: { optional: false, schema: schema1 },
    pullbacks: { optional: false, schema: schema728 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRootPermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    stableSplitClassIndices: { optional: false, schema: schema1 },
  },
};
const schema730: JsonSchema = { kind: 'array', element: schema729 };
const schema731: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-class-metadata-v1' };
const schema732: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema730 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema731 },
    source: { optional: false, schema: schema59 },
  },
};
const schema733: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    classSizes: { optional: false, schema: schema1 },
    geometricCharacterIndices: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema734: JsonSchema = { kind: 'array', element: schema733 };
const schema735: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    frobeniusScalars: { optional: true, schema: schema21 },
    greenSigns: { optional: true, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeFrobeniusPullback: { optional: true, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema736: JsonSchema = { kind: 'array', element: schema735 };
const schema737: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema734 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema352 },
    localGreen: { optional: false, schema: schema352 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    rowWords: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema247 },
    springerSeries: { optional: false, schema: schema736 },
  },
};
const schema738: JsonSchema = { kind: 'array', element: schema737 };
const schema739: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-green-v1' };
const schema740: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema1 },
    fakeDegrees: { optional: false, schema: schema349 },
    order: { optional: false, schema: schema3 },
    restrictions: { optional: false, schema: schema1 },
    torusDeterminants: { optional: false, schema: schema6 },
  },
};
const schema741: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema738 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    schema: { optional: false, schema: schema739 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema225 },
    weyl: { optional: false, schema: schema740 },
  },
};
const schema742: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema195 },
    fieldSize: { optional: false, schema: schema0 },
    omega: { optional: false, schema: schema195 },
    scalar: { optional: false, schema: schema195 },
  },
};
const schema743: JsonSchema = { kind: 'array', element: schema742 };
const schema744: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema352 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema352 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema203 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema352 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema743 },
  },
};
const schema745: JsonSchema = { kind: 'array', element: schema744 };
const schema746: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema734 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema352 },
    greenIndices: { optional: false, schema: schema2 },
    icc: { optional: false, schema: schema745 },
    localGreen: { optional: false, schema: schema352 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    rowSeries: { optional: false, schema: schema1 },
    rowWords: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema220 },
    springerSeries: { optional: false, schema: schema736 },
  },
};
const schema747: JsonSchema = { kind: 'array', element: schema746 };
const schema748: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-icc-v1' };
const schema749: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema349 },
    order: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    torusDeterminants: { optional: false, schema: schema6 },
  },
};
const schema750: JsonSchema = { kind: 'array', element: schema749 };
const schema751: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema747 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    schema: { optional: false, schema: schema748 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
    sourceOverlay: { optional: false, schema: schema225 },
    weyl: { optional: false, schema: schema750 },
  },
};
const schema752: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema734 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema228 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema736 },
    unipotent: { optional: false, schema: schema352 },
  },
};
const schema753: JsonSchema = { kind: 'array', element: schema752 };
const schema754: JsonSchema = {
  kind: 'record',
  fields: {
    centralizers: { optional: false, schema: schema1 },
    columnIndices: { optional: false, schema: schema1 },
    comparedEntries: { optional: false, schema: schema0 },
    comparedMatrixSha256: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    elementOrders: { optional: false, schema: schema1 },
    project: { optional: false, schema: schema3 },
    rowIndices: { optional: false, schema: schema1 },
    sha256: { optional: false, schema: schema3 },
    squareColumns: { optional: false, schema: schema1 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema755: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    columnNames: { optional: false, schema: schema7 },
    convention: { optional: false, schema: schema3 },
    epsilon4: { optional: false, schema: schema20 },
    polynomialVariable: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema756: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-values-v1' };
const schema757: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema753 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    gapControl: { optional: false, schema: schema754 },
    generator: { optional: false, schema: schema3 },
    himstedtControl: { optional: false, schema: schema755 },
    polynomialSchema: { optional: false, schema: schema366 },
    schema: { optional: false, schema: schema756 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
    sourceOverlay: { optional: false, schema: schema334 },
  },
};
const schema758: JsonSchema = { kind: 'literal', value: 'identity' };
const schema759: JsonSchema = { kind: 'literal', value: 'reordered' };
const schema760: JsonSchema = { kind: 'literal', value: 'shear' };
const schema761: JsonSchema = { kind: 'literal', value: 'torus-shear' };
const schema762: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema758, schema759, schema760, schema460, schema461, schema761],
};
const schema763: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema658 },
    targetCharacters: { optional: false, schema: schema658 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema762 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema764: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema320 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema658 },
    targetCharacters: { optional: false, schema: schema658 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema762 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema765: JsonSchema = { kind: 'union', alternatives: [schema763, schema764] };
const schema766: JsonSchema = { kind: 'array', element: schema765 };
const schema767: JsonSchema = { kind: 'union', alternatives: [schema46, schema9] };
const schema768: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema331 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema658 },
    targetCharacters: { optional: false, schema: schema658 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema767 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema769: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema331 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema320 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema658 },
    targetCharacters: { optional: false, schema: schema658 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema767 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema770: JsonSchema = { kind: 'union', alternatives: [schema768, schema769] };
const schema771: JsonSchema = { kind: 'array', element: schema770 };
const schema772: JsonSchema = { kind: 'literal', value: 'chevie-so-four-levi-v1' };
const schema773: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema766 },
    coefficientDomain: { optional: false, schema: schema57 },
    controls: { optional: false, schema: schema771 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema772 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema774: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema775: JsonSchema = { kind: 'array', element: schema774 };
const schema776: JsonSchema = { kind: 'literal', value: 'spin-shear' };
const schema777: JsonSchema = { kind: 'literal', value: 'spin-reordered' };
const schema778: JsonSchema = { kind: 'union', alternatives: [schema9, schema776, schema777] };
const schema779: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    sourceClassPermutations: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema780: JsonSchema = { kind: 'array', element: schema779 };
const schema781: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    sourceClassPermutations: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema782: JsonSchema = {
  kind: 'record',
  fields: {
    classIndex: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema1 },
    elementOrders: { optional: false, schema: schema2 },
    normalizedCharacterTable: { optional: false, schema: schema14 },
    order: { optional: false, schema: schema0 },
  },
};
const schema783: JsonSchema = { kind: 'array', element: schema782 };
const schema784: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema775 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema778 },
    fields: { optional: false, schema: schema780 },
    formal: { optional: false, schema: schema781 },
    rank: { optional: false, schema: schema0 },
    referenceDiagnostics: { optional: false, schema: schema783 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema785: JsonSchema = { kind: 'array', element: schema784 };
const schema786: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
  },
};
const schema787: JsonSchema = { kind: 'array', element: schema786 };
const schema788: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-class-metadata-v1' };
const schema789: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema785 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleGaps: { optional: false, schema: schema787 },
    schema: { optional: false, schema: schema788 },
    source: { optional: false, schema: schema59 },
  },
};
const schema790: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rawSourceElementOrders: { optional: false, schema: schema2 },
    rawSourceOrder: { optional: false, schema: schema0 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema791: JsonSchema = { kind: 'array', element: schema790 };
const schema792: JsonSchema = { kind: 'array', element: schema22 };
const schema793: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
  },
};
const schema794: JsonSchema = { kind: 'array', element: schema793 };
const schema795: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema349 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema9 },
    fieldBranch: { optional: false, schema: schema0 },
    fieldControls: { optional: false, schema: schema1 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema791 },
    green: { optional: false, schema: schema352 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema352 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema792 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema794 },
    symbolDegeneracies: { optional: false, schema: schema792 },
    unipotent: { optional: false, schema: schema352 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema796: JsonSchema = { kind: 'array', element: schema795 };
const schema797: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
  },
};
const schema798: JsonSchema = { kind: 'array', element: schema797 };
const schema799: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-values-v1' };
const schema800: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema796 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSource: { optional: false, schema: schema169 },
    oracleGaps: { optional: false, schema: schema798 },
    polynomialSchema: { optional: false, schema: schema366 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema799 },
    source: { optional: false, schema: schema59 },
  },
};
const schema801: JsonSchema = { kind: 'union', alternatives: [schema9, schema71, schema153] };
const schema802: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    invariantFactors: { optional: false, schema: schema203 },
    order: { optional: false, schema: schema0 },
  },
};
const schema803: JsonSchema = { kind: 'array', element: schema802 };
const schema804: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema775 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema801 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComponents: { optional: false, schema: schema803 },
    springerSeries: { optional: false, schema: schema614 },
    untwistedComponents: { optional: false, schema: schema803 },
  },
};
const schema805: JsonSchema = { kind: 'array', element: schema804 };
const schema806: JsonSchema = { kind: 'literal', value: 'chevie-spin-class-records-v1' };
const schema807: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema805 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema7 },
    schema: { optional: false, schema: schema806 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema808: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    classSizes: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema809: JsonSchema = { kind: 'array', element: schema808 };
const schema810: JsonSchema = { kind: 'literal', value: 'halfspin-twist' };
const schema811: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema153, schema71, schema810],
};
const schema812: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema813: JsonSchema = { kind: 'array', element: schema812 };
const schema814: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema2 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    referenceDiagnostics: { optional: false, schema: schema813 },
    retainedClasses: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema623 },
  },
};
const schema815: JsonSchema = { kind: 'array', element: schema814 };
const schema816: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema775 },
    closureCovers: { optional: false, schema: schema2 },
    components: { optional: false, schema: schema809 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema811 },
    fields: { optional: false, schema: schema815 },
    formal: { optional: false, schema: schema814 },
    orientation: { optional: false, schema: schema308 },
    rank: { optional: false, schema: schema0 },
    rootFrameTransport: { optional: false, schema: schema358 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema817: JsonSchema = { kind: 'array', element: schema816 };
const schema818: JsonSchema = { kind: 'literal', value: 'chevie-spin-d-class-metadata-v1' };
const schema819: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema817 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema818 },
    source: { optional: false, schema: schema59 },
  },
};
const schema820: JsonSchema = {
  kind: 'record',
  fields: {
    centerElementOrders: { optional: false, schema: schema2 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema821: JsonSchema = {
  kind: 'record',
  fields: {
    geometricComponent: { optional: false, schema: schema820 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rationalClassCount: { optional: false, schema: schema0 },
    rationalClassNames: { optional: false, schema: schema7 },
    sourceComponent: { optional: false, schema: schema820 },
  },
};
const schema822: JsonSchema = { kind: 'array', element: schema821 };
const schema823: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema822 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema801 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema824: JsonSchema = { kind: 'array', element: schema823 };
const schema825: JsonSchema = { kind: 'literal', value: 'chevie-spin-descent-v1' };
const schema826: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema824 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema7 },
    schema: { optional: false, schema: schema825 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema827: JsonSchema = { kind: 'union', alternatives: [schema9, schema153] };
const schema828: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    invariantFactors: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema829: JsonSchema = { kind: 'array', element: schema828 };
const schema830: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema775 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema827 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComponents: { optional: false, schema: schema829 },
    springerSeries: { optional: false, schema: schema614 },
    untwistedComponents: { optional: false, schema: schema829 },
  },
};
const schema831: JsonSchema = { kind: 'array', element: schema830 };
const schema832: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema831 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema105 },
    schema: { optional: false, schema: schema806 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema833: JsonSchema = { kind: 'union', alternatives: [schema153, schema9] };
const schema834: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema835: JsonSchema = { kind: 'array', element: schema834 };
const schema836: JsonSchema = {
  kind: 'record',
  fields: {
    classCount: { optional: false, schema: schema0 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema837: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema349 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    faithfulRetained: { optional: false, schema: schema8 },
    family: { optional: false, schema: schema833 },
    fieldBranch: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema835 },
    green: { optional: false, schema: schema352 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema352 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rawSourceRegular: { optional: false, schema: schema836 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema794 },
    symbolDegeneracies: { optional: false, schema: schema76 },
    unipotent: { optional: false, schema: schema352 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema838: JsonSchema = { kind: 'array', element: schema837 };
const schema839: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema195 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
    outer: { optional: false, schema: schema8 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema840: JsonSchema = { kind: 'array', element: schema839 };
const schema841: JsonSchema = { kind: 'literal', value: 'chevie-spin-values-v1' };
const schema842: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema838 },
    coefficientBasis: { optional: false, schema: schema7 },
    componentCases: { optional: false, schema: schema840 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema366 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema841 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema843: JsonSchema = {
  kind: 'union',
  alternatives: [schema65, schema374, schema67, schema66],
};
const schema844: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    effectiveComponentOrder: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema845: JsonSchema = { kind: 'array', element: schema844 };
const schema846: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema20 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    order: { optional: false, schema: schema0 },
    relativeRank: { optional: false, schema: schema0 },
    relativeTwisted: { optional: false, schema: schema0 },
    rowPartitions: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
  },
};
const schema847: JsonSchema = { kind: 'array', element: schema846 };
const schema848: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema349 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema843 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema845 },
    green: { optional: false, schema: schema352 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema352 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    quotient: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema847 },
    unipotent: { optional: false, schema: schema352 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema849: JsonSchema = { kind: 'array', element: schema848 };
const schema850: JsonSchema = { kind: 'literal', value: 'chevie-split-a-center-values-v1' };
const schema851: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema849 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema850 },
    source: { optional: false, schema: schema42 },
  },
};
const schema852: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema67,
    schema66,
    schema65,
    schema374,
    schema375,
    schema508,
    schema510,
    schema511,
    schema513,
  ],
};
const schema853: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema854: JsonSchema = { kind: 'array', element: schema853 };
const schema855: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema856: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema775 },
    closureCovers: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema852 },
    fields: { optional: false, schema: schema854 },
    formal: { optional: false, schema: schema855 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema857: JsonSchema = { kind: 'array', element: schema856 };
const schema858: JsonSchema = { kind: 'literal', value: 'chevie-split-a-class-metadata-v1' };
const schema859: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema857 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema858 },
    source: { optional: false, schema: schema59 },
  },
};
const schema860: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema348 },
    fakeDegree: { optional: false, schema: schema348 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema397 },
  },
};
const schema861: JsonSchema = { kind: 'array', element: schema860 };
const schema862: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema683 },
    characters: { optional: false, schema: schema861 },
    families: { optional: false, schema: schema672 },
    harishChandraSeries: { optional: false, schema: schema674 },
  },
};
const schema863: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema195 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rootPartitions: { optional: false, schema: schema2 },
  },
};
const schema864: JsonSchema = { kind: 'array', element: schema863 };
const schema865: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema352 },
    blocks: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema352 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema352 },
  },
};
const schema866: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema865 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema867: JsonSchema = { kind: 'array', element: schema866 };
const schema868: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema862 },
    classSizes: { optional: false, schema: schema349 },
    classes: { optional: false, schema: schema864 },
    closure: { optional: false, schema: schema2 },
    closureRelations: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema8 },
    green: { optional: false, schema: schema352 },
    localGreen: { optional: false, schema: schema352 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema331 },
    series: { optional: false, schema: schema867 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema352 },
  },
};
const schema869: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema868 },
    fieldSize: { optional: false, schema: schema0 },
    variant: { optional: false, schema: schema762 },
  },
};
const schema870: JsonSchema = { kind: 'array', element: schema869 };
const schema871: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema865 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema872: JsonSchema = { kind: 'array', element: schema871 };
const schema873: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema862 },
    classSizes: { optional: false, schema: schema349 },
    classes: { optional: false, schema: schema864 },
    closure: { optional: false, schema: schema2 },
    closureRelations: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema331 },
    green: { optional: false, schema: schema352 },
    localGreen: { optional: false, schema: schema352 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema331 },
    series: { optional: false, schema: schema872 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema352 },
  },
};
const schema874: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema873 },
    family: { optional: false, schema: schema767 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema875: JsonSchema = { kind: 'array', element: schema874 };
const schema876: JsonSchema = { kind: 'literal', value: 'chevie-split-so-four-v1' };
const schema877: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema870 },
    controls: { optional: false, schema: schema875 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    schema: { optional: false, schema: schema876 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
    sourceOverlay: { optional: false, schema: schema334 },
  },
};
const schema878: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
  },
};
const schema879: JsonSchema = { kind: 'array', element: schema878 };
const schema880: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
  },
};
const schema881: JsonSchema = { kind: 'array', element: schema880 };
const schema882: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    adjointGreenRows: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema349 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema68 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema835 },
    green: { optional: false, schema: schema352 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema352 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema879 },
    springerSeries: { optional: false, schema: schema881 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    unipotent: { optional: false, schema: schema352 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema883: JsonSchema = { kind: 'array', element: schema882 };
const schema884: JsonSchema = { kind: 'literal', value: 'chevie-split-so-values-v1' };
const schema885: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema883 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema366 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema884 },
    source: { optional: false, schema: schema59 },
  },
};
const schema886: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema195 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema887: JsonSchema = { kind: 'array', element: schema886 };
const schema888: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema889: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema352 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    greenRowNames: { optional: false, schema: schema7 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema352 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema352 },
  },
};
const schema890: JsonSchema = { kind: 'array', element: schema889 };
const schema891: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema349 },
    classes: { optional: false, schema: schema887 },
    closureCovers: { optional: false, schema: schema2 },
    datum: { optional: false, schema: schema888 },
    green: { optional: false, schema: schema352 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema352 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema890 },
    unipotent: { optional: false, schema: schema352 },
  },
};
const schema892: JsonSchema = { kind: 'array', element: schema891 };
const schema893: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    factors: { optional: false, schema: schema892 },
    fieldSize: { optional: false, schema: schema0 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    whole: { optional: false, schema: schema891 },
  },
};
const schema894: JsonSchema = { kind: 'array', element: schema893 };
const schema895: JsonSchema = { kind: 'literal', value: 'chevie-torus-tables-v1' };
const schema896: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema894 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    schema: { optional: false, schema: schema895 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema897: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema6 },
    fourier: { optional: false, schema: schema14 },
    gradedRegular: { optional: false, schema: schema6 },
    weylCharacterParameters: { optional: false, schema: schema54 },
    weylCharacters: { optional: false, schema: schema14 },
    weylClassNames: { optional: false, schema: schema7 },
    weylClassSizes: { optional: false, schema: schema7 },
    weylOrder: { optional: false, schema: schema3 },
  },
};
const schema898: JsonSchema = { kind: 'literal', value: '3D4-inverse' };
const schema899: JsonSchema = { kind: 'literal', value: '3D4sc-inverse' };
const schema900: JsonSchema = { kind: 'literal', value: '3gpin8-inverse' };
const schema901: JsonSchema = {
  kind: 'union',
  alternatives: [schema417, schema419, schema898, schema418, schema899, schema900],
};
const schema902: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema903: JsonSchema = { kind: 'array', element: schema902 };
const schema904: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema7 },
  },
};
const schema905: JsonSchema = { kind: 'array', element: schema904 };
const schema906: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    closureCovers: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    componentDescent: { optional: true, schema: schema523 },
    family: { optional: false, schema: schema901 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema903 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    specializations: { optional: false, schema: schema145 },
    springerSeries: { optional: false, schema: schema905 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema907: JsonSchema = { kind: 'array', element: schema906 };
const schema908: JsonSchema = {
  kind: 'record',
  fields: {
    split: { optional: false, schema: schema3 },
    twisted: { optional: false, schema: schema3 },
  },
};
const schema909: JsonSchema = {
  kind: 'record',
  fields: {
    rho1: { optional: false, schema: schema3 },
    rho2: { optional: false, schema: schema3 },
  },
};
const schema910: JsonSchema = {
  kind: 'record',
  fields: {
    regularColumns: { optional: false, schema: schema908 },
    rowAlignment: { optional: false, schema: schema909 },
    sections: { optional: false, schema: schema3 },
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema911: JsonSchema = { kind: 'literal', value: 'chevie-triality-values-v1' };
const schema912: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema897 },
    cases: { optional: false, schema: schema907 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    independentReference: { optional: false, schema: schema910 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema911 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema913: JsonSchema = { kind: 'literal', value: 'vanishing' };
const schema914: JsonSchema = { kind: 'literal', value: 'boundary-remainder' };
const schema915: JsonSchema = { kind: 'union', alternatives: [schema913, schema914] };
const schema916: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    mode: { optional: false, schema: schema915 },
    row: { optional: false, schema: schema7 },
  },
};
const schema917: JsonSchema = { kind: 'array', element: schema916 };
const schema918: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    base: { optional: false, schema: schema105 },
    centralizer: { optional: false, schema: schema5 },
    centralizerDimension: { optional: false, schema: schema0 },
    coefficients: { optional: false, schema: schema6 },
    column: { optional: false, schema: schema0 },
    heckeClass: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
  },
};
const schema919: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    base: { optional: false, schema: schema5 },
    centralizer: { optional: false, schema: schema5 },
    centralizerDimension: { optional: false, schema: schema0 },
    coefficients: { optional: false, schema: schema6 },
    column: { optional: false, schema: schema0 },
    heckeClass: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
  },
};
const schema920: JsonSchema = {
  kind: 'record',
  fields: {
    '110:107': { optional: false, schema: schema918 },
    '110:108': { optional: false, schema: schema918 },
    '110:109': { optional: false, schema: schema918 },
    '110:110': { optional: false, schema: schema918 },
    '110:132': { optional: false, schema: schema918 },
    '110:133': { optional: false, schema: schema918 },
    '110:137': { optional: false, schema: schema918 },
    '110:138': { optional: false, schema: schema918 },
    '110:157': { optional: false, schema: schema918 },
    '110:158': { optional: false, schema: schema918 },
    '110:159': { optional: false, schema: schema918 },
    '110:16': { optional: false, schema: schema918 },
    '110:160': { optional: false, schema: schema918 },
    '110:164': { optional: false, schema: schema918 },
    '110:165': { optional: false, schema: schema918 },
    '110:17': { optional: false, schema: schema918 },
    '110:25': { optional: false, schema: schema918 },
    '110:26': { optional: false, schema: schema918 },
    '110:30': { optional: false, schema: schema918 },
    '110:31': { optional: false, schema: schema918 },
    '110:34': { optional: false, schema: schema918 },
    '110:35': { optional: false, schema: schema918 },
    '110:36': { optional: false, schema: schema918 },
    '110:37': { optional: false, schema: schema918 },
    '110:47': { optional: false, schema: schema918 },
    '110:48': { optional: false, schema: schema918 },
    '110:52': { optional: false, schema: schema918 },
    '110:53': { optional: false, schema: schema918 },
    '110:76': { optional: false, schema: schema918 },
    '110:77': { optional: false, schema: schema918 },
    '110:8': { optional: false, schema: schema918 },
    '110:81': { optional: false, schema: schema918 },
    '110:82': { optional: false, schema: schema918 },
    '110:84': { optional: false, schema: schema918 },
    '110:85': { optional: false, schema: schema918 },
    '110:89': { optional: false, schema: schema918 },
    '110:9': { optional: false, schema: schema918 },
    '110:90': { optional: false, schema: schema918 },
    '110:93': { optional: false, schema: schema918 },
    '110:94': { optional: false, schema: schema918 },
    '120:132': { optional: false, schema: schema919 },
    '120:133': { optional: false, schema: schema919 },
    '120:137': { optional: false, schema: schema918 },
    '120:138': { optional: false, schema: schema918 },
    '120:16': { optional: false, schema: schema918 },
    '120:17': { optional: false, schema: schema918 },
    '120:25': { optional: false, schema: schema918 },
    '120:26': { optional: false, schema: schema918 },
    '120:30': { optional: false, schema: schema918 },
    '120:31': { optional: false, schema: schema918 },
    '120:34': { optional: false, schema: schema918 },
    '120:35': { optional: false, schema: schema918 },
    '120:36': { optional: false, schema: schema918 },
    '120:37': { optional: false, schema: schema918 },
    '120:47': { optional: false, schema: schema918 },
    '120:48': { optional: false, schema: schema918 },
    '120:52': { optional: false, schema: schema918 },
    '120:53': { optional: false, schema: schema918 },
    '120:76': { optional: false, schema: schema918 },
    '120:77': { optional: false, schema: schema918 },
    '120:8': { optional: false, schema: schema918 },
    '120:9': { optional: false, schema: schema918 },
    '120:93': { optional: false, schema: schema918 },
    '120:94': { optional: false, schema: schema918 },
    '138:107': { optional: false, schema: schema918 },
    '138:108': { optional: false, schema: schema918 },
    '138:109': { optional: false, schema: schema918 },
    '138:110': { optional: false, schema: schema918 },
    '138:132': { optional: false, schema: schema918 },
    '138:133': { optional: false, schema: schema918 },
    '138:137': { optional: false, schema: schema918 },
    '138:138': { optional: false, schema: schema918 },
    '138:153': { optional: false, schema: schema919 },
    '138:154': { optional: false, schema: schema919 },
    '138:157': { optional: false, schema: schema918 },
    '138:158': { optional: false, schema: schema918 },
    '138:159': { optional: false, schema: schema918 },
    '138:16': { optional: false, schema: schema918 },
    '138:160': { optional: false, schema: schema918 },
    '138:164': { optional: false, schema: schema918 },
    '138:165': { optional: false, schema: schema918 },
    '138:17': { optional: false, schema: schema918 },
    '138:25': { optional: false, schema: schema918 },
    '138:26': { optional: false, schema: schema918 },
    '138:30': { optional: false, schema: schema918 },
    '138:31': { optional: false, schema: schema918 },
    '138:34': { optional: false, schema: schema918 },
    '138:35': { optional: false, schema: schema918 },
    '138:36': { optional: false, schema: schema918 },
    '138:37': { optional: false, schema: schema918 },
    '138:47': { optional: false, schema: schema918 },
    '138:48': { optional: false, schema: schema918 },
    '138:52': { optional: false, schema: schema918 },
    '138:53': { optional: false, schema: schema918 },
    '138:65': { optional: false, schema: schema918 },
    '138:66': { optional: false, schema: schema918 },
    '138:67': { optional: false, schema: schema918 },
    '138:68': { optional: false, schema: schema918 },
    '138:76': { optional: false, schema: schema918 },
    '138:77': { optional: false, schema: schema918 },
    '138:8': { optional: false, schema: schema918 },
    '138:81': { optional: false, schema: schema918 },
    '138:82': { optional: false, schema: schema918 },
    '138:84': { optional: false, schema: schema918 },
    '138:85': { optional: false, schema: schema918 },
    '138:89': { optional: false, schema: schema918 },
    '138:9': { optional: false, schema: schema918 },
    '138:90': { optional: false, schema: schema918 },
    '138:93': { optional: false, schema: schema918 },
    '138:94': { optional: false, schema: schema918 },
    '146:107': { optional: false, schema: schema918 },
    '146:108': { optional: false, schema: schema918 },
    '146:109': { optional: false, schema: schema918 },
    '146:110': { optional: false, schema: schema918 },
    '146:132': { optional: false, schema: schema918 },
    '146:133': { optional: false, schema: schema918 },
    '146:137': { optional: false, schema: schema918 },
    '146:138': { optional: false, schema: schema918 },
    '146:151': { optional: false, schema: schema918 },
    '146:152': { optional: false, schema: schema918 },
    '146:153': { optional: false, schema: schema918 },
    '146:154': { optional: false, schema: schema918 },
    '146:157': { optional: false, schema: schema918 },
    '146:158': { optional: false, schema: schema918 },
    '146:159': { optional: false, schema: schema918 },
    '146:16': { optional: false, schema: schema918 },
    '146:160': { optional: false, schema: schema918 },
    '146:164': { optional: false, schema: schema918 },
    '146:165': { optional: false, schema: schema918 },
    '146:17': { optional: false, schema: schema918 },
    '146:175': { optional: false, schema: schema918 },
    '146:176': { optional: false, schema: schema918 },
    '146:25': { optional: false, schema: schema918 },
    '146:26': { optional: false, schema: schema918 },
    '146:30': { optional: false, schema: schema918 },
    '146:31': { optional: false, schema: schema918 },
    '146:34': { optional: false, schema: schema918 },
    '146:35': { optional: false, schema: schema918 },
    '146:36': { optional: false, schema: schema918 },
    '146:37': { optional: false, schema: schema918 },
    '146:47': { optional: false, schema: schema918 },
    '146:48': { optional: false, schema: schema918 },
    '146:52': { optional: false, schema: schema918 },
    '146:53': { optional: false, schema: schema918 },
    '146:55': { optional: false, schema: schema918 },
    '146:56': { optional: false, schema: schema918 },
    '146:65': { optional: false, schema: schema918 },
    '146:66': { optional: false, schema: schema918 },
    '146:67': { optional: false, schema: schema918 },
    '146:68': { optional: false, schema: schema918 },
    '146:76': { optional: false, schema: schema918 },
    '146:77': { optional: false, schema: schema918 },
    '146:8': { optional: false, schema: schema918 },
    '146:81': { optional: false, schema: schema918 },
    '146:82': { optional: false, schema: schema918 },
    '146:84': { optional: false, schema: schema918 },
    '146:85': { optional: false, schema: schema918 },
    '146:89': { optional: false, schema: schema918 },
    '146:9': { optional: false, schema: schema918 },
    '146:90': { optional: false, schema: schema918 },
    '146:93': { optional: false, schema: schema918 },
    '146:94': { optional: false, schema: schema918 },
    '165:107': { optional: false, schema: schema918 },
    '165:108': { optional: false, schema: schema918 },
    '165:109': { optional: false, schema: schema918 },
    '165:110': { optional: false, schema: schema918 },
    '165:132': { optional: false, schema: schema918 },
    '165:133': { optional: false, schema: schema918 },
    '165:137': { optional: false, schema: schema918 },
    '165:138': { optional: false, schema: schema918 },
    '165:144': { optional: false, schema: schema919 },
    '165:145': { optional: false, schema: schema919 },
    '165:151': { optional: false, schema: schema918 },
    '165:152': { optional: false, schema: schema918 },
    '165:153': { optional: false, schema: schema918 },
    '165:154': { optional: false, schema: schema918 },
    '165:157': { optional: false, schema: schema918 },
    '165:158': { optional: false, schema: schema918 },
    '165:159': { optional: false, schema: schema918 },
    '165:16': { optional: false, schema: schema918 },
    '165:160': { optional: false, schema: schema918 },
    '165:164': { optional: false, schema: schema918 },
    '165:165': { optional: false, schema: schema918 },
    '165:17': { optional: false, schema: schema918 },
    '165:175': { optional: false, schema: schema918 },
    '165:176': { optional: false, schema: schema918 },
    '165:25': { optional: false, schema: schema918 },
    '165:26': { optional: false, schema: schema918 },
    '165:30': { optional: false, schema: schema918 },
    '165:31': { optional: false, schema: schema918 },
    '165:34': { optional: false, schema: schema918 },
    '165:35': { optional: false, schema: schema918 },
    '165:36': { optional: false, schema: schema918 },
    '165:37': { optional: false, schema: schema918 },
    '165:47': { optional: false, schema: schema918 },
    '165:48': { optional: false, schema: schema918 },
    '165:52': { optional: false, schema: schema918 },
    '165:53': { optional: false, schema: schema918 },
    '165:55': { optional: false, schema: schema918 },
    '165:56': { optional: false, schema: schema918 },
    '165:65': { optional: false, schema: schema918 },
    '165:66': { optional: false, schema: schema918 },
    '165:67': { optional: false, schema: schema918 },
    '165:68': { optional: false, schema: schema918 },
    '165:76': { optional: false, schema: schema918 },
    '165:77': { optional: false, schema: schema918 },
    '165:8': { optional: false, schema: schema918 },
    '165:81': { optional: false, schema: schema918 },
    '165:82': { optional: false, schema: schema918 },
    '165:84': { optional: false, schema: schema918 },
    '165:85': { optional: false, schema: schema918 },
    '165:89': { optional: false, schema: schema918 },
    '165:9': { optional: false, schema: schema918 },
    '165:90': { optional: false, schema: schema918 },
    '165:93': { optional: false, schema: schema918 },
    '165:94': { optional: false, schema: schema918 },
    '175:107': { optional: false, schema: schema918 },
    '175:108': { optional: false, schema: schema918 },
    '175:109': { optional: false, schema: schema918 },
    '175:110': { optional: false, schema: schema918 },
    '175:122': { optional: false, schema: schema918 },
    '175:123': { optional: false, schema: schema918 },
    '175:124': { optional: false, schema: schema918 },
    '175:125': { optional: false, schema: schema918 },
    '175:132': { optional: false, schema: schema918 },
    '175:133': { optional: false, schema: schema918 },
    '175:137': { optional: false, schema: schema918 },
    '175:138': { optional: false, schema: schema918 },
    '175:140': { optional: false, schema: schema919 },
    '175:141': { optional: false, schema: schema919 },
    '175:144': { optional: false, schema: schema918 },
    '175:145': { optional: false, schema: schema918 },
    '175:151': { optional: false, schema: schema918 },
    '175:152': { optional: false, schema: schema918 },
    '175:153': { optional: false, schema: schema918 },
    '175:154': { optional: false, schema: schema918 },
    '175:157': { optional: false, schema: schema918 },
    '175:158': { optional: false, schema: schema918 },
    '175:159': { optional: false, schema: schema918 },
    '175:16': { optional: false, schema: schema918 },
    '175:160': { optional: false, schema: schema918 },
    '175:164': { optional: false, schema: schema918 },
    '175:165': { optional: false, schema: schema918 },
    '175:17': { optional: false, schema: schema918 },
    '175:175': { optional: false, schema: schema918 },
    '175:176': { optional: false, schema: schema918 },
    '175:25': { optional: false, schema: schema918 },
    '175:26': { optional: false, schema: schema918 },
    '175:30': { optional: false, schema: schema918 },
    '175:31': { optional: false, schema: schema918 },
    '175:34': { optional: false, schema: schema918 },
    '175:35': { optional: false, schema: schema918 },
    '175:36': { optional: false, schema: schema918 },
    '175:37': { optional: false, schema: schema918 },
    '175:47': { optional: false, schema: schema918 },
    '175:48': { optional: false, schema: schema918 },
    '175:52': { optional: false, schema: schema918 },
    '175:53': { optional: false, schema: schema918 },
    '175:55': { optional: false, schema: schema918 },
    '175:56': { optional: false, schema: schema918 },
    '175:65': { optional: false, schema: schema918 },
    '175:66': { optional: false, schema: schema918 },
    '175:67': { optional: false, schema: schema918 },
    '175:68': { optional: false, schema: schema918 },
    '175:76': { optional: false, schema: schema918 },
    '175:77': { optional: false, schema: schema918 },
    '175:8': { optional: false, schema: schema918 },
    '175:81': { optional: false, schema: schema918 },
    '175:82': { optional: false, schema: schema918 },
    '175:84': { optional: false, schema: schema918 },
    '175:85': { optional: false, schema: schema918 },
    '175:89': { optional: false, schema: schema918 },
    '175:9': { optional: false, schema: schema918 },
    '175:90': { optional: false, schema: schema918 },
    '175:93': { optional: false, schema: schema918 },
    '175:94': { optional: false, schema: schema918 },
    '185:132': { optional: false, schema: schema918 },
    '185:133': { optional: false, schema: schema918 },
    '185:137': { optional: false, schema: schema918 },
    '185:138': { optional: false, schema: schema918 },
    '185:140': { optional: false, schema: schema918 },
    '185:141': { optional: false, schema: schema918 },
    '185:151': { optional: false, schema: schema918 },
    '185:152': { optional: false, schema: schema918 },
    '185:157': { optional: false, schema: schema918 },
    '185:158': { optional: false, schema: schema918 },
    '185:159': { optional: false, schema: schema918 },
    '185:16': { optional: false, schema: schema918 },
    '185:160': { optional: false, schema: schema918 },
    '185:17': { optional: false, schema: schema918 },
    '185:25': { optional: false, schema: schema918 },
    '185:26': { optional: false, schema: schema918 },
    '185:30': { optional: false, schema: schema918 },
    '185:31': { optional: false, schema: schema918 },
    '185:47': { optional: false, schema: schema918 },
    '185:48': { optional: false, schema: schema918 },
    '185:52': { optional: false, schema: schema918 },
    '185:53': { optional: false, schema: schema918 },
    '185:55': { optional: false, schema: schema918 },
    '185:56': { optional: false, schema: schema918 },
    '185:76': { optional: false, schema: schema918 },
    '185:77': { optional: false, schema: schema918 },
    '185:8': { optional: false, schema: schema918 },
    '185:81': { optional: false, schema: schema918 },
    '185:82': { optional: false, schema: schema918 },
    '185:89': { optional: false, schema: schema918 },
    '185:9': { optional: false, schema: schema918 },
    '185:90': { optional: false, schema: schema918 },
    '185:93': { optional: false, schema: schema918 },
    '185:94': { optional: false, schema: schema918 },
    '185:95': { optional: false, schema: schema918 },
    '185:96': { optional: false, schema: schema918 },
    '23:8': { optional: false, schema: schema918 },
    '23:9': { optional: false, schema: schema918 },
    '50:16': { optional: false, schema: schema918 },
    '50:17': { optional: false, schema: schema918 },
    '50:25': { optional: false, schema: schema918 },
    '50:26': { optional: false, schema: schema918 },
    '50:52': { optional: false, schema: schema918 },
    '50:53': { optional: false, schema: schema918 },
    '50:76': { optional: false, schema: schema918 },
    '50:77': { optional: false, schema: schema918 },
    '50:8': { optional: false, schema: schema918 },
    '50:9': { optional: false, schema: schema918 },
    '83:137': { optional: false, schema: schema918 },
    '83:138': { optional: false, schema: schema918 },
    '83:16': { optional: false, schema: schema918 },
    '83:17': { optional: false, schema: schema918 },
    '83:25': { optional: false, schema: schema918 },
    '83:26': { optional: false, schema: schema918 },
    '83:34': { optional: false, schema: schema918 },
    '83:35': { optional: false, schema: schema918 },
    '83:36': { optional: false, schema: schema918 },
    '83:37': { optional: false, schema: schema918 },
    '83:47': { optional: false, schema: schema918 },
    '83:48': { optional: false, schema: schema918 },
    '83:52': { optional: false, schema: schema918 },
    '83:53': { optional: false, schema: schema918 },
    '83:76': { optional: false, schema: schema918 },
    '83:77': { optional: false, schema: schema918 },
    '83:8': { optional: false, schema: schema918 },
    '83:9': { optional: false, schema: schema918 },
  },
};
const schema921: JsonSchema = {
  kind: 'record',
  fields: {
    base: { optional: false, schema: schema5 },
    coefficients: { optional: false, schema: schema6 },
    expandedWord: { optional: false, schema: schema1 },
    foldedWord: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
    negative: { optional: false, schema: schema105 },
    negativeColumn: { optional: false, schema: schema0 },
    positive: { optional: false, schema: schema5 },
    positiveColumn: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
    regularFunction: { optional: false, schema: schema5 },
  },
};
const schema922: JsonSchema = {
  kind: 'record',
  fields: {
    pivot: { optional: false, schema: schema0 },
    row: { optional: false, schema: schema7 },
  },
};
const schema923: JsonSchema = { kind: 'array', element: schema922 };
const schema924: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    mode: { optional: false, schema: schema913 },
    row: { optional: false, schema: schema7 },
  },
};
const schema925: JsonSchema = { kind: 'array', element: schema924 };
const schema926: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema105 },
    heckeClass: { optional: false, schema: schema0 },
    minimumLength: { optional: false, schema: schema0 },
    negativeCycles: { optional: false, schema: schema1 },
    phiPartition: { optional: false, schema: schema1 },
    signedImages: { optional: false, schema: schema1 },
    word: { optional: false, schema: schema1 },
  },
};
const schema927: JsonSchema = { kind: 'array', element: schema926 };
const schema928: JsonSchema = {
  kind: 'record',
  fields: {
    actualCharacters: { optional: false, schema: schema0 },
    basisIndices: { optional: false, schema: schema1 },
    centralizers: { optional: false, schema: schema6 },
    characteristic: { optional: false, schema: schema0 },
    constraintRank: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    eligibleWordCount: { optional: false, schema: schema0 },
    equations: { optional: false, schema: schema917 },
    family: { optional: false, schema: schema123 },
    frames: { optional: false, schema: schema920 },
    geometryMode: { optional: false, schema: schema3 },
    heckeWords: { optional: false, schema: schema2 },
    inversePivotMatrix: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonzeroRows: { optional: false, schema: schema0 },
    normalization: { optional: false, schema: schema1 },
    pivotColumns: { optional: false, schema: schema1 },
    principalCharacters: { optional: false, schema: schema0 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regressionConstraintRank: { optional: false, schema: schema0 },
    regressionMatches: { optional: false, schema: schema1 },
    regressionSignedImages: { optional: false, schema: schema1 },
    regularAnchor: { optional: false, schema: schema921 },
    rref: { optional: false, schema: schema923 },
    selectedRows: { optional: false, schema: schema925 },
    status: { optional: false, schema: schema3 },
    width: { optional: false, schema: schema0 },
    words: { optional: false, schema: schema927 },
  },
};
const schema929: JsonSchema = { kind: 'array', element: schema928 };
const schema930: JsonSchema = { kind: 'literal', value: 'chevie-elliptic-comparison-v1' };
const schema931: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema929 },
    coefficientBasis: { optional: false, schema: schema7 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema170 },
    polynomialSchema: { optional: false, schema: schema39 },
    schema: { optional: false, schema: schema930 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema932: JsonSchema = {
  kind: 'record',
  fields: {
    atTwo: { optional: false, schema: schema3 },
    polynomial: { optional: false, schema: schema5 },
    shiftedPolynomial: { optional: false, schema: schema5 },
  },
};
const schema933: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-search-v2' };
const schema934: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema0 },
    candidatePairs: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema933 },
    relativeSigns: { optional: false, schema: schema1 },
    status: { optional: false, schema: schema3 },
    steps: { optional: false, schema: schema105 },
    tracePairs: { optional: false, schema: schema105 },
    unresolved: { optional: false, schema: schema1 },
    width: { optional: false, schema: schema0 },
  },
};
const schema935: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    arithmeticRegression: { optional: false, schema: schema932 },
    characteristic: { optional: false, schema: schema0 },
    comparisonSearch: { optional: false, schema: schema934 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema2 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    omittedRows: { optional: false, schema: schema1 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema936: JsonSchema = { kind: 'array', element: schema935 };
const schema937: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-reduction-v1' };
const schema938: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema936 },
    certificateRelation: { optional: false, schema: schema3 },
    coefficientBasis: { optional: false, schema: schema7 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    schema: { optional: false, schema: schema937 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema939: JsonSchema = { kind: 'literal', value: 'gl-orbit' };
const schema940: JsonSchema = {
  kind: 'union',
  alternatives: [schema122, schema123, schema153, schema155, schema154, schema302, schema939],
};
const schema941: JsonSchema = { kind: 'literal', value: 'central-inverse' };
const schema942: JsonSchema = { kind: 'literal', value: 'central-shear' };
const schema943: JsonSchema = { kind: 'literal', value: 'central-four' };
const schema944: JsonSchema = {
  kind: 'union',
  alternatives: [schema447, schema759, schema760, schema941, schema942, schema943],
};
const schema945: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema501 },
    degreeIndex: { optional: false, schema: schema5 },
    family: { optional: false, schema: schema940 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema255 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema658 },
    targetCharacters: { optional: false, schema: schema658 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema944 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema946: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema501 },
    degreeIndex: { optional: false, schema: schema5 },
    family: { optional: false, schema: schema940 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema320 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema658 },
    targetCharacters: { optional: false, schema: schema658 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema944 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema947: JsonSchema = { kind: 'union', alternatives: [schema945, schema946] };
const schema948: JsonSchema = { kind: 'array', element: schema947 };
const schema949: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema940 },
    kind: { optional: false, schema: schema255 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema944 },
  },
};
const schema950: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema940 },
    kind: { optional: false, schema: schema320 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema944 },
  },
};
const schema951: JsonSchema = { kind: 'union', alternatives: [schema949, schema950] };
const schema952: JsonSchema = { kind: 'array', element: schema951 };
const schema953: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-two-levi-v1' };
const schema954: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema948 },
    characteristicScope: { optional: false, schema: schema3 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    rejections: { optional: false, schema: schema952 },
    schema: { optional: false, schema: schema953 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema955: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema195 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema956: JsonSchema = { kind: 'array', element: schema955 };
const schema957: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema956 },
    characters: { optional: false, schema: schema685 },
    families: { optional: false, schema: schema672 },
    harishChandraSeries: { optional: false, schema: schema674 },
  },
};
const schema958: JsonSchema = {
  kind: 'record',
  fields: {
    characterPermutation: { optional: false, schema: schema1 },
    classPermutation: { optional: false, schema: schema1 },
    representatives: { optional: false, schema: schema1 },
    stableCharacterIndices: { optional: false, schema: schema1 },
    twistedClassNames: { optional: false, schema: schema7 },
    twistedClassSizes: { optional: false, schema: schema1 },
  },
};
const schema959: JsonSchema = { kind: 'array', element: schema958 };
const schema960: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema352 },
    blocks: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema352 },
    scalar: { optional: false, schema: schema352 },
  },
};
const schema961: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema960 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema962: JsonSchema = { kind: 'array', element: schema961 };
const schema963: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    adjointValueControl: { optional: false, schema: schema352 },
    catalog: { optional: false, schema: schema957 },
    classSizes: { optional: false, schema: schema349 },
    classes: { optional: false, schema: schema864 },
    closure: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    componentDescent: { optional: false, schema: schema959 },
    geometricClasses: { optional: false, schema: schema864 },
    green: { optional: false, schema: schema352 },
    localGreen: { optional: false, schema: schema352 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    nativeValuesError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    series: { optional: false, schema: schema962 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema352 },
  },
};
const schema964: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema963 },
    family: { optional: false, schema: schema940 },
    fieldSize: { optional: false, schema: schema0 },
    variant: { optional: false, schema: schema944 },
  },
};
const schema965: JsonSchema = { kind: 'array', element: schema964 };
const schema966: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-two-v1' };
const schema967: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema965 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    schema: { optional: false, schema: schema966 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
    sourceOverlay: { optional: false, schema: schema334 },
  },
};
const schema968: JsonSchema = {
  kind: 'union',
  alternatives: [schema123, schema122, schema154, schema155, schema153],
};
const schema969: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotent: { optional: true, schema: schema143 },
    unipotentError: { optional: true, schema: schema3 },
  },
};
const schema970: JsonSchema = { kind: 'array', element: schema969 };
const schema971: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema968 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: true, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema970 },
    springerSeries: { optional: false, schema: schema166 },
    unipotent: { optional: true, schema: schema17 },
    unipotentErrors: { optional: true, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema972: JsonSchema = { kind: 'array', element: schema971 };
const schema973: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    scope: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema974: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema3 },
    reason: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema975: JsonSchema = { kind: 'tuple', elements: [schema973, schema974] };
const schema976: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-values-v1' };
const schema977: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema972 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleLimitations: { optional: false, schema: schema975 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema976 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
    symbolCases: { optional: false, schema: schema173 },
  },
};
const schema978: JsonSchema = {
  kind: 'record',
  fields: {
    componentClass: { optional: false, schema: schema0 },
    componentLabel: { optional: false, schema: schema3 },
    geometricClass: { optional: false, schema: schema0 },
    label: { optional: false, schema: schema3 },
  },
};
const schema979: JsonSchema = { kind: 'array', element: schema978 };
const schema980: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema775 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema153 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusSimpleRoots: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema979 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema614 },
  },
};
const schema981: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema982: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema22 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema983: JsonSchema = { kind: 'tuple', elements: [schema981, schema982] };
const schema984: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema775 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema153 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusSimpleRoots: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema979 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema983 },
  },
};
const schema985: JsonSchema = { kind: 'tuple', elements: [schema980, schema984] };
const schema986: JsonSchema = { kind: 'literal', value: 'chevie-twisted-spin-class-contrast-v1' };
const schema987: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema985 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema986 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema988: JsonSchema = { kind: 'union', alternatives: [schema67, schema66] };
const schema989: JsonSchema = {
  kind: 'record',
  fields: {
    characterPartitions: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema988 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    torusPartitions: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema48 },
  },
};
const schema990: JsonSchema = { kind: 'array', element: schema989 };
const schema991: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema990 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema992: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema65, schema66, schema374, schema375, schema460],
};
const schema993: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema413 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema992 },
    harishChandraSeries: { optional: false, schema: schema271 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema994: JsonSchema = { kind: 'array', element: schema993 };
const schema995: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-a-v1' };
const schema996: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema994 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema995 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema997: JsonSchema = {
  kind: 'union',
  alternatives: [schema46, schema68, schema9, schema10, schema11, schema12],
};
const schema998: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema254 },
    characters: { optional: false, schema: schema440 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema997 },
    harishChandraSeries: { optional: false, schema: schema271 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema999: JsonSchema = { kind: 'array', element: schema998 };
const schema1000: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-bc-v1' };
const schema1001: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema999 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1000 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1002: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema70,
    schema69,
    schema301,
    schema28,
    schema71,
    schema481,
  ],
};
const schema1003: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema254 },
    characters: { optional: false, schema: schema318 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema1002 },
    harishChandraSeries: { optional: false, schema: schema271 },
    orientation: { optional: false, schema: schema308 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema1004: JsonSchema = { kind: 'array', element: schema1003 };
const schema1005: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-d-v1' };
const schema1006: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1004 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1005 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1007: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1008: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1009: JsonSchema = { kind: 'tuple', elements: [schema1007, schema1008] };
const schema1010: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    degrees: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema1011: JsonSchema = { kind: 'array', element: schema1010 };
const schema1012: JsonSchema = { kind: 'tuple', elements: [schema270, schema1008, schema1008] };
const schema1013: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema1009 },
    characters: { optional: false, schema: schema422 },
    degreeSpecializations: { optional: false, schema: schema1011 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema420 },
    harishChandraSeries: { optional: false, schema: schema1012 },
    orientation: { optional: false, schema: schema308 },
    parameters: { optional: false, schema: schema105 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacterParameters: { optional: false, schema: schema656 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema1014: JsonSchema = { kind: 'array', element: schema1013 };
const schema1015: JsonSchema = {
  kind: 'literal',
  value: 'chevie-unipotent-characters-triality-v1',
};
const schema1016: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1014 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1015 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1017: JsonSchema = { kind: 'tuple', elements: [schema1007, schema253] };
const schema1018: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema123,
    schema122,
    schema153,
    schema154,
    schema155,
    schema302,
    schema442,
    schema530,
    schema443,
  ],
};
const schema1019: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema1017 },
    characters: { optional: false, schema: schema446 },
    degreeSpecializations: { optional: false, schema: schema263 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema1018 },
    harishChandraSeries: { optional: false, schema: schema271 },
    orientation: { optional: false, schema: schema308 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceAlmostSymbols: { optional: false, schema: schema54 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
    variant: { optional: false, schema: schema451 },
  },
};
const schema1020: JsonSchema = { kind: 'array', element: schema1019 };
const schema1021: JsonSchema = {
  kind: 'literal',
  value: 'chevie-unipotent-characters-twisted-d-v1',
};
const schema1022: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1020 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1021 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1023: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1024: JsonSchema = { kind: 'array', element: schema1023 };
const schema1025: JsonSchema = {
  kind: 'union',
  alternatives: [schema540, schema541, schema542, schema543],
};
const schema1026: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema1024 },
    characters: { optional: false, schema: schema413 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema268 },
    family: { optional: false, schema: schema1025 },
    harishChandraSeries: { optional: false, schema: schema271 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema1027: JsonSchema = { kind: 'array', element: schema1026 };
const schema1028: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-unitary-v1' };
const schema1029: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1027 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1028 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1030: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema66, schema65, schema374, schema10, schema11, schema12],
};
const schema1031: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema464 },
    family: { optional: false, schema: schema1030 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
  },
};
const schema1032: JsonSchema = { kind: 'array', element: schema1031 };
const schema1033: JsonSchema = { kind: 'literal', value: 'chevie-geometric-classes-v1' };
const schema1034: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1032 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1033 },
    source: { optional: false, schema: schema59 },
  },
};
const schema1035: JsonSchema = {
  kind: 'record',
  fields: {
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    relativeSimpleRootOrder: { optional: false, schema: schema1 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrobenius: { optional: false, schema: schema1 },
  },
};
const schema1036: JsonSchema = { kind: 'array', element: schema1035 };
const schema1037: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeRootFrames: { optional: false, schema: schema1036 },
    springerSeries: { optional: false, schema: schema623 },
  },
};
const schema1038: JsonSchema = { kind: 'array', element: schema1037 };
const schema1039: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeRootFrames: { optional: false, schema: schema1036 },
    springerSeries: { optional: false, schema: schema623 },
  },
};
const schema1040: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema775 },
    closureCovers: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema550 },
    fields: { optional: false, schema: schema1038 },
    formal: { optional: false, schema: schema1039 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema1041: JsonSchema = { kind: 'array', element: schema1040 };
const schema1042: JsonSchema = { kind: 'literal', value: 'chevie-unitary-class-metadata-v1' };
const schema1043: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1041 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1042 },
    source: { optional: false, schema: schema59 },
  },
};
const schema1044: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema1045: JsonSchema = { kind: 'array', element: schema1044 };
const schema1046: JsonSchema = { kind: 'array', element: schema1045 };
const schema1047: JsonSchema = { kind: 'literal', value: 'hc' };
const schema1048: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    epsilon: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema1046 },
    factors: { optional: false, schema: schema562 },
    family: { optional: false, schema: schema1025 },
    groupCharacters: { optional: false, schema: schema1045 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema1047 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema105 },
  },
};
const schema1049: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    epsilon: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema1046 },
    factors: { optional: false, schema: schema562 },
    family: { optional: false, schema: schema1025 },
    groupCharacters: { optional: false, schema: schema1045 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema320 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema377 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema22 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema1050: JsonSchema = { kind: 'union', alternatives: [schema1048, schema1049] };
const schema1051: JsonSchema = { kind: 'array', element: schema1050 };
const schema1052: JsonSchema = { kind: 'literal', value: 'chevie-unitary-levi-v1' };
const schema1053: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1051 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1052 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema335 },
  },
};
const schema1054: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema349 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema1025 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema845 },
    green: { optional: false, schema: schema352 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema352 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema352 },
    quotient: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema847 },
    unipotent: { optional: false, schema: schema352 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema1055: JsonSchema = { kind: 'array', element: schema1054 };
const schema1056: JsonSchema = { kind: 'literal', value: 'chevie-unitary-values-v1' };
const schema1057: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1055 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema366 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1056 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
export const oracleFixtureSchemas: Readonly<Record<keyof OracleFixtureMap, JsonSchema>> = {
  'classical-bc-extensions.json': schema43,
  'classical-bc-higher.json': schema60,
  'classical-bc.json': schema64,
  'classical-characteristic-two.json': schema90,
  'classical-class-metadata.json': schema99,
  'classical-d-eight-p2.json': schema115,
  'classical-d.json': schema121,
  'classical-field-metadata.json': schema137,
  'classical-sp.json': schema151,
  'even-twisted-d-higher.json': schema174,
  'even-twisted-d-rank-eight.json': schema186,
  'even-twisted-d-values.json': schema192,
  'f4-bad-class-metadata.json': schema212,
  'f4-bad-green-icc.json': schema226,
  'f4-bad-unipotent-values.json': schema232,
  'f4-class-metadata.json': schema243,
  'f4-green-icc.json': schema252,
  'f4-unipotent.json': schema279,
  'g2-characteristic2.json': schema288,
  'g2-characteristic3.json': schema295,
  'g2-good.json': schema298,
  'gspin-levi.json': schema336,
  'gspin-values.json': schema345,
  'half-spin-values.json': schema370,
  'harish-chandra-a.json': schema381,
  'harish-chandra-bc.json': schema395,
  'harish-chandra-d.json': schema410,
  'harish-chandra-triality.json': schema438,
  'harish-chandra-twisted-d.json': schema455,
  'icc-a.json': schema468,
  'icc-bc.json': schema480,
  'icc-d.json': schema494,
  'icc-half-spin-twisted.json': schema507,
  'icc-split-a-center.json': schema520,
  'icc-triality.json': schema529,
  'icc-twisted-d.json': schema539,
  'icc-unitary-a.json': schema556,
  'lusztig-a.json': schema560,
  'lusztig-bc.json': schema569,
  'lusztig-d.json': schema580,
  'lusztig-triality-a2.json': schema590,
  'lusztig-triality.json': schema602,
  'lusztig-twisted-d.json': schema609,
  'odd-isogeny-inventory.json': schema618,
  'odd-orthogonal-classes.json': schema626,
  'principal-icc-higher.json': schema645,
  'product-levi.json': schema665,
  'products.json': schema704,
  'rank-one-values.json': schema711,
  'ree-f4-characters.json': schema720,
  'ree-f4-class-metadata.json': schema732,
  'ree-f4-green.json': schema741,
  'ree-f4-icc.json': schema751,
  'ree-f4-values.json': schema757,
  'so-four-levi.json': schema773,
  'spin-b-class-metadata.json': schema789,
  'spin-b-values.json': schema800,
  'spin-class-records.json': schema807,
  'spin-d-class-metadata.json': schema819,
  'spin-descent.json': schema826,
  'spin-field-contrast.json': schema832,
  'spin-values.json': schema842,
  'split-a-center-values.json': schema851,
  'split-a-class-metadata.json': schema859,
  'split-so-four.json': schema877,
  'split-so-values.json': schema885,
  'torus-tables.json': schema896,
  'triality-values.json': schema912,
  'twisted-d-elliptic.json': schema931,
  'twisted-d-reduction.json': schema938,
  'twisted-d-two-levi.json': schema954,
  'twisted-d-two.json': schema967,
  'twisted-d-values.json': schema977,
  'twisted-spin-classes.json': schema987,
  'type-a-higher.json': schema991,
  'type-a.json': schema991,
  'unipotent-characters-a.json': schema996,
  'unipotent-characters-bc.json': schema1001,
  'unipotent-characters-d.json': schema1006,
  'unipotent-characters-triality.json': schema1016,
  'unipotent-characters-twisted-d.json': schema1022,
  'unipotent-characters-unitary.json': schema1029,
  'unipotent-classes.json': schema1034,
  'unitary-class-metadata.json': schema1043,
  'unitary-levi.json': schema1053,
  'unitary-values.json': schema1057,
};

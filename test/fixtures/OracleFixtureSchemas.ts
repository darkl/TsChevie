// Generated from committed exact oracle structures; regenerate with scripts/generate-fixture-types.ts.
// Numeric coefficients remain in the oracle JSON files with their recorded MIT provenance.
import type { JsonSchema } from './JsonSchema.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
const schema0: JsonSchema = { kind: 'string' };
const schema1: JsonSchema = { kind: 'array', element: schema0 };
const schema2: JsonSchema = { kind: 'number' };
const schema3: JsonSchema = { kind: 'array', element: schema2 };
const schema4: JsonSchema = { kind: 'array', element: schema3 };
const schema5: JsonSchema = { kind: 'tuple', elements: [schema2, schema0, schema0] };
const schema6: JsonSchema = { kind: 'array', element: schema5 };
const schema7: JsonSchema = { kind: 'union', alternatives: [schema6, schema0] };
const schema8: JsonSchema = { kind: 'array', element: schema7 };
const schema9: JsonSchema = { kind: 'literal', value: 'pso' };
const schema10: JsonSchema = { kind: 'literal', value: 'psp' };
const schema11: JsonSchema = { kind: 'union', alternatives: [schema9, schema10] };
const schema12: JsonSchema = { kind: 'array', element: schema8 };
const schema13: JsonSchema = { kind: 'tuple', elements: [schema2, schema2] };
const schema14: JsonSchema = { kind: 'array', element: schema13 };
const schema15: JsonSchema = { kind: 'union', alternatives: [schema3, schema2] };
const schema16: JsonSchema = { kind: 'array', element: schema15 };
const schema17: JsonSchema = { kind: 'array', element: schema16 };
const schema18: JsonSchema = { kind: 'array', element: schema17 };
const schema19: JsonSchema = { kind: 'array', element: schema18 };
const schema20: JsonSchema = { kind: 'array', element: schema4 };
const schema21: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema1 },
    classPartitions: { optional: false, schema: schema4 },
    classSizes: { optional: false, schema: schema8 },
    columnNames: { optional: false, schema: schema1 },
    componentGroupOrders: { optional: false, schema: schema3 },
    dimBu: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema11 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema12 },
    greenRows: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    torusBipartitions: { optional: false, schema: schema19 },
    unipotent: { optional: false, schema: schema12 },
    unipotentRows: { optional: false, schema: schema2 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema22: JsonSchema = { kind: 'array', element: schema21 };
const schema23: JsonSchema = { kind: 'literal', value: 'Q' };
const schema24: JsonSchema = { kind: 'literal', value: 'chevie-exact-laurent-v1' };
const schema25: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema0 },
    notice: { optional: false, schema: schema0 },
    project: { optional: false, schema: schema0 },
    revision: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
  },
};
const schema26: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1 },
    cases: { optional: false, schema: schema22 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialEncoding: { optional: false, schema: schema0 },
    relation: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema24 },
    source: { optional: false, schema: schema25 },
  },
};
const schema27: JsonSchema = { kind: 'literal', value: 'csp' };
const schema28: JsonSchema = { kind: 'union', alternatives: [schema9, schema10, schema27] };
const schema29: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema1 },
    classPartitions: { optional: false, schema: schema4 },
    classSizes: { optional: false, schema: schema8 },
    columnNames: { optional: false, schema: schema1 },
    componentGroupOrders: { optional: false, schema: schema3 },
    dimBu: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema28 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema12 },
    greenRows: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    torusBipartitions: { optional: false, schema: schema19 },
    unipotent: { optional: false, schema: schema12 },
    unipotentRows: { optional: false, schema: schema2 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema30: JsonSchema = { kind: 'array', element: schema29 };
const schema31: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1 },
    cases: { optional: false, schema: schema30 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialEncoding: { optional: false, schema: schema0 },
    relation: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema24 },
    source: { optional: false, schema: schema25 },
  },
};
const schema32: JsonSchema = { kind: 'array', element: schema6 };
const schema33: JsonSchema = { kind: 'literal', value: 'sp' };
const schema34: JsonSchema = { kind: 'literal', value: 'sl' };
const schema35: JsonSchema = { kind: 'literal', value: 'pgl' };
const schema36: JsonSchema = { kind: 'literal', value: 'gl' };
const schema37: JsonSchema = { kind: 'literal', value: 'so' };
const schema38: JsonSchema = { kind: 'literal', value: 'spin' };
const schema39: JsonSchema = { kind: 'literal', value: 'gpin' };
const schema40: JsonSchema = { kind: 'literal', value: 'cso' };
const schema41: JsonSchema = { kind: 'literal', value: 'halfspin' };
const schema42: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema33,
    schema10,
    schema27,
    schema34,
    schema35,
    schema36,
    schema9,
    schema37,
    schema38,
    schema39,
    schema40,
    schema41,
  ],
};
const schema43: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema4 },
    componentClassNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema2 },
    epsilonZeroParts: { optional: false, schema: schema3 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema44: JsonSchema = { kind: 'array', element: schema43 };
const schema45: JsonSchema = { kind: 'array', element: schema32 };
const schema46: JsonSchema = { kind: 'null' };
const schema47: JsonSchema = { kind: 'union', alternatives: [schema46, schema2] };
const schema48: JsonSchema = { kind: 'array', element: schema47 };
const schema49: JsonSchema = { kind: 'union', alternatives: [schema2, schema3] };
const schema50: JsonSchema = { kind: 'array', element: schema49 };
const schema51: JsonSchema = { kind: 'array', element: schema50 };
const schema52: JsonSchema = { kind: 'array', element: schema1 };
const schema53: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusPower: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema52 },
    unipotent: { optional: false, schema: schema52 },
  },
};
const schema54: JsonSchema = { kind: 'array', element: schema53 };
const schema55: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema3 },
    defect: { optional: false, schema: schema47 },
    hc: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeRank: { optional: false, schema: schema2 },
    scalars: { optional: false, schema: schema3 },
  },
};
const schema56: JsonSchema = { kind: 'array', element: schema55 };
const schema57: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema42 },
    geometricClasses: { optional: false, schema: schema44 },
    green: { optional: false, schema: schema45 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema45 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowDegeneracies: { optional: false, schema: schema48 },
    rowParameters: { optional: false, schema: schema51 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceGreenClassNames: { optional: false, schema: schema52 },
    sourceUnipotentNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema54 },
    springerSeries: { optional: false, schema: schema56 },
    symbolDegeneracies: { optional: false, schema: schema48 },
    type: { optional: false, schema: schema0 },
    unipotent: { optional: false, schema: schema45 },
    unipotentPartitions: { optional: false, schema: schema4 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema58: JsonSchema = { kind: 'array', element: schema57 };
const schema59: JsonSchema = { kind: 'literal', value: 'D' };
const schema60: JsonSchema = {
  kind: 'record',
  fields: {
    actual: { optional: false, schema: schema0 },
    api: { optional: false, schema: schema0 },
    characteristic: { optional: false, schema: schema2 },
    difference: { optional: false, schema: schema0 },
    expected: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema59 },
    fieldSize: { optional: false, schema: schema0 },
    observedEntry: { optional: false, schema: schema0 },
    observedForm: { optional: false, schema: schema0 },
    rank: { optional: false, schema: schema2 },
    reason: { optional: false, schema: schema0 },
    sourceScalarType: { optional: false, schema: schema0 },
  },
};
const schema61: JsonSchema = { kind: 'array', element: schema60 };
const schema62: JsonSchema = { kind: 'literal', value: 'chevie-exact-half-laurent-v1' };
const schema63: JsonSchema = { kind: 'literal', value: 'chevie-classical-p2-values-v1' };
const schema64: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema58 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    oracleLimitations: { optional: false, schema: schema61 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema63 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema65: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    epsilonZeroParts: { optional: true, schema: schema3 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema66: JsonSchema = { kind: 'array', element: schema65 };
const schema67: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema9,
    schema37,
    schema38,
    schema39,
    schema33,
    schema10,
    schema27,
    schema40,
    schema41,
  ],
};
const schema68: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema2 },
  },
};
const schema69: JsonSchema = { kind: 'array', element: schema68 };
const schema70: JsonSchema = { kind: 'union', alternatives: [schema2, schema46] };
const schema71: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    defect: { optional: false, schema: schema2 },
    harishChandraSeries: { optional: false, schema: schema70 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema72: JsonSchema = { kind: 'array', element: schema71 };
const schema73: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema66 },
    closureCovers: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema67 },
    fieldSize: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema72 },
  },
};
const schema74: JsonSchema = { kind: 'array', element: schema73 };
const schema75: JsonSchema = { kind: 'literal', value: 'chevie-classical-class-metadata-v1' };
const schema76: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema74 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema75 },
    source: { optional: false, schema: schema25 },
  },
};
const schema77: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema37, schema38, schema40, schema39, schema41],
};
const schema78: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema3 },
    defect: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeRank: { optional: false, schema: schema2 },
    scalars: { optional: false, schema: schema3 },
  },
};
const schema79: JsonSchema = { kind: 'array', element: schema78 };
const schema80: JsonSchema = { kind: 'array', element: schema70 };
const schema81: JsonSchema = { kind: 'never' };
const schema82: JsonSchema = { kind: 'array', element: schema81 };
const schema83: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema77 },
    geometricClasses: { optional: false, schema: schema44 },
    green: { optional: false, schema: schema45 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema45 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowDegeneracies: { optional: false, schema: schema48 },
    rowParameters: { optional: false, schema: schema20 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceGreenClassNames: { optional: false, schema: schema52 },
    sourceUnipotentNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema54 },
    springerSeries: { optional: false, schema: schema79 },
    symbolDegeneracies: { optional: false, schema: schema80 },
    type: { optional: false, schema: schema0 },
    unipotent: { optional: false, schema: schema45 },
    unipotentPartitions: { optional: false, schema: schema82 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema84: JsonSchema = { kind: 'array', element: schema83 };
const schema85: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema9 },
    sha256: { optional: false, schema: schema0 },
  },
};
const schema86: JsonSchema = { kind: 'array', element: schema85 };
const schema87: JsonSchema = {
  kind: 'record',
  fields: {
    column: { optional: false, schema: schema2 },
    difference: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema2 },
    expected: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema77 },
    fieldSize: { optional: false, schema: schema0 },
    iccBlocks: { optional: false, schema: schema2 },
    legacy: { optional: false, schema: schema0 },
    legacyReproduction: { optional: false, schema: schema0 },
    legacyScalarType: { optional: false, schema: schema0 },
    patched: { optional: false, schema: schema0 },
    patchedScalarType: { optional: false, schema: schema0 },
    reflectionDegrees: { optional: false, schema: schema3 },
    row: { optional: false, schema: schema2 },
  },
};
const schema88: JsonSchema = { kind: 'array', element: schema87 };
const schema89: JsonSchema = { kind: 'literal', value: 'chevie-split-d-eight-p2-v1' };
const schema90: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema0 },
    patchedSourceSha256: { optional: false, schema: schema0 },
    sha256: { optional: false, schema: schema0 },
  },
};
const schema91: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema0 },
    notice: { optional: false, schema: schema0 },
    patch: { optional: false, schema: schema90 },
    project: { optional: false, schema: schema0 },
    revision: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
  },
};
const schema92: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema84 },
    coefficientBasis: { optional: false, schema: schema1 },
    controls: { optional: false, schema: schema86 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    regressions: { optional: false, schema: schema88 },
    schema: { optional: false, schema: schema89 },
    source: { optional: false, schema: schema91 },
    status: { optional: false, schema: schema0 },
  },
};
const schema93: JsonSchema = { kind: 'union', alternatives: [schema9, schema40] };
const schema94: JsonSchema = {
  kind: 'record',
  fields: {
    defect: { optional: false, schema: schema2 },
    localSystems: { optional: false, schema: schema14 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema95: JsonSchema = { kind: 'array', element: schema94 };
const schema96: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema1 },
    classPartitions: { optional: false, schema: schema4 },
    classSizes: { optional: false, schema: schema8 },
    columnNames: { optional: false, schema: schema1 },
    componentGroupOrders: { optional: false, schema: schema3 },
    dimBu: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema93 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema12 },
    greenRows: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    springerSeries: { optional: false, schema: schema95 },
    symbolDegeneracies: { optional: false, schema: schema80 },
    torusBipartitions: { optional: false, schema: schema20 },
    torusDegeneracies: { optional: false, schema: schema48 },
    unipotent: { optional: false, schema: schema12 },
    unipotentRows: { optional: false, schema: schema2 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema97: JsonSchema = { kind: 'array', element: schema96 };
const schema98: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1 },
    cases: { optional: false, schema: schema97 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialEncoding: { optional: false, schema: schema0 },
    relation: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema24 },
    source: { optional: false, schema: schema25 },
  },
};
const schema99: JsonSchema = { kind: 'union', alternatives: [schema33, schema10, schema27] };
const schema100: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema4 },
    componentClassNames: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema101: JsonSchema = { kind: 'array', element: schema100 };
const schema102: JsonSchema = {
  kind: 'record',
  fields: {
    a: { optional: false, schema: schema0 },
    b: { optional: false, schema: schema0 },
    radicand: { optional: false, schema: schema0 },
  },
};
const schema103: JsonSchema = { kind: 'array', element: schema102 };
const schema104: JsonSchema = { kind: 'array', element: schema103 };
const schema105: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusPower: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema104 },
    unipotent: { optional: false, schema: schema104 },
  },
};
const schema106: JsonSchema = { kind: 'array', element: schema105 };
const schema107: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema108: JsonSchema = { kind: 'array', element: schema107 };
const schema109: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema99 },
    geometricClasses: { optional: false, schema: schema101 },
    green: { optional: false, schema: schema45 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema45 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowBipartitions: { optional: false, schema: schema20 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceGreenClassNames: { optional: false, schema: schema52 },
    sourceUnipotentNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema106 },
    springerSeries: { optional: false, schema: schema108 },
    unipotent: { optional: false, schema: schema45 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema110: JsonSchema = { kind: 'array', element: schema109 };
const schema111: JsonSchema = { kind: 'literal', value: 'chevie-symplectic-values-v1' };
const schema112: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema110 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema111 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema113: JsonSchema = {
  kind: 'record',
  fields: {
    expandedWord: { optional: false, schema: schema3 },
    foldedWord: { optional: false, schema: schema3 },
    heckeClass: { optional: false, schema: schema2 },
    negative: { optional: false, schema: schema82 },
    positive: { optional: false, schema: schema6 },
    rationalClass: { optional: false, schema: schema2 },
  },
};
const schema114: JsonSchema = { kind: 'literal', value: 'pso-' };
const schema115: JsonSchema = { kind: 'literal', value: 'so-' };
const schema116: JsonSchema = { kind: 'literal', value: 'spin-' };
const schema117: JsonSchema = { kind: 'literal', value: 'cso-' };
const schema118: JsonSchema = { kind: 'literal', value: 'gpin-' };
const schema119: JsonSchema = {
  kind: 'union',
  alternatives: [schema114, schema115, schema116, schema117, schema118],
};
const schema120: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema119 },
    frobenius: { optional: false, schema: schema4 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema121: JsonSchema = { kind: 'array', element: schema120 };
const schema122: JsonSchema = {
  kind: 'record',
  fields: {
    heckeClass: { optional: false, schema: schema2 },
    mask: { optional: false, schema: schema2 },
    polynomial: { optional: false, schema: schema6 },
    rationalClass: { optional: false, schema: schema2 },
    shiftedPolynomial: { optional: false, schema: schema6 },
    signs: { optional: false, schema: schema3 },
  },
};
const schema123: JsonSchema = { kind: 'array', element: schema122 };
const schema124: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema113 },
    characteristic: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema1 },
    controls: { optional: false, schema: schema121 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema114 },
    freeCoefficients: { optional: false, schema: schema52 },
    harishChandraCharacterNumbers: { optional: false, schema: schema3 },
    heckeCharacterParameters: { optional: false, schema: schema20 },
    heckeCharacters: { optional: false, schema: schema45 },
    heckeParameters: { optional: false, schema: schema3 },
    heckeWords: { optional: false, schema: schema4 },
    localNonuniform: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUniformUnipotent: { optional: false, schema: schema45 },
    localUnipotent: { optional: false, schema: schema45 },
    negativeWitnesses: { optional: false, schema: schema123 },
    nonuniform: { optional: false, schema: schema45 },
    nonuniformAlmostSymbols: { optional: false, schema: schema20 },
    nonuniformDecomposition: { optional: false, schema: schema52 },
    nonuniformIndices: { optional: false, schema: schema3 },
    nonuniformNames: { optional: false, schema: schema1 },
    ordinaryDecomposition: { optional: false, schema: schema52 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    relativeCharacters: { optional: false, schema: schema52 },
    sourceErrors: { optional: false, schema: schema1 },
    uniformUnipotent: { optional: false, schema: schema45 },
    unipotent: { optional: false, schema: schema45 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema125: JsonSchema = { kind: 'array', element: schema124 };
const schema126: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusPower: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema104 },
    unipotentError: { optional: false, schema: schema0 },
  },
};
const schema127: JsonSchema = { kind: 'array', element: schema126 };
const schema128: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema3 },
    hc: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeRank: { optional: false, schema: schema2 },
    scalars: { optional: false, schema: schema3 },
  },
};
const schema129: JsonSchema = { kind: 'array', element: schema128 };
const schema130: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema114 },
    frobenius: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema44 },
    green: { optional: false, schema: schema45 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowBipartitions: { optional: false, schema: schema20 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceGreenClassNames: { optional: false, schema: schema52 },
    sourceUnipotentNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema127 },
    springerSeries: { optional: false, schema: schema129 },
    unipotentErrors: { optional: false, schema: schema1 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema131: JsonSchema = { kind: 'array', element: schema130 };
const schema132: JsonSchema = {
  kind: 'record',
  fields: {
    result: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
  },
};
const schema133: JsonSchema = { kind: 'array', element: schema132 };
const schema134: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-higher-v1' };
const schema135: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema4 },
    almostSymbols: { optional: false, schema: schema20 },
    fourier: { optional: false, schema: schema52 },
    rank: { optional: false, schema: schema2 },
    symbols: { optional: false, schema: schema20 },
    weylCharacterParameters: { optional: false, schema: schema20 },
    weylCharacters: { optional: false, schema: schema52 },
    weylClassParameters: { optional: false, schema: schema20 },
    weylClassSizes: { optional: false, schema: schema1 },
  },
};
const schema136: JsonSchema = { kind: 'array', element: schema135 };
const schema137: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema125 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    greenInputs: { optional: false, schema: schema131 },
    greenSource: { optional: false, schema: schema25 },
    mathematicalSources: { optional: false, schema: schema133 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema134 },
    status: { optional: false, schema: schema0 },
    symbolInputs: { optional: false, schema: schema136 },
  },
};
const schema138: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-chain-v1' };
const schema139: JsonSchema = { kind: 'literal', value: -1 };
const schema140: JsonSchema = { kind: 'literal', value: 1 };
const schema141: JsonSchema = { kind: 'union', alternatives: [schema139, schema140] };
const schema142: JsonSchema = {
  kind: 'record',
  fields: {
    index: { optional: false, schema: schema2 },
    orientation: { optional: false, schema: schema141 },
    shiftedBound: { optional: false, schema: schema6 },
    tracePair: { optional: false, schema: schema2 },
  },
};
const schema143: JsonSchema = { kind: 'array', element: schema142 };
const schema144: JsonSchema = {
  kind: 'record',
  fields: {
    columns: { optional: false, schema: schema3 },
    heckeClass: { optional: false, schema: schema2 },
  },
};
const schema145: JsonSchema = { kind: 'array', element: schema144 };
const schema146: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema2 },
    kind: { optional: false, schema: schema138 },
    steps: { optional: false, schema: schema143 },
    tracePairs: { optional: false, schema: schema145 },
    width: { optional: false, schema: schema2 },
  },
};
const schema147: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema113 },
    characteristic: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema1 },
    comparisonCertificate: { optional: false, schema: schema146 },
    controls: { optional: false, schema: schema121 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema114 },
    freeCoefficients: { optional: false, schema: schema52 },
    harishChandraCharacterNumbers: { optional: false, schema: schema3 },
    heckeCharacterParameters: { optional: false, schema: schema20 },
    heckeCharacters: { optional: false, schema: schema45 },
    heckeParameters: { optional: false, schema: schema3 },
    heckeWords: { optional: false, schema: schema4 },
    localNonuniform: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUniformUnipotent: { optional: false, schema: schema45 },
    localUnipotent: { optional: false, schema: schema45 },
    nonuniform: { optional: false, schema: schema45 },
    nonuniformAlmostSymbols: { optional: false, schema: schema20 },
    nonuniformDecomposition: { optional: false, schema: schema52 },
    nonuniformIndices: { optional: false, schema: schema3 },
    nonuniformNames: { optional: false, schema: schema1 },
    ordinaryDecomposition: { optional: false, schema: schema52 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    relativeCharacters: { optional: false, schema: schema52 },
    sourceErrors: { optional: false, schema: schema1 },
    uniformUnipotent: { optional: false, schema: schema45 },
    unipotent: { optional: false, schema: schema45 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema148: JsonSchema = { kind: 'array', element: schema147 };
const schema149: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema148 },
    certificateRelation: { optional: false, schema: schema0 },
    certificateVariable: { optional: false, schema: schema0 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    greenInputs: { optional: false, schema: schema131 },
    greenSource: { optional: false, schema: schema25 },
    mathematicalSources: { optional: false, schema: schema133 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema134 },
    status: { optional: false, schema: schema0 },
    symbolInputs: { optional: false, schema: schema82 },
  },
};
const schema150: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema1 },
    controls: { optional: false, schema: schema121 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema114 },
    localNonuniform: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema45 },
    nonuniform: { optional: false, schema: schema45 },
    nonuniformDecomposition: { optional: false, schema: schema52 },
    nonuniformNames: { optional: false, schema: schema1 },
    ordinaryDecomposition: { optional: false, schema: schema52 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema45 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema151: JsonSchema = { kind: 'array', element: schema150 };
const schema152: JsonSchema = {
  kind: 'record',
  fields: {
    authors: { optional: false, schema: schema0 },
    result: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
  },
};
const schema153: JsonSchema = { kind: 'array', element: schema152 };
const schema154: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-reconstruction-v1' };
const schema155: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema151 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    greenSource: { optional: false, schema: schema25 },
    mathematicalSources: { optional: false, schema: schema153 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema154 },
    status: { optional: false, schema: schema0 },
  },
};
const schema156: JsonSchema = { kind: 'boolean' };
const schema157: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema1 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema3 },
    componentGroupInvariantFactors: { optional: true, schema: schema3 },
    componentGroupIsAbelian: { optional: false, schema: schema156 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema158: JsonSchema = { kind: 'array', element: schema157 };
const schema159: JsonSchema = { kind: 'array', element: schema52 };
const schema160: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema159 },
    classSizes: { optional: false, schema: schema3 },
    elementOrderCounts: { optional: false, schema: schema4 },
    generatorPowers: { optional: true, schema: schema3 },
    identityClass: { optional: false, schema: schema2 },
    trivialCharacter: { optional: false, schema: schema2 },
  },
};
const schema161: JsonSchema = { kind: 'array', element: schema160 };
const schema162: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema82 },
    characterNames: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema2 },
    harishChandraSeries: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema163: JsonSchema = { kind: 'array', element: schema162 };
const schema164: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema4 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    springerSeries: { optional: false, schema: schema163 },
  },
};
const schema165: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema2 },
    metadata: { optional: false, schema: schema164 },
  },
};
const schema166: JsonSchema = { kind: 'array', element: schema165 };
const schema167: JsonSchema = { kind: 'union', alternatives: [schema3, schema46] };
const schema168: JsonSchema = { kind: 'array', element: schema167 };
const schema169: JsonSchema = {
  kind: 'record',
  fields: {
    carter: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema2 },
    kondo: { optional: false, schema: schema0 },
    simpleReflectionTraces: { optional: false, schema: schema1 },
  },
};
const schema170: JsonSchema = { kind: 'array', element: schema169 };
const schema171: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema158 },
    coefficientModulus: { optional: false, schema: schema1 },
    coefficientOrder: { optional: false, schema: schema2 },
    components: { optional: false, schema: schema161 },
    fields: { optional: false, schema: schema166 },
    frame: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema164 },
    permutation: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceClassNames: { optional: false, schema: schema1 },
    weightedDynkin: { optional: false, schema: schema168 },
    weylCharacters: { optional: false, schema: schema170 },
  },
};
const schema172: JsonSchema = { kind: 'array', element: schema171 };
const schema173: JsonSchema = {
  kind: 'record',
  fields: {
    check: { optional: false, schema: schema0 },
    title: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
  },
};
const schema174: JsonSchema = { kind: 'array', element: schema173 };
const schema175: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-class-metadata-v1' };
const schema176: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema172 },
    coefficientBasis: { optional: false, schema: schema0 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    independentReferences: { optional: false, schema: schema174 },
    schema: { optional: false, schema: schema175 },
    source: { optional: false, schema: schema25 },
  },
};
const schema177: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema159 },
    classSizes: { optional: false, schema: schema3 },
    identityClass: { optional: false, schema: schema2 },
    trivialCharacter: { optional: false, schema: schema2 },
  },
};
const schema178: JsonSchema = { kind: 'array', element: schema177 };
const schema179: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema52 },
    fieldSize: { optional: false, schema: schema2 },
    omega: { optional: false, schema: schema52 },
    scalar: { optional: false, schema: schema52 },
  },
};
const schema180: JsonSchema = { kind: 'array', element: schema179 };
const schema181: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema82 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema182: JsonSchema = { kind: 'array', element: schema181 };
const schema183: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema159 },
  },
};
const schema184: JsonSchema = { kind: 'array', element: schema183 };
const schema185: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    classes: { optional: false, schema: schema158 },
    coefficientModulus: { optional: false, schema: schema1 },
    coefficientOrder: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema1 },
    components: { optional: false, schema: schema178 },
    frame: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema45 },
    icc: { optional: false, schema: schema182 },
    localGreen: { optional: false, schema: schema45 },
    localSystems: { optional: false, schema: schema14 },
    permutation: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema184 },
    springerSeries: { optional: false, schema: schema163 },
  },
};
const schema186: JsonSchema = { kind: 'array', element: schema185 };
const schema187: JsonSchema = { kind: 'literal', value: 'chevie-exact-cyclotomic-laurent-v1' };
const schema188: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-green-icc-v1' };
const schema189: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema0 },
    sha256: { optional: false, schema: schema0 },
    uclSha256: { optional: false, schema: schema0 },
  },
};
const schema190: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema186 },
    coefficientBasis: { optional: false, schema: schema0 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema187 },
    schema: { optional: false, schema: schema188 },
    source: { optional: false, schema: schema25 },
    sourceOverlay: { optional: false, schema: schema189 },
  },
};
const schema191: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema2 },
    localUnipotent: { optional: false, schema: schema159 },
    unipotent: { optional: false, schema: schema159 },
  },
};
const schema192: JsonSchema = { kind: 'array', element: schema191 };
const schema193: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    classes: { optional: false, schema: schema158 },
    coefficientModulus: { optional: false, schema: schema1 },
    coefficientOrder: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema1 },
    components: { optional: false, schema: schema178 },
    frame: { optional: false, schema: schema0 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema45 },
    permutation: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema14 },
    regularComponentColumns: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema192 },
    springerAlmostCharacterRows: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema163 },
    unipotent: { optional: false, schema: schema45 },
  },
};
const schema194: JsonSchema = { kind: 'array', element: schema193 };
const schema195: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-unipotent-values-v1' };
const schema196: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema194 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema187 },
    schema: { optional: false, schema: schema195 },
    source: { optional: false, schema: schema25 },
    sourceOverlay: { optional: false, schema: schema189 },
  },
};
const schema197: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema52 },
    classSizes: { optional: false, schema: schema3 },
    identityClass: { optional: false, schema: schema2 },
    trivialCharacter: { optional: false, schema: schema2 },
  },
};
const schema198: JsonSchema = { kind: 'array', element: schema197 };
const schema199: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema82 },
    characterNames: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema2 },
    harishChandraSeries: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema200: JsonSchema = { kind: 'tuple', elements: [schema162, schema199] };
const schema201: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema4 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    springerSeries: { optional: false, schema: schema200 },
  },
};
const schema202: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema2 },
    metadata: { optional: false, schema: schema201 },
  },
};
const schema203: JsonSchema = { kind: 'array', element: schema202 };
const schema204: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema158 },
    components: { optional: false, schema: schema198 },
    fields: { optional: false, schema: schema203 },
    frame: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema201 },
    permutation: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceClassNames: { optional: false, schema: schema1 },
    weightedDynkin: { optional: false, schema: schema4 },
    weylCharacters: { optional: false, schema: schema170 },
  },
};
const schema205: JsonSchema = { kind: 'array', element: schema204 };
const schema206: JsonSchema = { kind: 'literal', value: 'chevie-f4-class-metadata-v1' };
const schema207: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema205 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema206 },
    source: { optional: false, schema: schema25 },
  },
};
const schema208: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema82 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema209: JsonSchema = { kind: 'tuple', elements: [schema181, schema208] };
const schema210: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema52 },
  },
};
const schema211: JsonSchema = { kind: 'array', element: schema210 };
const schema212: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    classes: { optional: false, schema: schema158 },
    columnNames: { optional: false, schema: schema1 },
    components: { optional: false, schema: schema198 },
    frame: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema45 },
    icc: { optional: false, schema: schema209 },
    localGreen: { optional: false, schema: schema45 },
    localSystems: { optional: false, schema: schema14 },
    permutation: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema211 },
    springerSeries: { optional: false, schema: schema200 },
  },
};
const schema213: JsonSchema = { kind: 'array', element: schema212 };
const schema214: JsonSchema = { kind: 'literal', value: 'chevie-f4-green-icc-v1' };
const schema215: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema52 },
    classNames: { optional: false, schema: schema1 },
    classSizes: { optional: false, schema: schema1 },
    determinantIndex: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema32 },
    kondoNames: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema216: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema213 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema214 },
    source: { optional: false, schema: schema25 },
    sourceOverlay: { optional: false, schema: schema189 },
    weyl: { optional: false, schema: schema215 },
  },
};
const schema217: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema82 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema218: JsonSchema = { kind: 'array', element: schema217 };
const schema219: JsonSchema = { kind: 'literal', value: 'harishChandra' };
const schema220: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema219 },
    relativeParameter: { optional: false, schema: schema3 },
  },
};
const schema221: JsonSchema = { kind: 'literal', value: 'harishChandraBipartition' };
const schema222: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema221 },
    relativeParameter: { optional: false, schema: schema4 },
  },
};
const schema223: JsonSchema = { kind: 'union', alternatives: [schema220, schema222] };
const schema224: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema223 },
  },
};
const schema225: JsonSchema = { kind: 'array', element: schema224 };
const schema226: JsonSchema = {
  kind: 'record',
  fields: {
    degrees: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema2 },
  },
};
const schema227: JsonSchema = { kind: 'array', element: schema226 };
const schema228: JsonSchema = {
  kind: 'record',
  fields: { a: { optional: false, schema: schema0 }, b: { optional: false, schema: schema0 } },
};
const schema229: JsonSchema = { kind: 'array', element: schema228 };
const schema230: JsonSchema = { kind: 'array', element: schema229 };
const schema231: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cospecialCharacter: { optional: false, schema: schema2 },
    fourier: { optional: false, schema: schema230 },
    labels: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema0 },
    specialCharacter: { optional: false, schema: schema2 },
  },
};
const schema232: JsonSchema = { kind: 'array', element: schema231 };
const schema233: JsonSchema = { kind: 'literal', value: 'F4' };
const schema234: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema3 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema235: JsonSchema = { kind: 'array', element: schema234 };
const schema236: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema218 },
    canonicalRoots: { optional: false, schema: schema3 },
    characters: { optional: false, schema: schema225 },
    degreeSpecializations: { optional: false, schema: schema227 },
    families: { optional: false, schema: schema232 },
    family: { optional: false, schema: schema233 },
    frame: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema235 },
    parameters: { optional: false, schema: schema82 },
    permutation: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceFamilyOrder: { optional: false, schema: schema4 },
  },
};
const schema237: JsonSchema = { kind: 'array', element: schema236 };
const schema238: JsonSchema = { kind: 'literal', value: 'chevie-f4-unipotent-v1' };
const schema239: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema2 },
    localUnipotent: { optional: false, schema: schema52 },
    unipotent: { optional: false, schema: schema52 },
  },
};
const schema240: JsonSchema = { kind: 'array', element: schema239 };
const schema241: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    classes: { optional: false, schema: schema158 },
    columnNames: { optional: false, schema: schema1 },
    components: { optional: false, schema: schema198 },
    frame: { optional: false, schema: schema0 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema45 },
    permutation: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema240 },
    springerAlmostCharacterRows: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema200 },
    unipotent: { optional: false, schema: schema45 },
  },
};
const schema242: JsonSchema = { kind: 'array', element: schema241 };
const schema243: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema237 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema238 },
    source: { optional: false, schema: schema25 },
    sourceOverlay: { optional: false, schema: schema189 },
    status: { optional: false, schema: schema0 },
    values: { optional: false, schema: schema242 },
  },
};
const schema244: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
  },
};
const schema245: JsonSchema = { kind: 'array', element: schema244 };
const schema246: JsonSchema = { kind: 'literal', value: 2 };
const schema247: JsonSchema = { kind: 'union', alternatives: [schema140, schema246] };
const schema248: JsonSchema = {
  kind: 'record',
  fields: {
    localSystems: { optional: false, schema: schema14 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema249: JsonSchema = { kind: 'array', element: schema248 };
const schema250: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema8 },
    classes: { optional: false, schema: schema4 },
    columnNames: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    fourierRows: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema245 },
    green: { optional: false, schema: schema12 },
    normalization: { optional: false, schema: schema0 },
    qMod3: { optional: false, schema: schema247 },
    springerSeries: { optional: false, schema: schema249 },
    unipotent: { optional: false, schema: schema12 },
    weylClassNames: { optional: false, schema: schema1 },
  },
};
const schema251: JsonSchema = { kind: 'array', element: schema250 };
const schema252: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1 },
    cases: { optional: false, schema: schema251 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialEncoding: { optional: false, schema: schema0 },
    relation: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema24 },
    source: { optional: false, schema: schema25 },
  },
};
const schema253: JsonSchema = { kind: 'union', alternatives: [schema6, schema228] };
const schema254: JsonSchema = { kind: 'array', element: schema253 };
const schema255: JsonSchema = { kind: 'array', element: schema254 };
const schema256: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema254 },
    classes: { optional: false, schema: schema4 },
    columnNames: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema245 },
    green: { optional: false, schema: schema255 },
    relation: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema249 },
    unipotent: { optional: false, schema: schema255 },
  },
};
const schema257: JsonSchema = { kind: 'array', element: schema256 };
const schema258: JsonSchema = { kind: 'literal', value: 'Q(zeta3)' };
const schema259: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1 },
    cases: { optional: false, schema: schema257 },
    coefficientDomain: { optional: false, schema: schema258 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialEncoding: { optional: false, schema: schema0 },
    relation: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema24 },
    source: { optional: false, schema: schema25 },
  },
};
const schema260: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema8 },
    classes: { optional: false, schema: schema4 },
    columnNames: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema245 },
    green: { optional: false, schema: schema12 },
    normalization: { optional: false, schema: schema0 },
    qMod3: { optional: false, schema: schema247 },
    unipotent: { optional: false, schema: schema12 },
    weylClassNames: { optional: false, schema: schema1 },
  },
};
const schema261: JsonSchema = { kind: 'array', element: schema260 };
const schema262: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1 },
    cases: { optional: false, schema: schema261 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialEncoding: { optional: false, schema: schema0 },
    relation: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema24 },
    source: { optional: false, schema: schema25 },
  },
};
const schema263: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema4 },
    componentClassNames: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    epsilonZeroParts: { optional: false, schema: schema3 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema264: JsonSchema = { kind: 'array', element: schema263 };
const schema265: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema0 },
    regularCentralizers: { optional: false, schema: schema1 },
  },
};
const schema266: JsonSchema = { kind: 'array', element: schema265 };
const schema267: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema2 },
    frobenius: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema264 },
    green: { optional: false, schema: schema45 },
    greenRowNames: { optional: false, schema: schema1 },
    invertCenter: { optional: false, schema: schema156 },
    localGreen: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: true, schema: schema45 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowBipartitions: { optional: false, schema: schema20 },
    rowDegeneracies: { optional: false, schema: schema48 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema266 },
    symbolDegeneracies: { optional: false, schema: schema80 },
    twisted: { optional: false, schema: schema156 },
    unipotent: { optional: true, schema: schema45 },
    unipotentErrors: { optional: true, schema: schema1 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema268: JsonSchema = { kind: 'array', element: schema267 };
const schema269: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    invertedCase: { optional: false, schema: schema2 },
    invertedRegularCentralizers: { optional: false, schema: schema1 },
    splitCase: { optional: false, schema: schema2 },
    splitRegularCentralizers: { optional: false, schema: schema1 },
  },
};
const schema270: JsonSchema = { kind: 'literal', value: 'chevie-gspin-values-v1' };
const schema271: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema0 },
    sha256: { optional: false, schema: schema0 },
  },
};
const schema272: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema0 },
    notice: { optional: false, schema: schema0 },
    patch: { optional: false, schema: schema271 },
    project: { optional: false, schema: schema0 },
    revision: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
  },
};
const schema273: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema268 },
    centralInversionControl: { optional: false, schema: schema269 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema270 },
    source: { optional: false, schema: schema272 },
  },
};
const schema274: JsonSchema = {
  kind: 'record',
  fields: {
    corootCoordinates: { optional: false, schema: schema1 },
    phase: { optional: false, schema: schema2 },
    weightLatticeImage: { optional: false, schema: schema4 },
    word: { optional: false, schema: schema3 },
  },
};
const schema275: JsonSchema = { kind: 'tuple', elements: [schema2, schema1] };
const schema276: JsonSchema = { kind: 'array', element: schema275 };
const schema277: JsonSchema = { kind: 'array', element: schema276 };
const schema278: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema3 },
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema159 },
    componentClassNames: { optional: false, schema: schema1 },
    componentClassSizes: { optional: false, schema: schema3 },
    componentOrder: { optional: false, schema: schema2 },
    covered: { optional: false, schema: schema156 },
    dimBu: { optional: false, schema: schema2 },
    dynkin: { optional: false, schema: schema3 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    retainedClasses: { optional: false, schema: schema3 },
    weights: { optional: false, schema: schema1 },
  },
};
const schema279: JsonSchema = { kind: 'array', element: schema278 };
const schema280: JsonSchema = { kind: 'array', element: schema277 };
const schema281: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema156 },
    error: { optional: false, schema: schema0 },
    status: { optional: false, schema: schema0 },
  },
};
const schema282: JsonSchema = { kind: 'array', element: schema281 };
const schema283: JsonSchema = { kind: 'literal', value: 0 };
const schema284: JsonSchema = { kind: 'union', alternatives: [schema283, schema140] };
const schema285: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema156 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    phase: { optional: false, schema: schema0 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    sourceCentralCharacter: { optional: false, schema: schema3 },
  },
};
const schema286: JsonSchema = { kind: 'array', element: schema285 };
const schema287: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema4 },
    normalizedCoroots: { optional: false, schema: schema4 },
    normalizedRoots: { optional: false, schema: schema4 },
    rootPermutation: { optional: false, schema: schema3 },
  },
};
const schema288: JsonSchema = { kind: 'union', alternatives: [schema46, schema287] };
const schema289: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema1 },
    adjointFusion: { optional: false, schema: schema3 },
    centralKernel: { optional: false, schema: schema274 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema277 },
    columnNames: { optional: false, schema: schema1 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema41 },
    fieldBranch: { optional: false, schema: schema2 },
    fieldControls: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema279 },
    green: { optional: false, schema: schema280 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema280 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    nativeObservations: { optional: false, schema: schema282 },
    ordinaryDecomposition: { optional: false, schema: schema52 },
    orientation: { optional: false, schema: schema284 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    regularClass: { optional: false, schema: schema2 },
    rowBipartitions: { optional: false, schema: schema20 },
    rowDegeneracies: { optional: false, schema: schema48 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceComparison: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema286 },
    symbolDegeneracies: { optional: false, schema: schema80 },
    transport: { optional: false, schema: schema288 },
    twisted: { optional: false, schema: schema156 },
    unipotent: { optional: false, schema: schema280 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema290: JsonSchema = { kind: 'array', element: schema289 };
const schema291: JsonSchema = {
  kind: 'record',
  fields: {
    levi: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    supports: { optional: false, schema: schema1 },
  },
};
const schema292: JsonSchema = { kind: 'array', element: schema291 };
const schema293: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema3 },
    centralKernel: { optional: false, schema: schema274 },
    characterNames: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema159 },
    classNames: { optional: false, schema: schema1 },
    classSizes: { optional: false, schema: schema3 },
    faithfulSeries: { optional: false, schema: schema292 },
    order: { optional: false, schema: schema2 },
    orientation: { optional: false, schema: schema283 },
    partition: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema2 },
    rawElementOrders: { optional: false, schema: schema4 },
    retained: { optional: false, schema: schema3 },
    weights: { optional: false, schema: schema1 },
  },
};
const schema294: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema3 },
    centralKernel: { optional: false, schema: schema274 },
    characterNames: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema159 },
    classNames: { optional: false, schema: schema1 },
    classSizes: { optional: false, schema: schema3 },
    faithfulSeries: { optional: false, schema: schema292 },
    order: { optional: false, schema: schema2 },
    orientation: { optional: false, schema: schema140 },
    partition: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema2 },
    rawElementOrders: { optional: false, schema: schema4 },
    retained: { optional: false, schema: schema3 },
    weights: { optional: false, schema: schema1 },
  },
};
const schema295: JsonSchema = { kind: 'tuple', elements: [schema293, schema294] };
const schema296: JsonSchema = { kind: 'literal', value: 'chevie-cyclotomic-half-laurent-v1' };
const schema297: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema2 },
    frobenius: { optional: false, schema: schema52 },
    kernelAction: { optional: false, schema: schema0 },
    oddFieldControls: { optional: false, schema: schema3 },
    orientation: { optional: false, schema: schema284 },
    rank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema298: JsonSchema = { kind: 'array', element: schema297 };
const schema299: JsonSchema = { kind: 'literal', value: 'chevie-half-spin-values-v1' };
const schema300: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema290 },
    coefficientBasis: { optional: false, schema: schema1 },
    componentCases: { optional: false, schema: schema295 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    mathematicalSource: { optional: false, schema: schema132 },
    polynomialSchema: { optional: false, schema: schema296 },
    polynomialVariable: { optional: false, schema: schema0 },
    rejectionCases: { optional: false, schema: schema298 },
    schema: { optional: false, schema: schema299 },
    source: { optional: false, schema: schema25 },
  },
};
const schema301: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema6 },
    name: { optional: false, schema: schema0 },
    parts: { optional: false, schema: schema3 },
  },
};
const schema302: JsonSchema = { kind: 'array', element: schema301 };
const schema303: JsonSchema = { kind: 'array', element: schema302 };
const schema304: JsonSchema = { kind: 'literal', value: 'slmod' };
const schema305: JsonSchema = { kind: 'literal', value: 'tgl' };
const schema306: JsonSchema = {
  kind: 'union',
  alternatives: [schema36, schema34, schema35, schema304, schema305],
};
const schema307: JsonSchema = { kind: 'union', alternatives: [schema46, schema3] };
const schema308: JsonSchema = {
  kind: 'record',
  fields: {
    blockCharacters: { optional: false, schema: schema303 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema306 },
    groupCharacters: { optional: false, schema: schema302 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviPartitions: { optional: false, schema: schema20 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    nativeSubgroupDegrees: { optional: false, schema: schema32 },
    parabolicIndex: { optional: false, schema: schema6 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    restrictionWrapperError: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema309: JsonSchema = { kind: 'array', element: schema308 };
const schema310: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-a-v1' };
const schema311: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema0 },
    sha256: { optional: false, schema: schema0 },
  },
};
const schema312: JsonSchema = { kind: 'array', element: schema311 };
const schema313: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema309 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema310 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema314: JsonSchema = { kind: 'literal', value: 'partition' };
const schema315: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema314 },
    parts: { optional: false, schema: schema3 },
  },
};
const schema316: JsonSchema = { kind: 'literal', value: 'symbol' };
const schema317: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema316 },
    symbol: { optional: false, schema: schema4 },
  },
};
const schema318: JsonSchema = { kind: 'union', alternatives: [schema315, schema317] };
const schema319: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema318 },
  },
};
const schema320: JsonSchema = { kind: 'array', element: schema319 };
const schema321: JsonSchema = { kind: 'array', element: schema320 };
const schema322: JsonSchema = {
  kind: 'union',
  alternatives: [schema37, schema38, schema33, schema10, schema27, schema9],
};
const schema323: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema317 },
  },
};
const schema324: JsonSchema = { kind: 'array', element: schema323 };
const schema325: JsonSchema = { kind: 'array', element: schema318 };
const schema326: JsonSchema = { kind: 'array', element: schema325 };
const schema327: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    classicalRank: { optional: false, schema: schema2 },
    classicalRoots: { optional: false, schema: schema3 },
    factorCharacters: { optional: false, schema: schema321 },
    family: { optional: false, schema: schema322 },
    groupCharacters: { optional: false, schema: schema324 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviParameters: { optional: false, schema: schema326 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    nativePrincipalAgrees: { optional: false, schema: schema2 },
    parabolicIndex: { optional: false, schema: schema6 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    principalSourceIndices: { optional: false, schema: schema3 },
    principalTargetIndices: { optional: false, schema: schema3 },
    principalWeylInduction: { optional: false, schema: schema45 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    restrictionWrapperError: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema328: JsonSchema = { kind: 'array', element: schema327 };
const schema329: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-bc-v1' };
const schema330: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema328 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema329 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema331: JsonSchema = { kind: 'array', element: schema315 };
const schema332: JsonSchema = { kind: 'literal', value: 'product' };
const schema333: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema331 },
    kind: { optional: false, schema: schema332 },
  },
};
const schema334: JsonSchema = {
  kind: 'record',
  fields: {
    degeneracy: { optional: true, schema: schema284 },
    kind: { optional: false, schema: schema316 },
    symbol: { optional: false, schema: schema4 },
  },
};
const schema335: JsonSchema = { kind: 'union', alternatives: [schema315, schema333, schema334] };
const schema336: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema335 },
  },
};
const schema337: JsonSchema = { kind: 'array', element: schema336 };
const schema338: JsonSchema = { kind: 'array', element: schema337 };
const schema339: JsonSchema = {
  kind: 'union',
  alternatives: [schema37, schema38, schema9, schema41, schema40, schema39],
};
const schema340: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema334 },
  },
};
const schema341: JsonSchema = { kind: 'array', element: schema340 };
const schema342: JsonSchema = { kind: 'array', element: schema335 };
const schema343: JsonSchema = { kind: 'array', element: schema342 };
const schema344: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    classicalRank: { optional: false, schema: schema2 },
    classicalRoots: { optional: false, schema: schema3 },
    factorCharacters: { optional: false, schema: schema338 },
    family: { optional: false, schema: schema339 },
    forkOrientation: { optional: false, schema: schema2 },
    groupCharacters: { optional: false, schema: schema341 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviParameters: { optional: false, schema: schema343 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeChain: { optional: false, schema: schema3 },
    nativeInduction: { optional: false, schema: schema45 },
    nativeLeviNames: { optional: false, schema: schema1 },
    nativeLeviParameters: { optional: false, schema: schema343 },
    nativePrincipalAgrees: { optional: false, schema: schema2 },
    nativeSourceCharacterAction: { optional: false, schema: schema3 },
    nativeTargetCharacterOrder: { optional: false, schema: schema3 },
    orientation: { optional: false, schema: schema284 },
    parabolicIndex: { optional: false, schema: schema6 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    principalSourceIndices: { optional: false, schema: schema3 },
    principalTargetIndices: { optional: false, schema: schema3 },
    principalWeylInduction: { optional: false, schema: schema45 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    restrictionWrapperError: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema345: JsonSchema = { kind: 'array', element: schema344 };
const schema346: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-d-v1' };
const schema347: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema345 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema346 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema348: JsonSchema = { kind: 'array', element: schema82 };
const schema349: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema315 },
  },
};
const schema350: JsonSchema = { kind: 'array', element: schema349 };
const schema351: JsonSchema = { kind: 'array', element: schema350 };
const schema352: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema3 },
    extensionDegree: { optional: false, schema: schema2 },
    size: { optional: false, schema: schema2 },
  },
};
const schema353: JsonSchema = { kind: 'array', element: schema352 };
const schema354: JsonSchema = { kind: 'literal', value: '3D4' };
const schema355: JsonSchema = { kind: 'literal', value: '3D4sc' };
const schema356: JsonSchema = { kind: 'literal', value: '3gpin8' };
const schema357: JsonSchema = { kind: 'union', alternatives: [schema354, schema355, schema356] };
const schema358: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema220 },
  },
};
const schema359: JsonSchema = { kind: 'array', element: schema358 };
const schema360: JsonSchema = { kind: 'literal', value: 'borel' };
const schema361: JsonSchema = { kind: 'array', element: schema331 };
const schema362: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    armRoots: { optional: false, schema: schema3 },
    blockRoots: { optional: false, schema: schema348 },
    blockSizes: { optional: false, schema: schema3 },
    centralRoot: { optional: false, schema: schema2 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema360 },
    leviCoroots: { optional: false, schema: schema3 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema3 },
    leviSimpleRoots: { optional: false, schema: schema82 },
    nativeLeviNames: { optional: false, schema: schema1 },
    nativePrincipalIndices: { optional: false, schema: schema3 },
    orientation: { optional: false, schema: schema284 },
    parabolicIndex: { optional: false, schema: schema6 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema363: JsonSchema = { kind: 'literal', value: 'central' };
const schema364: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    armRoots: { optional: false, schema: schema3 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    centralRoot: { optional: false, schema: schema2 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema363 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    nativePrincipalIndices: { optional: false, schema: schema3 },
    orientation: { optional: false, schema: schema284 },
    parabolicIndex: { optional: false, schema: schema6 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema365: JsonSchema = { kind: 'literal', value: 'arms' };
const schema366: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    armRoots: { optional: false, schema: schema3 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    centralRoot: { optional: false, schema: schema2 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema365 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    nativePrincipalIndices: { optional: false, schema: schema3 },
    orientation: { optional: false, schema: schema284 },
    parabolicIndex: { optional: false, schema: schema6 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema367: JsonSchema = { kind: 'array', element: schema359 };
const schema368: JsonSchema = { kind: 'literal', value: 'full' };
const schema369: JsonSchema = { kind: 'array', element: schema220 };
const schema370: JsonSchema = { kind: 'array', element: schema369 };
const schema371: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    armRoots: { optional: false, schema: schema3 },
    blockRoots: { optional: false, schema: schema82 },
    blockSizes: { optional: false, schema: schema82 },
    centralRoot: { optional: false, schema: schema2 },
    factorCharacters: { optional: false, schema: schema367 },
    factors: { optional: false, schema: schema82 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema368 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema370 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    nativePrincipalIndices: { optional: false, schema: schema3 },
    orientation: { optional: false, schema: schema284 },
    parabolicIndex: { optional: false, schema: schema6 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema372: JsonSchema = {
  kind: 'union',
  alternatives: [schema362, schema364, schema366, schema371],
};
const schema373: JsonSchema = { kind: 'array', element: schema372 };
const schema374: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-triality-v1' };
const schema375: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema373 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema374 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema376: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema318 },
  },
};
const schema377: JsonSchema = { kind: 'array', element: schema376 };
const schema378: JsonSchema = { kind: 'array', element: schema377 };
const schema379: JsonSchema = { kind: 'literal', value: 'gspin-' };
const schema380: JsonSchema = { kind: 'literal', value: 'spin-torus-' };
const schema381: JsonSchema = { kind: 'literal', value: 'halfspin-' };
const schema382: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema115,
    schema116,
    schema114,
    schema117,
    schema118,
    schema379,
    schema380,
    schema381,
  ],
};
const schema383: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema317 },
  },
};
const schema384: JsonSchema = { kind: 'array', element: schema383 };
const schema385: JsonSchema = { kind: 'literal', value: 'standard' };
const schema386: JsonSchema = { kind: 'literal', value: 'swap03' };
const schema387: JsonSchema = { kind: 'literal', value: 'swap13' };
const schema388: JsonSchema = { kind: 'literal', value: 'preserving' };
const schema389: JsonSchema = {
  kind: 'union',
  alternatives: [schema385, schema386, schema387, schema388],
};
const schema390: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    classicalRank: { optional: false, schema: schema2 },
    classicalRoots: { optional: false, schema: schema3 },
    factorCharacters: { optional: false, schema: schema378 },
    family: { optional: false, schema: schema382 },
    groupCharacters: { optional: false, schema: schema384 },
    groupHCSeries: { optional: false, schema: schema235 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema326 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    modelPowers: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    oddFieldControls: { optional: false, schema: schema3 },
    orientation: { optional: false, schema: schema284 },
    parabolicIndex: { optional: false, schema: schema6 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    variant: { optional: false, schema: schema389 },
  },
};
const schema391: JsonSchema = { kind: 'array', element: schema390 };
const schema392: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-twisted-d-v1' };
const schema393: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema391 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema392 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema394: JsonSchema = { kind: 'literal', value: 'gl-torus' };
const schema395: JsonSchema = { kind: 'literal', value: 'pgl-torus' };
const schema396: JsonSchema = { kind: 'literal', value: 'pgl-torus-inverse' };
const schema397: JsonSchema = { kind: 'literal', value: 'gl-shear' };
const schema398: JsonSchema = { kind: 'literal', value: 'torus' };
const schema399: JsonSchema = { kind: 'literal', value: 'torus-inverse' };
const schema400: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema36,
    schema35,
    schema305,
    schema304,
    schema394,
    schema395,
    schema396,
    schema397,
    schema398,
    schema399,
  ],
};
const schema401: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema402: JsonSchema = { kind: 'array', element: schema401 };
const schema403: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema4 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema400 },
    geometricClasses: { optional: false, schema: schema402 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    parameters: { optional: false, schema: schema3 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema404: JsonSchema = { kind: 'array', element: schema403 };
const schema405: JsonSchema = { kind: 'literal', value: 'chevie-icc-a-v1' };
const schema406: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema404 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema405 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema407: JsonSchema = { kind: 'literal', value: 'sp-torus' };
const schema408: JsonSchema = { kind: 'literal', value: 'csp-shear' };
const schema409: JsonSchema = { kind: 'literal', value: 'so-reordered' };
const schema410: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema9,
    schema37,
    schema38,
    schema33,
    schema10,
    schema27,
    schema407,
    schema408,
    schema409,
  ],
};
const schema411: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    epsilonZeroParts: { optional: true, schema: schema3 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    sourceComponentGroupOrder: { optional: true, schema: schema2 },
    sourceElementOrders: { optional: true, schema: schema4 },
  },
};
const schema412: JsonSchema = { kind: 'array', element: schema411 };
const schema413: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema69 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    seriesCount: { optional: false, schema: schema2 },
    sourceLocalSystems: { optional: false, schema: schema4 },
    sourceRowNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema414: JsonSchema = { kind: 'array', element: schema413 };
const schema415: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema410 },
    geometricClasses: { optional: false, schema: schema412 },
    rootRank: { optional: false, schema: schema2 },
    selection: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema414 },
    seriesCount: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceCharacteristic: { optional: false, schema: schema2 },
  },
};
const schema416: JsonSchema = { kind: 'array', element: schema415 };
const schema417: JsonSchema = { kind: 'literal', value: 'chevie-icc-bc-v1' };
const schema418: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema416 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema417 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema419: JsonSchema = { kind: 'literal', value: 'gspin' };
const schema420: JsonSchema = { kind: 'literal', value: 'gspin-inverse' };
const schema421: JsonSchema = { kind: 'literal', value: 'spin-torus' };
const schema422: JsonSchema = { kind: 'literal', value: 'halfspin-torus' };
const schema423: JsonSchema = { kind: 'literal', value: 'cso-shear' };
const schema424: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema9,
    schema37,
    schema38,
    schema40,
    schema39,
    schema419,
    schema41,
    schema420,
    schema421,
    schema422,
    schema409,
    schema423,
  ],
};
const schema425: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
  },
};
const schema426: JsonSchema = { kind: 'array', element: schema425 };
const schema427: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrders: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema426 },
    status: { optional: false, schema: schema0 },
  },
};
const schema428: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema4 },
    inverseBasis: { optional: false, schema: schema4 },
    referenceOnlyNative: { optional: false, schema: schema427 },
    sourceSimpleCoroots: { optional: false, schema: schema4 },
    sourceSimpleRoots: { optional: false, schema: schema4 },
    sourceToInputRoots: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema0 },
  },
};
const schema429: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema69 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    faithful: { optional: false, schema: schema156 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    seriesCount: { optional: false, schema: schema2 },
    sourceLocalSystems: { optional: false, schema: schema4 },
    sourceRowNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema430: JsonSchema = { kind: 'array', element: schema429 };
const schema431: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema4 },
    constructorField: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema424 },
    fieldBranch: { optional: false, schema: schema47 },
    geometricClasses: { optional: false, schema: schema412 },
    orientation: { optional: false, schema: schema284 },
    rank: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema2 },
    rootTransport: { optional: true, schema: schema428 },
    selection: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema430 },
    seriesCount: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceCharacteristic: { optional: false, schema: schema2 },
  },
};
const schema432: JsonSchema = { kind: 'array', element: schema431 };
const schema433: JsonSchema = { kind: 'literal', value: 'chevie-icc-d-v1' };
const schema434: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema432 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema433 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema435: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema4 },
    inputGeneratorWords: { optional: false, schema: schema4 },
    twiceCoweights: { optional: false, schema: schema4 },
  },
};
const schema436: JsonSchema = {
  kind: 'record',
  fields: {
    baseComponentGroupOrder: { optional: false, schema: schema2 },
    componentCharacterNames: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema2 },
    covered: { optional: false, schema: schema156 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    sourceComponentGroupOrder: { optional: false, schema: schema2 },
    sourceElementOrders: { optional: false, schema: schema4 },
    sourceWeightedDynkin: { optional: false, schema: schema3 },
    weightedDynkin: { optional: false, schema: schema3 },
  },
};
const schema437: JsonSchema = { kind: 'array', element: schema436 };
const schema438: JsonSchema = {
  kind: 'record',
  fields: {
    error: { optional: false, schema: schema0 },
    status: { optional: false, schema: schema0 },
  },
};
const schema439: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema4 },
    normalizedCoroots: { optional: false, schema: schema4 },
    normalizedRoots: { optional: false, schema: schema4 },
    rootPermutation: { optional: false, schema: schema3 },
    sourceToGeometricClasses: { optional: false, schema: schema3 },
  },
};
const schema440: JsonSchema = { kind: 'literal', value: false };
const schema441: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema69 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    faithful: { optional: false, schema: schema440 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    quotientLocalSystems: { optional: false, schema: schema4 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    seriesCount: { optional: false, schema: schema2 },
    sourceCentralCharacter: { optional: false, schema: schema69 },
    sourceLocalSystems: { optional: false, schema: schema4 },
    sourceRowNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema442: JsonSchema = { kind: 'literal', value: true };
const schema443: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema69 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    faithful: { optional: false, schema: schema442 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    seriesCount: { optional: false, schema: schema2 },
    sourceCentralCharacter: { optional: false, schema: schema69 },
    sourceLocalSystems: { optional: false, schema: schema4 },
    sourceRowNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema444: JsonSchema = { kind: 'tuple', elements: [schema441, schema443] };
const schema445: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    centerTransport: { optional: false, schema: schema435 },
    centralKernel: { optional: false, schema: schema274 },
    characteristic: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema4 },
    constructorField: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema41 },
    fieldBranch: { optional: false, schema: schema47 },
    geometricClasses: { optional: false, schema: schema437 },
    nativeICC: { optional: false, schema: schema438 },
    orientation: { optional: false, schema: schema284 },
    rank: { optional: false, schema: schema2 },
    rootFrameTransport: { optional: false, schema: schema439 },
    rootRank: { optional: false, schema: schema2 },
    selection: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema444 },
    seriesCount: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceCharacteristic: { optional: false, schema: schema2 },
    twisted: { optional: false, schema: schema442 },
  },
};
const schema446: JsonSchema = { kind: 'array', element: schema445 };
const schema447: JsonSchema = { kind: 'literal', value: 'chevie-icc-half-spin-twisted-v1' };
const schema448: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema446 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema447 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema449: JsonSchema = { kind: 'literal', value: 'sl-torus' };
const schema450: JsonSchema = { kind: 'literal', value: 'slmod-torus' };
const schema451: JsonSchema = { kind: 'literal', value: 'sl-torus-inverse' };
const schema452: JsonSchema = { kind: 'literal', value: 'sl-shear' };
const schema453: JsonSchema = { kind: 'literal', value: 'slmod-shear' };
const schema454: JsonSchema = { kind: 'literal', value: 'sl-roots-reordered' };
const schema455: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema34,
    schema304,
    schema36,
    schema35,
    schema449,
    schema450,
    schema451,
    schema452,
    schema453,
    schema454,
  ],
};
const schema456: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema69 },
    centralCharacterOrder: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    seriesCount: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema457: JsonSchema = { kind: 'array', element: schema456 };
const schema458: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema4 },
    componentCharacterNames: { optional: false, schema: schema52 },
    family: { optional: false, schema: schema455 },
    geometricClasses: { optional: false, schema: schema402 },
    parameters: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    selection: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema457 },
    seriesCount: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceCharacteristic: { optional: false, schema: schema2 },
  },
};
const schema459: JsonSchema = { kind: 'array', element: schema458 };
const schema460: JsonSchema = { kind: 'literal', value: 'chevie-icc-split-a-center-v1' };
const schema461: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema459 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema460 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema462: JsonSchema = {
  kind: 'record',
  fields: {
    characterCentralValues: { optional: false, schema: schema4 },
    componentCharacterFrobenius: { optional: false, schema: schema3 },
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema4 },
    componentClassFrobenius: { optional: false, schema: schema3 },
    componentClassNames: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema2 },
    effectiveCharacterLifts: { optional: false, schema: schema3 },
    name: { optional: false, schema: schema0 },
    rationalClassRepresentatives: { optional: false, schema: schema3 },
    retainedCharacters: { optional: false, schema: schema3 },
  },
};
const schema463: JsonSchema = { kind: 'array', element: schema462 };
const schema464: JsonSchema = {
  kind: 'record',
  fields: {
    centerGeneratorImages: { optional: false, schema: schema4 },
    classes: { optional: false, schema: schema463 },
  },
};
const schema465: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema69 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    faithful: { optional: false, schema: schema440 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    seriesCount: { optional: false, schema: schema2 },
    sourceLocalSystems: { optional: false, schema: schema4 },
    sourceRowNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema466: JsonSchema = { kind: 'array', element: schema465 };
const schema467: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema4 },
    componentDescent: { optional: true, schema: schema464 },
    constructorField: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema357 },
    fieldBranch: { optional: false, schema: schema46 },
    geometricClasses: { optional: false, schema: schema412 },
    orientation: { optional: false, schema: schema284 },
    rank: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema2 },
    selection: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema466 },
    seriesCount: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceCharacteristic: { optional: false, schema: schema2 },
  },
};
const schema468: JsonSchema = { kind: 'array', element: schema467 };
const schema469: JsonSchema = { kind: 'literal', value: 'chevie-icc-triality-v1' };
const schema470: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema468 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema469 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema471: JsonSchema = { kind: 'literal', value: 'gspin-inverse-' };
const schema472: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema114,
    schema115,
    schema116,
    schema117,
    schema118,
    schema379,
    schema380,
    schema471,
  ],
};
const schema473: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    sourceComponentGroupOrder: { optional: true, schema: schema2 },
    sourceElementOrders: { optional: true, schema: schema4 },
  },
};
const schema474: JsonSchema = { kind: 'array', element: schema473 };
const schema475: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema69 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    faithful: { optional: false, schema: schema156 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    seriesCount: { optional: false, schema: schema2 },
    sourceLocalSystems: { optional: false, schema: schema4 },
    sourceRowNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema476: JsonSchema = { kind: 'array', element: schema475 };
const schema477: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema4 },
    constructorField: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema472 },
    fieldBranch: { optional: false, schema: schema47 },
    geometricClasses: { optional: false, schema: schema474 },
    rank: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema2 },
    selection: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema476 },
    seriesCount: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceCharacteristic: { optional: false, schema: schema2 },
  },
};
const schema478: JsonSchema = { kind: 'array', element: schema477 };
const schema479: JsonSchema = { kind: 'literal', value: 'chevie-icc-twisted-d-v1' };
const schema480: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema478 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema479 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema481: JsonSchema = { kind: 'literal', value: 'u' };
const schema482: JsonSchema = { kind: 'literal', value: 'su' };
const schema483: JsonSchema = { kind: 'literal', value: 'psu' };
const schema484: JsonSchema = { kind: 'literal', value: 'sumod' };
const schema485: JsonSchema = { kind: 'literal', value: 'su-shear' };
const schema486: JsonSchema = { kind: 'literal', value: 'sumod-shear' };
const schema487: JsonSchema = { kind: 'literal', value: 'su-torus' };
const schema488: JsonSchema = { kind: 'literal', value: 'su-torus-central-inverse' };
const schema489: JsonSchema = { kind: 'literal', value: 'sumod-torus' };
const schema490: JsonSchema = { kind: 'literal', value: 'su-roots-reordered' };
const schema491: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema481,
    schema482,
    schema483,
    schema484,
    schema485,
    schema486,
    schema487,
    schema488,
    schema489,
    schema490,
  ],
};
const schema492: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema45 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema69 },
    centralCharacterOrder: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    effectiveLocalSystems: { optional: false, schema: schema4 },
    effectiveRowNames: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema45 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    relativeSimpleRootOrder: { optional: false, schema: schema3 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema45 },
    series: { optional: false, schema: schema2 },
    seriesCount: { optional: false, schema: schema2 },
    sourceRelativeCartan: { optional: false, schema: schema4 },
    sourceRelativeFrobenius: { optional: false, schema: schema3 },
    specializations: { optional: false, schema: schema180 },
  },
};
const schema493: JsonSchema = { kind: 'array', element: schema492 };
const schema494: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema4 },
    constructorField: { optional: false, schema: schema2 },
    effectiveComponentCharacterNames: { optional: false, schema: schema52 },
    effectiveComponentOrders: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema491 },
    fieldBranch: { optional: false, schema: schema47 },
    geometricClasses: { optional: false, schema: schema402 },
    geometricComponentCharacterNames: { optional: false, schema: schema52 },
    parameters: { optional: false, schema: schema3 },
    rootFrobenius: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    selection: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema493 },
    seriesCount: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceCharacteristic: { optional: false, schema: schema2 },
  },
};
const schema495: JsonSchema = { kind: 'array', element: schema494 };
const schema496: JsonSchema = { kind: 'literal', value: 'chevie-icc-unitary-a-v1' };
const schema497: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema495 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema496 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema498: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema303 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema306 },
    groupCharacters: { optional: false, schema: schema302 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviPartitions: { optional: false, schema: schema20 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    twistWord: { optional: false, schema: schema3 },
  },
};
const schema499: JsonSchema = { kind: 'array', element: schema498 };
const schema500: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-a-v1' };
const schema501: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema499 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema500 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema502: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema3 },
    extensionDegree: { optional: false, schema: schema2 },
    size: { optional: false, schema: schema2 },
    unitary: { optional: true, schema: schema442 },
  },
};
const schema503: JsonSchema = { kind: 'array', element: schema502 };
const schema504: JsonSchema = {
  kind: 'union',
  alternatives: [schema33, schema37, schema38, schema10, schema27, schema9],
};
const schema505: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
  },
};
const schema506: JsonSchema = { kind: 'array', element: schema505 };
const schema507: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    classicalRank: { optional: false, schema: schema2 },
    classicalRoots: { optional: false, schema: schema3 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema321 },
    factors: { optional: false, schema: schema503 },
    family: { optional: false, schema: schema504 },
    groupCharacters: { optional: false, schema: schema324 },
    groupMetadata: { optional: false, schema: schema506 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviMetadata: { optional: false, schema: schema506 },
    leviParameters: { optional: false, schema: schema326 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    signedImage: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    twistWord: { optional: false, schema: schema3 },
  },
};
const schema508: JsonSchema = { kind: 'array', element: schema507 };
const schema509: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-bc-v1' };
const schema510: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema508 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema509 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema511: JsonSchema = { kind: 'union', alternatives: [schema315, schema334] };
const schema512: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema511 },
  },
};
const schema513: JsonSchema = { kind: 'array', element: schema512 };
const schema514: JsonSchema = { kind: 'array', element: schema513 };
const schema515: JsonSchema = {
  kind: 'union',
  alternatives: [schema37, schema38, schema41, schema9, schema40, schema39],
};
const schema516: JsonSchema = { kind: 'array', element: schema511 };
const schema517: JsonSchema = { kind: 'array', element: schema516 };
const schema518: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    classicalAction: { optional: false, schema: schema3 },
    classicalRank: { optional: false, schema: schema2 },
    classicalRoots: { optional: false, schema: schema3 },
    classicalTwisted: { optional: false, schema: schema156 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema514 },
    factors: { optional: false, schema: schema503 },
    family: { optional: false, schema: schema515 },
    forkOrientation: { optional: false, schema: schema2 },
    groupCharacters: { optional: false, schema: schema341 },
    groupMetadata: { optional: false, schema: schema506 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviMetadata: { optional: false, schema: schema506 },
    leviParameters: { optional: false, schema: schema517 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeInduction: { optional: false, schema: schema45 },
    nativeLeviNames: { optional: false, schema: schema1 },
    nativeLeviParameters: { optional: false, schema: schema517 },
    nativeSourceCharacterAction: { optional: false, schema: schema3 },
    nativeTargetCharacterOrder: { optional: false, schema: schema3 },
    orientation: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    signedImage: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    twistWord: { optional: false, schema: schema3 },
  },
};
const schema519: JsonSchema = { kind: 'array', element: schema518 };
const schema520: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-d-v1' };
const schema521: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema519 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema520 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema522: JsonSchema = { kind: 'literal', value: 'a2-split' };
const schema523: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema522 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    torusName: { optional: false, schema: schema46 },
    twistWord: { optional: false, schema: schema3 },
    within: { optional: false, schema: schema440 },
  },
};
const schema524: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema3 },
    extensionDegree: { optional: false, schema: schema2 },
    size: { optional: false, schema: schema2 },
    unitary: { optional: false, schema: schema442 },
  },
};
const schema525: JsonSchema = { kind: 'array', element: schema524 };
const schema526: JsonSchema = { kind: 'literal', value: 'a2-unitary' };
const schema527: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema525 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema526 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    torusName: { optional: false, schema: schema46 },
    twistWord: { optional: false, schema: schema3 },
    within: { optional: false, schema: schema440 },
  },
};
const schema528: JsonSchema = { kind: 'union', alternatives: [schema523, schema527] };
const schema529: JsonSchema = { kind: 'array', element: schema528 };
const schema530: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-a2-v1' };
const schema531: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema529 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema530 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema532: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema82 },
    blockSizes: { optional: false, schema: schema82 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema82 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema398 },
    leviCoroots: { optional: false, schema: schema3 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema3 },
    leviSimpleRoots: { optional: false, schema: schema82 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    torusName: { optional: false, schema: schema0 },
    twistWord: { optional: false, schema: schema3 },
    within: { optional: false, schema: schema440 },
  },
};
const schema533: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema363 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    torusName: { optional: false, schema: schema46 },
    twistWord: { optional: false, schema: schema82 },
    within: { optional: false, schema: schema440 },
  },
};
const schema534: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema365 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    torusName: { optional: false, schema: schema46 },
    twistWord: { optional: false, schema: schema82 },
    within: { optional: false, schema: schema440 },
  },
};
const schema535: JsonSchema = { kind: 'literal', value: 'central-nonsplit' };
const schema536: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema535 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    torusName: { optional: false, schema: schema46 },
    twistWord: { optional: false, schema: schema3 },
    within: { optional: false, schema: schema156 },
  },
};
const schema537: JsonSchema = { kind: 'literal', value: 'arms-nonsplit' };
const schema538: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema351 },
    factors: { optional: false, schema: schema353 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema537 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema361 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    torusName: { optional: false, schema: schema46 },
    twistWord: { optional: false, schema: schema3 },
    within: { optional: false, schema: schema156 },
  },
};
const schema539: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema82 },
    blockSizes: { optional: false, schema: schema82 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema367 },
    factors: { optional: false, schema: schema82 },
    family: { optional: false, schema: schema357 },
    groupCharacters: { optional: false, schema: schema359 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema368 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema370 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    torusName: { optional: false, schema: schema46 },
    twistWord: { optional: false, schema: schema82 },
    within: { optional: false, schema: schema440 },
  },
};
const schema540: JsonSchema = {
  kind: 'union',
  alternatives: [schema532, schema533, schema534, schema536, schema538, schema539],
};
const schema541: JsonSchema = { kind: 'array', element: schema540 };
const schema542: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-v1' };
const schema543: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema541 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema542 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema544: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema335 },
  },
};
const schema545: JsonSchema = { kind: 'array', element: schema544 };
const schema546: JsonSchema = { kind: 'array', element: schema545 };
const schema547: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    classicalRank: { optional: false, schema: schema2 },
    classicalRoots: { optional: false, schema: schema3 },
    classicalTwisted: { optional: false, schema: schema156 },
    comparisonScalars: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema6 },
    factorCharacters: { optional: false, schema: schema546 },
    factors: { optional: false, schema: schema503 },
    family: { optional: false, schema: schema382 },
    groupCharacters: { optional: false, schema: schema384 },
    groupHCSeries: { optional: false, schema: schema235 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviParameters: { optional: false, schema: schema343 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    modelPowers: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    signedImage: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    torusIndex: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema3 },
    variant: { optional: false, schema: schema389 },
    within: { optional: false, schema: schema156 },
  },
};
const schema548: JsonSchema = { kind: 'array', element: schema547 };
const schema549: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-twisted-d-v1' };
const schema550: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema548 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema549 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema551: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacterTable: { optional: false, schema: schema52 },
    componentClassNames: { optional: false, schema: schema1 },
    componentElementOrders: { optional: false, schema: schema4 },
    componentGroupInvariantFactors: { optional: false, schema: schema167 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema552: JsonSchema = { kind: 'array', element: schema551 };
const schema553: JsonSchema = { kind: 'union', alternatives: [schema38, schema41] };
const schema554: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    defect: { optional: false, schema: schema70 },
    harishChandraSeries: { optional: false, schema: schema70 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema555: JsonSchema = { kind: 'array', element: schema554 };
const schema556: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema552 },
    closureCovers: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema553 },
    fieldSize: { optional: false, schema: schema2 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema555 },
  },
};
const schema557: JsonSchema = { kind: 'array', element: schema556 };
const schema558: JsonSchema = { kind: 'literal', value: 'chevie-odd-orthogonal-classes-v1' };
const schema559: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema557 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema558 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema560: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacterTable: { optional: false, schema: schema52 },
    componentClassNames: { optional: false, schema: schema1 },
    componentElementOrders: { optional: false, schema: schema4 },
    componentGroupInvariantFactors: { optional: false, schema: schema3 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema561: JsonSchema = { kind: 'array', element: schema560 };
const schema562: JsonSchema = {
  kind: 'union',
  alternatives: [schema37, schema115, schema114, schema9, schema33, schema10, schema27, schema118],
};
const schema563: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    defect: { optional: false, schema: schema2 },
    harishChandraSeries: { optional: false, schema: schema70 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: true, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema564: JsonSchema = { kind: 'array', element: schema563 };
const schema565: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema561 },
    closureCovers: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema562 },
    fieldSize: { optional: false, schema: schema2 },
    frobenius: { optional: true, schema: schema4 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema564 },
  },
};
const schema566: JsonSchema = { kind: 'array', element: schema565 };
const schema567: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema566 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema558 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema568: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema3 },
    relativeCartan: { optional: false, schema: schema159 },
    relativeFrobenius: { optional: true, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema569: JsonSchema = { kind: 'array', element: schema568 };
const schema570: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema2 },
    aTwice: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema276 },
    fakeDegree: { optional: false, schema: schema276 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema318 },
  },
};
const schema571: JsonSchema = { kind: 'array', element: schema570 };
const schema572: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cospecialCharacter: { optional: false, schema: schema2 },
    fourier: { optional: false, schema: schema159 },
    labels: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema0 },
    specialCharacter: { optional: false, schema: schema2 },
  },
};
const schema573: JsonSchema = { kind: 'array', element: schema572 };
const schema574: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema3 },
    relativeCartan: { optional: false, schema: schema159 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema575: JsonSchema = { kind: 'array', element: schema574 };
const schema576: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema569 },
    characters: { optional: false, schema: schema571 },
    families: { optional: false, schema: schema573 },
    harishChandraSeries: { optional: false, schema: schema575 },
  },
};
const schema577: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema159 },
    componentCharacterNames: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema1 },
    componentClassSizes: { optional: false, schema: schema3 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema578: JsonSchema = { kind: 'array', element: schema577 };
const schema579: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema280 },
    dimBu: { optional: false, schema: schema3 },
    omega: { optional: false, schema: schema280 },
    scalar: { optional: false, schema: schema280 },
  },
};
const schema580: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    greenClassNames: { optional: false, schema: schema1 },
    greenWords: { optional: false, schema: schema4 },
    hc: { optional: false, schema: schema2 },
    icc: { optional: false, schema: schema579 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: true, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema581: JsonSchema = { kind: 'array', element: schema580 };
const schema582: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    catalog: { optional: false, schema: schema576 },
    classSizes: { optional: false, schema: schema277 },
    classes: { optional: false, schema: schema578 },
    closure: { optional: false, schema: schema4 },
    green: { optional: false, schema: schema280 },
    localGreen: { optional: false, schema: schema280 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    ree: { optional: false, schema: schema440 },
    series: { optional: false, schema: schema581 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    unipotent: { optional: false, schema: schema280 },
  },
};
const schema583: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema82 },
    relativeCartan: { optional: false, schema: schema159 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema584: JsonSchema = { kind: 'array', element: schema583 };
const schema585: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema2 },
    aTwice: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema276 },
    fakeDegree: { optional: false, schema: schema276 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema315 },
  },
};
const schema586: JsonSchema = { kind: 'array', element: schema585 };
const schema587: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema584 },
    characters: { optional: false, schema: schema586 },
    families: { optional: false, schema: schema573 },
    harishChandraSeries: { optional: false, schema: schema575 },
  },
};
const schema588: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    greenClassNames: { optional: false, schema: schema1 },
    greenWords: { optional: false, schema: schema4 },
    hc: { optional: false, schema: schema2 },
    icc: { optional: false, schema: schema579 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema589: JsonSchema = { kind: 'array', element: schema588 };
const schema590: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    catalog: { optional: false, schema: schema587 },
    classSizes: { optional: false, schema: schema277 },
    classes: { optional: false, schema: schema578 },
    closure: { optional: false, schema: schema4 },
    green: { optional: false, schema: schema280 },
    localGreen: { optional: false, schema: schema280 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    ree: { optional: false, schema: schema440 },
    series: { optional: false, schema: schema589 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    unipotent: { optional: false, schema: schema280 },
  },
};
const schema591: JsonSchema = { kind: 'tuple', elements: [schema582, schema590] };
const schema592: JsonSchema = { kind: 'union', alternatives: [schema34, schema33, schema481] };
const schema593: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema592 },
    parameters: { optional: false, schema: schema3 },
  },
};
const schema594: JsonSchema = { kind: 'union', alternatives: [schema34, schema36] };
const schema595: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema594 },
    parameters: { optional: false, schema: schema3 },
  },
};
const schema596: JsonSchema = { kind: 'tuple', elements: [schema593, schema595] };
const schema597: JsonSchema = { kind: 'tuple', elements: [schema318, schema315] };
const schema598: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema597 },
    kind: { optional: false, schema: schema332 },
  },
};
const schema599: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema2 },
    aTwice: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema276 },
    fakeDegree: { optional: false, schema: schema276 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema598 },
  },
};
const schema600: JsonSchema = { kind: 'array', element: schema599 };
const schema601: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema584 },
    characters: { optional: false, schema: schema600 },
    families: { optional: false, schema: schema573 },
    harishChandraSeries: { optional: false, schema: schema575 },
  },
};
const schema602: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: true, schema: schema4 },
    catalog: { optional: true, schema: schema601 },
    classSizes: { optional: true, schema: schema277 },
    classes: { optional: true, schema: schema578 },
    closure: { optional: true, schema: schema4 },
    error: { optional: true, schema: schema0 },
    green: { optional: true, schema: schema280 },
    localGreen: { optional: true, schema: schema280 },
    localSystems: { optional: true, schema: schema14 },
    localUnipotent: { optional: true, schema: schema280 },
    rank: { optional: true, schema: schema2 },
    rationalClasses: { optional: true, schema: schema14 },
    ree: { optional: true, schema: schema440 },
    series: { optional: true, schema: schema589 },
    simpleCoroots: { optional: true, schema: schema4 },
    simpleRoots: { optional: true, schema: schema4 },
    unipotent: { optional: true, schema: schema280 },
  },
};
const schema603: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    factorData: { optional: false, schema: schema591 },
    factors: { optional: false, schema: schema596 },
    fieldSize: { optional: false, schema: schema2 },
    whole: { optional: false, schema: schema602 },
  },
};
const schema604: JsonSchema = { kind: 'array', element: schema603 };
const schema605: JsonSchema = { kind: 'literal', value: 'chevie-products-v1' };
const schema606: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema604 },
    conventions: { optional: false, schema: schema0 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema296 },
    schema: { optional: false, schema: schema605 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
    sourceOverlay: { optional: false, schema: schema311 },
  },
};
const schema607: JsonSchema = {
  kind: 'union',
  alternatives: [schema33, schema34, schema10, schema35, schema27, schema36],
};
const schema608: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema4 },
    componentClassNames: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema609: JsonSchema = { kind: 'array', element: schema608 };
const schema610: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema607 },
    geometricClasses: { optional: false, schema: schema609 },
    green: { optional: false, schema: schema45 },
    greenPartitions: { optional: false, schema: schema4 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema45 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceGreenClassNames: { optional: false, schema: schema52 },
    specializations: { optional: false, schema: schema106 },
    unipotent: { optional: false, schema: schema45 },
    unipotentPartitions: { optional: false, schema: schema4 },
    unipotentRowNames: { optional: false, schema: schema1 },
  },
};
const schema611: JsonSchema = { kind: 'array', element: schema610 };
const schema612: JsonSchema = { kind: 'literal', value: 'chevie-rank-one-values-v1' };
const schema613: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema611 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema612 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema614: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema82 },
    relativeCartan: { optional: false, schema: schema159 },
    relativeFrobenius: { optional: true, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema615: JsonSchema = { kind: 'array', element: schema614 };
const schema616: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema276 },
    fakeDegree: { optional: false, schema: schema276 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema220 },
  },
};
const schema617: JsonSchema = { kind: 'array', element: schema616 };
const schema618: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema615 },
    canonicalRoots: { optional: false, schema: schema3 },
    characters: { optional: false, schema: schema617 },
    degreeSpecializations: { optional: false, schema: schema227 },
    families: { optional: false, schema: schema573 },
    frame: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema575 },
    permutation: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceFamilyOrder: { optional: false, schema: schema4 },
  },
};
const schema619: JsonSchema = { kind: 'array', element: schema618 };
const schema620: JsonSchema = {
  kind: 'record',
  fields: {
    comparison: { optional: false, schema: schema0 },
    ordinaryDegrees: { optional: false, schema: schema3 },
    project: { optional: false, schema: schema0 },
    sha256: { optional: false, schema: schema0 },
    table: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
    version: { optional: false, schema: schema0 },
  },
};
const schema621: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-characters-v1' };
const schema622: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema619 },
    conventions: { optional: false, schema: schema0 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    gapControl: { optional: false, schema: schema620 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema296 },
    schema: { optional: false, schema: schema621 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema623: JsonSchema = {
  kind: 'record',
  fields: {
    characterPermutation: { optional: false, schema: schema3 },
    classPermutation: { optional: false, schema: schema3 },
    stableCharacterIndices: { optional: false, schema: schema3 },
    twistedClassNames: { optional: false, schema: schema1 },
    twistedClassSizes: { optional: false, schema: schema3 },
  },
};
const schema624: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema1 },
    componentFrobenius: { optional: true, schema: schema623 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema3 },
    componentGroupInvariantFactors: { optional: true, schema: schema3 },
    componentGroupIsAbelian: { optional: false, schema: schema156 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema625: JsonSchema = { kind: 'array', element: schema624 };
const schema626: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema4 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
  },
};
const schema627: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema2 },
    groupOrder: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema626 },
  },
};
const schema628: JsonSchema = { kind: 'array', element: schema627 };
const schema629: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    m: { optional: false, schema: schema2 },
    matrix: { optional: false, schema: schema52 },
    t: { optional: false, schema: schema0 },
  },
};
const schema630: JsonSchema = { kind: 'array', element: schema629 };
const schema631: JsonSchema = {
  kind: 'record',
  fields: {
    basePullback: { optional: false, schema: schema4 },
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema625 },
    fields: { optional: false, schema: schema628 },
    frame: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema626 },
    permutation: { optional: false, schema: schema3 },
    pullbacks: { optional: false, schema: schema630 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRootPermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
    stableSplitClassIndices: { optional: false, schema: schema3 },
  },
};
const schema632: JsonSchema = { kind: 'array', element: schema631 };
const schema633: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-class-metadata-v1' };
const schema634: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema632 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema633 },
    source: { optional: false, schema: schema25 },
  },
};
const schema635: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema159 },
    classSizes: { optional: false, schema: schema3 },
    geometricCharacterIndices: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema2 },
    trivialCharacter: { optional: false, schema: schema2 },
  },
};
const schema636: JsonSchema = { kind: 'array', element: schema635 };
const schema637: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema82 },
    characterNames: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema2 },
    frobeniusScalars: { optional: true, schema: schema69 },
    greenSigns: { optional: true, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: true, schema: schema3 },
    relativeFrobeniusPullback: { optional: true, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema638: JsonSchema = { kind: 'array', element: schema637 };
const schema639: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    components: { optional: false, schema: schema636 },
    frame: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema280 },
    localGreen: { optional: false, schema: schema280 },
    localSystems: { optional: false, schema: schema14 },
    permutation: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema14 },
    rowNames: { optional: false, schema: schema1 },
    rowWords: { optional: false, schema: schema4 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema211 },
    springerSeries: { optional: false, schema: schema638 },
  },
};
const schema640: JsonSchema = { kind: 'array', element: schema639 };
const schema641: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-green-v1' };
const schema642: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema159 },
    classNames: { optional: false, schema: schema1 },
    classSizes: { optional: false, schema: schema1 },
    classWords: { optional: false, schema: schema4 },
    dimBu: { optional: false, schema: schema3 },
    fakeDegrees: { optional: false, schema: schema277 },
    order: { optional: false, schema: schema0 },
    restrictions: { optional: false, schema: schema3 },
    torusDeterminants: { optional: false, schema: schema32 },
  },
};
const schema643: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema640 },
    conventions: { optional: false, schema: schema0 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema296 },
    schema: { optional: false, schema: schema641 },
    source: { optional: false, schema: schema25 },
    sourceOverlay: { optional: false, schema: schema189 },
    weyl: { optional: false, schema: schema642 },
  },
};
const schema644: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema159 },
    fieldSize: { optional: false, schema: schema2 },
    omega: { optional: false, schema: schema159 },
    scalar: { optional: false, schema: schema159 },
  },
};
const schema645: JsonSchema = { kind: 'array', element: schema644 };
const schema646: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema280 },
    blocks: { optional: false, schema: schema4 },
    centralCharacter: { optional: false, schema: schema82 },
    columnNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema3 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    omega: { optional: false, schema: schema280 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema167 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
    scalar: { optional: false, schema: schema280 },
    series: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema645 },
  },
};
const schema647: JsonSchema = { kind: 'array', element: schema646 };
const schema648: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    components: { optional: false, schema: schema636 },
    frame: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema280 },
    greenIndices: { optional: false, schema: schema4 },
    icc: { optional: false, schema: schema647 },
    localGreen: { optional: false, schema: schema280 },
    localSystems: { optional: false, schema: schema14 },
    permutation: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema14 },
    rowNames: { optional: false, schema: schema1 },
    rowSeries: { optional: false, schema: schema3 },
    rowWords: { optional: false, schema: schema4 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema184 },
    springerSeries: { optional: false, schema: schema638 },
  },
};
const schema649: JsonSchema = { kind: 'array', element: schema648 };
const schema650: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-icc-v1' };
const schema651: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema159 },
    classNames: { optional: false, schema: schema1 },
    classSizes: { optional: false, schema: schema1 },
    classWords: { optional: false, schema: schema4 },
    fakeDegrees: { optional: false, schema: schema277 },
    order: { optional: false, schema: schema0 },
    rank: { optional: false, schema: schema2 },
    torusDeterminants: { optional: false, schema: schema32 },
  },
};
const schema652: JsonSchema = { kind: 'array', element: schema651 };
const schema653: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema649 },
    conventions: { optional: false, schema: schema0 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema296 },
    schema: { optional: false, schema: schema650 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
    sourceOverlay: { optional: false, schema: schema189 },
    weyl: { optional: false, schema: schema652 },
  },
};
const schema654: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    components: { optional: false, schema: schema636 },
    frame: { optional: false, schema: schema0 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    permutation: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema14 },
    rowNames: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema192 },
    springerAlmostCharacterRows: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema638 },
    unipotent: { optional: false, schema: schema280 },
  },
};
const schema655: JsonSchema = { kind: 'array', element: schema654 };
const schema656: JsonSchema = {
  kind: 'record',
  fields: {
    centralizers: { optional: false, schema: schema3 },
    columnIndices: { optional: false, schema: schema3 },
    comparedEntries: { optional: false, schema: schema2 },
    comparedMatrixSha256: { optional: false, schema: schema0 },
    conventions: { optional: false, schema: schema0 },
    elementOrders: { optional: false, schema: schema3 },
    project: { optional: false, schema: schema0 },
    rowIndices: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema0 },
    squareColumns: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
    version: { optional: false, schema: schema0 },
  },
};
const schema657: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    columnNames: { optional: false, schema: schema1 },
    convention: { optional: false, schema: schema0 },
    epsilon4: { optional: false, schema: schema68 },
    polynomialVariable: { optional: false, schema: schema0 },
    table: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
  },
};
const schema658: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-values-v1' };
const schema659: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema655 },
    conventions: { optional: false, schema: schema0 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    gapControl: { optional: false, schema: schema656 },
    generator: { optional: false, schema: schema0 },
    himstedtControl: { optional: false, schema: schema657 },
    polynomialSchema: { optional: false, schema: schema296 },
    schema: { optional: false, schema: schema658 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
    sourceOverlay: { optional: false, schema: schema311 },
  },
};
const schema660: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema661: JsonSchema = { kind: 'array', element: schema660 };
const schema662: JsonSchema = { kind: 'literal', value: 'spin-shear' };
const schema663: JsonSchema = { kind: 'literal', value: 'spin-reordered' };
const schema664: JsonSchema = { kind: 'union', alternatives: [schema38, schema662, schema663] };
const schema665: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    sourceClassPermutations: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema72 },
  },
};
const schema666: JsonSchema = { kind: 'array', element: schema665 };
const schema667: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    sourceClassPermutations: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema72 },
  },
};
const schema668: JsonSchema = {
  kind: 'record',
  fields: {
    classIndex: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema3 },
    elementOrders: { optional: false, schema: schema4 },
    normalizedCharacterTable: { optional: false, schema: schema52 },
    order: { optional: false, schema: schema2 },
  },
};
const schema669: JsonSchema = { kind: 'array', element: schema668 };
const schema670: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema661 },
    closureCovers: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema664 },
    fields: { optional: false, schema: schema666 },
    formal: { optional: false, schema: schema667 },
    rank: { optional: false, schema: schema2 },
    referenceDiagnostics: { optional: false, schema: schema669 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema671: JsonSchema = { kind: 'array', element: schema670 };
const schema672: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema2 },
    error: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema2 },
  },
};
const schema673: JsonSchema = { kind: 'array', element: schema672 };
const schema674: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-class-metadata-v1' };
const schema675: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema671 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    oracleGaps: { optional: false, schema: schema673 },
    schema: { optional: false, schema: schema674 },
    source: { optional: false, schema: schema25 },
  },
};
const schema676: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema3 },
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema159 },
    componentClassNames: { optional: false, schema: schema1 },
    componentClassSizes: { optional: false, schema: schema3 },
    componentOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    rawSourceElementOrders: { optional: false, schema: schema4 },
    rawSourceOrder: { optional: false, schema: schema2 },
    retainedClasses: { optional: false, schema: schema3 },
    weights: { optional: false, schema: schema1 },
  },
};
const schema677: JsonSchema = { kind: 'array', element: schema676 };
const schema678: JsonSchema = { kind: 'array', element: schema46 };
const schema679: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema156 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    phase: { optional: false, schema: schema0 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
  },
};
const schema680: JsonSchema = { kind: 'array', element: schema679 };
const schema681: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema1 },
    adjointFusion: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema277 },
    columnNames: { optional: false, schema: schema1 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema38 },
    fieldBranch: { optional: false, schema: schema2 },
    fieldControls: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema677 },
    green: { optional: false, schema: schema280 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema280 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    ordinaryDecomposition: { optional: false, schema: schema52 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    regularClass: { optional: false, schema: schema2 },
    rowBipartitions: { optional: false, schema: schema20 },
    rowDegeneracies: { optional: false, schema: schema678 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceComparison: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema680 },
    symbolDegeneracies: { optional: false, schema: schema678 },
    unipotent: { optional: false, schema: schema280 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema682: JsonSchema = { kind: 'array', element: schema681 };
const schema683: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema2 },
    error: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema2 },
  },
};
const schema684: JsonSchema = { kind: 'array', element: schema683 };
const schema685: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-values-v1' };
const schema686: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema682 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    mathematicalSource: { optional: false, schema: schema132 },
    oracleGaps: { optional: false, schema: schema684 },
    polynomialSchema: { optional: false, schema: schema296 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema685 },
    source: { optional: false, schema: schema25 },
  },
};
const schema687: JsonSchema = { kind: 'union', alternatives: [schema38, schema41, schema116] };
const schema688: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema1 },
    classNames: { optional: false, schema: schema1 },
    elementOrders: { optional: false, schema: schema4 },
    invariantFactors: { optional: false, schema: schema167 },
    order: { optional: false, schema: schema2 },
  },
};
const schema689: JsonSchema = { kind: 'array', element: schema688 };
const schema690: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema661 },
    closureCovers: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema687 },
    fieldSize: { optional: false, schema: schema2 },
    frobenius: { optional: true, schema: schema4 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceComponents: { optional: false, schema: schema689 },
    springerSeries: { optional: false, schema: schema555 },
    untwistedComponents: { optional: false, schema: schema689 },
  },
};
const schema691: JsonSchema = { kind: 'array', element: schema690 };
const schema692: JsonSchema = { kind: 'literal', value: 'chevie-spin-class-records-v1' };
const schema693: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema691 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    parityFields: { optional: false, schema: schema1 },
    schema: { optional: false, schema: schema692 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema694: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema159 },
    classSizes: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema2 },
  },
};
const schema695: JsonSchema = { kind: 'array', element: schema694 };
const schema696: JsonSchema = { kind: 'literal', value: 'halfspin-twist' };
const schema697: JsonSchema = {
  kind: 'union',
  alternatives: [schema38, schema116, schema41, schema696],
};
const schema698: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema1 },
    classNames: { optional: false, schema: schema1 },
    elementOrders: { optional: false, schema: schema4 },
    order: { optional: false, schema: schema2 },
  },
};
const schema699: JsonSchema = { kind: 'array', element: schema698 };
const schema700: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema4 },
    fieldSize: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    referenceDiagnostics: { optional: false, schema: schema699 },
    retainedClasses: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema564 },
  },
};
const schema701: JsonSchema = { kind: 'array', element: schema700 };
const schema702: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema661 },
    closureCovers: { optional: false, schema: schema4 },
    components: { optional: false, schema: schema695 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema697 },
    fields: { optional: false, schema: schema701 },
    formal: { optional: false, schema: schema700 },
    orientation: { optional: false, schema: schema284 },
    rank: { optional: false, schema: schema2 },
    rootFrameTransport: { optional: false, schema: schema288 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema703: JsonSchema = { kind: 'array', element: schema702 };
const schema704: JsonSchema = { kind: 'literal', value: 'chevie-spin-d-class-metadata-v1' };
const schema705: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema703 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema704 },
    source: { optional: false, schema: schema25 },
  },
};
const schema706: JsonSchema = {
  kind: 'record',
  fields: {
    centerElementOrders: { optional: false, schema: schema4 },
    elementOrders: { optional: false, schema: schema4 },
    order: { optional: false, schema: schema2 },
  },
};
const schema707: JsonSchema = {
  kind: 'record',
  fields: {
    geometricComponent: { optional: false, schema: schema706 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    rationalClassCount: { optional: false, schema: schema2 },
    rationalClassNames: { optional: false, schema: schema1 },
    sourceComponent: { optional: false, schema: schema706 },
  },
};
const schema708: JsonSchema = { kind: 'array', element: schema707 };
const schema709: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema708 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema687 },
    fieldSize: { optional: false, schema: schema2 },
    frobenius: { optional: true, schema: schema4 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema710: JsonSchema = { kind: 'array', element: schema709 };
const schema711: JsonSchema = { kind: 'literal', value: 'chevie-spin-descent-v1' };
const schema712: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema710 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    parityFields: { optional: false, schema: schema1 },
    schema: { optional: false, schema: schema711 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema713: JsonSchema = { kind: 'union', alternatives: [schema38, schema116] };
const schema714: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema1 },
    classNames: { optional: false, schema: schema1 },
    elementOrders: { optional: false, schema: schema4 },
    invariantFactors: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema2 },
  },
};
const schema715: JsonSchema = { kind: 'array', element: schema714 };
const schema716: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema661 },
    closureCovers: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema713 },
    fieldSize: { optional: false, schema: schema2 },
    frobenius: { optional: true, schema: schema4 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceComponents: { optional: false, schema: schema715 },
    springerSeries: { optional: false, schema: schema555 },
    untwistedComponents: { optional: false, schema: schema715 },
  },
};
const schema717: JsonSchema = { kind: 'array', element: schema716 };
const schema718: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema717 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    parityFields: { optional: false, schema: schema82 },
    schema: { optional: false, schema: schema692 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema719: JsonSchema = { kind: 'union', alternatives: [schema116, schema38] };
const schema720: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema3 },
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema159 },
    componentClassNames: { optional: false, schema: schema1 },
    componentClassSizes: { optional: false, schema: schema3 },
    componentOrder: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
    retainedClasses: { optional: false, schema: schema3 },
    weights: { optional: false, schema: schema1 },
  },
};
const schema721: JsonSchema = { kind: 'array', element: schema720 };
const schema722: JsonSchema = {
  kind: 'record',
  fields: {
    classCount: { optional: false, schema: schema2 },
    elementOrders: { optional: false, schema: schema4 },
    order: { optional: false, schema: schema2 },
  },
};
const schema723: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema1 },
    adjointFusion: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema277 },
    columnNames: { optional: false, schema: schema1 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    faithfulRetained: { optional: false, schema: schema156 },
    family: { optional: false, schema: schema719 },
    fieldBranch: { optional: false, schema: schema2 },
    frobenius: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema721 },
    green: { optional: false, schema: schema280 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema280 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    ordinaryDecomposition: { optional: false, schema: schema52 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    rawSourceRegular: { optional: false, schema: schema722 },
    regularClass: { optional: false, schema: schema2 },
    rowBipartitions: { optional: false, schema: schema20 },
    rowDegeneracies: { optional: false, schema: schema48 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceComparison: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema680 },
    symbolDegeneracies: { optional: false, schema: schema48 },
    unipotent: { optional: false, schema: schema280 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema724: JsonSchema = { kind: 'array', element: schema723 };
const schema725: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema3 },
    characterNames: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema159 },
    classNames: { optional: false, schema: schema1 },
    classSizes: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema2 },
    outer: { optional: false, schema: schema156 },
    partition: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema3 },
    weights: { optional: false, schema: schema1 },
  },
};
const schema726: JsonSchema = { kind: 'array', element: schema725 };
const schema727: JsonSchema = { kind: 'literal', value: 'chevie-spin-values-v1' };
const schema728: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema724 },
    coefficientBasis: { optional: false, schema: schema1 },
    componentCases: { optional: false, schema: schema726 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    mathematicalSources: { optional: false, schema: schema133 },
    polynomialSchema: { optional: false, schema: schema296 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema727 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema729: JsonSchema = {
  kind: 'union',
  alternatives: [schema34, schema304, schema36, schema35],
};
const schema730: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema159 },
    componentClassNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema2 },
    effectiveComponentOrder: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema731: JsonSchema = { kind: 'array', element: schema730 };
const schema732: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema68 },
    hc: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    order: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema2 },
    relativeTwisted: { optional: false, schema: schema2 },
    rowPartitions: { optional: false, schema: schema4 },
    sourceRowNames: { optional: false, schema: schema1 },
  },
};
const schema733: JsonSchema = { kind: 'array', element: schema732 };
const schema734: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema277 },
    columnNames: { optional: false, schema: schema1 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema729 },
    fieldBranch: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema731 },
    green: { optional: false, schema: schema280 },
    greenPartitions: { optional: false, schema: schema4 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema280 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    quotient: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema733 },
    unipotent: { optional: false, schema: schema280 },
    unipotentRowNames: { optional: false, schema: schema1 },
  },
};
const schema735: JsonSchema = { kind: 'array', element: schema734 };
const schema736: JsonSchema = { kind: 'literal', value: 'chevie-split-a-center-values-v1' };
const schema737: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema735 },
    coefficientBasis: { optional: false, schema: schema0 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema296 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema736 },
    source: { optional: false, schema: schema272 },
  },
};
const schema738: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema36,
    schema35,
    schema34,
    schema304,
    schema305,
    schema449,
    schema451,
    schema452,
    schema454,
  ],
};
const schema739: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    springerSeries: { optional: false, schema: schema72 },
  },
};
const schema740: JsonSchema = { kind: 'array', element: schema739 };
const schema741: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    springerSeries: { optional: false, schema: schema72 },
  },
};
const schema742: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema661 },
    closureCovers: { optional: false, schema: schema4 },
    family: { optional: false, schema: schema738 },
    fields: { optional: false, schema: schema740 },
    formal: { optional: false, schema: schema741 },
    parameters: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema743: JsonSchema = { kind: 'array', element: schema742 };
const schema744: JsonSchema = { kind: 'literal', value: 'chevie-split-a-class-metadata-v1' };
const schema745: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema743 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema744 },
    source: { optional: false, schema: schema25 },
  },
};
const schema746: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema747: JsonSchema = { kind: 'array', element: schema746 };
const schema748: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    phase: { optional: false, schema: schema0 },
    relativeRank: { optional: false, schema: schema2 },
    rowNames: { optional: false, schema: schema1 },
  },
};
const schema749: JsonSchema = { kind: 'array', element: schema748 };
const schema750: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema1 },
    adjointFusion: { optional: false, schema: schema3 },
    adjointGreenRows: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema277 },
    columnNames: { optional: false, schema: schema1 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema37 },
    frobenius: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema721 },
    green: { optional: false, schema: schema280 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema280 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    ordinaryDecomposition: { optional: false, schema: schema52 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    regularClass: { optional: false, schema: schema2 },
    rowBipartitions: { optional: false, schema: schema20 },
    rowDegeneracies: { optional: false, schema: schema48 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    specializations: { optional: false, schema: schema747 },
    springerSeries: { optional: false, schema: schema749 },
    symbolDegeneracies: { optional: false, schema: schema80 },
    unipotent: { optional: false, schema: schema280 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema751: JsonSchema = { kind: 'array', element: schema750 };
const schema752: JsonSchema = { kind: 'literal', value: 'chevie-split-so-values-v1' };
const schema753: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema751 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    mathematicalSources: { optional: false, schema: schema133 },
    polynomialSchema: { optional: false, schema: schema296 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema752 },
    source: { optional: false, schema: schema25 },
  },
};
const schema754: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema4 },
    fakeDegrees: { optional: false, schema: schema32 },
    fourier: { optional: false, schema: schema52 },
    gradedRegular: { optional: false, schema: schema32 },
    weylCharacterParameters: { optional: false, schema: schema20 },
    weylCharacters: { optional: false, schema: schema52 },
    weylClassNames: { optional: false, schema: schema1 },
    weylClassSizes: { optional: false, schema: schema1 },
    weylOrder: { optional: false, schema: schema0 },
  },
};
const schema755: JsonSchema = { kind: 'literal', value: '3D4-inverse' };
const schema756: JsonSchema = { kind: 'literal', value: '3D4sc-inverse' };
const schema757: JsonSchema = {
  kind: 'union',
  alternatives: [schema354, schema356, schema755, schema355, schema756],
};
const schema758: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema1 },
    componentCharacters: { optional: false, schema: schema4 },
    componentClassNames: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    epsilonZeroParts: { optional: false, schema: schema3 },
    name: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema3 },
  },
};
const schema759: JsonSchema = { kind: 'array', element: schema758 };
const schema760: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    hc: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema761: JsonSchema = { kind: 'array', element: schema760 };
const schema762: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    closureCovers: { optional: false, schema: schema4 },
    columnNames: { optional: false, schema: schema1 },
    componentDescent: { optional: true, schema: schema464 },
    family: { optional: false, schema: schema757 },
    frobenius: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema759 },
    green: { optional: false, schema: schema45 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema45 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceGreenClassNames: { optional: false, schema: schema52 },
    specializations: { optional: false, schema: schema106 },
    springerSeries: { optional: false, schema: schema761 },
    unipotent: { optional: false, schema: schema45 },
    unipotentRowNames: { optional: false, schema: schema1 },
  },
};
const schema763: JsonSchema = { kind: 'array', element: schema762 };
const schema764: JsonSchema = {
  kind: 'record',
  fields: {
    split: { optional: false, schema: schema0 },
    twisted: { optional: false, schema: schema0 },
  },
};
const schema765: JsonSchema = {
  kind: 'record',
  fields: {
    rho1: { optional: false, schema: schema0 },
    rho2: { optional: false, schema: schema0 },
  },
};
const schema766: JsonSchema = {
  kind: 'record',
  fields: {
    regularColumns: { optional: false, schema: schema764 },
    rowAlignment: { optional: false, schema: schema765 },
    sections: { optional: false, schema: schema0 },
    title: { optional: false, schema: schema0 },
    url: { optional: false, schema: schema0 },
  },
};
const schema767: JsonSchema = { kind: 'literal', value: 'chevie-triality-values-v1' };
const schema768: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema754 },
    cases: { optional: false, schema: schema763 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    independentReference: { optional: false, schema: schema766 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema767 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema769: JsonSchema = { kind: 'literal', value: 'vanishing' };
const schema770: JsonSchema = { kind: 'literal', value: 'boundary-remainder' };
const schema771: JsonSchema = { kind: 'union', alternatives: [schema769, schema770] };
const schema772: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema2 },
    frame: { optional: false, schema: schema0 },
    mode: { optional: false, schema: schema771 },
    row: { optional: false, schema: schema1 },
  },
};
const schema773: JsonSchema = { kind: 'array', element: schema772 };
const schema774: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema2 },
    base: { optional: false, schema: schema82 },
    centralizer: { optional: false, schema: schema6 },
    centralizerDimension: { optional: false, schema: schema2 },
    coefficients: { optional: false, schema: schema32 },
    column: { optional: false, schema: schema2 },
    heckeClass: { optional: false, schema: schema2 },
    rationalClass: { optional: false, schema: schema3 },
  },
};
const schema775: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema2 },
    base: { optional: false, schema: schema6 },
    centralizer: { optional: false, schema: schema6 },
    centralizerDimension: { optional: false, schema: schema2 },
    coefficients: { optional: false, schema: schema32 },
    column: { optional: false, schema: schema2 },
    heckeClass: { optional: false, schema: schema2 },
    rationalClass: { optional: false, schema: schema3 },
  },
};
const schema776: JsonSchema = {
  kind: 'record',
  fields: {
    '110:107': { optional: false, schema: schema774 },
    '110:108': { optional: false, schema: schema774 },
    '110:109': { optional: false, schema: schema774 },
    '110:110': { optional: false, schema: schema774 },
    '110:132': { optional: false, schema: schema774 },
    '110:133': { optional: false, schema: schema774 },
    '110:137': { optional: false, schema: schema774 },
    '110:138': { optional: false, schema: schema774 },
    '110:157': { optional: false, schema: schema774 },
    '110:158': { optional: false, schema: schema774 },
    '110:159': { optional: false, schema: schema774 },
    '110:16': { optional: false, schema: schema774 },
    '110:160': { optional: false, schema: schema774 },
    '110:164': { optional: false, schema: schema774 },
    '110:165': { optional: false, schema: schema774 },
    '110:17': { optional: false, schema: schema774 },
    '110:25': { optional: false, schema: schema774 },
    '110:26': { optional: false, schema: schema774 },
    '110:30': { optional: false, schema: schema774 },
    '110:31': { optional: false, schema: schema774 },
    '110:34': { optional: false, schema: schema774 },
    '110:35': { optional: false, schema: schema774 },
    '110:36': { optional: false, schema: schema774 },
    '110:37': { optional: false, schema: schema774 },
    '110:47': { optional: false, schema: schema774 },
    '110:48': { optional: false, schema: schema774 },
    '110:52': { optional: false, schema: schema774 },
    '110:53': { optional: false, schema: schema774 },
    '110:76': { optional: false, schema: schema774 },
    '110:77': { optional: false, schema: schema774 },
    '110:8': { optional: false, schema: schema774 },
    '110:81': { optional: false, schema: schema774 },
    '110:82': { optional: false, schema: schema774 },
    '110:84': { optional: false, schema: schema774 },
    '110:85': { optional: false, schema: schema774 },
    '110:89': { optional: false, schema: schema774 },
    '110:9': { optional: false, schema: schema774 },
    '110:90': { optional: false, schema: schema774 },
    '110:93': { optional: false, schema: schema774 },
    '110:94': { optional: false, schema: schema774 },
    '120:132': { optional: false, schema: schema775 },
    '120:133': { optional: false, schema: schema775 },
    '120:137': { optional: false, schema: schema774 },
    '120:138': { optional: false, schema: schema774 },
    '120:16': { optional: false, schema: schema774 },
    '120:17': { optional: false, schema: schema774 },
    '120:25': { optional: false, schema: schema774 },
    '120:26': { optional: false, schema: schema774 },
    '120:30': { optional: false, schema: schema774 },
    '120:31': { optional: false, schema: schema774 },
    '120:34': { optional: false, schema: schema774 },
    '120:35': { optional: false, schema: schema774 },
    '120:36': { optional: false, schema: schema774 },
    '120:37': { optional: false, schema: schema774 },
    '120:47': { optional: false, schema: schema774 },
    '120:48': { optional: false, schema: schema774 },
    '120:52': { optional: false, schema: schema774 },
    '120:53': { optional: false, schema: schema774 },
    '120:76': { optional: false, schema: schema774 },
    '120:77': { optional: false, schema: schema774 },
    '120:8': { optional: false, schema: schema774 },
    '120:9': { optional: false, schema: schema774 },
    '120:93': { optional: false, schema: schema774 },
    '120:94': { optional: false, schema: schema774 },
    '138:107': { optional: false, schema: schema774 },
    '138:108': { optional: false, schema: schema774 },
    '138:109': { optional: false, schema: schema774 },
    '138:110': { optional: false, schema: schema774 },
    '138:132': { optional: false, schema: schema774 },
    '138:133': { optional: false, schema: schema774 },
    '138:137': { optional: false, schema: schema774 },
    '138:138': { optional: false, schema: schema774 },
    '138:153': { optional: false, schema: schema775 },
    '138:154': { optional: false, schema: schema775 },
    '138:157': { optional: false, schema: schema774 },
    '138:158': { optional: false, schema: schema774 },
    '138:159': { optional: false, schema: schema774 },
    '138:16': { optional: false, schema: schema774 },
    '138:160': { optional: false, schema: schema774 },
    '138:164': { optional: false, schema: schema774 },
    '138:165': { optional: false, schema: schema774 },
    '138:17': { optional: false, schema: schema774 },
    '138:25': { optional: false, schema: schema774 },
    '138:26': { optional: false, schema: schema774 },
    '138:30': { optional: false, schema: schema774 },
    '138:31': { optional: false, schema: schema774 },
    '138:34': { optional: false, schema: schema774 },
    '138:35': { optional: false, schema: schema774 },
    '138:36': { optional: false, schema: schema774 },
    '138:37': { optional: false, schema: schema774 },
    '138:47': { optional: false, schema: schema774 },
    '138:48': { optional: false, schema: schema774 },
    '138:52': { optional: false, schema: schema774 },
    '138:53': { optional: false, schema: schema774 },
    '138:65': { optional: false, schema: schema774 },
    '138:66': { optional: false, schema: schema774 },
    '138:67': { optional: false, schema: schema774 },
    '138:68': { optional: false, schema: schema774 },
    '138:76': { optional: false, schema: schema774 },
    '138:77': { optional: false, schema: schema774 },
    '138:8': { optional: false, schema: schema774 },
    '138:81': { optional: false, schema: schema774 },
    '138:82': { optional: false, schema: schema774 },
    '138:84': { optional: false, schema: schema774 },
    '138:85': { optional: false, schema: schema774 },
    '138:89': { optional: false, schema: schema774 },
    '138:9': { optional: false, schema: schema774 },
    '138:90': { optional: false, schema: schema774 },
    '138:93': { optional: false, schema: schema774 },
    '138:94': { optional: false, schema: schema774 },
    '146:107': { optional: false, schema: schema774 },
    '146:108': { optional: false, schema: schema774 },
    '146:109': { optional: false, schema: schema774 },
    '146:110': { optional: false, schema: schema774 },
    '146:132': { optional: false, schema: schema774 },
    '146:133': { optional: false, schema: schema774 },
    '146:137': { optional: false, schema: schema774 },
    '146:138': { optional: false, schema: schema774 },
    '146:151': { optional: false, schema: schema774 },
    '146:152': { optional: false, schema: schema774 },
    '146:153': { optional: false, schema: schema774 },
    '146:154': { optional: false, schema: schema774 },
    '146:157': { optional: false, schema: schema774 },
    '146:158': { optional: false, schema: schema774 },
    '146:159': { optional: false, schema: schema774 },
    '146:16': { optional: false, schema: schema774 },
    '146:160': { optional: false, schema: schema774 },
    '146:164': { optional: false, schema: schema774 },
    '146:165': { optional: false, schema: schema774 },
    '146:17': { optional: false, schema: schema774 },
    '146:175': { optional: false, schema: schema774 },
    '146:176': { optional: false, schema: schema774 },
    '146:25': { optional: false, schema: schema774 },
    '146:26': { optional: false, schema: schema774 },
    '146:30': { optional: false, schema: schema774 },
    '146:31': { optional: false, schema: schema774 },
    '146:34': { optional: false, schema: schema774 },
    '146:35': { optional: false, schema: schema774 },
    '146:36': { optional: false, schema: schema774 },
    '146:37': { optional: false, schema: schema774 },
    '146:47': { optional: false, schema: schema774 },
    '146:48': { optional: false, schema: schema774 },
    '146:52': { optional: false, schema: schema774 },
    '146:53': { optional: false, schema: schema774 },
    '146:55': { optional: false, schema: schema774 },
    '146:56': { optional: false, schema: schema774 },
    '146:65': { optional: false, schema: schema774 },
    '146:66': { optional: false, schema: schema774 },
    '146:67': { optional: false, schema: schema774 },
    '146:68': { optional: false, schema: schema774 },
    '146:76': { optional: false, schema: schema774 },
    '146:77': { optional: false, schema: schema774 },
    '146:8': { optional: false, schema: schema774 },
    '146:81': { optional: false, schema: schema774 },
    '146:82': { optional: false, schema: schema774 },
    '146:84': { optional: false, schema: schema774 },
    '146:85': { optional: false, schema: schema774 },
    '146:89': { optional: false, schema: schema774 },
    '146:9': { optional: false, schema: schema774 },
    '146:90': { optional: false, schema: schema774 },
    '146:93': { optional: false, schema: schema774 },
    '146:94': { optional: false, schema: schema774 },
    '165:107': { optional: false, schema: schema774 },
    '165:108': { optional: false, schema: schema774 },
    '165:109': { optional: false, schema: schema774 },
    '165:110': { optional: false, schema: schema774 },
    '165:132': { optional: false, schema: schema774 },
    '165:133': { optional: false, schema: schema774 },
    '165:137': { optional: false, schema: schema774 },
    '165:138': { optional: false, schema: schema774 },
    '165:144': { optional: false, schema: schema775 },
    '165:145': { optional: false, schema: schema775 },
    '165:151': { optional: false, schema: schema774 },
    '165:152': { optional: false, schema: schema774 },
    '165:153': { optional: false, schema: schema774 },
    '165:154': { optional: false, schema: schema774 },
    '165:157': { optional: false, schema: schema774 },
    '165:158': { optional: false, schema: schema774 },
    '165:159': { optional: false, schema: schema774 },
    '165:16': { optional: false, schema: schema774 },
    '165:160': { optional: false, schema: schema774 },
    '165:164': { optional: false, schema: schema774 },
    '165:165': { optional: false, schema: schema774 },
    '165:17': { optional: false, schema: schema774 },
    '165:175': { optional: false, schema: schema774 },
    '165:176': { optional: false, schema: schema774 },
    '165:25': { optional: false, schema: schema774 },
    '165:26': { optional: false, schema: schema774 },
    '165:30': { optional: false, schema: schema774 },
    '165:31': { optional: false, schema: schema774 },
    '165:34': { optional: false, schema: schema774 },
    '165:35': { optional: false, schema: schema774 },
    '165:36': { optional: false, schema: schema774 },
    '165:37': { optional: false, schema: schema774 },
    '165:47': { optional: false, schema: schema774 },
    '165:48': { optional: false, schema: schema774 },
    '165:52': { optional: false, schema: schema774 },
    '165:53': { optional: false, schema: schema774 },
    '165:55': { optional: false, schema: schema774 },
    '165:56': { optional: false, schema: schema774 },
    '165:65': { optional: false, schema: schema774 },
    '165:66': { optional: false, schema: schema774 },
    '165:67': { optional: false, schema: schema774 },
    '165:68': { optional: false, schema: schema774 },
    '165:76': { optional: false, schema: schema774 },
    '165:77': { optional: false, schema: schema774 },
    '165:8': { optional: false, schema: schema774 },
    '165:81': { optional: false, schema: schema774 },
    '165:82': { optional: false, schema: schema774 },
    '165:84': { optional: false, schema: schema774 },
    '165:85': { optional: false, schema: schema774 },
    '165:89': { optional: false, schema: schema774 },
    '165:9': { optional: false, schema: schema774 },
    '165:90': { optional: false, schema: schema774 },
    '165:93': { optional: false, schema: schema774 },
    '165:94': { optional: false, schema: schema774 },
    '175:107': { optional: false, schema: schema774 },
    '175:108': { optional: false, schema: schema774 },
    '175:109': { optional: false, schema: schema774 },
    '175:110': { optional: false, schema: schema774 },
    '175:122': { optional: false, schema: schema774 },
    '175:123': { optional: false, schema: schema774 },
    '175:124': { optional: false, schema: schema774 },
    '175:125': { optional: false, schema: schema774 },
    '175:132': { optional: false, schema: schema774 },
    '175:133': { optional: false, schema: schema774 },
    '175:137': { optional: false, schema: schema774 },
    '175:138': { optional: false, schema: schema774 },
    '175:140': { optional: false, schema: schema775 },
    '175:141': { optional: false, schema: schema775 },
    '175:144': { optional: false, schema: schema774 },
    '175:145': { optional: false, schema: schema774 },
    '175:151': { optional: false, schema: schema774 },
    '175:152': { optional: false, schema: schema774 },
    '175:153': { optional: false, schema: schema774 },
    '175:154': { optional: false, schema: schema774 },
    '175:157': { optional: false, schema: schema774 },
    '175:158': { optional: false, schema: schema774 },
    '175:159': { optional: false, schema: schema774 },
    '175:16': { optional: false, schema: schema774 },
    '175:160': { optional: false, schema: schema774 },
    '175:164': { optional: false, schema: schema774 },
    '175:165': { optional: false, schema: schema774 },
    '175:17': { optional: false, schema: schema774 },
    '175:175': { optional: false, schema: schema774 },
    '175:176': { optional: false, schema: schema774 },
    '175:25': { optional: false, schema: schema774 },
    '175:26': { optional: false, schema: schema774 },
    '175:30': { optional: false, schema: schema774 },
    '175:31': { optional: false, schema: schema774 },
    '175:34': { optional: false, schema: schema774 },
    '175:35': { optional: false, schema: schema774 },
    '175:36': { optional: false, schema: schema774 },
    '175:37': { optional: false, schema: schema774 },
    '175:47': { optional: false, schema: schema774 },
    '175:48': { optional: false, schema: schema774 },
    '175:52': { optional: false, schema: schema774 },
    '175:53': { optional: false, schema: schema774 },
    '175:55': { optional: false, schema: schema774 },
    '175:56': { optional: false, schema: schema774 },
    '175:65': { optional: false, schema: schema774 },
    '175:66': { optional: false, schema: schema774 },
    '175:67': { optional: false, schema: schema774 },
    '175:68': { optional: false, schema: schema774 },
    '175:76': { optional: false, schema: schema774 },
    '175:77': { optional: false, schema: schema774 },
    '175:8': { optional: false, schema: schema774 },
    '175:81': { optional: false, schema: schema774 },
    '175:82': { optional: false, schema: schema774 },
    '175:84': { optional: false, schema: schema774 },
    '175:85': { optional: false, schema: schema774 },
    '175:89': { optional: false, schema: schema774 },
    '175:9': { optional: false, schema: schema774 },
    '175:90': { optional: false, schema: schema774 },
    '175:93': { optional: false, schema: schema774 },
    '175:94': { optional: false, schema: schema774 },
    '185:132': { optional: false, schema: schema774 },
    '185:133': { optional: false, schema: schema774 },
    '185:137': { optional: false, schema: schema774 },
    '185:138': { optional: false, schema: schema774 },
    '185:140': { optional: false, schema: schema774 },
    '185:141': { optional: false, schema: schema774 },
    '185:151': { optional: false, schema: schema774 },
    '185:152': { optional: false, schema: schema774 },
    '185:157': { optional: false, schema: schema774 },
    '185:158': { optional: false, schema: schema774 },
    '185:159': { optional: false, schema: schema774 },
    '185:16': { optional: false, schema: schema774 },
    '185:160': { optional: false, schema: schema774 },
    '185:17': { optional: false, schema: schema774 },
    '185:25': { optional: false, schema: schema774 },
    '185:26': { optional: false, schema: schema774 },
    '185:30': { optional: false, schema: schema774 },
    '185:31': { optional: false, schema: schema774 },
    '185:47': { optional: false, schema: schema774 },
    '185:48': { optional: false, schema: schema774 },
    '185:52': { optional: false, schema: schema774 },
    '185:53': { optional: false, schema: schema774 },
    '185:55': { optional: false, schema: schema774 },
    '185:56': { optional: false, schema: schema774 },
    '185:76': { optional: false, schema: schema774 },
    '185:77': { optional: false, schema: schema774 },
    '185:8': { optional: false, schema: schema774 },
    '185:81': { optional: false, schema: schema774 },
    '185:82': { optional: false, schema: schema774 },
    '185:89': { optional: false, schema: schema774 },
    '185:9': { optional: false, schema: schema774 },
    '185:90': { optional: false, schema: schema774 },
    '185:93': { optional: false, schema: schema774 },
    '185:94': { optional: false, schema: schema774 },
    '185:95': { optional: false, schema: schema774 },
    '185:96': { optional: false, schema: schema774 },
    '23:8': { optional: false, schema: schema774 },
    '23:9': { optional: false, schema: schema774 },
    '50:16': { optional: false, schema: schema774 },
    '50:17': { optional: false, schema: schema774 },
    '50:25': { optional: false, schema: schema774 },
    '50:26': { optional: false, schema: schema774 },
    '50:52': { optional: false, schema: schema774 },
    '50:53': { optional: false, schema: schema774 },
    '50:76': { optional: false, schema: schema774 },
    '50:77': { optional: false, schema: schema774 },
    '50:8': { optional: false, schema: schema774 },
    '50:9': { optional: false, schema: schema774 },
    '83:137': { optional: false, schema: schema774 },
    '83:138': { optional: false, schema: schema774 },
    '83:16': { optional: false, schema: schema774 },
    '83:17': { optional: false, schema: schema774 },
    '83:25': { optional: false, schema: schema774 },
    '83:26': { optional: false, schema: schema774 },
    '83:34': { optional: false, schema: schema774 },
    '83:35': { optional: false, schema: schema774 },
    '83:36': { optional: false, schema: schema774 },
    '83:37': { optional: false, schema: schema774 },
    '83:47': { optional: false, schema: schema774 },
    '83:48': { optional: false, schema: schema774 },
    '83:52': { optional: false, schema: schema774 },
    '83:53': { optional: false, schema: schema774 },
    '83:76': { optional: false, schema: schema774 },
    '83:77': { optional: false, schema: schema774 },
    '83:8': { optional: false, schema: schema774 },
    '83:9': { optional: false, schema: schema774 },
  },
};
const schema777: JsonSchema = {
  kind: 'record',
  fields: {
    base: { optional: false, schema: schema6 },
    coefficients: { optional: false, schema: schema32 },
    expandedWord: { optional: false, schema: schema3 },
    foldedWord: { optional: false, schema: schema3 },
    heckeClass: { optional: false, schema: schema2 },
    negative: { optional: false, schema: schema82 },
    negativeColumn: { optional: false, schema: schema2 },
    positive: { optional: false, schema: schema6 },
    positiveColumn: { optional: false, schema: schema2 },
    rationalClass: { optional: false, schema: schema3 },
    regularFunction: { optional: false, schema: schema6 },
  },
};
const schema778: JsonSchema = {
  kind: 'record',
  fields: {
    pivot: { optional: false, schema: schema2 },
    row: { optional: false, schema: schema1 },
  },
};
const schema779: JsonSchema = { kind: 'array', element: schema778 };
const schema780: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema2 },
    frame: { optional: false, schema: schema0 },
    mode: { optional: false, schema: schema769 },
    row: { optional: false, schema: schema1 },
  },
};
const schema781: JsonSchema = { kind: 'array', element: schema780 };
const schema782: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema2 },
    epsilonZeroParts: { optional: false, schema: schema82 },
    heckeClass: { optional: false, schema: schema2 },
    minimumLength: { optional: false, schema: schema2 },
    negativeCycles: { optional: false, schema: schema3 },
    phiPartition: { optional: false, schema: schema3 },
    signedImages: { optional: false, schema: schema3 },
    word: { optional: false, schema: schema3 },
  },
};
const schema783: JsonSchema = { kind: 'array', element: schema782 };
const schema784: JsonSchema = {
  kind: 'record',
  fields: {
    actualCharacters: { optional: false, schema: schema2 },
    basisIndices: { optional: false, schema: schema3 },
    centralizers: { optional: false, schema: schema32 },
    characteristic: { optional: false, schema: schema2 },
    constraintRank: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    eligibleWordCount: { optional: false, schema: schema2 },
    equations: { optional: false, schema: schema773 },
    family: { optional: false, schema: schema114 },
    frames: { optional: false, schema: schema776 },
    geometryMode: { optional: false, schema: schema0 },
    heckeWords: { optional: false, schema: schema4 },
    inversePivotMatrix: { optional: false, schema: schema52 },
    nonuniformIndices: { optional: false, schema: schema3 },
    nonzeroRows: { optional: false, schema: schema2 },
    normalization: { optional: false, schema: schema3 },
    pivotColumns: { optional: false, schema: schema3 },
    principalCharacters: { optional: false, schema: schema2 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    regressionConstraintRank: { optional: false, schema: schema2 },
    regressionMatches: { optional: false, schema: schema3 },
    regressionSignedImages: { optional: false, schema: schema3 },
    regularAnchor: { optional: false, schema: schema777 },
    rref: { optional: false, schema: schema779 },
    selectedRows: { optional: false, schema: schema781 },
    status: { optional: false, schema: schema0 },
    width: { optional: false, schema: schema2 },
    words: { optional: false, schema: schema783 },
  },
};
const schema785: JsonSchema = { kind: 'array', element: schema784 };
const schema786: JsonSchema = { kind: 'literal', value: 'chevie-elliptic-comparison-v1' };
const schema787: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema785 },
    coefficientBasis: { optional: false, schema: schema1 },
    coefficientSchema: { optional: false, schema: schema0 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    mathematicalSources: { optional: false, schema: schema133 },
    polynomialSchema: { optional: false, schema: schema62 },
    schema: { optional: false, schema: schema786 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema788: JsonSchema = {
  kind: 'record',
  fields: {
    atTwo: { optional: false, schema: schema0 },
    polynomial: { optional: false, schema: schema6 },
    shiftedPolynomial: { optional: false, schema: schema6 },
  },
};
const schema789: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-search-v2' };
const schema790: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema2 },
    candidatePairs: { optional: false, schema: schema2 },
    kind: { optional: false, schema: schema789 },
    relativeSigns: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema0 },
    steps: { optional: false, schema: schema82 },
    tracePairs: { optional: false, schema: schema82 },
    unresolved: { optional: false, schema: schema3 },
    width: { optional: false, schema: schema2 },
  },
};
const schema791: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema4 },
    arithmeticRegression: { optional: false, schema: schema788 },
    characteristic: { optional: false, schema: schema2 },
    comparisonSearch: { optional: false, schema: schema790 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema114 },
    harishChandraCharacterNumbers: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema4 },
    nonuniformDecomposition: { optional: false, schema: schema52 },
    nonuniformIndices: { optional: false, schema: schema3 },
    omittedRows: { optional: false, schema: schema3 },
    ordinaryDecomposition: { optional: false, schema: schema52 },
    rank: { optional: false, schema: schema2 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema792: JsonSchema = { kind: 'array', element: schema791 };
const schema793: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-reduction-v1' };
const schema794: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema792 },
    certificateRelation: { optional: false, schema: schema0 },
    coefficientBasis: { optional: false, schema: schema1 },
    coefficientSchema: { optional: false, schema: schema0 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema62 },
    schema: { optional: false, schema: schema793 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema795: JsonSchema = {
  kind: 'union',
  alternatives: [schema114, schema115, schema117, schema118, schema116],
};
const schema796: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusPower: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema104 },
    unipotent: { optional: true, schema: schema104 },
    unipotentError: { optional: true, schema: schema0 },
  },
};
const schema797: JsonSchema = { kind: 'array', element: schema796 };
const schema798: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema32 },
    columnNames: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema795 },
    frobenius: { optional: false, schema: schema4 },
    geometricClasses: { optional: false, schema: schema44 },
    green: { optional: false, schema: schema45 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema45 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: true, schema: schema45 },
    rank: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    rootRank: { optional: false, schema: schema2 },
    rowBipartitions: { optional: false, schema: schema20 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceGreenClassNames: { optional: false, schema: schema52 },
    sourceUnipotentNames: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema797 },
    springerSeries: { optional: false, schema: schema129 },
    unipotent: { optional: true, schema: schema45 },
    unipotentErrors: { optional: true, schema: schema1 },
    unipotentRowNames: { optional: false, schema: schema1 },
    unipotentSymbols: { optional: false, schema: schema20 },
  },
};
const schema799: JsonSchema = { kind: 'array', element: schema798 };
const schema800: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema0 },
    characteristic: { optional: false, schema: schema2 },
    error: { optional: false, schema: schema0 },
    scope: { optional: false, schema: schema0 },
    status: { optional: false, schema: schema0 },
  },
};
const schema801: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema0 },
    characteristic: { optional: false, schema: schema0 },
    reason: { optional: false, schema: schema0 },
    status: { optional: false, schema: schema0 },
  },
};
const schema802: JsonSchema = { kind: 'tuple', elements: [schema800, schema801] };
const schema803: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-values-v1' };
const schema804: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema799 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    oracleLimitations: { optional: false, schema: schema802 },
    polynomialSchema: { optional: false, schema: schema62 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema803 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
    symbolCases: { optional: false, schema: schema136 },
  },
};
const schema805: JsonSchema = {
  kind: 'record',
  fields: {
    componentClass: { optional: false, schema: schema2 },
    componentLabel: { optional: false, schema: schema0 },
    geometricClass: { optional: false, schema: schema2 },
    label: { optional: false, schema: schema0 },
  },
};
const schema806: JsonSchema = { kind: 'array', element: schema805 };
const schema807: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema661 },
    closureCovers: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema116 },
    fieldSize: { optional: false, schema: schema2 },
    frobeniusSimpleRoots: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema806 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema4 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema555 },
  },
};
const schema808: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    defect: { optional: false, schema: schema2 },
    harishChandraSeries: { optional: false, schema: schema2 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema809: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema69 },
    defect: { optional: false, schema: schema2 },
    harishChandraSeries: { optional: false, schema: schema46 },
    levi: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema14 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema810: JsonSchema = { kind: 'tuple', elements: [schema808, schema809] };
const schema811: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema661 },
    closureCovers: { optional: false, schema: schema4 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema116 },
    fieldSize: { optional: false, schema: schema2 },
    frobeniusSimpleRoots: { optional: false, schema: schema3 },
    rationalClasses: { optional: false, schema: schema806 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema4 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema810 },
  },
};
const schema812: JsonSchema = { kind: 'tuple', elements: [schema807, schema811] };
const schema813: JsonSchema = { kind: 'literal', value: 'chevie-twisted-spin-class-contrast-v1' };
const schema814: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema812 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema813 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema815: JsonSchema = { kind: 'union', alternatives: [schema36, schema35] };
const schema816: JsonSchema = {
  kind: 'record',
  fields: {
    characterPartitions: { optional: false, schema: schema4 },
    classPartitions: { optional: false, schema: schema4 },
    classSizes: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema815 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema12 },
    torusPartitions: { optional: false, schema: schema4 },
    unipotent: { optional: false, schema: schema12 },
  },
};
const schema817: JsonSchema = { kind: 'array', element: schema816 };
const schema818: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1 },
    cases: { optional: false, schema: schema817 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialEncoding: { optional: false, schema: schema0 },
    relation: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema24 },
    source: { optional: false, schema: schema25 },
  },
};
const schema819: JsonSchema = {
  kind: 'union',
  alternatives: [schema36, schema34, schema35, schema304, schema305, schema398],
};
const schema820: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema350 },
    degreesAt2: { optional: false, schema: schema1 },
    families: { optional: false, schema: schema232 },
    family: { optional: false, schema: schema819 },
    harishChandraSeries: { optional: false, schema: schema235 },
    parameters: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema821: JsonSchema = { kind: 'array', element: schema820 };
const schema822: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-a-v1' };
const schema823: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema821 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema822 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema824: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema37, schema38, schema33, schema10, schema27],
};
const schema825: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema218 },
    characters: { optional: false, schema: schema377 },
    degreesAt2: { optional: false, schema: schema1 },
    families: { optional: false, schema: schema232 },
    family: { optional: false, schema: schema824 },
    harishChandraSeries: { optional: false, schema: schema235 },
    parameters: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceFamilyOrder: { optional: false, schema: schema4 },
  },
};
const schema826: JsonSchema = { kind: 'array', element: schema825 };
const schema827: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-bc-v1' };
const schema828: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema826 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema827 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema829: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema2 },
    a: { optional: false, schema: schema2 },
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    name: { optional: false, schema: schema0 },
    parameter: { optional: false, schema: schema334 },
  },
};
const schema830: JsonSchema = { kind: 'array', element: schema829 };
const schema831: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema9,
    schema37,
    schema38,
    schema40,
    schema39,
    schema419,
    schema421,
    schema41,
    schema420,
  ],
};
const schema832: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    almostHarishChandraSeries: { optional: false, schema: schema218 },
    characters: { optional: false, schema: schema830 },
    degreesAt2: { optional: false, schema: schema1 },
    families: { optional: false, schema: schema232 },
    family: { optional: false, schema: schema831 },
    harishChandraSeries: { optional: false, schema: schema235 },
    orientation: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceFamilyOrder: { optional: false, schema: schema4 },
  },
};
const schema833: JsonSchema = { kind: 'array', element: schema832 };
const schema834: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-d-v1' };
const schema835: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema833 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema834 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema836: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema82 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema837: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema82 },
    relativeCartan: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema838: JsonSchema = { kind: 'tuple', elements: [schema836, schema837] };
const schema839: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    degrees: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema2 },
  },
};
const schema840: JsonSchema = { kind: 'array', element: schema839 };
const schema841: JsonSchema = { kind: 'tuple', elements: [schema234, schema837, schema837] };
const schema842: JsonSchema = { kind: 'tuple', elements: [schema0, schema3] };
const schema843: JsonSchema = { kind: 'array', element: schema842 };
const schema844: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    almostHarishChandraSeries: { optional: false, schema: schema838 },
    characters: { optional: false, schema: schema359 },
    degreeSpecializations: { optional: false, schema: schema840 },
    families: { optional: false, schema: schema232 },
    family: { optional: false, schema: schema357 },
    harishChandraSeries: { optional: false, schema: schema841 },
    orientation: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema82 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceCharacterParameters: { optional: false, schema: schema843 },
    sourceFamilyOrder: { optional: false, schema: schema4 },
  },
};
const schema845: JsonSchema = { kind: 'array', element: schema844 };
const schema846: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-triality-v1' };
const schema847: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema845 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema846 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema848: JsonSchema = { kind: 'tuple', elements: [schema836, schema217] };
const schema849: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema114,
    schema115,
    schema116,
    schema117,
    schema118,
    schema379,
    schema380,
    schema471,
    schema381,
  ],
};
const schema850: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    almostHarishChandraSeries: { optional: false, schema: schema848 },
    characters: { optional: false, schema: schema384 },
    degreeSpecializations: { optional: false, schema: schema227 },
    families: { optional: false, schema: schema232 },
    family: { optional: false, schema: schema849 },
    harishChandraSeries: { optional: false, schema: schema235 },
    orientation: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simplePermutation: { optional: false, schema: schema3 },
    simpleRoots: { optional: false, schema: schema4 },
    sourceAlmostSymbols: { optional: false, schema: schema20 },
    sourceFamilyOrder: { optional: false, schema: schema4 },
    variant: { optional: false, schema: schema389 },
  },
};
const schema851: JsonSchema = { kind: 'array', element: schema850 };
const schema852: JsonSchema = {
  kind: 'literal',
  value: 'chevie-unipotent-characters-twisted-d-v1',
};
const schema853: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema851 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema852 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema854: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema3 },
    cuspidalName: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema68 },
    levi: { optional: false, schema: schema3 },
    parameterExponents: { optional: false, schema: schema3 },
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: true, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
  },
};
const schema855: JsonSchema = { kind: 'array', element: schema854 };
const schema856: JsonSchema = {
  kind: 'union',
  alternatives: [schema481, schema482, schema483, schema484],
};
const schema857: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    almostHarishChandraSeries: { optional: false, schema: schema855 },
    characters: { optional: false, schema: schema350 },
    degreesAt2: { optional: false, schema: schema1 },
    families: { optional: false, schema: schema232 },
    family: { optional: false, schema: schema856 },
    harishChandraSeries: { optional: false, schema: schema235 },
    parameters: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema858: JsonSchema = { kind: 'array', element: schema857 };
const schema859: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-unitary-v1' };
const schema860: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema858 },
    coefficientBasis: { optional: false, schema: schema1 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema859 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
const schema861: JsonSchema = {
  kind: 'union',
  alternatives: [schema36, schema35, schema34, schema304, schema33, schema10, schema27],
};
const schema862: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema402 },
    family: { optional: false, schema: schema861 },
    parameters: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
  },
};
const schema863: JsonSchema = { kind: 'array', element: schema862 };
const schema864: JsonSchema = { kind: 'literal', value: 'chevie-geometric-classes-v1' };
const schema865: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema863 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema864 },
    source: { optional: false, schema: schema25 },
  },
};
const schema866: JsonSchema = {
  kind: 'record',
  fields: {
    relativeCartan: { optional: false, schema: schema4 },
    relativeFrobenius: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema2 },
    relativeSimpleRootOrder: { optional: false, schema: schema3 },
    sourceRelativeCartan: { optional: false, schema: schema4 },
    sourceRelativeFrobenius: { optional: false, schema: schema3 },
  },
};
const schema867: JsonSchema = { kind: 'array', element: schema866 };
const schema868: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    relativeRootFrames: { optional: false, schema: schema867 },
    springerSeries: { optional: false, schema: schema564 },
  },
};
const schema869: JsonSchema = { kind: 'array', element: schema868 };
const schema870: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema3 },
    rationalClassNames: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema14 },
    relativeRootFrames: { optional: false, schema: schema867 },
    springerSeries: { optional: false, schema: schema564 },
  },
};
const schema871: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema661 },
    closureCovers: { optional: false, schema: schema4 },
    family: { optional: false, schema: schema491 },
    fields: { optional: false, schema: schema869 },
    formal: { optional: false, schema: schema870 },
    parameters: { optional: false, schema: schema3 },
    rootRank: { optional: false, schema: schema2 },
    semisimpleRank: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
  },
};
const schema872: JsonSchema = { kind: 'array', element: schema871 };
const schema873: JsonSchema = { kind: 'literal', value: 'chevie-unitary-class-metadata-v1' };
const schema874: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema872 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema873 },
    source: { optional: false, schema: schema25 },
  },
};
const schema875: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema6 },
    fakeDegree: { optional: false, schema: schema6 },
    name: { optional: false, schema: schema0 },
    parts: { optional: false, schema: schema3 },
  },
};
const schema876: JsonSchema = { kind: 'array', element: schema875 };
const schema877: JsonSchema = { kind: 'array', element: schema876 };
const schema878: JsonSchema = { kind: 'literal', value: 'hc' };
const schema879: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    degreeIndex: { optional: false, schema: schema6 },
    epsilon: { optional: false, schema: schema2 },
    factorCharacters: { optional: false, schema: schema877 },
    factors: { optional: false, schema: schema503 },
    family: { optional: false, schema: schema856 },
    groupCharacters: { optional: false, schema: schema876 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema878 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviPartitions: { optional: false, schema: schema20 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    restrictionWrapperError: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    twistWord: { optional: false, schema: schema82 },
  },
};
const schema880: JsonSchema = { kind: 'literal', value: 'lusztig' };
const schema881: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    blockRoots: { optional: false, schema: schema4 },
    blockSizes: { optional: false, schema: schema3 },
    chain: { optional: false, schema: schema3 },
    degreeIndex: { optional: false, schema: schema6 },
    epsilon: { optional: false, schema: schema2 },
    factorCharacters: { optional: false, schema: schema877 },
    factors: { optional: false, schema: schema503 },
    family: { optional: false, schema: schema856 },
    groupCharacters: { optional: false, schema: schema876 },
    inducedDegrees: { optional: false, schema: schema32 },
    induction: { optional: false, schema: schema45 },
    kind: { optional: false, schema: schema880 },
    leviCoroots: { optional: false, schema: schema4 },
    leviDegrees: { optional: false, schema: schema32 },
    leviFakeDegrees: { optional: false, schema: schema32 },
    leviFrobenius: { optional: false, schema: schema4 },
    leviPartitions: { optional: false, schema: schema20 },
    leviRoots: { optional: false, schema: schema4 },
    leviSimpleRoots: { optional: false, schema: schema3 },
    nativeLeviNames: { optional: false, schema: schema1 },
    parameters: { optional: false, schema: schema3 },
    permutation: { optional: false, schema: schema307 },
    rank: { optional: false, schema: schema2 },
    restriction: { optional: false, schema: schema45 },
    restrictionWrapperError: { optional: false, schema: schema46 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    twistWord: { optional: false, schema: schema3 },
  },
};
const schema882: JsonSchema = { kind: 'union', alternatives: [schema879, schema881] };
const schema883: JsonSchema = { kind: 'array', element: schema882 };
const schema884: JsonSchema = { kind: 'literal', value: 'chevie-unitary-levi-v1' };
const schema885: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema883 },
    coefficientDomain: { optional: false, schema: schema23 },
    conventions: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema24 },
    schema: { optional: false, schema: schema884 },
    source: { optional: false, schema: schema25 },
    sourceFiles: { optional: false, schema: schema312 },
  },
};
const schema886: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema4 },
    characteristic: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema277 },
    columnNames: { optional: false, schema: schema1 },
    cyclotomicModulus: { optional: false, schema: schema1 },
    cyclotomicOrder: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema856 },
    fieldBranch: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema731 },
    green: { optional: false, schema: schema280 },
    greenPartitions: { optional: false, schema: schema4 },
    greenRowNames: { optional: false, schema: schema1 },
    localGreen: { optional: false, schema: schema280 },
    localSystemNames: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema14 },
    localUnipotent: { optional: false, schema: schema280 },
    quotient: { optional: false, schema: schema2 },
    rationalClasses: { optional: false, schema: schema14 },
    simpleCoroots: { optional: false, schema: schema4 },
    simpleRoots: { optional: false, schema: schema4 },
    springerSeries: { optional: false, schema: schema733 },
    unipotent: { optional: false, schema: schema280 },
    unipotentRowNames: { optional: false, schema: schema1 },
  },
};
const schema887: JsonSchema = { kind: 'array', element: schema886 };
const schema888: JsonSchema = { kind: 'literal', value: 'chevie-unitary-values-v1' };
const schema889: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema887 },
    coefficientBasis: { optional: false, schema: schema0 },
    conventions: { optional: false, schema: schema0 },
    fieldSizeRelation: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    polynomialSchema: { optional: false, schema: schema296 },
    polynomialVariable: { optional: false, schema: schema0 },
    schema: { optional: false, schema: schema888 },
    source: { optional: false, schema: schema25 },
    status: { optional: false, schema: schema0 },
  },
};
export const oracleFixtureSchemas: Readonly<Record<keyof OracleFixtureMap, JsonSchema>> = {
  'classical-bc-higher.json': schema26,
  'classical-bc.json': schema31,
  'classical-characteristic-two.json': schema64,
  'classical-class-metadata.json': schema76,
  'classical-d-eight-p2.json': schema92,
  'classical-d.json': schema98,
  'classical-sp.json': schema112,
  'even-twisted-d-higher.json': schema137,
  'even-twisted-d-rank-eight.json': schema149,
  'even-twisted-d-values.json': schema155,
  'f4-bad-class-metadata.json': schema176,
  'f4-bad-green-icc.json': schema190,
  'f4-bad-unipotent-values.json': schema196,
  'f4-class-metadata.json': schema207,
  'f4-green-icc.json': schema216,
  'f4-unipotent.json': schema243,
  'g2-characteristic2.json': schema252,
  'g2-characteristic3.json': schema259,
  'g2-good.json': schema262,
  'gspin-values.json': schema273,
  'half-spin-values.json': schema300,
  'harish-chandra-a.json': schema313,
  'harish-chandra-bc.json': schema330,
  'harish-chandra-d.json': schema347,
  'harish-chandra-triality.json': schema375,
  'harish-chandra-twisted-d.json': schema393,
  'icc-a.json': schema406,
  'icc-bc.json': schema418,
  'icc-d.json': schema434,
  'icc-half-spin-twisted.json': schema448,
  'icc-split-a-center.json': schema461,
  'icc-triality.json': schema470,
  'icc-twisted-d.json': schema480,
  'icc-unitary-a.json': schema497,
  'lusztig-a.json': schema501,
  'lusztig-bc.json': schema510,
  'lusztig-d.json': schema521,
  'lusztig-triality-a2.json': schema531,
  'lusztig-triality.json': schema543,
  'lusztig-twisted-d.json': schema550,
  'odd-isogeny-inventory.json': schema559,
  'odd-orthogonal-classes.json': schema567,
  'products.json': schema606,
  'rank-one-values.json': schema613,
  'ree-f4-characters.json': schema622,
  'ree-f4-class-metadata.json': schema634,
  'ree-f4-green.json': schema643,
  'ree-f4-icc.json': schema653,
  'ree-f4-values.json': schema659,
  'spin-b-class-metadata.json': schema675,
  'spin-b-values.json': schema686,
  'spin-class-records.json': schema693,
  'spin-d-class-metadata.json': schema705,
  'spin-descent.json': schema712,
  'spin-field-contrast.json': schema718,
  'spin-values.json': schema728,
  'split-a-center-values.json': schema737,
  'split-a-class-metadata.json': schema745,
  'split-so-values.json': schema753,
  'triality-values.json': schema768,
  'twisted-d-elliptic.json': schema787,
  'twisted-d-reduction.json': schema794,
  'twisted-d-values.json': schema804,
  'twisted-spin-classes.json': schema814,
  'type-a-higher.json': schema818,
  'type-a.json': schema818,
  'unipotent-characters-a.json': schema823,
  'unipotent-characters-bc.json': schema828,
  'unipotent-characters-d.json': schema835,
  'unipotent-characters-triality.json': schema847,
  'unipotent-characters-twisted-d.json': schema853,
  'unipotent-characters-unitary.json': schema860,
  'unipotent-classes.json': schema865,
  'unitary-class-metadata.json': schema874,
  'unitary-levi.json': schema885,
  'unitary-values.json': schema889,
};

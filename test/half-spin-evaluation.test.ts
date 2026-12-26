import { it,expect } from 'vitest';
import { spinCharacterCatalog,spinClassCatalog, type HalfSpinNonliftingClass,type HalfSpinImageClass,CyclotomicNumber, Rational, q, CyclotomicHalfPolynomial as Poly } from '../src/index.js';

it('induces each unequal pair from its marked diagonal matching',()=>{
  const rows=[...spinCharacterCatalog(8,3).halfSpinRows(3,0)].filter(r=>{
    const p=r.image.parameter;
    return r.image.degree===1456n && p.kind==='paired' && p.symbol[0].join()==='2' && p.symbol[1].join()==='0';
  });
  expect(rows).toHaveLength(2);
  const c=[...spinClassCatalog(8,3).halfSpinClasses(3,0,0)].find((x):x is HalfSpinImageClass=>{
    if(x.volume!==0 || x.point.lift!==1 || x.point.spinor!==1){return false}
    const [b]=x.point.primary;
    return 'eigenvalue' in b && b.eigenvalue===1 && b.partition.join()==='7,1' && b.signs.join()==='1,1';
  })!;
  expect(c).toBeDefined();
  expect(()=>rows[0].value(c)).toThrow(/diagonal cocycle/);
  const common=Poly.of(q.add(1)).scale(new Rational(1,2));
  for(const diagonalCocycle of [0,1] as const){
    const values=rows.map(r=>r.value(c,{diagonalCocycle}));
    expect(values).toEqual([common.add(Poly.of(q.neg())),common]);
  }
},20000);



// Independent regular 4-cycle calculation at q=3. In matched end
// frames the normalized dual point is (61,63,69,7)/80. Its torus
// character is (−1,3,3,5)/2. The target is (1,67,9,43)/80 in the
// contragredient order. Pair with its four rotations and their
// negatives, then apply the split-rank sign ε_G ε_T=−1.
it('pairs the actual weight and coweight lattices in both ends of a regular torus',()=>{
  const rows=spinCharacterCatalog(8,3);
  const classes=spinClassCatalog(8,3);
  const expected=[61,47,69,23].reduce((sum,e)=>{
    const z=CyclotomicNumber.rootOfUnity(80,e);
    return sum.sub(z).sub(z.conjugate());
  }, CyclotomicNumber.of(0));
  for(const quotient of [0,1] as const){
    const characters=[...rows.halfSpinRows(3,quotient)].filter(r=>r.image.parameter.kind==='faithful' && r.family.coordinates[0]?.degree===4 && r.residues[0]===1n);
    const columns=[...classes.halfSpinClasses(3,quotient,1)].filter((c):c is HalfSpinNonliftingClass=>c.volume===1 && c.point.free[0]?.degree===4 && c.point.free[0].phase.equals(new Rational(1,80)));
    expect(characters).toHaveLength(2);
    expect(columns).toHaveLength(2);
    for(const row of characters){
      if(row.family.label.kind!=='extension'){
        throw new Error('A regular stable row extends twice');
      }
      for(const c of columns){
        const value=row.value(c);
        expect(value).toEqual(new Poly([expected.mul(row.family.label.sign*c.point.lift)]));
      }
    }
  }
},30000);

// In GU6 the surviving torus has shape (4,2). The two matching
// orientations give −2 times the prime-to-p order quotient. The
// opposite end misses the torus. Keep q formal after the phase test.
it('checks a faithful connected fork with an unequal decoration',()=>{
  const columns=spinClassCatalog(12,1);
  for(const f of spinCharacterCatalog(12,1).halfSpinFamilies(0,-1)){
    const source=f.sources[0].source;
    if(f.label.kind!=='extension'||source.kind!=='faithful' || source.rows[0].symbol[0].join()!=='1' || f.coordinates.length!==1 || f.coordinates[0].degree!==2 || f.coordinates[0].sign!==1 ||f.coordinates[0].exchanged){continue;}
    let col:HalfSpinNonliftingClass|undefined;
    for(const c of columns.halfSpinFamilies(0,1)){
      if(c.volume===1 && c.orderFourPartition.join()==='1,1,1,1,1,1'){
        col=c.specialize(9);
        break;
      }
    }
    if(!col){throw new Error('no col');}
    let primeToP=q.pow(0);
    for(let i=1;i<=6;i++){
      primeToP=primeToP.mul(q.pow(i).sub((-1)**i));
    }
    const torus=q.pow(4).sub(1).mul(q.pow(2).sub(1));
    expect(f.specialize(9,[2]).value(col)).toEqual(Poly.of(primeToP.divExact(torus)).scale(-2));
    expect(f.specialize(9,[3]).value(col).isZero).toBe(true);
    return;
  }
  throw new Error('no fork');
},45000);

it('evaluates every central image entry without a flag comparison or a diagonal pullback',()=>{
  const rows=spinCharacterCatalog(8,3);
  const classes=spinClassCatalog(8,3);
  const columns=[...classes.halfSpinClasses(3,1,0)].filter((c):c is HalfSpinImageClass=>c.volume===0 && c.classSize===1n);
  expect(columns).toHaveLength(2);
  for(const row of rows.halfSpinRows(3,1)){
    for(const c of columns){
      let scale=1;
      if(c.point.lift===-1){scale=row.image.family.coveringSign;}
      expect(row.value(c)).toEqual(Poly.of(row.family.degree).scale(scale));
    }
  }
},15000);

// A regular degree-six linear torus is its own connected centralizer.
// In negative Frobenius the six-cycle has the same starts on both
// sides of duality. Its two covering classes match the two extensions.
it('agrees on both counts and the degree-square contribution of a regular rank-six torus',()=>{
  const rows=spinCharacterCatalog(12,3);
  const classes=spinClassCatalog(12,3);
  for(const kernel of [0,1] as const){
    const columns=[];
    for(const c of classes.halfSpinFamilies(kernel,1)){
      if(c.volume===1 && c.coordinates.length===1 && c.coordinates[0].degree===6 && c.coordinates[0].sign===1){
        columns.push(c);
      }
      if(columns.length===2){break;}
    }
    expect(columns.map(c=>c.marks.lift)).toEqual([1,-1]);
    const degree=classes.order().numerator.divExact(q.pow(30).mul(q.pow(6).sub(1)));
    const signs=[];
    for(const row of rows.halfSpinFamilies(kernel,-1)){
      const [f]=row.coordinates;
      if(!f || f.degree!==6 || f.sign!==1 || row.label.kind!=='extension'){continue;}
      const c=columns[signs.length];
      expect(c.centralizerOrder.equals(q.pow(6).sub(1))).toBe(true);
      expect(row.multiplicity).toEqual(c.multiplicity);
      expect(row.degree.equals(degree)).toBe(true);
      signs.push(row.label.sign);
      if(signs.length===2){break;}
    }
    expect(signs).toEqual([1,-1]);
  }
},45000);

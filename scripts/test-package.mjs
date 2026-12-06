import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { repository, run, withInstalledPackage } from './package-consumer.mjs';

await withInstalledPackage(async (consumer, pack) => {
  await writeFile(
    join(consumer, 'smoke.mjs'),
    `
import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as core from 'tschevie/coxeter';
import * as data from 'tschevie/rootdata';
import * as values from 'tschevie/unipotent';
assert.equal(api.Coxeter,core.Coxeter);
assert.equal(api.RootDatum,data.RootDatum);
assert.equal(api.greenTable,values.greenTable);
assert.equal(api.unipotentCharacters,values.unipotentCharacters);
assert.equal(api.UnipotentCharacters,values.UnipotentCharacters);
assert.equal(api.iccTable,values.iccTable);
assert.equal(api.ICCTable,values.ICCTable);
assert.equal(api.harishChandraInduction,values.harishChandraInduction);
assert.equal(api.harishChandraRestriction,values.harishChandraRestriction);
assert.equal(api.HarishChandraTable,values.HarishChandraTable);
const hc=values.harishChandraInduction(api.rootdatum('gl',3),[0]);
assert.deepEqual(hc.scalar,[[1n,1n,0n],[0n,1n,1n]]);
assert.deepEqual(hc.apply([0,1]),[0n,1n,1n]);
assert.deepEqual(values.harishChandraRestriction(hc.group,[0]).apply([0,1,0]),[1n,1n]);
assert.equal(hc.levi.rank,hc.group.rank);
assert.equal(hc.parabolicIndex.toString(),'q^2 + q + 1');
assert.equal(api.lusztigInduction,values.lusztigInduction);
assert.equal(api.lusztigRestriction,values.lusztigRestriction);
assert.equal(api.LusztigTable,values.LusztigTable);
const lusztigMap=values.lusztigInduction(api.rootdatum('gl',3),[],[0]);
assert.deepEqual(lusztigMap.scalar,[[-1n,0n,1n]]);
assert.deepEqual(lusztigMap.apply([1]),[-1n,0n,1n]);
assert.deepEqual(values.lusztigRestriction(lusztigMap.group,[],[0]).apply([1,0,0]),[-1n]);
assert.equal(lusztigMap.levi.rank,3);
const unitaryLeviInput=api.rootdatum('u',3);
const unitaryHcMap=values.harishChandraInduction(unitaryLeviInput);
assert.equal(unitaryHcMap.coset,unitaryLeviInput);
assert.deepEqual(unitaryHcMap.scalar,[[1n,0n,1n]]);
assert.equal(unitaryHcMap.parabolicIndex.toString(),'q^3 + 1');
assert.deepEqual(unitaryHcMap.factors,[{blocks:[0,2],size:1,extensionDegree:2},{blocks:[1],size:1,extensionDegree:1,unitary:true}]);
assert.deepEqual(values.lusztigInduction(unitaryLeviInput,[],[0]).scalar,[[-1n,-1n,1n]]);
assert.deepEqual(values.lusztigRestriction(unitaryLeviInput,[],[0]).apply([1,0,0]),[-1n]);
const trialityHCInput=api.rootdatum('3D4');
const trialityHC=values.harishChandraInduction(trialityHCInput,[2]);
assert.deepEqual(trialityHC.scalar,[[0n,1n,1n,0n,1n,0n,1n,0n],[1n,0n,1n,0n,0n,1n,1n,0n]]);
assert.equal(trialityHC.coset,trialityHCInput);
assert.deepEqual(trialityHC.leviCoset.F,trialityHCInput.F);
assert.equal(trialityHC.targetCharacters[3].parameter.cuspidalName,'{}^3D_4[1]');
assert.deepEqual(values.harishChandraRestriction(trialityHCInput,[2]).scalar,trialityHC.columnNames.map((_,j)=>trialityHC.scalar.map(r=>r[j])));
const trialityTorus=values.lusztigInduction(trialityHCInput,[],[0]);
assert.deepEqual(trialityTorus.scalar,[[1n,-1n,0n,0n,1n,-1n,0n,0n]]);
const trialityLeviWeyl=new core.Coxeter(trialityHCInput.W.cartan);
const trialityLongest=trialityLeviWeyl.permtoword(core.longestperm(trialityLeviWeyl));
const trialityNonsplit=values.lusztigInduction(trialityHCInput,[2],[...trialityLongest,2]);
assert.deepEqual(trialityNonsplit.scalar,[[0n,-1n,0n,1n,1n,0n,0n,1n],[1n,0n,0n,-1n,0n,-1n,0n,-1n]]);
assert.equal(trialityNonsplit.coset,trialityHCInput);
assert.equal(trialityNonsplit.levi.rank,trialityHCInput.W.rank);
assert.deepEqual(values.lusztigRestriction(trialityHCInput,[2],[...trialityLongest,2]).scalar,trialityNonsplit.columnNames.map((_,j)=>trialityNonsplit.scalar.map(row=>row[j])));
const twistedDHCInput=api.rootdatum('spin-',8);
const twistedDHC=values.harishChandraInduction(twistedDHCInput,[0,1]);
assert.deepEqual(twistedDHC.apply([0,1]),[1n,2n,1n,0n,2n,1n,2n,0n,1n,0n]);
assert.equal(twistedDHC.classicalRank,2);
assert.equal(twistedDHC.coset,twistedDHCInput);
assert.deepEqual(twistedDHC.leviCoset.F,twistedDHCInput.F);
assert.equal(twistedDHC.sourceCharacters[0].degree.equals(api.q.pow(2)),true);
assert.deepEqual(values.harishChandraRestriction(twistedDHCInput,[0,1]).scalar,twistedDHC.columnNames.map((_,j)=>twistedDHC.scalar.map(row=>row[j])));
const twistedDLusztig=values.lusztigInduction(twistedDHCInput,[0,1],[2,0,1,2]);
assert.deepEqual(twistedDLusztig.apply([0,0,0,1]),[-1n,0n,1n,0n,0n,1n,2n,0n,1n,0n]);
assert.equal(twistedDLusztig.coset,twistedDHCInput);
assert.equal(twistedDLusztig.levi.rank,twistedDHCInput.W.rank);
assert.deepEqual(twistedDLusztig.levi.simpleroots,twistedDHCInput.W.simpleroots.slice(0,2));
assert.deepEqual(values.lusztigRestriction(twistedDHCInput,[0,1],[2,0,1,2]).scalar,twistedDLusztig.columnNames.map((_,j)=>twistedDLusztig.scalar.map(row=>row[j])));
const dHc=values.harishChandraInduction(api.rootdatum('spin',10),[0,1,2,3]);
assert.equal(dHc.classicalRank,4);
assert.equal(dHc.forkOrientation,0);
assert.deepEqual(dHc.classicalRoots,[0,1,2,3]);
const dCusp=dHc.rowNames.findIndex(name=>name.startsWith('D4'));
assert.deepEqual(dHc.columnNames.filter((_,j)=>dHc.scalar[dCusp][j]!==0n),['D4:2','D4:11']);
assert.equal(dHc.levi.rank,5);
assert.deepEqual(values.harishChandraRestriction(dHc.group,[0,1,2,3]).scalar[dHc.columnNames.indexOf('D4:2')],dHc.rowNames.map((_,i)=>BigInt(i===dCusp)));
const dLusztig=values.lusztigInduction(api.rootdatum('spin',8),[],[0,1,2,3]);
assert.deepEqual(dLusztig.columnNames.filter((_,j)=>dLusztig.scalar[0][j]!==0n),['1.111','.1111','11.2','1.3','.4','D4']);
assert.deepEqual(dLusztig.scalar[0].filter(x=>x!==0n),[-1n,1n,1n,-1n,1n,1n]);
assert.equal(dLusztig.levi.rank,4);
assert.deepEqual(values.lusztigRestriction(dLusztig.group,[],[0,1,2,3]).scalar,dLusztig.scalar[0].map(x=>[x]));
const bcLusztig=values.lusztigInduction(api.rootdatum('sp',4),[],[0,1]);
assert.deepEqual(bcLusztig.scalar,[[0n,-1n,1n,1n,0n,1n]]);
assert.deepEqual(values.lusztigRestriction(bcLusztig.group,[],[0,1]).apply([0,0,0,0,0,1]),[1n]);
assert.equal(bcLusztig.classicalRank,0);
assert.deepEqual(bcLusztig.classicalRoots,[]);
assert.deepEqual(bcLusztig.factors,[{blocks:[0,1],size:1,extensionDegree:2,unitary:true}]);
const bcHc=values.harishChandraInduction(data.rootdatum('sp',6),[0,1]);
assert.equal(bcHc.classicalRank,2);
assert.deepEqual(bcHc.classicalRoots,[0,1]);
assert.deepEqual(bcHc.scalar[0],[0n,0n,0n,0n,0n,1n,0n,1n,0n,1n,0n,0n]);
const bcCuspidal=bcHc.rowNames.findIndex(name=>name.startsWith('B2'));
assert.deepEqual(bcHc.columnNames.filter((_,j)=>bcHc.scalar[bcCuspidal][j]!==0n),['B2:2','B2:11']);
assert.deepEqual(bcHc.scalar[bcCuspidal].filter(x=>x!==0n),[1n,1n]);
assert.equal(bcHc.levi.rank,3);


assert.deepEqual(lusztigMap.factors,[{blocks:[0,1],size:1,extensionDegree:2},{blocks:[2],size:1,extensionDegree:1}]);

assert.equal(api.directProduct,data.directProduct);
assert.equal(api.RootDatumProduct,data.RootDatumProduct);
assert.equal(api.ProductUnipotentCharacters,values.ProductUnipotentCharacters);
const productInput=data.directProduct(data.rootdatum('sl',2),data.rootdatum('sl',2));
const productGreen=values.greenTable(productInput,{exact:true,fieldSize:3});
assert.equal(productGreen.uc.productFrobenius,productInput);
assert.equal(productGreen.uc.group,productInput.W);
assert.deepEqual(productGreen.scalar.slice(0,4).map(row=>row[0].toCanonical(1)),[
 [[0,['1']],[2,['2']],[4,['1']]], [[0,['1']],[4,['-1']]],
 [[0,['1']],[4,['-1']]], [[0,['1']],[2,['-2']],[4,['1']]],
]);
assert.equal(productGreen.scalar.length,9);
assert.equal(productGreen.columnNames.length,9);
assert.equal(values.iccTable(productInput,3,{fieldSize:3}).relativeRank,0);
const productCatalog=values.unipotentCharacters(productInput);
assert(productCatalog instanceof values.ProductUnipotentCharacters);
assert.equal(productCatalog.characters[0].parameter.kind,'product');
assert.equal(productCatalog.characters[0].degree.evaluate(3).toBigInt(),9n);
assert.equal(values.unipotentValues(productInput,3).scalar[0][0],9n);

const slClasses=values.unipotentClasses(api.rootdatum('sl',4),3);
assert.equal(slClasses.classes[4].componentGroupOrder,4);
assert.deepEqual(slClasses.rationalClassesAt(3).slice(-2),[[4,0],[4,1]]);
assert.deepEqual(slClasses.rationalClassNamesAt(3).slice(-2),['4(11)','4(2)']);
assert.deepEqual(slClasses.springerSeriesAt(3)[1].localSystems,[[2,0],[4,2]]);
assert.deepEqual(slClasses.closureCovers,[[1],[2],[3],[4],[]]);
const suInput=api.rootdatum('su',6);
const suClasses=values.unipotentClasses(suInput,5);
assert.equal(suClasses.coset,suInput);
assert.equal(suClasses.classes[10].componentGroupOrder,6);
assert.equal(suClasses.springerSeries.length,2);
assert.equal(suClasses.springerSeriesAt(5).length,6);
assert.equal(suClasses.rationalClassesAt(5).length,20);
assert.equal(suClasses.rationalClassesAt(25).length,14);
assert.deepEqual(suClasses.springerSeriesAt(25)[1].localSystems.at(-1),[10,3]);
assert.deepEqual(suClasses.rationalClassesAt(25).slice(-2),[[10,0],[10,1]]);

const spinClasses = values.unipotentClasses(api.rootdatum('spin', 5), 3);
assert.deepEqual(spinClasses.springerSeriesAt(9).map(s => s.relativeRank), [2, 1]);
assert.deepEqual(spinClasses.springerSeries[1].localSystems, [[2, 1], [3, 1]]);
assert.deepEqual(spinClasses.rationalClassesAt(3).slice(-2), [[3, 0], [3, 1]]);
assert.deepEqual(spinClasses.rationalClassNamesAt(9).slice(-2), ['5(1)', '5(z)']);
assert.deepEqual(spinClasses.classes[3].componentCharacterNames, ['so:Id', 'z=-1']);

const spinDClasses = values.unipotentClasses(api.rootdatum('spin-', 10), 3);
const support73 = spinDClasses.classes.findIndex(c => c.name === '73');
assert.deepEqual(spinDClasses.springerSeriesAt(3).filter(s => s.relativeRank === 0).map(s => s.localSystems), [[[support73, 2]], [[support73, 3]]]);
assert.deepEqual(spinDClasses.rationalClassesAt(9).filter(([c]) => c === support73), [[support73, 0], [support73, 2]]);
assert.deepEqual(spinDClasses.classes[support73].componentGroupInvariantFactors, [4]);


const icc=values.iccTable(api.rootdatum('gl',4));
assert(icc instanceof api.ICCTable);
assert.equal(icc.scalar[0][1].toString(),'q^2 + q + 1');
assert.equal(icc.scalar[1][0].isZero,true);
assert.equal(icc.L[0][0].toString(),'1');
assert.equal(icc.specialize(3).scalar[0][1],13n);
const dICC=values.iccTable(api.rootdatum('pso',8));
assert.deepEqual(dICC.columnNames.slice(0,2),['11+','11-']);
const spinDICC=values.iccTable(api.rootdatum('spin',10),2,{fieldSize:5});
assert.equal(spinDICC.scalar[0][1].toString(),'q^3');
assert.equal(values.iccTable(spinDICC.uc,0,{fieldSize:3}).seriesCount,2);
assert.equal(spinDICC.uc.classes.find(c=>c.dimBu===0).componentGroupOrder,4);
const halfDICC=values.iccTable(api.rootdatum('halfspin',8),1);
assert.equal(halfDICC.relativeRank,2);
const evenDICC=values.iccTable(api.unipotentClasses(api.rootdatum('pso',8),2),1);
assert.equal(evenDICC.L[0][0].toString(),'q^8');
const bcICC=values.iccTable(api.rootdatum('sp',4),1);
assert.equal(bcICC.scalar[0][1].toString(),'q');
assert.equal(bcICC.L[1][1].toString(),'q^4 - q^2');
assert.deepEqual(bcICC.localSystems,[[2,0],[3,0]]);
assert.equal(bcICC.specialize(3).L[1][1],72n);
const evenICC=values.iccTable(api.unipotentClasses(api.rootdatum('sp',4),2),1);
assert.equal(evenICC.L[0][0].toString(),'q^2');
assert.equal(evenICC.specialize(2).L[0][0],4n);
const spinICC=values.iccTable(api.rootdatum('spin',9),2);
assert(spinICC.rowNames.includes('531^(z=-1)'));
const cyclicICC=values.iccTable(api.rootdatum('slmod',4,2),1);
assert.equal(cyclicICC.seriesCount,2);
assert.deepEqual(cyclicICC.centralCharacter,[{order:2,exponent:1}]);
assert.deepEqual(cyclicICC.rowNames,['22^(11)','4^(11)']);
assert.deepEqual(cyclicICC.localSystems,[[2,0],[4,0]]);
assert.equal(cyclicICC.scalar[0][1].toString(),'q');
assert.equal(cyclicICC.L[0][0].toString(),'q');
assert.equal(cyclicICC.specialize(5).L[1][1],3000n);
assert.equal(values.iccTable(api.unipotentClasses(api.rootdatum('sl',3),3)).seriesCount,1);
const preservingHalfSpin=api.spets(api.rootdatum('halfspin',8),[0,3,2,1]);
const halfSpinICC=values.iccTable(preservingHalfSpin,1);
assert.equal(halfSpinICC.seriesCount,2);
assert.deepEqual(halfSpinICC.relativeCartan,[[2,-2],[-1,2]]);
assert.deepEqual(halfSpinICC.levi,[1,3]);
assert.deepEqual(halfSpinICC.centralCharacter,[{order:2,exponent:1},{order:2,exponent:1}]);
assert.deepEqual(values.iccTable(preservingHalfSpin).relativeFrobenius,[1,0,2,3]);
assert.equal(halfSpinICC.specialize(9).fieldSize,9n);
const trialityICC=values.iccTable(api.rootdatum('3D4sc'));
assert.deepEqual(trialityICC.relativeFrobenius,[1,3,2,0]);
assert.deepEqual(trialityICC.columnNames,['.4','.1111','.22','11.2','1.3','1.111','1.21']);
assert.equal(trialityICC.omega[0][0].toString(),'q^24');
assert.deepEqual(trialityICC.localSystems.filter(([c])=>c===4),[[4,3]]);
const evenTrialityICC=values.iccTable(api.unipotentClasses(api.rootdatum('3D4'),2),1);
assert.equal(evenTrialityICC.L[0][0].toString(),'q^8');
assert.equal(evenTrialityICC.specialize(2).L[0][0],256n);
const twistedDICC=values.iccTable(api.rootdatum('spin-',10),2,{fieldSize:3});
assert.deepEqual(twistedDICC.localSystems,[[11,2],[12,2]]);
assert.deepEqual(twistedDICC.centralCharacter,[{order:4,exponent:1}]);
assert.equal(twistedDICC.seriesCount,6);
assert.equal(twistedDICC.scalar[0][1].toString(),'q^3');
assert.equal(twistedDICC.specialize(3).L[0][0],19683n);
assert.equal(values.iccTable(twistedDICC.uc,1,{fieldSize:9}).seriesCount,2);
assert.deepEqual(values.iccTable(twistedDICC.uc,0).relativeFrobenius,[1,0,2,3,4]);
assert.throws(()=>twistedDICC.specialize(9),/stable|branch/);
const unitaryICC=values.iccTable(api.rootdatum('su',6),1,{fieldSize:3});
assert.equal(unitaryICC.seriesCount,2);
assert.equal(unitaryICC.fieldBranch,3n);
assert.deepEqual(unitaryICC.relativeFrobenius,[1,0]);
assert.deepEqual(unitaryICC.localSystems,[[3,0],[8,0],[10,3]]);
assert.deepEqual(unitaryICC.rowNames,['222^(11)','42^(11)','6^(-1)']);
assert.equal(unitaryICC.scalar[0][1].toString(),'-q^3 + q^2');
assert.equal(unitaryICC.scalar[0][2].toString(),'q^3');
assert.equal(unitaryICC.specialize(9).scalar[0][1],-648n);
assert.equal(unitaryICC.specialize(9).fieldBranch,3n);
assert.throws(()=>unitaryICC.specialize(5),/branch/);

const characters=values.unipotentCharacters(api.rootdatum('sl',3));
assert.deepEqual(characters.characters.map(c=>c.name),['111','21','3']);
assert.deepEqual(characters.characters.map(c=>c.degree.evaluate(2).toBigInt()),[8n,6n,1n]);
assert.equal(characters.families[1].fourier[0][0].toString(),'1');
const trialityInput=api.rootdatum('3D4sc');
const trialityCharacters=values.unipotentCharacters(trialityInput);
assert.equal(trialityCharacters.coset,trialityInput);
assert.equal(trialityCharacters.group,trialityInput.W);
assert.deepEqual(trialityCharacters.harishChandraSeries.map(s=>s.characterIndices.length),[6,1,1]);
assert.deepEqual(trialityCharacters.almostHarishChandraSeries.map(s=>s.characterIndices.length),[7,1]);
assert.deepEqual(trialityCharacters.characters[7].parameter,{kind:'harishChandra',cuspidalName:'{}^3D_4[-1]',relativeParameter:[1]});
assert.equal(trialityCharacters.characters[7].degree.evaluate(2).toBigInt(),196n);
assert.equal(api.cyclotomicGreenTable,values.cyclotomicGreenTable);
assert.equal(api.cyclotomicUnipotentValues,values.cyclotomicUnipotentValues);
const W=new api.Coxeter('B',3);
assert.equal(W.order,48);
assert.equal(api.allwords(W).length,48);
assert.equal(W.permtoword(api.longestperm(W)).length,9);
assert(api.bruhat(W,W.wordtocoxelm([0]),W.wordtocoxelm([0,1])));
const G=api.rootdatum('gl',3);
assert.equal(G.rank,3);
assert.deepEqual(G.centralCocharacters.basis,[[1,1,1]]);
assert.deepEqual(api.derived_datum(G).rootLattice.quotient.torsion,[3n]);
assert.equal(api.Frobenius(api.rootdatum('3D4'))(0),3);
assert.deepEqual(api.greenTable(api.rootdatum('gl',2),2).scalar,[[3n,1n],[-1n,1n]]);
assert.deepEqual(api.unipotentValues(api.rootdatum('gl',2),3).scalar,[[3n,0n],[1n,1n]]);
const A9=api.unipotentValues(api.rootdatum('pgl',9),2);
assert.equal(A9.scalar.length,30);
assert.equal(A9.scalar[0][0],2n**36n);
assert.equal(A9.cardClass.reduce((s,x)=>s+x,0n),2n**72n);
assert.equal(api.SquareRootLaurentPolynomial,values.SquareRootLaurentPolynomial);
assert.equal(api.QuadraticNumber,values.QuadraticNumber);
const spGreen=values.greenTable(api.rootdatum('sp',4),{squareRoots:true});
assert.deepEqual(spGreen.scalar[5][5].toJSON(),{coefficients:['1'],valuation:1,exponentDenominator:2});
assert.deepEqual(spGreen.specialize(3).scalar[5][3].toJSON(),{a:'0',b:'12',radicand:'3'});
assert.equal(values.greenTable(api.rootdatum('sp',4),9,{squareRoots:true}).scalar[5][5].toBigInt(),3n);
assert.equal(values.unipotentValues(api.rootdatum('sp',4),3).columnNames.length,7);
const sl2=values.greenTable(api.rootdatum('sl',2),{squareRoots:true});
assert.deepEqual(sl2.rowNames,['11','2','cuspidal']);
assert.deepEqual(sl2.columnNames,['11','2(11)','2(2)']);
assert.deepEqual(sl2.specialize(3).scalar[2][1].toJSON(),{a:'0',b:'1',radicand:'3'});
assert.deepEqual(values.unipotentValues(api.rootdatum('sp',2),3).scalar,[[3n,0n,0n],[1n,1n,1n]]);
const sl3 = data.rootdatum('sl', 3);
const sl3Green = values.greenTable(sl3, {exact:true,fieldSize:7});
assert.deepEqual(sl3Green.columnNames, ['111','21','3(1)','3(E3)','3(E3^2)']);
assert.deepEqual(values.unipotentValues(sl3,7).scalar, [[343n,0n,0n,0n,0n],[56n,7n,0n,0n,0n],[1n,1n,1n,1n,1n]]);
assert.equal(sl3Green.uc.group, sl3);
assert.equal(sl3Green.specialize(4).columnNames.length,5);
assert.throws(()=>sl3Green.specialize(2),/branch/);
const quotientA = values.unipotentValues(data.rootdatum('slmod',4,2),5);
assert.deepEqual(quotientA.uc.classes.map((_,c)=>quotientA.classes.filter(([i])=>i===c).length),[1,1,2,1,2]);
const unitaryCharacters = values.unipotentCharacters(data.rootdatum('su',10));
assert.deepEqual(unitaryCharacters.harishChandraSeries.map(s=>s.characterIndices.length),[36,5,1]);
assert.equal(unitaryCharacters.almostHarishChandraSeries[0].relativeRank,9);
assert.equal(unitaryCharacters.characters.find(c=>c.name==='^2A9').frobeniusEigenvalue.order,2);
assert.equal(unitaryCharacters.coset.W,unitaryCharacters.group);
const ree=data.rootdatum('2F4');
assert(ree instanceof api.ReeFrobenius);
assert.equal(ree.groupOrder(2),35942400n);
assert.equal(ree.pullback(2n**201n)[0][3],2n**101n);
const reeCatalog=values.unipotentCharacters(ree);
assert(reeCatalog instanceof api.ExactUnipotentCharacters);
assert.equal(api.ExactUnipotentCharacters,values.ExactUnipotentCharacters);
assert.equal(reeCatalog.frobeniusIsogeny,ree);
assert.equal(reeCatalog.group,ree.W);
assert.equal(reeCatalog.characters.length,21);
assert.equal(reeCatalog.characters[10].degree.evaluate(2).toBigInt(),1n);
assert.deepEqual(reeCatalog.harishChandraSeries.map(s=>s.characterIndices.length),[7,2,2,1,1,1,1,1,1,1,1,1,1]);
assert.equal(new values.ExactUnipotentCharacters(ree).characters,reeCatalog.characters);
assert.throws(()=>new values.ExactUnipotentCharacters(ree.W),/Ree F4/);
const reeClasses=values.unipotentClasses(ree);
assert.equal(reeClasses.frobeniusIsogeny,ree);
assert.equal(reeClasses.characteristic,2);
assert.equal(reeClasses.classes.length,10);
assert.equal(reeClasses.rationalClassNamesAt(8).length,19);
assert.deepEqual(reeClasses.classes[6].componentFrobenius.twistedClassSizes,[4,2,2]);
assert.equal(values.unipotentClasses(ree,2),reeClasses);
assert.deepEqual(reeClasses.springerSeries.map(s=>s.localSystems.length),[11,1,3,1,1,1,1]);
const reeGreen=values.greenTable(reeClasses,{exact:true});
assert.equal(reeGreen.scalar.length,19);
assert.equal(reeGreen.rowSeries.filter(series=>series===0).length,11);
assert.deepEqual(reeGreen.rowSeries,[0,0,0,0,0,0,0,0,0,0,0,1,2,2,2,3,4,5,6]);
assert.equal(reeGreen.columnNames.length,19);
assert.deepEqual(reeGreen.rowWords[0],[]);
assert.equal(reeGreen.rowNames.filter(name=>name==='8a').length,2);
assert.equal(reeGreen.specialize(2).scalar[0][0].toBigInt(),8775n);
assert.deepEqual(reeClasses.springerSeries[2].relativeFrobeniusPullback,[[0,1],[2,0]]);
assert.equal(values.iccTable(reeClasses).seriesCount,7);
const reeICC=values.iccTable(reeClasses,2,{exact:true});
assert.equal(reeICC.uc,reeClasses);
assert.equal(reeICC.relativeRank,2);
assert.deepEqual(reeICC.scalar[2][0].toCanonical(8),[[1,['-1','0','0','0']]]);
assert.equal(reeICC.specialize(8).scalar[2][0].toString(),'(0) + (-2)*sqrt(2)');
assert.throws(()=>values.iccTable(reeClasses,2),/exact/);
const reeActual=values.unipotentValues(reeClasses,{exact:true});
assert.equal(reeActual.scalar.length,21);
assert.deepEqual(reeActual.rowNames,reeCatalog.characters.map(c=>c.name));
const reeActualAtTwo=reeActual.specialize(2);
assert.equal(reeActualAtTwo.scalar[10][17].toBigInt(),-1n);
assert.deepEqual(reeActualAtTwo.scalar[9][17].a.toCanonical(8),['0','0','-16','0']);
assert.deepEqual(reeActualAtTwo.scalar[12][17].a.toCanonical(8),['0','0','16','0']);
assert.throws(()=>values.unipotentValues(reeClasses),/exact/);
assert.throws(()=>data.spets(ree.W,ree.J));
assert.throws(()=>reeClasses.rationalClassNamesAt(4),/Ree F4/);
assert.throws(()=>values.greenTable(reeClasses),/Ree F4/);
const f4Characters=values.unipotentCharacters(new core.Coxeter('F',4));
assert.equal(f4Characters.characters.length,37);
assert.deepEqual(f4Characters.harishChandraSeries.map(s=>s.characterIndices.length),[25,5,1,1,1,1,1,1,1]);
assert.equal(f4Characters.characters[25].parameter.kind,'harishChandraBipartition');
assert.deepEqual(f4Characters.characters[25].parameter.relativeParameter,[[],[1,1]]);
const f4Values=values.unipotentValues(f4Characters.group,5);
assert.deepEqual(f4Values.rowNames,f4Characters.characters.map(c=>c.name));
assert.equal(f4Values.columnNames.length,26);
assert(f4Values.scalar[0].every(x=>x===1n));
for (const [p,order,count,first,second,phase] of [[2,4,35,'F4[I]','F4[-I]','F4_(E4)'],[3,3,28,'F4[E3]','F4[E3^2]','F4_(E3)']]) {
  const uc=values.unipotentClasses(api.rootdatum('F4'),p);
  const table=values.unipotentValues(uc,{exact:true});
  assert.equal(table.scalar.length,37);
  assert.equal(table.columnNames.length,count);
  const column=table.columnNames.indexOf(phase);
  const difference=table.scalar[table.rowNames.indexOf(first)][column].add(table.scalar[table.rowNames.indexOf(second)][column].scale(-1));
  let expected=[[4,['1','2']]];
  if (order===4) {
    expected=[[4,['0','2']]];
  }
  assert.deepEqual(difference.toCanonical(order),expected);
  const numeric=api.unipotentValues(uc.group,p,{exact:true});
  assert(numeric.scalar[0][0] instanceof values.CyclotomicRadicalValue);
  assert(numeric.scalar[0][0].a instanceof values.CyclotomicNumber);
}

const bcCharacters=values.unipotentCharacters(data.rootdatum('sp',4));
assert.deepEqual(bcCharacters.characters.map(c=>c.name),['11.','1.1','.11','2.','.2','B2']);
assert.deepEqual(bcCharacters.harishChandraSeries.map(s=>s.characterIndices.length),[5,1]);
assert.deepEqual(bcCharacters.harishChandraSeries[1].levi,[1,0]);
assert.equal(bcCharacters.characters[5].parameter.kind,'symbol');
assert(bcCharacters.characters[5].parameter.symbol instanceof api.ClassicalSymbol);
assert.equal(bcCharacters.characters[5].fakeDegree.isZero,true);
assert.deepEqual(bcCharacters.characters,values.unipotentCharacters(data.rootdatum('spin',5)).characters);
assert.deepEqual(values.unipotentCharacters(data.rootdatum('pso',13)).harishChandraSeries.map(s=>s.relativeRank),[6,4,0]);
const dCharacters=values.unipotentCharacters(data.rootdatum('halfspin',8));
assert.deepEqual(dCharacters.characters.filter(c=>c.parameter.symbol.degeneracy!==undefined).map(c=>c.name),['11+','11-','2+','2-']);
assert.deepEqual(dCharacters.harishChandraSeries.map(s=>s.characterIndices.length),[13,1]);
assert.equal(dCharacters.characters.at(-1).name,'D4');
assert.equal(dCharacters.characters.at(-1).fakeDegree.isZero,true);
assert.deepEqual(dCharacters.characters,api.unipotentCharacters(data.rootdatum('spin',8)).characters);
const su6=values.greenTable(api.rootdatum('su',6),{exact:true,fieldSize:5});
assert.equal(su6.columnNames.length,20);
assert.equal(su6.scalar.at(-1).at(-1).toCanonical(6)[0][0],5);
assert.equal(values.unipotentValues(api.rootdatum('u',6),2).columnNames.length,11);
assert.equal(values.unipotentValues(api.rootdatum('su',6),2).columnNames.length,15);
assert.equal(api.CyclotomicNumber,values.CyclotomicNumber);
assert.equal(api.CyclotomicHalfPolynomial,values.CyclotomicHalfPolynomial);
const z5 = values.CyclotomicNumber.rootOfUnity(5);
assert.deepEqual(api.CyclotomicNumber.of(1).div(z5.add(1)).toCanonical(5), ['0', '-1', '0', '-1']);
assert.equal(z5.add(2).pow(-3).mul(z5.add(2).pow(3)).toBigInt(), 1n);
assert.deepEqual(
  values.CyclotomicNumber.rootOfUnity(3).div(api.CyclotomicNumber.rootOfUnity(4)).toJSON(),
  { order: 12, coefficients: ['0', '1', '0', '0'] },
);
assert.throws(() => z5.div(new api.CyclotomicNumber(5, [1, 1, 1, 1, 1])), /division by zero/);
assert.throws(() => api.CyclotomicNumber.of(0).pow(-1), /division by zero/);

const BC=api.greenTable(api.rootdatum('psp',4),3);
assert.deepEqual(BC.scalar[0],[10n,4n,160n,16n,1n]);
assert.equal(BC.cardClass.reduce((s,x)=>s+x,0n),3n**8n);
assert.equal(BC.rowBipartitions.length,5);
const BCvalues=values.unipotentValues(api.rootdatum('pso',9));
assert.equal(BCvalues.rowSymbols.length,25);
assert(BCvalues.rowSymbols[0] instanceof api.ClassicalSymbol);
assert.equal(BCvalues.specialize(5).scalar.length,25);
assert.equal(values.greenTable(api.rootdatum('pso',9),5).scalar.length,21);
assert.throws(()=>BCvalues.specialize(4),/characteristic-two class data/);
const D=values.greenTable(api.rootdatum('pso',8),3);
assert.equal(D.scalar.length,13);
assert.equal(D.columnNames.filter(n=>n.endsWith('+')||n.endsWith('-')).length,4);
assert.equal(D.rowDegeneracies.filter(n=>n!==null).length,4);
assert.equal(D.cardClass.reduce((s,x)=>s+x,0n),3n**24n);
const gspinGroup = data.rootdatum('gspin', 8);
assert.equal(gspinGroup.rank, 5);
const gspinValues = values.unipotentValues(gspinGroup, 3);
assert.equal(gspinValues.uc.group, gspinGroup);
assert.deepEqual(gspinValues.scalar, values.unipotentValues(data.rootdatum('so', 8), 3).scalar);
const gspinTwist = data.rootdatum('gspin-', 8);
assert.equal(values.greenTable(gspinTwist).uc.coset, gspinTwist);
assert.deepEqual(values.greenTable(gspinTwist, 3).scalar, values.greenTable(data.rootdatum('so-', 8), 3).scalar);
const Du=values.unipotentValues(api.rootdatum('cso',8));
assert.equal(Du.rowSymbols.length,14);
assert.notEqual(String(Du.rowSymbols[0]),String(Du.rowSymbols[1]));
assert.deepEqual(Du.rowSymbols[0].rows,Du.rowSymbols[1].rows);
assert.equal(Du.rowSymbols[0].degeneracy,0);
assert.equal(Du.rowSymbols[1].degeneracy,1);
assert.throws(()=>Du.specialize(4),/characteristic-two class data/);
const classes2=values.unipotentClasses(api.rootdatum('spin',16),2);
assert.equal(classes2.classes.length,api.unipotentClasses(api.rootdatum('pso',16),2).classes.length);
assert.equal(classes2.springerSeries[1].harishChandraSeries,1);
assert.deepEqual(classes2.springerSeries[1].centralCharacter,[{order:1,exponent:0},{order:1,exponent:0}]);
assert.equal(values.greenTable(classes2).specialize(2).scalar[0][0],12651918776970598125n);
const sp2values=values.unipotentValues(api.rootdatum('sp',4),2);
assert.deepEqual(sp2values.scalar[sp2values.rowSymbols.findIndex(s=>s.defect===3)],[1n,1n,-1n,-1n,1n,-1n]);
const twisted=values.unipotentClasses(api.rootdatum('so-',10),3);
assert.equal(twisted.classes.length,16);assert.equal(twisted.rationalClasses.length,28);
assert.deepEqual(twisted.springerSeries[0].relativeFrobenius,[1,0,2,3,4]);
assert.deepEqual(twisted.classes.find(c=>c.dimBu===0).componentGroupInvariantFactors,[2]);
assert.equal(values.greenTable(twisted).scalar.length,28);
assert.equal(values.unipotentValues(twisted).scalar.length,20);
assert.equal(values.greenTable(api.rootdatum('pso-',8),4).scalar.length,10);
const evenTwisted = values.unipotentValues(api.rootdatum('pso-',8),4);
assert.equal(evenTwisted.scalar.length,10);
const evenCuspidal = evenTwisted.rowNames.indexOf('(1,2,3|0)');
assert.deepEqual(['62(11)','62(2)'].map(name=>evenTwisted.scalar[evenCuspidal][evenTwisted.columnNames.indexOf(name)]),[8n,-8n]);
assert.equal(values.unipotentValues(api.rootdatum('spin-',10),2).scalar.length,20);
const higherEvenTwisted = values.unipotentValues(api.rootdatum('pso-',12),4);
assert.equal(higherEvenTwisted.scalar.length,36);
assert.equal(higherEvenTwisted.columnNames.length,36);
assert.equal(higherEvenTwisted.cardClass.reduce((sum,size)=>sum+size,0n),4n**60n);
const rankSevenTwisted = values.unipotentValues(api.rootdatum('pso-',14),4);
assert.equal(rankSevenTwisted.scalar.length,65);
assert.equal(rankSevenTwisted.columnNames.length,65);
assert.equal(rankSevenTwisted.cardClass.reduce((sum,size)=>sum+size,0n),4n**84n);
const rankEightTwisted = values.unipotentValues(api.rootdatum('pso-',16),4);
assert.equal(rankEightTwisted.scalar.length,110);
assert.equal(rankEightTwisted.columnNames.length,110);
assert.equal(rankEightTwisted.cardClass.reduce((sum,size)=>sum+size,0n),4n**112n);
assert.throws(()=>values.unipotentValues(api.rootdatum('pso-',18),4),/verified in ranks 4 through 8/);
const triality=api.rootdatum('3D4');
assert.equal(values.greenTable(triality,3).scalar.length,7);
const trialityGreen=values.greenTable(triality,2);
assert.deepEqual(trialityGreen.scalar[7],[0n,0n,0n,0n,0n,4n,-4n,0n]);
const trialityValues=values.unipotentValues(triality,2);
assert.equal(trialityValues.scalar[trialityValues.rowNames.indexOf('phi2,1')][5],2n);
assert.equal(trialityValues.scalar[trialityValues.rowNames.indexOf('phi2,1')][6],-2n);
const trialitySc = api.rootdatum('3D4sc');
const trialityScClasses = values.unipotentClasses(trialitySc, 3);
const regularTrialitySc = trialityScClasses.classes.findIndex(c => c.name === '71');
assert.deepEqual(trialityScClasses.classes[regularTrialitySc].componentGroupInvariantFactors, [2, 2]);
assert.equal(trialityScClasses.rationalClassCounts(3)[regularTrialitySc], 1);
assert.deepEqual(values.greenTable(trialitySc, 3).scalar, values.greenTable(triality, 3).scalar);
assert.deepEqual(values.unipotentValues(trialitySc, 3).scalar, values.unipotentValues(triality, 3).scalar);
const spin=values.unipotentClasses(api.rootdatum('spin-',14),3);
assert.deepEqual(spin.classes.find(c=>c.dimBu===0).componentGroupInvariantFactors,[4]);
assert.equal(spin.classes.find(c=>c.dimBu===0).componentGroupIsAbelian,true);
assert.deepEqual(spin.classes.find(c=>c.dimBu===0).componentGroupCenterInvariantFactors,[4]);
assert.equal(spin.rationalClassCounts(3)[spin.classes.findIndex(c=>c.dimBu===0)],4);
assert.equal(spin.rationalClassCounts(9n)[spin.classes.findIndex(c=>c.dimBu===0)],2);
assert.deepEqual(spin.rationalClassNames, spin.rationalClassNamesAt(9n));
assert.equal(spin.springerSeries.length, 2);
assert.equal(spin.springerSeriesAt(3).length, 6);
const spinMinus10 = api.rootdatum('spin-',10);
const spinExact = values.greenTable(spinMinus10,{exact:true,fieldSize:3});
const spinRegular = spinExact.uc.classes.findIndex(c=>c.dimBu===0);
assert.deepEqual(spinExact.uc.classes[spinRegular].componentGroupInvariantFactors,[4]);
assert.equal(spinExact.classes.filter(([c])=>c===spinRegular).length,4);
assert.equal(values.unipotentValues(spinMinus10,{fieldSize:9}).classes.filter(([c])=>c===spinRegular).length,2);
assert.throws(()=>spinExact.specialize(9),/different Spin central-character branch/);
for (const [q,count] of [[3,2],[9,4]]) {
  const table = values.unipotentValues(api.rootdatum('spin',14),{fieldSize:q});
  const regular = table.uc.classes.findIndex(c=>c.dimBu===0);
  assert.equal(table.classes.filter(([c])=>c===regular).length,count);
}
const G2=api.rootdatum('G2');
assert.equal(api.RationalLaurentPolynomial,values.RationalLaurentPolynomial);
assert.equal(api.Cyclotomic3,values.Cyclotomic3);
assert.equal(api.CyclotomicLaurentPolynomial,values.CyclotomicLaurentPolynomial);
assert(api.zeta3.pow(2).add(api.zeta3).add(1).isZero);
const cq=api.CyclotomicLaurentPolynomial.of(api.q);
assert(cq.sub(api.zeta3).mul(cq.sub(api.zeta3.conjugate())).equals(cq.pow(2).add(cq).add(1)));
assert.deepEqual(new api.CyclotomicLaurentPolynomial([new api.Cyclotomic3(-2,-3)]).evaluate(3).toJSON(),{a:'-2',b:'-3'});
assert.deepEqual(api.unipotentValues(G2,7).scalar[2],[5719n,-112n,7n,28n,-14n,14n,0n]);
assert.deepEqual(api.greenTable(G2,7).scalar[6],[0n,0n,0n,49n,-49n,49n,0n]);
const legacyG2=new core.Coxeter('G',2);
assert.deepEqual(values.greentable(legacyG2,7).scalar,api.greenTable(G2,7).scalar);
assert.deepEqual(values.unipotentvalues(values.unipotentclasses(legacyG2,7),49).scalar,api.unipotentValues(G2,49).scalar);
assert.equal(api.unipotentValues(G2).scalar[2][0].evaluate(7).toBigInt(),5719n);
assert.equal(api.greenTable(G2,25).cardClass.reduce((s,x)=>s+x,0n),25n**12n);
assert.equal(api.greenTable(G2).columnNames[4],'G2(a1)_(21)');
assert.deepEqual(api.unipotentValues(G2,5).scalar[2],[1085n,-40n,5n,0n,10n,-10n,0n]);
assert.deepEqual(api.greenTable(G2,5).scalar[6],[0n,0n,0n,-25n,25n,-25n,0n]);
assert.equal(api.greenTable(G2,125).qMod3,2);
assert.equal(api.greenTable(G2,25).qMod3,1);
assert.deepEqual(values.unipotentvalues(legacyG2,{qMod3:2}).specialize(5).scalar,api.unipotentValues(G2,5).scalar);
assert.throws(()=>api.greenTable(G2,{qMod3:2}).specialize(7),/residue branch/);
const p2classes=values.unipotentclasses(legacyG2,2);
assert.equal(p2classes.classes[4].componentGroupOrder,2);
assert.deepEqual(api.greenTable(G2,2).scalar[7],[0n,0n,0n,0n,0n,0n,2n,-2n]);
assert.deepEqual(api.unipotentValues(G2,2).scalar[4],[21n,5n,3n,1n,1n,-1n,1n,-1n]);
assert.deepEqual(values.unipotentvalues(p2classes,{qMod3:1}).specialize(4).scalar,api.unipotentValues(G2,4).scalar);
assert.equal(api.greenTable(G2,2n**41n).cardClass.reduce((s,x)=>s+x,0n),(2n**41n)**12n);
assert.equal(api.greenTable(G2,2).columnNames[7],'G2_(2)');
assert.equal(api.greenTable(G2,2).qMod3,2);
assert.equal(api.greenTable(G2,4).qMod3,1);
const p3classes=values.unipotentclasses(legacyG2,3);
assert.equal(p3classes.classes.length,6);
const p3g=values.cyclotomicGreenTable(p3classes);
assert.equal(p3g.scalar.length,9);
assert.equal(p3g.columnNames[6],'G2_(zeta3)');
assert.deepEqual(p3g.specialize(3).scalar[7][6].toJSON(),{a:'0',b:'3'});
assert.deepEqual(api.cyclotomicUnipotentValues(G2,3).scalar[8][6].toJSON(),{a:'-2',b:'-3'});
assert.deepEqual(api.cyclotomicUnipotentValues(p3classes).specialize(9).scalar,values.cyclotomicUnipotentValues(legacyG2,9).scalar);
assert.equal(p3g.specialize(3n**30n).cardClass.reduce((s,x)=>s+x,0n),(3n**30n)**12n);
assert.throws(()=>api.greenTable(G2,3),/cyclotomicGreenTable/);
assert.throws(()=>api.unipotentValues(p3classes,9),/cyclotomicUnipotentValues/);
assert.throws(()=>p3g.specialize(5),/characteristic/);
await assert.rejects(import('tschevie/dist/index.js'),{code:'ERR_PACKAGE_PATH_NOT_EXPORTED'});
console.log('Installed ESM root and subpath imports passed');
`,
  );
  await writeFile(
    join(consumer, 'smoke.mts'),
    `
import { Coxeter, rootdatum, Rational, type Matrix } from 'tschevie';
import { cartanmat } from 'tschevie/coxeter';
import { RootDatum, type RootDatumCoset } from 'tschevie/rootdata';
import { greenTable, unipotentValues, type SpringerSeries, type CentralCharacterValue, type ValuePolynomial, type ValueTableOptions, type SymbolicValueTable, Cyclotomic3, CyclotomicLaurentPolynomial, zeta3, unipotentClasses, cyclotomicGreenTable, cyclotomicUnipotentValues, type CyclotomicNumericValueTable, type CyclotomicSymbolicValueTable } from 'tschevie/unipotent';

const ree:import('tschevie/rootdata').ReeFrobenius=rootdatum('2F4');
const reePullback:import('tschevie').ReePullbackMatrix=ree.pullback(2n**201n);
const reeInteger:bigint=reePullback[0][3];
const reeCatalog:import('tschevie').ExactUnipotentCharacters=(await import('tschevie/unipotent')).unipotentCharacters(ree);
const reeCharacter:import('tschevie').ExactUnipotentCharacter=reeCatalog.characters[0];
const reeDegree:import('tschevie/unipotent').CyclotomicHalfPolynomial=reeCharacter.degree;
const reeFamily:import('tschevie').ExactUnipotentCharacterFamily=reeCatalog.families[0];
const reeFourier:import('tschevie').CyclotomicNumber=reeFamily.fourier[0][0];
const reeSeries:import('tschevie').ExactUnipotentHarishChandraSeries=reeCatalog.harishChandraSeries[0];
const reeCartan:import('tschevie').CyclotomicNumber=reeSeries.relativeCartan[0][0];
const reeIsogeny:import('tschevie').ReeFrobenius=reeCatalog.frobeniusIsogeny;
const reeCatalogConstructor:import('tschevie').ExactUnipotentCharacters=new (await import('tschevie')).ExactUnipotentCharacters(ree);
// @ts-expect-error Exact catalog polynomials retain cyclotomic coefficients and half-integral powers.
const reeRationalDegree:ValuePolynomial=reeDegree;
// @ts-expect-error Fourier coordinates are exact scalars rather than number approximations.
const reeApproximateFourier:number=reeFourier;
// @ts-expect-error Exact relative Cartan rows are immutable.
reeSeries.relativeCartan[0].push(reeFourier);
// @ts-expect-error The rational catalog constructor accepts ordinary data; Ree uses the exact constructor or factory.
new (await import('tschevie')).UnipotentCharacters(ree);
const reeClasses:import('tschevie/unipotent').UnipotentClasses=unipotentClasses(ree);
const reeComponent:import('tschevie').ComponentFrobenius|undefined=reeClasses.classes[6].componentFrobenius;
const reeExact:import('tschevie').ExactSymbolicValueTable=greenTable(reeClasses,{exact:true});
const reeActual:import('tschevie/unipotent').ExactSymbolicValueTable=unipotentValues(ree,{exact:true});
const reeActualPolynomial:import('tschevie').CyclotomicHalfPolynomial=reeActual.scalar[0][0];
const reeActualNumeric:import('tschevie').ExactNumericValueTable=unipotentValues(ree,2,{exact:true});
const reeActualValue:import('tschevie').CyclotomicRadicalValue=reeActualNumeric.scalar[9][17];
// @ts-expect-error Actual Ree values retain their exact cyclotomic scalar type.
const reeActualInteger:bigint=reeActualValue;

const reeWords:readonly(readonly number[])[]|undefined=reeExact.rowWords;
const reeRowSeries:readonly number[]|undefined=reeExact.rowSeries;
// @ts-expect-error Springer block indices are immutable.
reeRowSeries?.push(0);
const reeRelativePullback:readonly(readonly number[])[]|undefined=reeClasses.springerSeries[2].relativeFrobeniusPullback;
const reeGreenSigns:readonly(1|-1)[]|undefined=reeClasses.springerSeries[0].greenSigns;
const reeScalars:readonly import('tschevie').CentralCharacterValue[]|undefined=reeClasses.springerSeries[2].frobeniusScalars;
// @ts-expect-error Coset words are immutable at the public table boundary.
reeWords?.push([]);
const retainedRee:import('tschevie/rootdata').ReeFrobenius|undefined=reeClasses.frobeniusIsogeny;
const ordinaryReeCoset:RootDatumCoset|undefined=reeClasses.coset;
// @ts-expect-error A Ree isogeny has an integral pullback and a separate type from an ordinary automorphism coset.
const wrongReeCoset:RootDatumCoset=ree;
// @ts-expect-error Pullback entries retain bigint precision.
const wrongReeNumber:number=reeInteger;
// @ts-expect-error Exact pullback rows are immutable.
reePullback[0].push(1n);
const f4Options:import('tschevie').ExactValueTableOptions={exact:true};
const f4Actual:import('tschevie/unipotent').ExactSymbolicValueTable=unipotentValues(unipotentClasses(rootdatum('F4'),2),f4Options);
const f4Polynomial:import('tschevie').CyclotomicHalfPolynomial=f4Actual.scalar[0][0];
const f4Numeric:import('tschevie/unipotent').ExactNumericValueTable=unipotentValues(rootdatum('F4'),2,{exact:true});
const f4Scalar:import('tschevie').CyclotomicRadicalValue=f4Numeric.scalar[0][0];
const f4Legacy:import('tschevie').CyclotomicSymbolicValueTable=cyclotomicUnipotentValues(unipotentClasses(rootdatum('F4'),3));
const f4Rational:SymbolicValueTable=unipotentValues(rootdatum('F4'));
// @ts-expect-error The explicit exact mode retains its cyclotomic polynomial type.
const wrongF4Scalar:ValuePolynomial=f4Polynomial;
// @ts-expect-error Exact actual-value rows are immutable.
f4Numeric.scalar[0].push(f4Scalar);
// @ts-expect-error Select a supported scalar mode for actual values.
unipotentValues(rootdatum('F4'),{exact:true,squareRoots:true});
const spinOptions:import('tschevie/unipotent').ExactValueTableOptions={exact:true,fieldSize:3};
const spinTable:import('tschevie/unipotent').ExactSymbolicValueTable=greenTable(rootdatum('spin-',10),spinOptions);
const spinPolynomial:import('tschevie').CyclotomicHalfPolynomial=spinTable.scalar[0][0];
const spinValues:SymbolicValueTable=unipotentValues(rootdatum('spin-',10),{fieldSize:9});
const spinFinite:bigint=unipotentValues(rootdatum('spin',14),3).scalar[0][0];
const unitaryOptions:import('tschevie/unipotent').ExactValueTableOptions={exact:true,fieldSize:5};
const unitaryTable:import('tschevie/unipotent').ExactSymbolicValueTable=greenTable(rootdatum('su',6),unitaryOptions);
const unitaryEntry:import('tschevie').CyclotomicHalfPolynomial=unitaryTable.scalar[0][0];
const unitaryNumeric:import('tschevie/unipotent').ExactNumericValueTable=greenTable(rootdatum('su',6),5,{exact:true});
const unitaryExactValue:import('tschevie').CyclotomicRadicalValue=unitaryNumeric.scalar[0][0];
const coefficient:import('tschevie').CyclotomicNumber=unitaryExactValue.a;
const cyclotomicQuotient: import('tschevie/unipotent').CyclotomicNumber = coefficient.div(new Rational(2, 3));
const negativePower: import('tschevie').CyclotomicNumber = cyclotomicQuotient.pow(-2);
// @ts-expect-error Divisors must be exact scalars, not strings.
coefficient.div('2/3');
// @ts-expect-error Integer exponents use the safe-number contract.
coefficient.pow(-2n);
const unitaryBranch:bigint|undefined=unitaryTable.fieldBranch;
const characterInput:import('tschevie').UnipotentCharacterInput=rootdatum('su',10);
const unitaryCharacters:import('tschevie').UnipotentCharacters=(await import('tschevie')).unipotentCharacters(characterInput);
const characterCoset:RootDatumCoset|undefined=unitaryCharacters.coset;
const almostSeries:readonly import('tschevie').UnipotentHarishChandraSeries[]=unitaryCharacters.almostHarishChandraSeries;
const relativeAction:readonly number[]|undefined=almostSeries[0].relativeFrobenius;
// @ts-expect-error Relative Frobenius permutations are immutable.
almostSeries[0].relativeFrobenius?.push(0);
const splitAOptions:import('tschevie').ExactValueTableOptions={exact:true,fieldSize:7};
const splitAGreen:import('tschevie/unipotent').ExactSymbolicValueTable=greenTable(rootdatum('sl',3),splitAOptions);
const splitAValue:import('tschevie').CyclotomicHalfPolynomial=splitAGreen.scalar[0][0];
const quotientA:SymbolicValueTable=unipotentValues(rootdatum('slmod',4,2),{fieldSize:5});
const unitaryRational:SymbolicValueTable=unipotentValues(rootdatum('su',6),{fieldSize:2});
// @ts-expect-error The exact scalar mode preserves cyclotomic/radical values.
const wrongExact:bigint=unitaryExactValue;
// @ts-expect-error Select one scalar mode.
greenTable(rootdatum('su',6),{exact:true,squareRoots:true});
const halfOptions:import('tschevie/unipotent').SquareRootValueTableOptions={squareRoots:true};
const halfTable:import('tschevie/unipotent').SquareRootSymbolicValueTable=greenTable(rootdatum('sp',4),halfOptions);
const halfEntry:import('tschevie').SquareRootLaurentPolynomial=halfTable.scalar[0][0];
const halfNumeric:import('tschevie/unipotent').SquareRootNumericValueTable=greenTable(rootdatum('sp',4),3,halfOptions);
const radical:import('tschevie').QuadraticNumber=halfNumeric.scalar[0][0];
const rationalTable:SymbolicValueTable=greenTable(rootdatum('psp',4));
const integral:bigint=unipotentValues(rootdatum('sp',4),3).scalar[0][0];
// @ts-expect-error Explicit radical results cannot be assigned to bigint.
const badIntegral:bigint=radical;
// @ts-expect-error Exact table rows are immutable.
halfNumeric.scalar[0].push(radical);
const iccFactory:typeof import('tschevie').iccTable=(await import('tschevie/unipotent')).iccTable;
const iccClass:typeof import('tschevie').ICCTable=(await import('tschevie/unipotent')).ICCTable;
const iccRecord:import('tschevie').ICCTable=new iccClass(rootdatum('gl',4));
const iccCached:import('tschevie/unipotent').ICCTable=iccFactory(unipotentClasses(rootdatum('pgl',4),3),0);
const iccIndexing:import('tschevie').ICCIndexing=iccCached;
const iccMatrix:import('tschevie/unipotent').ICCPolynomialMatrix=iccRecord.scalar;
const iccPolynomial:ValuePolynomial=iccMatrix[0][1];
const iccNumeric:import('tschevie/unipotent').NumericICCTable=iccRecord.specialize(9n);
const iccNumericMatrix:import('tschevie').ICCNumericMatrix=iccNumeric.omega;
const iccInteger:bigint=iccNumericMatrix[0][0];
const iccLocal:readonly [geometricClass:number,componentCharacter:number]=iccIndexing.localSystems[0];
const iccCoset:RootDatumCoset|undefined=iccIndexing.coset;
const iccSeriesCount:number=iccIndexing.seriesCount;
const iccCentral:readonly import('tschevie').CentralCharacterValue[]=iccIndexing.centralCharacter;
const iccNumericCentral:readonly import('tschevie/unipotent').CentralCharacterValue[]=iccNumeric.centralCharacter;
const iccOptions:import('tschevie/unipotent').ICCTableOptions={fieldSize:3n};
const reeICCOptions:import('tschevie/unipotent').ExactICCTableOptions={exact:true,fieldSize:8};
const reeICC:import('tschevie').ExactSymbolicICCTable=iccFactory(reeClasses,2,reeICCOptions);
const reeICCMatrix:import('tschevie/unipotent').ExactICCPolynomialMatrix=reeICC.scalar;
const reeICCPolynomial:import('tschevie').CyclotomicHalfPolynomial=reeICCMatrix[2][0];
const reeICCNumeric:import('tschevie/unipotent').ExactNumericICCTable=reeICC.specialize(8);
const reeICCNumericMatrix:import('tschevie').ExactICCNumericMatrix=reeICCNumeric.omega;
const reeICCScalar:import('tschevie').CyclotomicRadicalValue=reeICCNumericMatrix[0][0];
// @ts-expect-error The exact ICC mode retains cyclotomic half-powers.
const wrongRationalICC:ValuePolynomial=reeICCPolynomial;
// @ts-expect-error Exact numeric ICC scalars require a checked integer conversion.
const wrongIntegerICC:bigint=reeICCScalar;
// @ts-expect-error Exact ICC matrix rows are immutable.
reeICCNumeric.scalar[0].push(reeICCScalar);

const unitaryICC:import('tschevie').ICCTable=new iccClass(rootdatum('su',6),1,iccOptions);
const unitaryCached=iccFactory(rootdatum('su',6),1,iccOptions);
const iccBranch:bigint|undefined=unitaryICC.fieldBranch;
const iccRelativePhi:readonly number[]|undefined=unitaryCached.relativeFrobenius;
const iccNumericPhi:readonly number[]|undefined=unitaryICC.specialize(9).relativeFrobenius;
// @ts-expect-error Constructor field sizes are exact integers.
iccFactory(rootdatum('su',3),0,{fieldSize:'2'});
// @ts-expect-error The relative Frobenius permutation is immutable.
iccRelativePhi?.push(0);
// @ts-expect-error Field branches retain the bigint representation.
const iccWrongBranch:number=iccBranch;
// @ts-expect-error Central-character values are immutable.
iccCentral[0].exponent=1;
// @ts-expect-error The selected central-character list is immutable.
iccNumeric.centralCharacter.push({order:1,exponent:0});
// @ts-expect-error Polynomial and numeric ICC scalars remain distinct.
const iccBad:bigint=iccPolynomial;
// @ts-expect-error ICC matrix rows are immutable.
iccNumeric.L[0].push(1n);
// @ts-expect-error Local-system pairs are immutable.
iccIndexing.localSystems[0][0]=1;
// @ts-expect-error ICC series indices are numbers.
iccFactory(rootdatum('gl',4),'principal');
const unitaryHcTable:import('tschevie').HarishChandraTable=(await import('tschevie')).harishChandraInduction(rootdatum('u',3));
const unitaryHcFactors:readonly import('tschevie').RationalLeviFactor[]|undefined=unitaryHcTable.factors;
const unitaryFactorMarker:true|undefined=unitaryHcFactors?.[1].unitary;
// @ts-expect-error A unitary marker is a precise optional literal.
const wrongUnitaryFactorMarker:false=unitaryFactorMarker;
// @ts-expect-error Factor metadata stays immutable.
unitaryHcFactors?.[0].blocks.push(0);
const lusztigFactory:typeof import('tschevie/unipotent').lusztigInduction=(await import('tschevie')).lusztigInduction;
const lusztigMap:import('tschevie').LusztigTable=lusztigFactory(rootdatum('gl',3),[],[0]);
const lusztigMatrix:import('tschevie/unipotent').LusztigMatrix=lusztigMap.scalar;
const lusztigCoefficient:bigint=lusztigMatrix[0][0];
const lusztigImage:readonly bigint[]=lusztigMap.apply([1]);
const lusztigCharacter:import('tschevie').LusztigCharacter=lusztigMap.sourceCharacters[0];
const bcLusztigMap=lusztigFactory(rootdatum('sp',6),[0,1],[2,1,0,1,2]);
const classicalLeviRank:number|undefined=bcLusztigMap.classicalRank;
const classicalLeviRoots:readonly number[]|undefined=bcLusztigMap.classicalRoots;
const bcLusztigCharacter:import('tschevie').LusztigCharacter=bcLusztigMap.targetCharacters[0];
if(bcLusztigCharacter.parameter.kind==='symbol') {
 const lusztigSymbol:import('tschevie').ClassicalSymbol=bcLusztigCharacter.parameter.symbol;
 // @ts-expect-error Symbol parameters do not carry partition parts.
 bcLusztigCharacter.parameter.parts;
}
// @ts-expect-error Classical root indices are frozen.
classicalLeviRoots?.push(0);
const lusztigInput:import('tschevie').LusztigInput=lusztigMap.sourceGroup;
const lusztigDirection:import('tschevie').LusztigDirection=lusztigMap.kind;
const lusztigFactor:import('tschevie/unipotent').RationalLeviFactor=lusztigMap.factors[0];
const lusztigIndex:ValuePolynomial=lusztigMap.degreeIndex;
const lusztigFrobenius:RootDatumCoset=lusztigMap.leviCoset;
// @ts-expect-error Signed coefficients remain exact and immutable.
lusztigMatrix[0].push(1n);
// @ts-expect-error Cycle indices preserve the frozen factor convention.
lusztigFactor.blocks.push(0);
// @ts-expect-error Reflection words use integer indices.
lusztigFactory(rootdatum('gl',3),[],['0']);
// @ts-expect-error Virtual-character coefficients require safe integer scalars.
lusztigMap.apply([new Rational(1,2)]);
const dHcMap=(await import('tschevie')).harishChandraInduction(rootdatum('spin',10),[0,1,2,3]);
const dForkOrientation:0|1|undefined=dHcMap.forkOrientation;
// @ts-expect-error Fork orientation is a precise optional literal.
const wrongDFork:2=dForkOrientation;
// @ts-expect-error Classifier metadata is immutable.
dHcMap.forkOrientation=1;
const trialityHCMap=(await import('tschevie')).harishChandraInduction(rootdatum('3D4'),[2]);
const trialityHCCharacter:import('tschevie/unipotent').HarishChandraCharacter=trialityHCMap.targetCharacters[3];
if(trialityHCCharacter.parameter.kind==='harishChandra') {
 const label:string=trialityHCCharacter.parameter.cuspidalName;
 const relative:readonly number[]=trialityHCCharacter.parameter.relativeParameter;
 // @ts-expect-error Actual relative parameters are immutable.
 relative.push(1);
 // @ts-expect-error Exceptional labels are not classical symbol parameters.
 trialityHCCharacter.parameter.symbol;
}
const trialityLusztigMap=(await import('tschevie')).lusztigInduction(rootdatum('3D4'),[],[0]);
const trialityLusztigCharacter:import('tschevie/unipotent').LusztigCharacter=trialityLusztigMap.targetCharacters[3];
if(trialityLusztigCharacter.parameter.kind==='harishChandra') {
 const label:string=trialityLusztigCharacter.parameter.cuspidalName;
 const relative:readonly number[]=trialityLusztigCharacter.parameter.relativeParameter;
 // @ts-expect-error Actual relative parameters are immutable.
 relative.push(1);
 // @ts-expect-error Actual HC labels are not classical symbol parameters.
 trialityLusztigCharacter.parameter.symbol;
}
const twistedDHCMap=(await import('tschevie')).harishChandraInduction(rootdatum('spin-',8),[0,1]);
const twistedDHCCharacter:import('tschevie/unipotent').HarishChandraCharacter=twistedDHCMap.targetCharacters[0];
if(twistedDHCCharacter.parameter.kind==='symbol') {
 const defect:number=twistedDHCCharacter.parameter.symbol.defect;
 // @ts-expect-error Symbol parameters are not partition parameters.
 twistedDHCCharacter.parameter.parts;
}
const hcFactory:typeof import('tschevie/unipotent').harishChandraInduction=(await import('tschevie')).harishChandraInduction;
const hcTableMap:import('tschevie').HarishChandraTable=hcFactory(rootdatum('gl',3),[0]);
const hcMatrix:import('tschevie').HarishChandraMatrix=hcTableMap.scalar;
const hcMultiplicity:bigint=hcMatrix[0][0];
const hcImage:readonly bigint[]=hcTableMap.apply([0,1]);
const hcCharacter:import('tschevie').HarishChandraCharacter=hcTableMap.sourceCharacters[0];
const hcInput:import('tschevie').HarishChandraInput=hcTableMap.sourceGroup;
const hcDirection:import('tschevie').HarishChandraDirection=hcTableMap.kind;
const hcIndex:ValuePolynomial=hcTableMap.parabolicIndex;
const bcHcMap:import('tschevie').HarishChandraTable=hcFactory(rootdatum('sp',6),[0,1]);
const bcHcRank:number|undefined=bcHcMap.classicalRank;
const bcHcRoots:readonly number[]|undefined=bcHcMap.classicalRoots;
// @ts-expect-error Classical Levi roots are immutable.
bcHcRoots?.push(0);
const bcHcCharacter:import('tschevie/unipotent').HarishChandraCharacter=bcHcMap.targetCharacters[0];
if(bcHcCharacter.parameter.kind==='symbol') {
  const hcSymbol:import('tschevie').ClassicalSymbol=bcHcCharacter.parameter.symbol;
  // @ts-expect-error A symbol parameter has beta sets rather than partition parts.
  bcHcCharacter.parameter.parts;
}

// @ts-expect-error Exact multiplicity matrices are immutable.
hcMatrix[0][0]=0n;
// @ts-expect-error Scalar multiplication is exact over integer virtual characters.
hcTableMap.apply([new Rational(1,2),0]);
// @ts-expect-error Standard Levi indices are numeric root indices.
hcFactory(rootdatum('gl',3),['0']);
const characterData= new (await import('tschevie')).UnipotentCharacters(rootdatum('gl',3));
const character:import('tschevie/unipotent').UnipotentCharacter=characterData.characters[0];
const characterDegree:ValuePolynomial=character.degree;
const eigenvalue:import('tschevie/unipotent').RootOfUnity=character.frobeniusEigenvalue;
const parameter:import('tschevie/unipotent').UnipotentCharacterParameter=character.parameter;
if(parameter.kind==='partition') {
  const partition:import('tschevie/unipotent').PartitionCharacterParameter=parameter;
  const parts:readonly number[]=partition.parts;
  // @ts-expect-error Character parameters are immutable.
  partition.parts.push(1);
} else if(parameter.kind==='symbol') {
  const symbolParameter:import('tschevie/unipotent').SymbolCharacterParameter=parameter;
  const normalizedSymbol:import('tschevie').ClassicalSymbol=symbolParameter.symbol;
  const constituent:0|1|undefined=normalizedSymbol.degeneracy;
  // @ts-expect-error Constituent indices are immutable.
  normalizedSymbol.degeneracy=1;
  // @ts-expect-error Symbol parameters have rows rather than partition parts.
  symbolParameter.parts;
} else if(parameter.kind==='harishChandra') {
  const induction:import('tschevie').HarishChandraCharacterParameter=parameter;
  const exportedInduction:import('tschevie/unipotent').HarishChandraCharacterParameter=induction;
  const relativeParameter:readonly number[]=exportedInduction.relativeParameter;
  const cuspidalName:string=induction.cuspidalName;
  // @ts-expect-error Relative Weyl-character parameters are immutable.
  induction.relativeParameter.push(1);
  // @ts-expect-error Harish-Chandra parameters carry a relative label rather than symbol rows.
  induction.symbol;
  // @ts-expect-error Harish-Chandra parameters carry a relative label rather than partition parts.
  induction.parts;
} else if(parameter.kind==='harishChandraBipartition') {
  const bipartitionInduction:import('tschevie').HarishChandraBipartitionCharacterParameter=parameter;
  const exportedBipartition:import('tschevie/unipotent').HarishChandraBipartitionCharacterParameter=bipartitionInduction;
  const relativeBipartition:import('tschevie').Bipartition=exportedBipartition.relativeParameter;
  const positivePartition:readonly number[]=relativeBipartition[0];
  // @ts-expect-error Both relative partition rows are immutable.
  relativeBipartition[0].push(1);
  // @ts-expect-error The relative bipartition is an immutable ordered pair.
  relativeBipartition[1]=[2];
  // @ts-expect-error A relative bipartition preserves its two rows rather than a flat numeric label.
  const flatRelative:readonly number[]=exportedBipartition.relativeParameter;
} else {
  const productParameter:import('tschevie').ProductCharacterParameter=parameter;
  const factors:readonly import('tschevie').UnipotentCharacterParameter[]=productParameter.factors;
  // @ts-expect-error Product parameter factors are immutable.
  factors.push(parameter);
  // @ts-expect-error A product parameter retains separate factor parameters.
  productParameter.parts;
}
const productInput:import('tschevie/rootdata').RootDatumProduct=(await import('tschevie')).directProduct(rootdatum('sl',2),rootdatum('sl',2));
const productCatalog:import('tschevie').ProductUnipotentCharacters=(await import('tschevie')).unipotentCharacters(productInput);
const exactProductDegree:import('tschevie').CyclotomicHalfPolynomial=productCatalog.characters[0].degree;
const productParameter:import('tschevie').ProductCharacterParameter=productCatalog.characters[0].parameter;
const productFactors:readonly import('tschevie/rootdata').RootDatumFactor[]=productInput.factors;
// @ts-expect-error Explicit exact catalog degrees require a checked rational projection.
const rationalProductDegree:ValuePolynomial=exactProductDegree;
// @ts-expect-error Explicit factor lists are immutable.
productFactors.push(rootdatum('sl',2));

const bcCharacter:import('tschevie').UnipotentCharacter<import('tschevie').SymbolCharacterParameter> = {
  ...character,
  parameter:{kind:'symbol',symbol:new (await import('tschevie')).ClassicalSymbol([[0,1],[1]])},
};
const family:import('tschevie/unipotent').UnipotentCharacterFamily=characterData.families[0];
const hc:import('tschevie/unipotent').UnipotentHarishChandraSeries=characterData.harishChandraSeries[0];
const fourier:Rational=family.fourier[0][0];
// @ts-expect-error Fourier blocks are immutable.
family.fourier[0][0]=new Rational(0);
const series: readonly SpringerSeries[] = unipotentClasses(rootdatum('sp',4),2).springerSeries;
const center: readonly CentralCharacterValue[] = series[0].centralCharacter;
const covers: readonly (readonly number[])[] = unipotentClasses(rootdatum('sp',4),2).closureCovers;
// @ts-expect-error Springer metadata is immutable.
series[0].levi.push(0);
const twistedClasses=unipotentClasses(rootdatum('so-',10),3);
const retainedCoset:RootDatumCoset|undefined=twistedClasses.coset;
const rationalPairs:readonly (readonly [number,number])[]=twistedClasses.rationalClasses;
const rationalNames:readonly string[]=twistedClasses.rationalClassNames;
const componentAbelian:boolean|undefined=unipotentClasses(rootdatum('spin',14),3).classes[0].componentGroupIsAbelian;
const componentFactors:readonly number[]|undefined=twistedClasses.classes[0].componentGroupInvariantFactors;
const relativeF:readonly number[]|undefined=twistedClasses.springerSeries[0].relativeFrobenius;
// @ts-expect-error Rational class pairs are immutable.
rationalPairs[0][0]=1;
const classical=unipotentValues(rootdatum('psp',6));
const symbol:import('tschevie/unipotent').ClassicalSymbol|undefined=classical.rowSymbols?.[0];
const pair:import('tschevie/unipotent').Bipartition|undefined=greenTable(rootdatum('psp',6),3).rowBipartitions?.[0];
const D=greenTable(rootdatum('pso',8),3);
const degenerateIndex:0|1|null|undefined=D.rowDegeneracies?.[0];
const degenerateSymbol:0|1|undefined=unipotentValues(rootdatum('pso',8)).rowSymbols?.[0].degeneracy;
const periodic=new (await import('tschevie')).ClassicalSymbol([[1],[1]],1);
// @ts-expect-error The split constituent index is either 0 or 1.
new (await import('tschevie')).ClassicalSymbol([[1],[1]],2);
const W:Coxeter=new Coxeter('A',3);
const standardGSpin:RootDatum=rootdatum('gspin',8);
const twistedGSpin:RootDatumCoset=rootdatum('gspin-',8);
const gspinValues:SymbolicValueTable=unipotentValues(twistedGSpin);
const G:RootDatum=rootdatum('gl',3);
const WF:RootDatumCoset=rootdatum('3D4');
const R:Matrix=G.simpleroots;
const rank:number=G.rank;
const roots:readonly number[]=WF.phi;
const q:Rational=G.weights[0][0];
const numericValue:bigint=greenTable(rootdatum('gl',2),2).scalar[0][0];
const symbolicValue:ValuePolynomial=unipotentValues(rootdatum('gl',2)).scalar[0][0];
const exceptionalValue:ValuePolynomial=unipotentValues(rootdatum('G2')).scalar[2][0];
const exactValue:bigint=exceptionalValue.evaluate(7).toBigInt();
const className:string=greenTable(rootdatum('G2')).columnNames[3];
const branch:ValueTableOptions={qMod3:2};
const negative:SymbolicValueTable=greenTable(rootdatum('G2'),branch);
const residue:1|2|undefined=negative.qMod3;
const negativeValue:bigint=negative.specialize(5).scalar[6][3];
const cyclotomic:Cyclotomic3=zeta3.div(2).add(new Rational(1,3));
const lifted:CyclotomicLaurentPolynomial=CyclotomicLaurentPolynomial.of(symbolicValue);
const exact:Cyclotomic3=lifted.evaluate(3).mul(cyclotomic);
const json:{a:string;b:string}=exact.toJSON();
const p2classes=unipotentClasses(rootdatum('G2'),2);
const p2generic:SymbolicValueTable=greenTable(p2classes,{qMod3:2});
const p2polynomial:ValuePolynomial=unipotentValues(p2classes).scalar[4][6];
const p2value:bigint=unipotentValues(rootdatum('G2'),2).scalar[4][6];
const p2specialized:bigint=p2generic.specialize(8).scalar[7][6];
const p3classes=unipotentClasses(rootdatum('G2'),3);
const p3generic:CyclotomicSymbolicValueTable=cyclotomicGreenTable(p3classes);
const p3table:CyclotomicNumericValueTable=cyclotomicUnipotentValues(rootdatum('G2'),3);
const p3value:Cyclotomic3=p3table.scalar[8][6];
const p3polynomial:CyclotomicLaurentPolynomial=p3generic.scalar[7][6];
const p3size:bigint=p3table.cardClass[6];
const p3specialized:CyclotomicNumericValueTable=p3generic.specialize(9);
// @ts-expect-error Cyclotomic table values require an explicit checked conversion.
const bigintOnly:bigint=p3value;
// @ts-expect-error Cyclotomic symbolic coefficients are not rational polynomials.
const polynomialOnly:ValuePolynomial=p3polynomial;
// @ts-expect-error Cyclotomic values require an explicit checked rational conversion.
const rationalOnly:Rational=cyclotomic;
// @ts-expect-error G2 symbolic branches must be 1 or 2 modulo 3.
greenTable(rootdatum('G2'),{qMod3:0});
cartanmat('B',3);
// @ts-expect-error The public lattice arrays are immutable.
G.simpleroots[0][0]=1;
// @ts-expect-error Split data do not masquerade as Frobenius cosets.
const coset:RootDatumCoset=G;
`,
  );
  console.log(run(process.execPath, [join(consumer, 'smoke.mjs')], { cwd: consumer }).trim());
  run(
    process.execPath,
    [
      join(repository, 'node_modules/typescript/bin/tsc'),
      '--strict',
      '--module',
      'NodeNext',
      '--target',
      'ES2022',
      '--skipLibCheck',
      '--noEmit',
      join(consumer, 'smoke.mts'),
    ],
    { cwd: consumer },
  );
  console.log(
    `Installed TypeScript declarations passed; ${pack.files.length} packed files, ${pack.size} bytes`,
  );
});

import { it,expect } from 'vitest';
import { spinCharacterCatalog,spinClassCatalog } from '../src/index.js';

// The two D3 factors share a lattice. The tori inducing the staircase
// have vanishing ordinary sum on the regular transfer. The order-eight
// multiplicity test gives the signed difference 2 i q³.
it('compares the transported q² regular reference',()=>{
  const classes=spinClassCatalog(12,3);
  for(const c of classes.halfSpinFamilies(0,1)){
    if(c.volume!==1 || c.fixed?.partition.join()!=='5,1'|| c.fixed.signs[0]!==1){continue;}
    const values=[];
    for(const f of spinCharacterCatalog(12,3).halfSpinFamilies(0,-1)){
      const {source}=f.sources[0];
      if(source.kind!=='paired'||source.label.exceptional?.join()!=='3,2,1'||f.label.kind!=='extension'){continue;}
      const row=f.specialize(3);
      const v=row.value(c.specialize(3));
      values.push(v.toCanonical(4));
      if(values.length===4){break;}
    }
    expect(values).toEqual([1,-1,-1,1].map(sign=>[[6,['0',String(sign)]]]));
    return;
  }
  throw new Error('Missing transferred regular class');
},15000);

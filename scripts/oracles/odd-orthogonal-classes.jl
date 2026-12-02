# MIT Chevie.jl Ucl.jl, Symbols.jl and tbl/weylbc.jl / tbl/weyld.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Twisted type D: tbl/weyl2d.jl, (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
metadata_definitions_only=false
function odd_record(family,n,p;field=1)
  W=rootdatum(family,n);G=W isa Spets ? Group(W) : W
  uc=UnipotentClasses(W,p;q=field);r=meta_record(family,n,p;field)
  r["simpleRoots"]=simpleroots(G);r["simpleCoroots"]=simplecoroots(G)
  if W isa Spets
    r["frobenius"]=Int.(W.F)
    for (out,s) in zip(r["springerSeries"],uc.springerseries)
      out["relativeFrobenius"]=[i^s[:relgroup].phi-1 for i in 1:semisimplerank(s[:relgroup])]
    end
  end
  for (out,c) in zip(r["classes"],uc.classes)
    out["componentGroupInvariantFactors"]=isabelian(c.Au) ? Int.(abelian_invariants(c.Au)) : nothing
    out["componentCharacterTable"]=string.(CharTable(c.Au).irr)
    out["componentElementOrders"]=[collect(x) for x in tally(sort(order.(elements(c.Au))))]
  end
  r["rationalClasses"]=[[i-1,j-1] for (i,c) in enumerate(uc.classes) for j in 1:nconjugacy_classes(get(c.prop,:AuF,c.Au))]
  r["rationalClassNames"]=[order(c.Au)==1 ? c.name : c.name*"("*label*")" for c in uc.classes for label in CharTable(get(c.prop,:AuF,c.Au)).classnames]
  r
end
println("TSCHEVIE_ODD_ORTHOGONAL_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-odd-orthogonal-classes-v1\"}")
for n in [8,10,12,16],f in [:so,Symbol("so-"),Symbol("pso-")],p in [0,3,5]
  println("TSCHEVIE_ODD_ORTHOGONAL "*meta_json(odd_record(f,n,p)));flush(stdout)
end
for n in [5,9,13],f in [:so,:pso]
  println("TSCHEVIE_ODD_ORTHOGONAL "*meta_json(odd_record(f,n,3)));flush(stdout)
end
for n in [4,6,12],f in [:sp,:psp,:csp]
  println("TSCHEVIE_ODD_ORTHOGONAL "*meta_json(odd_record(f,n,3)));flush(stdout)
end
for q in [3,9]
  println("TSCHEVIE_ODD_ORTHOGONAL "*meta_json(odd_record(Symbol("so-"),10,3;field=q)));flush(stdout)
end
for n in [8,10]
  println("TSCHEVIE_ODD_ORTHOGONAL "*meta_json(odd_record(Symbol("gpin-"),n,3)));flush(stdout)
end
# These are an oracle inventory, not an assertion of correctness or API parity.
for (f,n) in [(:spin,7),(:spin,9),(:spin,13),(:spin,8),(:spin,10),(:spin,12),(:spin,16),(:halfspin,8),(:halfspin,12),(:halfspin,16)]
  try
    println("TSCHEVIE_ODD_ISOGENY_INVENTORY "*meta_json(odd_record(f,n,3)))
  catch err
    println("TSCHEVIE_ODD_ISOGENY_INVENTORY "*meta_json(Dict("family"=>string(f),"dimension"=>n,"characteristic"=>3,"error"=>sprint(showerror,err))))
  end
  flush(stdout)
end

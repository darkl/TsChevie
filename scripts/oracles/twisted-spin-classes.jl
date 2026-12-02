# Exact reference contrast for a pending API branch, not an implementation table.
# MIT Chevie.jl src/Ucl.jl and src/tbl/weyld.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
metadata_definitions_only=false
println("TSCHEVIE_SPIN_CONTRAST_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-twisted-spin-class-contrast-v1\"}")
for field in [3,9]
  W=rootdatum(Symbol("spin-"),10);uc=UnipotentClasses(W,3;q=field)
  record=meta_record(Symbol("spin-"),10,3;field)
  record["frobeniusSimpleRoots"]=[i^W.phi-1 for i in 1:semisimplerank(W)]
  record["relativeFrobeniusSimpleRoots"]=[
    [j^s[:relgroup].phi-1 for j in 1:semisimplerank(s[:relgroup])] for s in uc.springerseries]
  record["rationalClasses"]=reduce(vcat,map(enumerate(uc.classes)) do (i,c)
    Au=get(c.prop,:AuF,c.Au)
    [Dict("geometricClass"=>i-1,"componentClass"=>j-1,
      "componentLabel"=>label,"label"=>Chevie.Ucl.nameclass(c;class=j))
      for (j,label) in enumerate(CharTable(Au).classnames)]
  end)
  println("TSCHEVIE_SPIN_CONTRAST "*meta_json(record));flush(stdout)
end

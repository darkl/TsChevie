# Rank-one value conventions from MIT Chevie.jl Ucl.jl and weyla/weylbc data.
# Copyright (c) 2025 Jean Michel and contributors.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012; see LICENSES/Chevie.jl.txt.
sp_values_definitions_only=true
include(joinpath(@__DIR__,"classical-sp.jl"))
sp_values_definitions_only=false

function rank_one_record(family,p)
  W=rootdatum(family,2);uc=UnipotentClasses(W,p);v=Mvp(:v)
  g=GreenTable(uc;q=v^2,classes=true);u=UnipotentValues(uc;q=v^2,classes=true)
  gl=GreenTable(uc;q=v^2,classes=false);ul=UnipotentValues(uc;q=v^2,classes=false)
  partitions=[Int.(last(only(parameter))) for parameter in UnipotentCharacters(W).charParams]
  green_partitions=vcat(map(g.relgroups) do group
    if semisimplerank(group)==0
      return [Int[]]
    end
    [Int.(only(parameter)) for parameter in classinfo(group).classparams]
  end...)
  green_names=map(green_partitions) do parameter
    if isempty(parameter)
      return "cuspidal"
    end
    join(parameter)
  end
  classes=map(uc.classes) do c
    Dict("partition"=>sort(c.parameter;rev=true),"name"=>c.name,
      "dimension"=>2*(nref(W)-c.dimBu),"dimBu"=>c.dimBu,
      "componentGroupOrder"=>Int(order(c.Au)),
      "componentClassNames"=>classnames(c.Au),"componentCharacterNames"=>charnames(c.Au),
      "componentCharacters"=>Int.(CharTable(c.Au).irr))
  end
  column_names=map(g.classes) do (c,a)
    if length(uc.classes[c].Au)==1
      return uc.classes[c].name
    end
    uc.classes[c].name*"("*classnames(uc.classes[c].Au)[a]*")"
  end
  local_names=[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[a]*")" for (c,a) in gl.locsys]
  specializations=map(filter(x->p==0 || x[1]==p,[(3,1),(5,1),(3,2),(5,2),(3,3),(5,3)])) do (prime,f)
    Q=big(prime)^f;field=UnipotentClasses(W,p;q=Q)
    gq=GreenTable(field;q=Q,classes=true);uq=UnipotentValues(field;q=Q,classes=true)
    gq.classes==g.classes || error("Field branch changed rank-one rational-class order")
    Dict("fieldSize"=>string(Q),"characteristic"=>prime,"frobeniusPower"=>f,
      "green"=>sp_numeric_matrix(g.scalar,gq.scalar,Q,prime,f),
      "unipotent"=>sp_numeric_matrix(u.scalar,uq.scalar,Q,prime,f),
      "classSizes"=>string.(BigInt.(gq.cardClass)))
  end
  Dict("family"=>string(family),"dimension"=>2,"characteristic"=>p,
    "rootRank"=>Chevie.rank(W),"simpleRoots"=>simpleroots(W),"simpleCoroots"=>simplecoroots(W),
    "geometricClasses"=>classes,"rationalClasses"=>[x.-1 for x in g.classes],
    "columnNames"=>column_names,"localSystems"=>[x.-1 for x in gl.locsys],"localSystemNames"=>local_names,
    "greenRowNames"=>green_names,"greenPartitions"=>green_partitions,
    "unipotentRowNames"=>charnames(UnipotentCharacters(W)),"unipotentPartitions"=>partitions,
    "sourceGreenClassNames"=>classnames.(g.relgroups),
    "green"=>fixture_polynomial.(g.scalar),"unipotent"=>fixture_polynomial.(u.scalar),
    "localGreen"=>fixture_polynomial.(gl.scalar),"localUnipotent"=>fixture_polynomial.(ul.scalar),
    "classSizes"=>fixture_polynomial.(g.cardClass),"specializations"=>specializations)
end

println("TSCHEVIE_RANK_ONE_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-rank-one-values-v1\"}")
for family in [:sp,:sl,:psp,:pgl,:csp,:gl],p in [0,3,5]
  println("TSCHEVIE_RANK_ONE "*meta_json(rank_one_record(family,p)));flush(stdout)
end

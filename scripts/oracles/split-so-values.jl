# Exact split SO tables from MIT Chevie.jl Ucl.jl and tbl/weyld.jl.
# Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
spin_values_definitions_only=true
include(joinpath(@__DIR__,"spin-values.jl"))
spin_values_definitions_only=false

function split_so_record(n,p)
  W=spets(rootdatum("so",n));G=Group(W);r=div(n,2)
  Q=p==0 ? 3 : p
  uc=UnipotentClasses(W,p;q=Q);v=Mvp(:v)
  g=GreenTable(uc;q=v^2,classes=true);u=UnipotentValues(uc;q=v^2,classes=true)
  gl=GreenTable(uc;q=v^2,classes=false);ul=UnipotentValues(uc;q=v^2,classes=false)
  g.classes==u.classes || error("Rational column order differs")
  gl.locsys==ul.locsys || error("Local-system column order differs")
  locals=[[c,chi] for (c,cl) in enumerate(uc.classes) for chi in 1:nconjugacy_classes(cl.Au)]
  localColumns=[findfirst(==(pair),gl.locsys) for pair in locals]
  any(isnothing,localColumns) && error("Missing local system")
  series=Dict[];greenNames=String[];bipartitions=Any[];degeneracies=Any[]
  for (i,s) in enumerate(uc.springerseries)
    m=semisimplerank(s[:relgroup]);params=Any[];degs=Any[]
    if i==1
      for p in classinfo(s[:relgroup]).classparams
        pair=only(p)
        if length(pair)==3
          push!(params,pair[1:2]);push!(degs,pair[3])
        else
          push!(params,pair);push!(degs,nothing)
        end
      end
    else
      params=sp_signed_parameters(s[:relgroup]);degs=fill(nothing,length(params))
    end
    prefix=i==1 ? "D"*string(r) : "B"*string(m)
    names=map(params,degs) do pair,deg
      name=prefix*":"*join(pair[1],",")*"|"*join(pair[2],",")
      if deg!==nothing name*="#"*string(deg) end
      name
    end
    append!(greenNames,names);append!(bipartitions,params);append!(degeneracies,degs)
    push!(series,Dict("relativeRank"=>m,"levi"=>s[:levi].-1,"phase"=>spin_phase_name(first(s[:Z])),
      "hc"=>get(s,:hc,i==1 ? 1 : 0),"localSystems"=>[x.-1 for x in s[:locsys]],"rowNames"=>names))
  end
  adjW=spets(rootdatum("pso",n));adj=UnipotentClasses(adjW,p;q=Q)
  ag=GreenTable(adj;q=v^2,classes=true);au=UnipotentValues(adj;q=v^2,classes=true)
  lifts=Dict{Tuple{Int,Int},Int}();adjRows=Int[]
  for s in adj.springerseries
    m=semisimplerank(s[:relgroup])
    j=findfirst(s->semisimplerank(s[:relgroup])==m && first(s[:Z])==1,uc.springerseries)
    j===nothing && error("Missing adjoint Springer lift")
    for (ap,sp) in zip(s[:locsys],uc.springerseries[j][:locsys])
      ap[1]==sp[1] || error("Adjoint support order differs")
      lifts[Tuple(ap)]=sp[2]
    end
    rowStart=1+sum(length(s["rowNames"]) for s in series[1:j-1];init=0)
    append!(adjRows,rowStart:rowStart+length(series[j]["rowNames"])-1)
  end
  fusion=map(g.classes) do (c,a)
    source=CharTable(uc.classes[c].Au).irr;target=CharTable(adj.classes[c].Au).irr
    b=findfirst(b->all(target[chi,b]==source[lifts[(c,chi)],a] for chi in axes(target,1)),axes(target,2))
    b===nothing && error("Missing adjoint class fusion")
    findfirst(==([c,b]),ag.classes)
  end
  g.scalar[adjRows,:]==ag.scalar[:,fusion] || error("Adjoint Green inflation failed")
  u.scalar==au.scalar[:,fusion] || error("Adjoint unipotent inflation failed")
  ordinary=dlCharTable(W)
  ordinary*u.scalar==g.scalar[axes(ordinary,1),:] || error("Ordinary Green recomposition failed")
  symbols,symbolDegeneracies,unipotentNames=spin_symbols(W)
  classes=map(uc.classes) do c
    irr=CharTable(c.Au).irr;count=size(irr,1)
    Dict("name"=>c.name,"partition"=>sort(c.parameter;rev=true),"dimBu"=>c.dimBu,
      "componentOrder"=>Int(order(c.Au)),"componentClassNames"=>classnames(c.Au),
      "componentCharacterNames"=>charnames(c.Au),"componentCharacters"=>spin_coordinates.(irr),
      "componentClassSizes"=>Int.(classinfo(c.Au).classes),"activeCharacters"=>collect(0:count-1),
      "retainedClasses"=>collect(0:count-1),"weights"=>fixture_fraction.(classinfo(c.Au).classes.//order(c.Au)))
  end
  regular=findfirst(c->c.dimBu==0,uc.classes)
  rationalNames=[uc.classes[c].name*(order(uc.classes[c].Au)==1 ? "" : "("*classnames(uc.classes[c].Au)[a]*")") for (c,a) in g.classes]
  adjointNames=[adj.classes[c].name*(order(adj.classes[c].Au)==1 ? "" : "("*classnames(adj.classes[c].Au)[a]*")") for (c,a) in ag.classes]
  fields=p==5 ? [(5,1),(5,2)] : [(3,1),(3,2)]
  if p==0 push!(fields,(5,1)) end
  specializations=map(fields) do (prime,f)
    Q=big(prime)^f;field=UnipotentClasses(W,p;q=Q)
    gq=GreenTable(field;q=Q,classes=true);uq=UnipotentValues(field;q=Q,classes=true)
    gq.classes==g.classes || error("Field branch changed")
    sp_numeric_matrix(g.scalar,gq.scalar,Q,prime,f)
    sp_numeric_matrix(u.scalar,uq.scalar,Q,prime,f)
    Dict("fieldSize"=>string(Q),"classSizes"=>string.(BigInt.(gq.cardClass)))
  end
  Dict("family"=>"so","dimension"=>n,"rank"=>r,"characteristic"=>p,
    "simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),"frobenius"=>Int.(W.F),
    "geometricClasses"=>classes,"springerSeries"=>series,"regularClass"=>regular-1,
    "rationalClasses"=>[x.-1 for x in g.classes],"columnNames"=>rationalNames,
    "localSystems"=>[x.-1 for x in locals],
    "localSystemNames"=>[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[chi]*")" for (c,chi) in locals],
    "greenRowNames"=>greenNames,"rowBipartitions"=>bipartitions,"rowDegeneracies"=>degeneracies,
    "unipotentRowNames"=>unipotentNames,"unipotentSymbols"=>symbols,"symbolDegeneracies"=>symbolDegeneracies,
    "green"=>spin_polynomial.(g.scalar),"unipotent"=>spin_polynomial.(u.scalar),
    "localGreen"=>spin_polynomial.(gl.scalar[:,localColumns]),"localUnipotent"=>spin_polynomial.(ul.scalar[:,localColumns]),
    "classSizes"=>spin_polynomial.(g.cardClass),"specializations"=>specializations,
    "ordinaryDecomposition"=>fixture_fraction.(ordinary),"adjointGreenRows"=>adjRows.-1,
    "adjointFusion"=>fusion.-1,"adjointColumnNames"=>adjointNames)
end

function split_so_export(io=stdout)
  println(io,"TSCHEVIE_SPLIT_SO_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-split-so-values-v1\"}");flush(io)
  for (n,p) in [(8,0),(10,0),(12,0),(16,0),(8,3),(8,5)]
    println(io,"TSCHEVIE_SPLIT_SO "*meta_json(split_so_record(n,p)));flush(io)
    if io!==stdout println("SPLIT_SO_EXPORT dimension=",n," p=",p);flush(stdout) end
    GC.gc()
  end
end
if !isdefined(Main,:split_so_definitions_only) || !split_so_definitions_only
  split_so_export()
end

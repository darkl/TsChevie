# Exact odd-characteristic Spin B inputs from MIT Chevie.jl Ucl.jl/weylbc.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Lusztig, Character sheaves on disconnected groups, II, Sections 14.1-14.5.
spin_values_definitions_only=true
include(joinpath(@__DIR__,"spin-values.jl"))
spin_values_definitions_only=false

function spin_b_components(so)
  map(so.classes) do cl
    irr=CharTable(cl.Au).irr
    s=size(irr,1)
    odd=filter(isodd,cl.parameter)
    covered=length(unique(odd))==length(odd)
    points=Int[];names=String[];sizes=Int[]
    for point in 1:s
      if covered && point==1
        append!(points,[point,point]);append!(names,["1","z"]);append!(sizes,[1,1])
      else
        push!(points,point)
        push!(names,covered ? "lift("*classnames(cl.Au)[point]*")" : classnames(cl.Au)[point])
        push!(sizes,covered ? 2 : 1)
      end
    end
    chars=irr[:,points]
    charNames=charnames(cl.Au)
    if covered
      degree=2^div(length(odd)-1,2)
      chars=vcat(chars,transpose([point==1 ? degree*(-1)^(j-1) : 0 for (j,point) in enumerate(points)]))
      charNames=vcat("so:".*charNames,["z=-1"])
    end
    order=covered ? 2s : s
    weights=sizes.//order
    chars*Diagonal(weights)*transpose(chars)==Matrix{Int}(I,size(chars,1),size(chars,1)) || error("Spin B component orthogonality failed")
    Dict("covered"=>covered,"order"=>order,"soOrder"=>s,"points"=>points,
      "classNames"=>names,"classSizes"=>sizes,"characterNames"=>charNames,
      "characters"=>chars,"weights"=>weights)
  end
end

function spin_b_value_record(n,p,Q)
  r=div(n,2)
  W=spets(rootdatum("spin",n));G=Group(W)
  uc=UnipotentClasses(W,p;q=Q)
  so=UnipotentClasses(spets(rootdatum("so",n)),p;q=Q)
  [c.name for c in uc.classes]==[c.name for c in so.classes] || error("Spin/SO support order differs")
  models=spin_b_components(so)
  v=Mvp(:v)
  gl=GreenTable(uc;q=v^2,classes=false);ul=UnipotentValues(uc;q=v^2,classes=false)
  gl.locsys==ul.locsys || error("Local column orders differ")
  sourceMap=Dict{Tuple{Int,Int},Tuple{Int,Int}}()
  soRanks=[semisimplerank(s[:relgroup]) for s in so.springerseries]
  series=Dict[];greenNames=String[];bipartitions=Any[]
  for s in uc.springerseries
    m=semisimplerank(s[:relgroup]);faithful=only(s[:Z])==-1
    mapped=Vector{Int}[]
    if faithful
      mapped=[[c,models[c]["soOrder"]+1] for (c,chi) in s[:locsys]]
    else
      j=findfirst(==(m),soRanks)
      j===nothing && error("Missing SO Springer series")
      mapped=so.springerseries[j][:locsys]
      first.(mapped)==first.(s[:locsys]) || error("SO/Spin support correspondence differs")
    end
    for (source,target) in zip(s[:locsys],mapped)
      sourceMap[Tuple(source)]=Tuple(target)
    end
    params=sp_signed_parameters(s[:relgroup])
    prefix=(faithful ? "spin[-1]:" : "")*"B"*string(m)
    names=[prefix*":"*join(pair[1],",")*"|"*join(pair[2],",") for pair in params]
    append!(greenNames,names);append!(bipartitions,params)
    push!(series,Dict("relativeRank"=>m,"levi"=>s[:levi].-1,"faithful"=>faithful,
      "phase"=>faithful ? "-1" : "1","localSystems"=>[pair.-1 for pair in mapped],"rowNames"=>names))
  end
  locals=Tuple{Int,Int}[(c,chi) for (c,model) in enumerate(models) for chi in axes(model["characters"],1)]
  sourceColumns=[findfirst(pair->sourceMap[Tuple(pair)]==target,gl.locsys) for target in locals]
  any(isnothing,sourceColumns) && error("Incomplete local-system matching")
  localGreen=gl.scalar[:,sourceColumns];localUnipotent=ul.scalar[:,sourceColumns]
  rational=Tuple{Int,Int}[(c,a) for (c,model) in enumerate(models) for a in eachindex(model["points"])]
  expand(values)=[sum(values[i,k]*models[c]["characters"][chi,a] for (k,(support,chi)) in enumerate(locals) if support==c)
    for i in axes(values,1),(c,a) in rational]
  green=expand(localGreen);unipotent=expand(localUnipotent)
  sg=GreenTable(so;q=v^2,classes=true);su=UnipotentValues(so;q=v^2,classes=true)
  fusion=[findfirst(==([c,models[c]["points"][a]]),sg.classes) for (c,a) in rational]
  unipotent==su.scalar[:,fusion] || error("SO unipotent descent failed")
  green[axes(sg.scalar,1),:]==sg.scalar[:,fusion] || error("SO Green descent failed")
  ordinary=dlCharTable(W)
  ordinary*unipotent==green[axes(ordinary,1),:] || error("Ordinary Green recomposition failed")
  sizes=map(enumerate(rational)) do (j,(c,a))
    size=sg.cardClass[fusion[j]]
    if models[c]["covered"] size*=models[c]["classSizes"][a]//2 end
    size
  end
  # A(regular)=Z(Spin)=C2, fixed by every odd-field Frobenius. Its Green
  # block is the central character times q^(cuspidal Levi rank/2).
  regular=findfirst(c->c.dimBu==0,so.classes)
  regularColumns=findall(pair->pair[1]==regular,rational)
  length(regularColumns)==2 || error("Regular C2 descent failed")
  firstRow=1
  for s in series
    support=findfirst(pair->pair[1]==regular-1,s["localSystems"])
    for i in firstRow:firstRow+length(s["rowNames"])-1,j in regularColumns
      expected=zero(v)
      if support!==nothing
        chi=s["localSystems"][support][2]+1
        expected=v^length(s["levi"])*models[regular]["characters"][chi,rational[j][2]]
      end
      green[i,j]==expected || error("Independent regular Green formula failed")
    end
    firstRow+=length(s["rowNames"])
  end
  # Literal source class tables must agree after matching their entire component
  # character columns. D8 and Q8 have the same ordinary character table; raw
  # element orders below preserve that separate geometric diagnostic.
  sourceGreen=GreenTable(uc;q=v^2,classes=true)
  sourceUnipotent=UnipotentValues(uc;q=v^2,classes=true)
  sourceFusion=map(rational) do (c,a)
    source=CharTable(uc.classes[c].Au).irr;target=models[c]["characters"]
    columns=findall(j->all(source[chi,j]==target[sourceMap[(c,chi)][2],a] for chi in axes(source,1)),axes(source,2))
    length(columns)==1 || error("Ambiguous source component-column alignment")
    j=findfirst(==([c,only(columns)]),sourceGreen.classes)
    j===nothing && error("Missing source rational class")
    j
  end
  green==sourceGreen.scalar[:,sourceFusion] || error("Full source Green parity failed")
  unipotent==sourceUnipotent.scalar[:,sourceFusion] || error("Full source unipotent parity failed")
  sizes==sourceGreen.cardClass[sourceFusion] || error("Full source class-size parity failed")
  # Field size affects specialization, not the stable B component basis.
  fieldChecks=Int[]
  if p==0 && r in [2,4,7]
    other=UnipotentClasses(W,p;q=9)
    GreenTable(other;q=v^2,classes=false).scalar==gl.scalar || error("q=9 Green branch changed")
    UnipotentValues(other;q=v^2,classes=false).scalar==ul.scalar || error("q=9 unipotent branch changed")
    push!(fieldChecks,9)
  end
  symbols,symbolDegeneracies,unipotentNames=spin_symbols(W)
  Dict("family"=>"spin","dimension"=>n,"rank"=>r,"characteristic"=>p,"fieldBranch"=>Q,
    "fieldControls"=>fieldChecks,"sourceComparison"=>"full-coefficient-parity-after-label-alignment",
    "simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),"frobenius"=>Int.(W.F),
    "geometricClasses"=>[Dict("name"=>cl.name,"partition"=>sort(cl.parameter;rev=true),"dimBu"=>cl.dimBu,
      "componentOrder"=>model["order"],"componentClassNames"=>model["classNames"],
      "componentCharacterNames"=>model["characterNames"],"activeCharacters"=>collect(axes(model["characters"],1)).-1,
      "componentCharacters"=>spin_coordinates.(model["characters"]),"retainedClasses"=>collect(eachindex(model["points"])).-1,
      "componentClassSizes"=>model["classSizes"],"weights"=>fixture_fraction.(model["weights"]),
      "rawSourceOrder"=>Int(order(raw.Au)),"rawSourceElementOrders"=>[collect(pair) for pair in tally(sort(order.(elements(raw.Au))))])
      for (cl,model,raw) in zip(so.classes,models,uc.classes)],
    "springerSeries"=>series,"rationalClasses"=>[collect(pair).-1 for pair in rational],
    "columnNames"=>[so.classes[c].name*(length(models[c]["classNames"])==1 ? "" : "("*models[c]["classNames"][a]*")") for (c,a) in rational],
    "localSystems"=>[collect(pair).-1 for pair in locals],
    "localSystemNames"=>[so.classes[c].name*"^("*models[c]["characterNames"][chi]*")" for (c,chi) in locals],
    "greenRowNames"=>greenNames,"rowBipartitions"=>bipartitions,"rowDegeneracies"=>fill(nothing,length(bipartitions)),
    "unipotentSymbols"=>symbols,"symbolDegeneracies"=>symbolDegeneracies,"unipotentRowNames"=>unipotentNames,
    "green"=>spin_polynomial.(green),"unipotent"=>spin_polynomial.(unipotent),
    "localGreen"=>spin_polynomial.(localGreen),"localUnipotent"=>spin_polynomial.(localUnipotent),
    "classSizes"=>spin_polynomial.(sizes),"regularClass"=>regular-1,
    "ordinaryDecomposition"=>fixture_fraction.(ordinary),"adjointFusion"=>fusion.-1,
    "adjointColumnNames"=>[so.classes[c].name*(order(so.classes[c].Au)==1 ? "" : "("*classnames(so.classes[c].Au)[a]*")") for (c,a) in sg.classes])
end

function spin_b_values_export(io=stdout)
  println(io,"TSCHEVIE_SPIN_B_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-spin-b-values-v1\"}");flush(io)
  for (n,p) in [(5,0),(7,0),(9,0),(11,0),(13,0),(15,0),(7,3),(9,5)]
    println(io,"TSCHEVIE_SPIN_B_VALUES "*meta_json(spin_b_value_record(n,p,p==5 ? 5 : 3)));flush(io)
    if io!==stdout println("SPIN_B_EXPORT dimension=",n," p=",p);flush(stdout) end
    GC.gc()
  end
  try
    UnipotentClasses(spets(rootdatum("spin",25)),0;q=3)
    error("Expected the pinned five-odd-block oracle gap")
  catch exception
    message=sprint(showerror,exception)
    occursin("Au non-commutative of order 32 not implemented",message) || rethrow()
    println(io,"TSCHEVIE_SPIN_B_GAP "*meta_json(Dict("dimension"=>25,"rank"=>12,"partition"=>[9,7,5,3,1],"api"=>["GreenTable","UnipotentValues"],"error"=>message)));flush(io)
  end
end
if !isdefined(Main,:spin_b_values_definitions_only) || !spin_b_values_definitions_only
  spin_b_values_export()
end

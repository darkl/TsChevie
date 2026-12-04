# Exact half-spin inputs from MIT Chevie.jl Ucl.jl and tbl/weyld.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Central quotients use the integral weight lattice and Clifford characters.
# Faithful correspondence: Lusztig, Character sheaves on disconnected groups, II, Section 14.
spin_values_definitions_only=true
include(joinpath(@__DIR__,"spin-values.jl"))
spin_values_definitions_only=false

function half_spin_group(r,orientation)
  G=rootdatum(:halfspin,2r)
  if orientation==1
    p=vcat([2,1],3:r)
    G=rootdatum(simpleroots(G)[p,:],simplecoroots(G)[p,:])
  end
  G
end

function half_spin_kernel(G)
  r=semisimplerank(G)
  inverseCartan=inv(Rational{BigInt}.(cartan(:D,r)))
  image=transpose(simplecoroots(G))
  omega=inverseCartan[:,2];z=inverseCartan[:,r]
  trivialOmega=all(isinteger,image*omega)
  trivialZOmega=all(isinteger,image*(omega+z))
  trivialOmega!=trivialZOmega || error("Expected exactly one half-spin kernel")
  phase=trivialOmega ? 1 : -1
  generator=trivialOmega ? omega : omega+z
  Dict("phase"=>phase,"word"=>trivialOmega ? [1,0] : [1,1],
    "weightLatticeImage"=>Int.(image),"corootCoordinates"=>fixture_fraction.(generator))
end

function half_spin_components(original,base,r,phase)
  map(original,base) do cl,ad
    irr=CharTable(ad.Au).irr;t=size(irr,1)
    odd=filter(isodd,cl.parameter)
    covered=length(unique(odd))==length(odd)
    if isempty(odd)
      veryEvenPhase=(-1)^(div(r,2)+1)
      if endswith(cl.name,"-") veryEvenPhase=-veryEvenPhase end
      covered=phase==veryEvenPhase
    end
    points=collect(1:t);names=classnames(ad.Au);sizes=ones(Int,t)
    chars=irr;charNames=charnames(ad.Au)
    if covered
      points=vcat([1,1],2:t)
      names=vcat(["1","z"],["lift("*name*")" for name in classnames(ad.Au)[2:end]])
      sizes=vcat([1,1],fill(2,t-1))
      dimension=isqrt(t);dimension^2==t || error("Nonsquare Clifford quotient")
      faithful=vcat([dimension,-dimension],zeros(Int,t-1))
      chars=vcat(irr[:,points],transpose(faithful))
      charNames=vcat("pso:".*charNames,["z=-1"])
    end
    order=covered ? 2t : t
    weights=sizes.//order
    chars*Diagonal(weights)*transpose(chars)==Matrix{Int}(I,size(chars,1),size(chars,1)) || error("Half-spin orthogonality failed")
    Dict("covered"=>covered,"order"=>order,"baseOrder"=>t,"points"=>points,
      "classNames"=>names,"classSizes"=>sizes,"characterNames"=>charNames,
      "characters"=>chars,"weights"=>weights)
  end
end

function half_spin_context(r,orientation,p,Q,twisted;observe_values=true)
  G=half_spin_group(r,orientation);kernel=half_spin_kernel(G)
  original=UnipotentClasses(rootdatum(:so,2r),p;q=Q)
  permutation=collect(1:r);rootPermutation=collect(1:r)
  transport=nothing;observations=Dict[]
  if twisted
    r==4 || error("Only D4 has a kernel-preserving half-spin graph involution")
    if orientation==0
      permutation=[1,4,3,2];rootPermutation=[4,2,3,1]
    else
      permutation=[4,2,3,1];rootPermutation=[1,4,3,2]
    end
    native=spets(G,Perm(permutation))
    normalized=rootdatum(simpleroots(G)[rootPermutation,:],simplecoroots(G)[rootPermutation,:])
    W=spets(normalized,Perm(1,2))
    W.F==native.F || error("Root transport changed Frobenius")
    simpleroots(normalized)==simpleroots(G)[rootPermutation,:] || error("Root transport failed")
    simplecoroots(normalized)==simplecoroots(G)[rootPermutation,:] || error("Coroot transport failed")
    transport=Dict("rootPermutation"=>rootPermutation.-1,
      "normalizedRoots"=>simpleroots(normalized),"normalizedCoroots"=>simplecoroots(normalized),
      "frobenius"=>Int.(W.F),"certificate"=>"paired simple-root relabeling with identical ambient Frobenius")
    for (name,operation) in (observe_values ? [("GreenTable",GreenTable),("UnipotentValues",UnipotentValues)] : []),mode in [false,true]
      try
        raw=operation(UnipotentClasses(native,p;q=Q);q=Mvp(:v)^2,classes=mode)
        push!(observations,Dict("api"=>name,"classes"=>mode,"status"=>"reference-only","shape"=>collect(size(raw.scalar))))
      catch e
        push!(observations,Dict("api"=>name,"classes"=>mode,"status"=>"error","error"=>sprint(showerror,e)))
      end
    end
    base=UnipotentClasses(spets(rootdatum(:pso,2r),Perm(1,2)),p;q=Q)
  else
    W=spets(G);base=UnipotentClasses(spets(rootdatum(:pso,2r)),p;q=Q)
  end
  uc=UnipotentClasses(W,p;q=Q)
  sourceToOriginal=map(uc.classes) do c
    weights=c.dynkin[invperm(rootPermutation)]
    j=findfirst(x->x.dynkin==weights,original.classes)
    j===nothing && error("Weighted Dynkin transport missing a class")
    original.classes[j].dimBu==c.dimBu || error("Dynkin transport changed Springer dimension")
    j
  end
  targetToSource=sortperm(sourceToOriginal)
  originalClasses=original.classes[sourceToOriginal[targetToSource]]
  models=half_spin_components(originalClasses,base.classes[targetToSource],r,kernel["phase"])
  Dict("group"=>G,"W"=>W,"uc"=>uc,"base"=>base,"kernel"=>kernel,
    "originalClasses"=>originalClasses,"models"=>models,"targetToSource"=>targetToSource,
    "sourceToTarget"=>invperm(targetToSource),"simplePermutation"=>permutation,
    "rootPermutation"=>rootPermutation,"transport"=>transport,"nativeObservations"=>observations)
end

function half_spin_value_record(r,orientation,p,Q,twisted)
  context=half_spin_context(r,orientation,p,Q,twisted)
  G=context["group"];W=context["W"];uc=context["uc"];base=context["base"]
  original=context["originalClasses"];models=context["models"];kernel=context["kernel"]
  targetToSource=context["targetToSource"];sourceToTarget=context["sourceToTarget"]
  phase=kernel["phase"];v=Mvp(:v)
  gl=GreenTable(uc;q=v^2,classes=false);ul=UnipotentValues(uc;q=v^2,classes=false)
  gl.locsys==ul.locsys || error("Local column orders differ")
  sourceMap=Dict{Tuple{Int,Int},Tuple{Int,Int}}()
  baseRanks=[semisimplerank(s[:relgroup]) for s in base.springerseries]
  series=Dict[];greenNames=String[];parameters=Any[];degeneracies=Any[]
  for (index,s) in enumerate(uc.springerseries)
    m=semisimplerank(s[:relgroup])
    faithful=last(s[:Z])==-1
    if twisted faithful=index>1 end
    mapped=Vector{Int}[]
    if faithful
      mapped=[[sourceToTarget[c],models[sourceToTarget[c]]["baseOrder"]+1] for (c,chi) in s[:locsys]]
    else
      j=findfirst(==(m),baseRanks);j===nothing && error("Missing adjoint series")
      first.(base.springerseries[j][:locsys])==first.(s[:locsys]) || error("Adjoint support correspondence differs")
      mapped=[[sourceToTarget[c],chi] for (c,chi) in base.springerseries[j][:locsys]]
    end
    for (source,target) in zip(s[:locsys],mapped) sourceMap[Tuple(source)]=Tuple(target) end
    pairs=Any[];degs=Any[]
    if index==1
      for parameter in classinfo(s[:relgroup]).classparams
        pair=only(parameter)
        push!(pairs,pair[1:2]);push!(degs,length(pair)==3 ? pair[3] : nothing)
      end
    else
      pairs=sp_signed_parameters(s[:relgroup]);degs=fill(nothing,length(pairs))
    end
    prefix="B"*string(m)
    if index==1 prefix=(twisted ? "2D" : "D")*string(r)
    elseif faithful prefix="spin["*string(phase)*"]:"*prefix
    end
    names=[prefix*":"*join(pair[1],",")*"|"*join(pair[2],",")*(deg===nothing ? "" : "#"*string(deg)) for (pair,deg) in zip(pairs,degs)]
    levi=sort(context["rootPermutation"][s[:levi]]).-1
    append!(greenNames,names);append!(parameters,pairs);append!(degeneracies,degs)
    push!(series,Dict("relativeRank"=>m,"faithful"=>faithful,"phase"=>faithful ? string(phase) : "1",
      "levi"=>levi,"localSystems"=>[pair.-1 for pair in mapped],"rowNames"=>names,
      "sourceCentralCharacter"=>s[:Z]))
  end
  locals=Tuple{Int,Int}[(c,chi) for (c,model) in enumerate(models) for chi in axes(model["characters"],1)]
  columns=[findfirst(pair->sourceMap[Tuple(pair)]==target,gl.locsys) for target in locals]
  any(isnothing,columns) && error("Incomplete quotient local systems")
  localGreen=gl.scalar[:,columns];localUnipotent=ul.scalar[:,columns]
  rational=Tuple{Int,Int}[(c,a) for (c,model) in enumerate(models) for a in eachindex(model["points"])]
  expand(values)=[sum(values[i,k]*models[c]["characters"][chi,a] for (k,(support,chi)) in enumerate(locals) if support==c) for i in axes(values,1),(c,a) in rational]
  green=expand(localGreen);unipotent=expand(localUnipotent)
  sg=GreenTable(base;q=v^2,classes=true);su=UnipotentValues(base;q=v^2,classes=true)
  fusion=[findfirst(==([targetToSource[c],models[c]["points"][a]]),sg.classes) for (c,a) in rational]
  unipotent==su.scalar[:,fusion] || error("Adjoint unipotent fusion failed")
  green[axes(sg.scalar,1),:]==sg.scalar[:,fusion] || error("Adjoint Green inflation failed")
  ordinary=dlCharTable(W)
  ordinary*unipotent==green[axes(ordinary,1),:] || error("Ordinary Green recomposition failed")
  sizes=map(enumerate(rational)) do (j,(c,a))
    size=sg.cardClass[fusion[j]]
    if models[c]["covered"] size*=models[c]["classSizes"][a]//2 end
    size
  end
  sourceGreen=GreenTable(uc;q=v^2,classes=true);sourceUnipotent=UnipotentValues(uc;q=v^2,classes=true)
  sourceFusion=map(rational) do (c,a)
    raw=targetToSource[c];chars=CharTable(uc.classes[raw].Au).irr
    matches=findall(j->all(chars[chi,j]==models[c]["characters"][sourceMap[(raw,chi)][2],a] for chi in axes(chars,1)),axes(chars,2))
    length(matches)==1 || error("Ambiguous quotient character-column alignment")
    j=findfirst(==([raw,only(matches)]),sourceGreen.classes)
    j===nothing && error("Missing source rational class")
    j
  end
  green==sourceGreen.scalar[:,sourceFusion] || error("Full source Green parity failed")
  unipotent==sourceUnipotent.scalar[:,sourceFusion] || error("Full source unipotent parity failed")
  sizes==sourceGreen.cardClass[sourceFusion] || error("Full source class-size parity failed")
  regular=findfirst(c->c.dimBu==0,original)
  regularColumns=findall(pair->pair[1]==regular,rational)
  length(regularColumns)==2 || error("Regular half-spin component must be C2")
  start=1
  for s in series
    support=findfirst(pair->pair[1]==regular-1,s["localSystems"])
    for i in start:start+length(s["rowNames"])-1,j in regularColumns
      expected=zero(v)
      if support!==nothing expected=v^length(s["levi"])*models[regular]["characters"][s["localSystems"][support][2]+1,rational[j][2]] end
      green[i,j]==expected || error("Regular center/Levi normalization failed")
    end
    start+=length(s["rowNames"])
  end
  fieldControls=Int[]
  if p==0 && !twisted && r in [4,6]
    other=UnipotentClasses(W,p;q=9)
    GreenTable(other;q=v^2,classes=false).scalar==gl.scalar || error("Odd field changed quotient Green basis")
    UnipotentValues(other;q=v^2,classes=false).scalar==ul.scalar || error("Odd field changed quotient unipotent basis")
    push!(fieldControls,9)
  end
  symbols,symbolDegeneracies,unipotentNames=spin_symbols(W)
  Dict("family"=>"halfspin","rank"=>r,"dimension"=>2r,"orientation"=>orientation,"twisted"=>twisted,
    "characteristic"=>p,"fieldBranch"=>Q,"fieldControls"=>fieldControls,"centralKernel"=>kernel,
    "sourceComparison"=>twisted ? "root-isomorphism-transport" : "full-coefficient-parity-after-central-quotient-alignment",
    "simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),"frobenius"=>Int.(W.F),
    "simplePermutation"=>context["simplePermutation"].-1,"transport"=>context["transport"],"nativeObservations"=>context["nativeObservations"],
    "geometricClasses"=>[Dict("name"=>cl.name,"partition"=>sort(cl.parameter;rev=true),"dimBu"=>cl.dimBu,"dynkin"=>cl.dynkin,
      "componentOrder"=>model["order"],"covered"=>model["covered"],"componentClassNames"=>model["classNames"],
      "componentCharacterNames"=>model["characterNames"],"activeCharacters"=>collect(axes(model["characters"],1)).-1,
      "componentCharacters"=>spin_coordinates.(model["characters"]),"retainedClasses"=>collect(eachindex(model["points"])).-1,
      "componentClassSizes"=>model["classSizes"],"weights"=>fixture_fraction.(model["weights"])) for (cl,model) in zip(original,models)],
    "springerSeries"=>series,"rationalClasses"=>[collect(pair).-1 for pair in rational],
    "columnNames"=>[original[c].name*(length(models[c]["classNames"])==1 ? "" : "("*models[c]["classNames"][a]*")") for (c,a) in rational],
    "localSystems"=>[collect(pair).-1 for pair in locals],
    "localSystemNames"=>[original[c].name*"^("*models[c]["characterNames"][chi]*")" for (c,chi) in locals],
    "greenRowNames"=>greenNames,"rowBipartitions"=>parameters,"rowDegeneracies"=>degeneracies,
    "unipotentSymbols"=>symbols,"symbolDegeneracies"=>symbolDegeneracies,"unipotentRowNames"=>unipotentNames,
    "green"=>spin_polynomial.(green),"unipotent"=>spin_polynomial.(unipotent),
    "localGreen"=>spin_polynomial.(localGreen),"localUnipotent"=>spin_polynomial.(localUnipotent),
    "classSizes"=>spin_polynomial.(sizes),"regularClass"=>regular-1,"ordinaryDecomposition"=>fixture_fraction.(ordinary),
    "adjointFusion"=>fusion.-1,"adjointColumnNames"=>[base.classes[c].name*(order(base.classes[c].Au)==1 ? "" : "("*classnames(base.classes[c].Au)[a]*")") for (c,a) in sg.classes])
end

function half_spin_rejection_record(r,orientation)
  G=half_spin_group(r,orientation);permutation=vcat([2,1],3:r)
  W=spets(G,Perm(permutation))
  all(isinteger,W.F) && error("Kernel-swapping action unexpectedly integral")
  for Q in [3,5,9]
    all(isinteger,Q*W.F) && error("Odd field repaired a swapped half-spin kernel")
  end
  Dict("rank"=>r,"dimension"=>2r,"orientation"=>orientation,"simpleRoots"=>simpleroots(G),
    "simpleCoroots"=>simplecoroots(G),"simplePermutation"=>permutation.-1,
    "frobenius"=>fixture_fraction.(W.F),"kernelAction"=>"exchanges-half-spin-kernels","oddFieldControls"=>[3,5,9])
end

function half_spin_component_control(r,orientation,partition)
  context=half_spin_context(r,orientation,0,3,false)
  original=context["originalClasses"];models=context["models"]
  c=findfirst(c->sort(c.parameter)==sort(partition),original)
  c===nothing && error("Missing Clifford quotient control")
  raw=context["uc"].classes[context["targetToSource"][c]];model=models[c]
  Dict("rank"=>r,"orientation"=>orientation,"partition"=>partition,"centralKernel"=>context["kernel"],
    "order"=>model["order"],"classNames"=>model["classNames"],"characterNames"=>model["characterNames"],
    "characters"=>spin_coordinates.(model["characters"]),"classSizes"=>model["classSizes"],
    "weights"=>fixture_fraction.(model["weights"]),"active"=>collect(axes(model["characters"],1)).-1,
    "retained"=>collect(eachindex(model["points"])).-1,
    "rawElementOrders"=>[collect(pair) for pair in tally(sort(order.(elements(raw.Au))))],
    "faithfulSeries"=>[Dict("relativeRank"=>semisimplerank(s[:relgroup]),"levi"=>s[:levi].-1,
      "supports"=>[context["uc"].classes[c].name for (c,chi) in s[:locsys]]) for s in context["uc"].springerseries if last(s[:Z])==-1])
end

function half_spin_values_export(io=stdout)
  println(io,"TSCHEVIE_HALF_SPIN_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-half-spin-values-v1\"}");flush(io)
  for (r,o,p,twisted) in [(4,0,0,false),(4,1,0,false),(6,0,0,false),(6,1,0,false),
      (8,0,0,false),(8,1,0,false),(4,0,3,false),(6,1,5,false),
      (4,0,0,true),(4,1,0,true),(4,0,3,true),(4,1,5,true)]
    Q=p==5 ? 5 : 3
    println(io,"TSCHEVIE_HALF_SPIN_VALUES "*meta_json(half_spin_value_record(r,o,p,Q,twisted)));flush(io)
    if io!==stdout println("HALF_SPIN_EXPORT rank=",r," orientation=",o," p=",p," twisted=",twisted);flush(stdout) end
    GC.gc()
  end
  for r in [4,6,8],o in [0,1]
    println(io,"TSCHEVIE_HALF_SPIN_REJECTION "*meta_json(half_spin_rejection_record(r,o)));flush(io)
  end
  for o in [0,1]
    println(io,"TSCHEVIE_HALF_SPIN_COMPONENT "*meta_json(half_spin_component_control(14,o,[13,9,5,1])));flush(io)
    if io!==stdout println("HALF_SPIN_COMPONENT rank=14 orientation=",o);flush(stdout) end
    GC.gc()
  end
end
if !isdefined(Main,:half_spin_values_definitions_only) || !half_spin_values_definitions_only
  half_spin_values_export()
end

# Odd-characteristic Spin D class metadata from MIT Chevie.jl Ucl.jl/weyld.jl/weyl2d.jl.
# (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Independent Clifford normalization: Lusztig, Character sheaves on disconnected groups, II, §14.
icc_td_definitions_only=true
icc_half_twist_definitions_only=true
include(joinpath(@__DIR__,"icc-twisted-d.jl"))
include(joinpath(@__DIR__,"icc-half-spin-twisted.jl"))

function spin_d_class_cases()
  cases=[(family,r,0,0) for family in ["spin","spin-"] for r in 4:9]
  append!(cases,[(family,5,0,3) for family in ["spin","spin-"]])
  append!(cases,[(family,6,0,5) for family in ["spin","spin-"]])
  append!(cases,[("halfspin",r,o,0) for r in [4,6,8] for o in [0,1]])
  append!(cases,[("halfspin",4,o,3) for o in [0,1]])
  append!(cases,[("halfspin",6,o,5) for o in [0,1]])
  append!(cases,[("halfspin-twist",4,o,p) for o in [0,1] for p in [0,3,5]])
  cases
end

function spin_d_class_context(family,r,o,p,Q)
  if family=="spin"
    return icc_d_context(family,r,o,p,Q)
  elseif family=="spin-"
    return icc_td_context(family,r,p,Q)
  elseif family=="halfspin"
    return icc_d_context(family,r,o,p,Q)
  elseif family=="halfspin-twist"
    return icc_half_twist_context(o,p,Q;observe_values=false)
  end
  error("Unknown fixed metadata family")
end

function spin_d_class_branch(context,Q)
  (;uc,G,models,toGeometric,sourceSystems)=context
  series=map(enumerate(uc.springerseries)) do (index,s)
    R=s[:relgroup];phi=collect(0:semisimplerank(R)-1)
    if R isa Spets phi=[Int(j^R.phi)-1 for j in 1:semisimplerank(R)] end
    central=s[:Z]
    if hasproperty(context,:details)
      words=icc_half_center_transport(context.sourceToInputRoot)["inputGeneratorWords"]
      central=[prod(s[:Z][j]^word[j] for j in eachindex(s[:Z])) for word in words]
    end
    hc=get(s,:hc,index==1 ? 1 : 0)
    result=Dict("relativeRank"=>semisimplerank(R),"relativeCartan"=>icc_center_cartan(R),
      "levi"=>sort(context.sourceToInputRoot[s[:levi]].-1),"defect"=>get(s,:defect,0),
      "centralCharacter"=>meta_phase.(central),"harishChandraSeries"=>hc==0 ? nothing : hc-1,
      "localSystems"=>[pair.-1 for pair in sourceSystems[index].systems])
    if phi!=collect(0:length(phi)-1) result["relativeFrobenius"]=phi end
    result
  end
  half=context.half
  retained=[half ? collect(eachindex(m["classNames"])) : m["retained"] for m in models]
  active=[half ? collect(axes(m["characters"],1)) : m["active"] for m in models]
  rational=[[c-1,a-1] for (c,indices) in enumerate(retained) for a in indices]
  classNames=[half || m["soOrder"]!=1 || m["covered"] ? m["classNames"] : ["Id"] for m in models]
  names=[context.geometric[c].name*(length(classNames[c])==1 ? "" : "("*classNames[c][a]*")") for (c,a) in (pair.+1 for pair in rational)]
  diagnostics=[Dict("order"=>Int(order(uc.classes[invperm(toGeometric)[c]].Au)),
    "classNames"=>classnames(uc.classes[invperm(toGeometric)[c]].Au),
    "characterNames"=>charnames(uc.classes[invperm(toGeometric)[c]].Au),
    "elementOrders"=>[collect(pair) for pair in tally(sort(order.(elements(uc.classes[invperm(toGeometric)[c]].Au))))]) for c in eachindex(models)]
  Dict("fieldSize"=>Q,"springerSeries"=>series,"rationalClasses"=>rational,
    "rationalClassNames"=>names,"rationalClassCounts"=>length.(retained),
    "activeCharacters"=>[x.-1 for x in active],"retainedClasses"=>[x.-1 for x in retained],
    "referenceDiagnostics"=>diagnostics)
end

function spin_d_class_record(family,r,o,p)
  context=spin_d_class_context(family,r,o,p,1)
  (;G,models,geometric,toGeometric)=context
  classes=map(enumerate(geometric)) do (i,c)
    m=models[i];names=m["classNames"]
    if !context.half && !m["covered"] && m["soOrder"]==1 names=["Id"] end
    Dict("partition"=>sort(Int.(c.parameter);rev=true),"name"=>c.name,
      "dimension"=>2*(nref(G)-c.dimBu),"dimBu"=>c.dimBu,
      "componentGroupOrder"=>m["order"],"componentClassNames"=>names,
      "componentCharacterNames"=>m["characterNames"])
  end
  componentTables=[Dict("characters"=>spin_coordinates.(m["characters"]),
    "classSizes"=>m["classSizes"],"order"=>m["order"]) for m in models]
  covers=[Int[] for c in classes]
  for (source,row) in enumerate(hasse(context.uc.orderclasses))
    covers[toGeometric[source]]=sort(toGeometric[row].-1)
  end
  fields=p==0 ? [3,5,9,25] : [p,p^2]
  formal=spin_d_class_branch(context,1)
  branches=map(fields) do Q
    target=spin_d_class_context(family,r,o,p,Q)
    [c.name for c in target.geometric]==[c.name for c in geometric] || error("Field changed geometry")
    spin_d_class_branch(target,Q)
  end
  Dict("family"=>family,"rank"=>r,"dimension"=>2r,"orientation"=>o,"characteristic"=>p,
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>Int.(context.W.F),"classes"=>classes,"components"=>componentTables,
    "closureCovers"=>covers,"formal"=>formal,"fields"=>branches,
    "rootFrameTransport"=>hasproperty(context,:details) ? context.details["transport"] : nothing)
end

function spin_d_class_export(io=stdout)
  println(io,"TSCHEVIE_SPIN_D_CLASS_SOURCE "*meta_json(Dict("revision"=>metadata_revision,
    "schema"=>"chevie-spin-d-class-metadata-v1")));flush(io)
  for (family,r,o,p) in spin_d_class_cases()
    println(io,"TSCHEVIE_SPIN_D_CLASS "*meta_json(spin_d_class_record(family,r,o,p)));flush(io)
    if io!==stdout println("SPIN_D_CLASS_EXPORT ",family," r=",r," o=",o," p=",p);flush(stdout) end
  end
end
if !isdefined(Main,:spin_d_class_definitions_only) || !spin_d_class_definitions_only
  spin_d_class_export()
end

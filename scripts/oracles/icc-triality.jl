# Exact triality ICC data from MIT Chevie.jl Ucl.jl and tbl/weyl3d4.jl.
# Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
icc_d_definitions_only=true
triality_definitions_only=true
include(joinpath(@__DIR__,"icc-d.jl"))
include(joinpath(@__DIR__,"triality-values.jl"))

function icc_triality_cases()
  [(family,o,p) for family in ["3D4","3D4sc","3gpin8"] for o in [0,1] for p in [0,2,3,5]]
end

function icc_triality_group(family,o)
  W=rootdatum(family)
  if o==1
    return spets(Group(W),Int.(W.F)^2)
  end
  W
end

function icc_triality_context(family,o,p)
  W=icc_triality_group(family,o);G=Group(W);uc=UnipotentClasses(W,p)
  models=nothing;descent=nothing
  if family=="3D4sc" && p!=2
    descent=triality_component_descent(W,uc,p)
    models=map(descent["classes"]) do c
      Dict("order"=>c["componentGroupOrder"],"characterNames"=>c["componentCharacterNames"],"characters"=>c["componentCharacters"])
    end
  end
  sourceSystems=map(uc.springerseries) do s
    systems=s[:locsys]
    if descent!==nothing
      systems=[[c,descent["classes"][c]["effectiveCharacterLifts"][a]+1] for (c,a) in systems]
    end
    (systems=systems,faithful=false)
  end
  (;W,G,uc,geometric=uc.classes,models,sourceSystems,spin=false,half=false,
    toGeometric=collect(eachindex(uc.classes)),sourceToInputRoot=collect(1:4),descent)
end

function icc_triality_record(family,o,p)
  context=icc_triality_context(family,o,p);(;W,G,uc)=context
  q=Pol([big(0),big(1)]);classes=icc_d_classes(context,p)
  # Fresh source cache per input: both graph orientations must independently
  # call ICCTable and its determinant-twisted omega reconstruction.
  cache=Dict()
  series=map(eachindex(uc.springerseries)) do i
    entry=icc_d_series(context,i,cache,p,1,classes,q)
    R=uc.springerseries[i][:relgroup];phi=collect(0:semisimplerank(R)-1)
    if R isa Spets
      phi=[Int(j^R.phi)-1 for j in 1:semisimplerank(R)]
    end
    entry["relativeFrobenius"]=phi
    entry
  end
  record=Dict("family"=>family,"orientation"=>o,"rank"=>4,"characteristic"=>p,
    "constructorField"=>1,"fieldBranch"=>nothing,"selection"=>"all",
    "rootRank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>Int.(W.F),"simplePermutation"=>[Int(i^W.phi)-1 for i in 1:4],
    "classPartitions"=>[c["partition"] for c in classes],"geometricClasses"=>classes,
    "seriesCount"=>length(uc.springerseries),"sourceCharacteristic"=>uc.p,"series"=>series)
  if context.descent!==nothing
    record["componentDescent"]=context.descent
  end
  record
end

function icc_triality_export(io=stdout)
  println(io,"TSCHEVIE_ICC_TRIALITY_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-icc-triality-v1")));flush(io)
  for (family,o,p) in icc_triality_cases()
    println(io,"TSCHEVIE_ICC_TRIALITY "*meta_json(icc_triality_record(family,o,p)));flush(io)
  end
end
if !isdefined(Main,:icc_triality_definitions_only) || !icc_triality_definitions_only
  icc_triality_export()
end

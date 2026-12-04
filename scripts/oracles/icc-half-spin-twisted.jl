# Exact kernel-preserving D4 half-spin ICC data from MIT Chevie.jl Ucl.jl,
# tbl/weyld.jl and tbl/weyl2d.jl. (C) Jean Michel, Frank Luebeck,
# Goetz Pfeiffer 1994-2001. Copyright (c) 2025 Jean Michel and contributors;
# see LICENSES/Chevie.jl.txt. Central quotients use the integral weight lattice.
icc_d_definitions_only=true
include(joinpath(@__DIR__,"icc-d.jl"))

function icc_half_twist_cases()
  cases=[(o,p,1) for o in [0,1] for p in [0,3,5]]
  append!(cases,[(o,0,Q) for o in [0,1] for Q in [3,9]])
  cases
end

# Source generators are omega=lambda_2 and z=lambda_4 in the canonical D4
# frame. Express each input generator in that basis modulo the coroot lattice.
function icc_half_center_transport(permutation)
  C=cartan(:D,4);inverseCartan=inv(Rational{BigInt}.(C))
  generators=[inverseCartan[:,2],inverseCartan[:,4]]
  words=map(generators) do generator
    target=generator[permutation]
    only([[a,b] for a in 0:1 for b in 0:1 if all(isinteger,target-a*generators[1]-b*generators[2])])
  end
  Dict("cartan"=>C,"twiceCoweights"=>[Int.(2g) for g in generators],"inputGeneratorWords"=>words)
end

function icc_half_twist_context(o,p,Q;observe_values=true)
  half=half_spin_context(4,o,p,Q,true;observe_values)
  uc=half["uc"];base=half["base"];models=half["models"];toTarget=half["sourceToTarget"]
  sourceSystems=map(enumerate(uc.springerseries)) do (i,s)
    faithful=i>1
    if faithful
      systems=[[toTarget[c],models[toTarget[c]]["baseOrder"]+1] for (c,a) in s[:locsys]]
    else
      candidates=findall(t->semisimplerank(t[:relgroup])==semisimplerank(s[:relgroup]),base.springerseries)
      length(candidates)==1 || error("Ambiguous adjoint ICC pullback")
      systemsFromBase=base.springerseries[only(candidates)][:locsys]
      first.(systemsFromBase)==first.(s[:locsys]) || error("Adjoint ICC supports differ")
      systems=[[toTarget[c],a] for (c,a) in systemsFromBase]
    end
    quotientSystems=nothing
    if !faithful
      quotientSystems=systemsFromBase
    end
    (systems=systems,faithful=faithful,quotientSystems=quotientSystems)
  end
  (;W=half["W"],G=half["group"],uc,geometric=half["originalClasses"],models,sourceSystems,
    toGeometric=toTarget,sourceToInputRoot=half["rootPermutation"],spin=false,half=true,details=half)
end

function icc_half_twist_record(o,p,Q)
  context=icc_half_twist_context(o,p,Q);(;W,G,uc)=context
  q=Pol([big(0),big(1)]);classes=icc_d_classes(context,p)
  transport=context.details["transport"];center=icc_half_center_transport(context.sourceToInputRoot)
  transport["sourceToGeometricClasses"]=context.toGeometric.-1
  for (i,cl) in enumerate(classes)
    source=context.details["targetToSource"][i]
    cl["weightedDynkin"]=context.geometric[i].dynkin
    cl["sourceWeightedDynkin"]=uc.classes[source].dynkin
    cl["baseComponentGroupOrder"]=context.models[i]["baseOrder"]
    cl["covered"]=context.models[i]["covered"]
  end
  cache=Dict()
  series=map(eachindex(uc.springerseries)) do i
    entry=icc_d_series(context,i,cache,p,Q,classes,q)
    sourceZ=uc.springerseries[i][:Z]
    entry["sourceCentralCharacter"]=entry["centralCharacter"]
    inputZ=[prod(sourceZ[j]^word[j] for j in eachindex(sourceZ)) for word in center["inputGeneratorWords"]]
    entry["centralCharacter"]=meta_phase.(inputZ)
    if context.sourceSystems[i].faithful
      inputZ==[context.details["kernel"]["phase"],-1] || error("Input central character differs from its integral half-spin kernel")
    else
      inputZ==[1,1] || error("Principal central character is nontrivial")
      entry["quotientLocalSystems"]=[x.-1 for x in context.sourceSystems[i].quotientSystems]
    end
    R=uc.springerseries[i][:relgroup];phi=collect(0:semisimplerank(R)-1)
    if R isa Spets
      phi=[Int(j^R.phi)-1 for j in 1:semisimplerank(R)]
    end
    entry["relativeFrobenius"]=phi
    entry
  end
  native=spets(G,Perm(context.details["simplePermutation"]))
  nativeICC=Dict{String,Any}("status"=>"reference-only")
  try
    nativeUC=UnipotentClasses(native,p;q=Q)
    nativeICC["series"]=map(eachindex(nativeUC.springerseries)) do i
      s=nativeUC.springerseries[i];raw=ICCTable(nativeUC,i;q);R=s[:relgroup]
      phi=collect(0:semisimplerank(R)-1)
      if R isa Spets
        phi=[Int(j^R.phi)-1 for j in 1:semisimplerank(R)]
      end
      Dict("relativeCartan"=>icc_center_cartan(R),"relativeFrobenius"=>phi,
        "columnNames"=>charnames(R),"centralCharacter"=>meta_phase.(s[:Z]),"levi"=>s[:levi].-1,
        "scalarAgrees"=>fixture_polynomial.(raw.scalar)==series[i]["scalar"],
        "LAgrees"=>fixture_polynomial.(raw.L)==series[i]["L"])
    end
  catch e
    nativeICC["status"]="error";nativeICC["error"]=sprint(showerror,e)
  end
  Dict("family"=>"halfspin","rank"=>4,"dimension"=>8,"orientation"=>o,"twisted"=>true,
    "characteristic"=>p,"constructorField"=>Q,"fieldBranch"=>Q==1 ? nothing : Q,"selection"=>"all",
    "rootRank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>Int.(W.F),"simplePermutation"=>context.details["simplePermutation"].-1,
    "classPartitions"=>[c["partition"] for c in classes],"geometricClasses"=>classes,
    "seriesCount"=>length(uc.springerseries),"sourceCharacteristic"=>uc.p,
    "centralKernel"=>context.details["kernel"],"rootFrameTransport"=>transport,"centerTransport"=>center,
    "nativeICC"=>nativeICC,"series"=>series)
end

function icc_half_twist_export(io=stdout)
  println(io,"TSCHEVIE_ICC_HALF_TWIST_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-icc-half-spin-twisted-v1")));flush(io)
  for (o,p,Q) in icc_half_twist_cases()
    println(io,"TSCHEVIE_ICC_HALF_TWIST "*meta_json(icc_half_twist_record(o,p,Q)));flush(io)
  end
end
if !isdefined(Main,:icc_half_twist_definitions_only) || !icc_half_twist_definitions_only
  icc_half_twist_export()
end

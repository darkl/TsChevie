# Exact order-two D ICC data from MIT Chevie.jl Ucl.jl and tbl/weyl2d.jl.
# (C) Frank Luebeck 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Spin geometry: Lusztig, Character sheaves on disconnected groups, II, Section 14.
icc_d_definitions_only=true
include(joinpath(@__DIR__,"icc-d.jl"))

function icc_td_cases()
  cases=Tuple{String,Int,Int,Int,String}[]
  for r in [4,5,6],family in ["pso-","so-","spin-","cso-","gpin-","gspin-","spin-torus-"]
    push!(cases,(family,r,0,1,"all"))
  end
  for r in [7,8],family in ["pso-","so-","spin-","cso-","gpin-","gspin-","spin-torus-"]
    push!(cases,(family,r,0,1,"nonprincipal"))
  end
  append!(cases,[(family,5,0,Q,"all") for family in ["spin-","spin-torus-"] for Q in [3,9]])
  append!(cases,[("gspin-inverse-",r,0,1,"all") for r in [4,6]])
  append!(cases,[("spin-",5,3,Q,"all") for Q in [3,9]])
  push!(cases,("so-",5,5,1,"all"))
  cases
end

function icc_td_group(family,r)
  if family in ["gspin-","gspin-inverse-"]
    return gspin_oracle_group(2r;twisted=true,invert_center=family=="gspin-inverse-")
  elseif family=="cso-"
    return spets(rootdatum(:cso,2r),Perm(1,2))
  elseif family=="spin-torus-"
    G=rootdatum(:spin,2r);padding=zeros(Int,r,1)
    G=rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
    source=rootdatum(Symbol("spin-"),2r)
    F=Matrix{Int}(I,rank(G),rank(G));F[1:r,1:r]=Int.(source.F)
    return spets(G,F)
  end
  rootdatum(Symbol(family),2r)
end

function icc_td_context(family,r,p,Q)
  W=icc_td_group(family,r);G=Group(W);uc=UnipotentClasses(W,p;q=Q)
  spin=family in ["spin-","spin-torus-"]
  geometric=uc.classes;models=nothing;quotient=nothing
  if spin
    quotient=UnipotentClasses(rootdatum(Symbol("so-"),2r),p;q=Q)
    [c.name for c in quotient.classes]==[c.name for c in uc.classes] || error("Twisted Spin/SO support order differs")
    geometric=quotient.classes
    outer=true
    if isodd(r)
      outer=mod(Q,4)!=3
    end
    models=spin_component_models(quotient,r,outer)
  end
  sourceSystems=map(uc.springerseries) do s
    faithful=spin && spin_is_faithful(s,r)
    systems=s[:locsys]
    if spin
      if faithful
        systems=map(s[:locsys]) do (c,a)
          model=models[c];k=findfirst(==(first(s[:Z])),model["phases"])
          k===nothing && error("Missing twisted Spin volume phase")
          [c,model["soOrder"]+k]
        end
      else
        candidates=findall(quotient.springerseries) do t
          semisimplerank(t[:relgroup])==semisimplerank(s[:relgroup]) && first(t[:Z])==first(s[:Z])
        end
        length(candidates)==1 || error("Ambiguous twisted quotient Springer series")
        systems=quotient.springerseries[only(candidates)][:locsys]
        first.(systems)==first.(s[:locsys]) || error("Twisted quotient support order differs")
      end
    end
    (systems=systems,faithful=faithful)
  end
  (;W,G,uc,geometric,models,sourceSystems,spin,half=false,
    toGeometric=collect(eachindex(uc.classes)),sourceToInputRoot=collect(1:r),transport=nothing)
end

function icc_td_record(family,r,p,Q,selection,cache)
  context=icc_td_context(family,r,p,Q);q=Pol([big(0),big(1)])
  (;W,G,uc)=context;classes=icc_d_classes(context,p)
  indices=collect(eachindex(uc.springerseries))
  if selection=="nonprincipal"
    indices=indices[2:end]
  end
  series=map(indices) do i
    entry=icc_d_series(context,i,cache,p,Q,classes,q;faithfulResidue=3)
    R=uc.springerseries[i][:relgroup]
    phi=collect(0:semisimplerank(R)-1)
    if R isa Spets
      phi=[Int(j^R.phi)-1 for j in 1:semisimplerank(R)]
    end
    entry["relativeFrobenius"]=phi
    entry
  end
  Dict("family"=>family,"rank"=>r,"characteristic"=>p,
    "constructorField"=>Q,"fieldBranch"=>Q==1 ? nothing : Q,"selection"=>selection,
    "rootRank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>Int.(W.F),"classPartitions"=>[c["partition"] for c in classes],"geometricClasses"=>classes,
    "seriesCount"=>length(uc.springerseries),"sourceCharacteristic"=>uc.p,"series"=>series)
end

function icc_td_export(io=stdout)
  println(io,"TSCHEVIE_ICC_TD_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-icc-twisted-d-v1")));flush(io)
  cache=Dict()
  for (family,r,p,Q,selection) in icc_td_cases()
    println(io,"TSCHEVIE_ICC_TD "*meta_json(icc_td_record(family,r,p,Q,selection,cache)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:icc_td_definitions_only) || !icc_td_definitions_only
  icc_td_export()
end

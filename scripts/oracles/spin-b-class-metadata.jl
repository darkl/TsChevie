# Odd-characteristic Spin B metadata from MIT Chevie.jl Ucl.jl/weylbc.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Clifford character normalization: Lusztig, Character sheaves on disconnected
# groups, II, Sections 14.1-14.5. No Green or ICC matrices are constructed.
spin_b_values_definitions_only=true
include(joinpath(@__DIR__,"spin-b-values.jl"))

function spin_b_class_cases()
  cases=[("spin",n,0) for n in [5,7,9,11,13,15,19,21,23]]
  append!(cases,[("spin",9,3),("spin",15,5),("spin-shear",9,3),
    ("spin-reordered",9,0),("spin-reordered",15,3)])
  cases
end

function spin_b_class_group(family,n)
  G=rootdatum(:spin,n)
  if family=="spin-shear"
    U=Matrix{Int}(I,rank(G),rank(G));V=copy(U);U[1,2]=1;V[1,2]=-1
    return rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V))
  elseif family=="spin-reordered"
    perm=vcat(2:rank(G),[1])
    return rootdatum(simpleroots(G)[perm,:],simplecoroots(G)[perm,:])
  end
  G
end

# Inflate the quotient characters and align the unique faithful character by
# its degree/central value. Native character and conjugacy-class indices can
# differ; matching every character value certifies the complete permutation.
function spin_b_class_branch(G,p,Q,models,so)
  uc=UnipotentClasses(G,p;q=Q)
  soRanks=[semisimplerank(s[:relgroup]) for s in so.springerseries]
  sourceMap=Dict{Tuple{Int,Int},Tuple{Int,Int}}()
  series=map(enumerate(uc.springerseries)) do (index,s)
    r=semisimplerank(s[:relgroup]);faithful=only(s[:Z])==-1
    if faithful
      mapped=[[c,models[c]["soOrder"]+1] for (c,a) in s[:locsys]]
    else
      j=findfirst(==(r),soRanks);isnothing(j) && error("Missing SO Springer series")
      mapped=so.springerseries[j][:locsys]
      first.(mapped)==first.(s[:locsys]) || error("Spin/SO Springer support mismatch")
    end
    for (raw,target) in zip(s[:locsys],mapped)
      sourceMap[Tuple(raw)]=Tuple(target)
    end
    hc=get(s,:hc,index==1 ? 1 : 0)
    Dict("relativeRank"=>r,"relativeCartan"=>Int.(cartan(s[:relgroup])),
      "levi"=>sort(s[:levi].-1),"defect"=>get(s,:defect,0),
      "centralCharacter"=>meta_phase.(s[:Z]),"harishChandraSeries"=>hc==0 ? nothing : hc-1,
      "localSystems"=>[pair.-1 for pair in mapped])
  end
  alignment=map(enumerate(uc.classes)) do (c,cl)
    raw=CharTable(cl.Au).irr;model=models[c]["characters"]
    all(haskey(sourceMap,(c,a)) for a in axes(raw,1)) || error("Missing geometric component character")
    permutation=map(axes(model,2)) do a
      columns=findall(j->all(raw[chi,j]==model[sourceMap[(c,chi)][2],a] for chi in axes(raw,1)),axes(raw,2))
      length(columns)==1 || error("Ambiguous component-column alignment")
      only(columns)-1
    end
    length(unique(permutation))==length(permutation) || error("Nonbijective component-column alignment")
    permutation
  end
  rational=[[c-1,a-1] for (c,model) in enumerate(models) for a in eachindex(model["classNames"])]
  names=[so.classes[c].name*(length(models[c]["classNames"])==1 ? "" : "("*models[c]["classNames"][a]*")") for (c,a) in (pair.+1 for pair in rational)]
  Dict("springerSeries"=>series,"rationalClasses"=>rational,"rationalClassNames"=>names,
    "rationalClassCounts"=>length.(alignment),"sourceClassPermutations"=>alignment)
end

function spin_b_class_record(family,n,p)
  G=spin_b_class_group(family,n)
  so=UnipotentClasses(rootdatum(:so,n),p)
  models=spin_b_components(so)
  native=UnipotentClasses(G,p)
  [c.name for c in native.classes]==[c.name for c in so.classes] || error("Spin/SO class order mismatch")
  classes=[Dict("partition"=>sort(Int.(cl.parameter);rev=true),"name"=>cl.name,
    "dimension"=>2*(nref(G)-cl.dimBu),"dimBu"=>cl.dimBu,
    "componentGroupOrder"=>model["order"],"componentClassNames"=>model["classNames"],
    "componentCharacterNames"=>model["characterNames"])
    for (cl,model) in zip(so.classes,models)]
  diagnostics=[Dict("classIndex"=>i-1,"order"=>Int(order(c.Au)),
    "elementOrders"=>[collect(pair) for pair in tally(sort(order.(elements(c.Au))))],
    "normalizedCharacterTable"=>fixture_fraction.(model["characters"]),
    "classSizes"=>model["classSizes"])
    for (i,(c,model)) in enumerate(zip(native.classes,models))]
  fields=p==0 ? [3,5,9,25] : [p,p^2]
  Dict("family"=>family,"dimension"=>n,"characteristic"=>p,"rank"=>rank(G),
    "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "classes"=>classes,"closureCovers"=>[sort(row.-1) for row in hasse(native.orderclasses)],
    "formal"=>spin_b_class_branch(G,p,1,models,so),
    "fields"=>[merge(Dict("fieldSize"=>Q),spin_b_class_branch(G,p,Q,models,so)) for Q in fields],
    "referenceDiagnostics"=>diagnostics)
end

function spin_b_class_export(io=stdout)
  println(io,"TSCHEVIE_SPIN_B_CLASS_SOURCE "*meta_json(Dict("revision"=>metadata_revision,
    "schema"=>"chevie-spin-b-class-metadata-v1")));flush(io)
  for (family,n,p) in spin_b_class_cases()
    println(io,"TSCHEVIE_SPIN_B_CLASS "*meta_json(spin_b_class_record(family,n,p)));flush(io)
    if io!==stdout println("SPIN_B_CLASS_EXPORT ",family," ",n," p=",p);flush(stdout) end
  end
  try
    UnipotentClasses(rootdatum(:spin,25),0)
    error("Expected the pinned five-odd-block component gap")
  catch exception
    message=sprint(showerror,exception)
    occursin("Au non-commutative of order 32 not implemented",message) || rethrow()
    println(io,"TSCHEVIE_SPIN_B_CLASS_GAP "*meta_json(Dict("rank"=>12,"dimension"=>25,
      "partition"=>[9,7,5,3,1],"api"=>"UnipotentClasses","error"=>message)));flush(io)
  end
end
if !isdefined(Main,:spin_b_class_definitions_only) || !spin_b_class_definitions_only
  spin_b_class_export()
end

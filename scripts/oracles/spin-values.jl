# Exact odd-characteristic Spin D inputs from MIT Chevie.jl Ucl.jl/weyld.jl.
# Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Component characters are reconstructed from Clifford central extensions;
# the C4 center and q*diagram action supersede the known source V4 model.
using LinearAlgebra: I, Diagonal
sp_values_definitions_only=true
include(joinpath(@__DIR__,"classical-sp.jl"))
sp_values_definitions_only=false

spin_coordinates(x)=[fixture_fraction((x+conj(x))/2),fixture_fraction((x-conj(x))/(2E(4)))]
function spin_polynomial(x)
  p=Pol(x)
  [Any[i-1+valuation(p),spin_coordinates(c)] for (i,c) in enumerate(coefficients(p)) if !iszero(c)]
end
function spin_phase_name(x)
  for (v,name) in [(1,"1"),(-1,"-1"),(E(4),"i"),(-E(4),"-i")]
    if x==v return name end
  end
  error("Unexpected central phase")
end
function spin_is_faithful(s,r)
  if isodd(r) return !(only(s[:Z]) in [1,-1]) end
  last(s[:Z])==-1
end
function spin_component_models(so,r,outer)
  signs=Dict((c,chi)=>first(s[:Z]) for s in so.springerseries for (c,chi) in s[:locsys])
  map(enumerate(so.classes)) do (c,cl)
    irr=CharTable(cl.Au).irr;s=size(irr,1)
    odd=filter(isodd,cl.parameter);covered=length(unique(odd))==length(odd)
    v=findfirst(j->all(irr[chi,j]==signs[(c,chi)] for chi in 1:s),1:s)
    v===nothing && error("Missing central volume in SO component")
    phases=Any[]
    if covered
      if isempty(odd)
        phase=(-1)^(div(r,2)+1)
        if endswith(cl.name,"-") phase=-phase end
        phases=[phase]
      elseif isodd(r)
        phases=[E(4),-E(4)]
      else
        phases=[-1,1]
      end
    end
    fullPoints=Tuple{Int,Int}[];fullNames=String[];fullSizes=Int[]
    for point in 1:s
      lifts=[0]
      if covered && (point==1 || point==v) lifts=[0,1] end
      for lift in lifts
        push!(fullPoints,(point,lift))
        name=classnames(cl.Au)[point]
        size=1
        if covered
          if point==1
            name=lift==0 ? "1" : "z"
          elseif point==v
            name=lift==0 ? "omega" : "z*omega"
          else
            name="lift("*name*")";size=2
          end
        end
        push!(fullNames,name);push!(fullSizes,size)
      end
    end
    retained=collect(eachindex(fullPoints))
    if covered && outer retained=filter(j->fullPoints[j][2]==0,retained) end
    chars=Matrix{Cyc{Rational{BigInt}}}(undef,s+length(phases),length(fullPoints))
    for chi in 1:s,(j,(point,lift)) in enumerate(fullPoints)
      chars[chi,j]=irr[chi,point]
    end
    if covered
      dimension=1
      if !isempty(odd) dimension=2^div(length(odd)-2,2) end
      for (k,phase) in enumerate(phases),(j,(point,lift)) in enumerate(fullPoints)
        value=0
        if point==1 value=dimension*(-1)^lift
        elseif point==v value=dimension*(-1)^lift*phase
        end
        chars[s+k,j]=value
      end
    end
    active=collect(1:s)
    if !outer append!(active,s+1:s+length(phases)) end
    weights=fullSizes[retained].//(covered ? 2s : s)
    if covered && outer weights=fill(1//s,length(retained)) end
    table=chars[active,retained]
    table*Diagonal(weights)*conj.(transpose(table))==Matrix{Int}(I,length(active),length(active)) || error("Component coset orthogonality failed")
    fullCharacters=charnames(cl.Au)
    if covered
      fullCharacters=vcat("so:".*fullCharacters,["omega="*spin_phase_name(p) for p in phases])
    end
    Dict("covered"=>covered,"outer"=>covered && outer,"order"=>covered ? 2s : s,
      "soOrder"=>s,"volumePoint"=>v,"points"=>fullPoints,"phases"=>phases,
      "classNames"=>fullNames,"classSizes"=>fullSizes,"retained"=>retained,
      "characterNames"=>fullCharacters,"active"=>active,"characters"=>chars,"weights"=>weights)
  end
end
function spin_symbols(W)
  symbols=[only(t).S for t in UnipotentCharacters(W).charSymbols]
  degeneracies=[only(t).repeats>1 ? only(t).no : nothing for t in UnipotentCharacters(W).charSymbols]
  names=map(symbols,degeneracies) do s,d
    name="("*join(s[1],",")*"|"*join(s[2],",")*")"
    if d!==nothing name*="#"*string(d) end
    name
  end
  symbols,degeneracies,names
end
function spin_value_record(family,n,Q)
  r=div(n,2);twisted=endswith(family,"-")
  raw=rootdatum(family,n);W=raw
  # An explicit identity coset also applies q-power descent in split type D.
  if !(W isa Spets) W=spets(W) end
  G=Group(W);uc=UnipotentClasses(W,0;q=Q)
  soW=rootdatum(twisted ? "so-" : "so",n)
  if !(soW isa Spets) soW=spets(soW) end
  so=UnipotentClasses(soW,0;q=Q)
  [c.name for c in uc.classes]==[c.name for c in so.classes] || error("Spin/SO support order differs")
  outer=twisted
  if isodd(r) outer=(mod(Q,4)==3)!=twisted end
  models=spin_component_models(so,r,outer)
  v=Mvp(:v);gl=GreenTable(uc;q=v^2,classes=false);ul=UnipotentValues(uc;q=v^2,classes=false)
  gl.locsys==ul.locsys || error("Local column orders differ")
  sourceMap=Dict{Tuple{Int,Int},Tuple{Int,Int}}()
  soSeries=[(semisimplerank(s[:relgroup]),first(s[:Z])) for s in so.springerseries]
  series=Dict[];greenNames=String[];bipartitions=Any[];degeneracies=Any[]
  for (i,s) in enumerate(uc.springerseries)
    m=semisimplerank(s[:relgroup]);faithful=spin_is_faithful(s,r)
    phase=first(s[:Z]);mapped=Vector{Int}[]
    if faithful
      for (c,chi) in s[:locsys]
        model=models[c];k=findfirst(==(phase),model["phases"])
        k===nothing && error("Missing faithful central character")
        push!(mapped,[c,model["soOrder"]+k])
      end
    else
      j=findfirst(==((m,phase)),soSeries)
      j===nothing && error("Missing SO Springer series")
      mapped=so.springerseries[j][:locsys]
      first.(mapped)==first.(s[:locsys]) || error("SO/Spin support correspondence differs")
    end
    for (source,target) in zip(s[:locsys],mapped)
      sourceMap[Tuple(source)]=Tuple(target)
    end
    params=Any[];degs=Any[]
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
    prefix="B"*string(m)
    if i==1 prefix=(twisted ? "2D" : "D")*string(r)
    elseif faithful prefix="spin["*spin_phase_name(phase)*"]:"*prefix
    end
    names=map(params,degs) do pair,deg
      name=prefix*":"*join(pair[1],",")*"|"*join(pair[2],",")
      if deg!==nothing name*="#"*string(deg) end
      name
    end
    append!(greenNames,names);append!(bipartitions,params);append!(degeneracies,degs)
    push!(series,Dict("relativeRank"=>m,"levi"=>s[:levi].-1,"phase"=>spin_phase_name(phase),
      "faithful"=>faithful,"localSystems"=>[p.-1 for p in mapped],"rowNames"=>names))
  end
  locals=Tuple{Int,Int}[(c,chi) for (c,model) in enumerate(models) for chi in model["active"]]
  sourceColumns=[findfirst(p->sourceMap[Tuple(p)]==target,gl.locsys) for target in locals]
  any(isnothing,sourceColumns) && error("Incomplete local-system matching")
  localGreen=gl.scalar[:,sourceColumns];localUnipotent=ul.scalar[:,sourceColumns]
  rational=Tuple{Int,Int}[(c,j) for (c,model) in enumerate(models) for j in model["retained"]]
  expand(values)=[sum(values[i,k]*models[c]["characters"][chi,a] for (k,(support,chi)) in enumerate(locals) if support==c)
    for i in axes(values,1),(c,a) in rational]
  green=expand(localGreen);unipotent=expand(localUnipotent)
  soGreen=GreenTable(so;q=v^2,classes=true)
  soColumns=soGreen.classes
  sizes=map(rational) do (c,a)
    point=models[c]["points"][a][1]
    source=soGreen.cardClass[findfirst(==([c,point]),soColumns)]
    if models[c]["covered"] && !models[c]["outer"]
      source*=models[c]["classSizes"][a]//2
    end
    source
  end
  # The regular block is fixed independently by the center: q^(Levi rank/2)
  # times its stable component character, in every relative Weyl-class row.
  regular=findfirst(c->c.dimBu==0,so.classes);regularColumns=findall(p->p[1]==regular,rational)
  start=1
  for s in series
    support=findfirst(p->p[1]==regular-1,s["localSystems"])
    for row in start:start+length(s["rowNames"])-1,j in regularColumns
      expected=zero(v)
      if support!==nothing
        chi=s["localSystems"][support][2]+1
        expected=v^length(s["levi"])*models[regular]["characters"][chi,rational[j][2]]
      end
      green[row,j]==expected || error("Independent regular Green formula failed")
    end
    start+=length(s["rowNames"])
  end
  # All unipotent central characters are trivial, so every split fiber fuses.
  for (i,(c,a)) in enumerate(rational),(j,(d,b)) in enumerate(rational)
    if c==d && models[c]["points"][a][1]==models[d]["points"][b][1]
      unipotent[:,i]==unipotent[:,j] || error("Unipotent central fusion failed")
    end
  end
  # Ordinary unipotent values and kernel-trivial Green blocks descend from SO.
  soValues=UnipotentValues(so;q=v^2,classes=true)
  soFusion=[findfirst(==([c,models[c]["points"][a][1]]),soColumns) for (c,a) in rational]
  unipotent==soValues.scalar[:,soFusion] || error("SO unipotent descent failed")
  green[axes(soGreen.scalar,1),:]==soGreen.scalar[:,soFusion] || error("SO Green descent failed")
  ordinary=dlCharTable(W)
  ordinary*unipotent==green[axes(ordinary,1),:] || error("Ordinary Green recomposition failed")
  psoW=rootdatum(twisted ? "pso-" : "pso",n)
  if !(psoW isa Spets) psoW=spets(psoW) end
  pso=UnipotentClasses(psoW,0;q=Q)
  psoGreen=GreenTable(pso;q=v^2,classes=true)
  psoValues=UnipotentValues(pso;q=v^2,classes=true)
  lifts=Dict{Tuple{Int,Int},Int}()
  for s in pso.springerseries
    m=semisimplerank(s[:relgroup]);j=findfirst(==((m,1)),soSeries)
    j===nothing && error("Missing adjoint Springer lift")
    for (pp,sp) in zip(s[:locsys],so.springerseries[j][:locsys])
      pp[1]==sp[1] || error("Adjoint support order differs")
      lifts[Tuple(pp)]=sp[2]
    end
  end
  psoPoints=map(rational) do (c,a)
    point=models[c]["points"][a][1];source=CharTable(so.classes[c].Au).irr
    target=CharTable(pso.classes[c].Au).irr
    j=findfirst(j->all(target[chi,j]==source[lifts[(c,chi)],point] for chi in axes(target,1)),axes(target,2))
    j===nothing && error("Missing adjoint component fusion")
    [c,j]
  end
  psoFusion=[findfirst(==(point),psoGreen.classes) for point in psoPoints]
  unipotent==psoValues.scalar[:,psoFusion] || error("Adjoint unipotent descent failed")
  green[axes(ordinary,1),:]==psoGreen.scalar[axes(ordinary,1),psoFusion] || error("Adjoint ordinary Green descent failed")
  # Compare literal source class tables only when their retained component
  # character tables match the independently reconstructed component model.
  sourceGreen=GreenTable(uc;q=v^2,classes=true)
  sourceUnipotent=UnipotentValues(uc;q=v^2,classes=true)
  sourceFusion=map(rational) do (c,a)
    target=models[c]["characters"]
    legacy=CharTable(uc.classes[c].Au).irr
    columns=findall(j->all(legacy[chi,j]==target[sourceMap[(c,chi)][2],a] for chi in axes(legacy,1)),axes(legacy,2))
    if length(columns)!=1 return nothing end
    findfirst(==([c,only(columns)]),sourceGreen.classes)
  end
  sourceComparison="independent-component-correction"
  if !any(isnothing,sourceFusion)
    green==sourceGreen.scalar[:,sourceFusion] || error("Reliable source Green comparison failed")
    unipotent==sourceUnipotent.scalar[:,sourceFusion] || error("Reliable source unipotent comparison failed")
    sourceComparison="full-coefficient-parity-after-label-alignment"
  end
  rawClasses=UnipotentClasses(raw,0;q=Q)
  rawRegular=only(filter(c->c.dimBu==0,rawClasses.classes))
  rawModel=Dict("order"=>Int(order(rawRegular.Au)),"classCount"=>nconjugacy_classes(rawRegular.Au),
    "elementOrders"=>[collect(p) for p in tally(sort(order.(elements(rawRegular.Au))))])
  symbols,symbolDegeneracies,unipotentNames=spin_symbols(W)
  Dict("family"=>family,"dimension"=>n,"rank"=>r,"characteristic"=>0,"fieldBranch"=>Q,
    "faithfulRetained"=>!outer,"sourceComparison"=>sourceComparison,"rawSourceRegular"=>rawModel,"simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),"frobenius"=>Int.(W.F),
    "geometricClasses"=>[Dict("name"=>c.name,"partition"=>sort(c.parameter;rev=true),"dimBu"=>c.dimBu,
      "componentOrder"=>model["order"],"componentClassNames"=>model["classNames"],
      "componentCharacterNames"=>model["characterNames"],"activeCharacters"=>model["active"].-1,
      "componentCharacters"=>spin_coordinates.(model["characters"]),"retainedClasses"=>model["retained"].-1,
      "componentClassSizes"=>model["classSizes"],"weights"=>fixture_fraction.(model["weights"])) for (c,model) in zip(so.classes,models)],
    "springerSeries"=>series,"rationalClasses"=>[collect(p).-1 for p in rational],
    "columnNames"=>[so.classes[c].name*(length(models[c]["classNames"])==1 ? "" : "("*models[c]["classNames"][a]*")") for (c,a) in rational],
    "localSystems"=>[collect(p).-1 for p in locals],
    "localSystemNames"=>[so.classes[c].name*"^("*models[c]["characterNames"][chi]*")" for (c,chi) in locals],
    "greenRowNames"=>greenNames,"rowBipartitions"=>bipartitions,"rowDegeneracies"=>degeneracies,
    "unipotentSymbols"=>symbols,"symbolDegeneracies"=>symbolDegeneracies,"unipotentRowNames"=>unipotentNames,
    "green"=>spin_polynomial.(green),"unipotent"=>spin_polynomial.(unipotent),
    "localGreen"=>spin_polynomial.(localGreen),"localUnipotent"=>spin_polynomial.(localUnipotent),
    "classSizes"=>spin_polynomial.(sizes),"regularClass"=>regular-1,
    "ordinaryDecomposition"=>fixture_fraction.(ordinary),
    "adjointFusion"=>psoFusion.-1,
    "adjointColumnNames"=>[pso.classes[c].name*(order(pso.classes[c].Au)==1 ? "" : "("*classnames(pso.classes[c].Au)[a]*")") for (c,a) in psoGreen.classes])
end
function spin_component_record(r,partition,outer)
  W=spets(rootdatum("so",2r));so=UnipotentClasses(W,0)
  c=findfirst(c->sort(c.parameter)==sort(partition),so.classes)
  c===nothing && error("Missing Clifford control support")
  model=spin_component_models(so,r,outer)[c]
  Dict("rank"=>r,"partition"=>partition,"outer"=>outer,"order"=>model["order"],
    "classNames"=>model["classNames"],"characterNames"=>model["characterNames"],
    "characters"=>spin_coordinates.(model["characters"]),"classSizes"=>model["classSizes"],
    "retained"=>model["retained"].-1,"active"=>model["active"].-1,
    "weights"=>fixture_fraction.(model["weights"]))
end
function spin_values_export(io=stdout)
  println(io,"TSCHEVIE_SPIN_VALUES_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-spin-values-v1\"}");flush(io)
  for (family,n,Q) in [("spin-",10,3),("spin-",10,9),("spin",14,3),("spin",14,9),
      ("spin",8,3),("spin-",8,3),("spin",12,3),("spin-",12,3),
      ("spin",10,3),("spin",10,9),("spin-",14,3),("spin-",14,9),("spin",16,3)]
    println(io,"TSCHEVIE_SPIN_VALUES "*meta_json(spin_value_record(family,n,Q)));flush(io)
    if io!==stdout println("SPIN_VALUES_EXPORT ",family,n," q=",Q);flush(stdout) end
    GC.gc()
  end
  for (r,p) in [(8,[7,5,3,1]),(9,[9,5,3,1])],outer in [false,true]
    println(io,"TSCHEVIE_SPIN_COMPONENT "*meta_json(spin_component_record(r,p,outer)));flush(io)
  end
end
if !isdefined(Main,:spin_values_definitions_only) || !spin_values_definitions_only
  spin_values_export()
end

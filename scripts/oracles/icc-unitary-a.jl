# Exact unitary ICC data from MIT Chevie.jl Ucl.jl and tbl/weyl2a.jl.
# Frank Luebeck & Jean Michel (C) 1992--2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
icc_center_definitions_only=true
include(joinpath(@__DIR__,"icc-split-a-center.jl"))

function icc_unitary_cases()
  cases=[("u",[3],0,1,"all"),("su",[3],0,2,"all"),
    ("su",[4],0,5,"all"),("su",[6],0,3,"all"),("su",[6],2,2,"all")]
  for n in [2,3,4,6,8],family in ["u","su","psu"]
    c=(family,[n],0,1,"all")
    if !(c in cases)
      push!(cases,c)
    end
  end
  for (n,p,Q) in [(3,2,2),(3,3,3),(3,2,4),(3,0,5),
    (4,0,3),(4,3,3),(4,2,2),
    (6,0,2),(6,0,4),(6,0,5),(6,3,3),(6,2,4),(6,5,5),
    (8,0,3),(8,0,7),(8,2,2),(8,3,3)]
    c=("su",[n],p,Q,"all")
    if !(c in cases)
      push!(cases,c)
    end
  end
  append!(cases,[(family,[n],p,Q,"all") for family in ["u","psu"]
    for (n,p,Q) in [(3,2,2),(4,3,3),(6,5,5),(8,7,7)]])
  append!(cases,[("sumod",args,p,Q,"all") for (args,p,Q) in [
    ([4,2],0,3),([4,2],2,2),([6,2],0,5),([6,2],2,2),
    ([6,3],0,2),([6,3],3,3),([8,4],0,3),([8,4],0,7),
    ([9,3],2,8),([9,3],3,3)]])
  append!(cases,[("su",[9],2,8,"all"),("su",[9],2,2,"nonprincipal"),
    ("su",[10],0,9,"nonprincipal"),("su",[12],0,11,"nonprincipal"),
    ("sumod",[12,4],0,3,"nonprincipal"),
    ("su-shear",[6],3,3,"all"),("sumod-shear",[6,3],2,2,"all"),
    ("su-torus",[4,1],0,3,"all"),("su-torus-central-inverse",[4,1],0,3,"all"),
    ("sumod-torus",[4,2,1],3,3,"all"),
    ("su-roots-reordered",[4],0,3,"all"),("su-roots-reordered",[6],0,5,"all"),
    ("u",[1],0,1,"all")])
  cases
end

function icc_unitary_group(family,args)
  if family=="sumod"
    G=rootdatum(:slmod,args...)
    return spets(G,-Matrix{Int}(I,rank(G),rank(G)))
  elseif family in ["su-shear","sumod-shear"]
    if family=="sumod-shear"
      WF=icc_unitary_group("sumod",args)
    else
      WF=rootdatum(:su,args...)
    end
    G=Group(WF);U=Matrix{Int}(I,rank(G),rank(G));V=copy(U);U[1,2]=1;V[1,2]=-1
    H=rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V))
    return spets(H,V*WF.F*U)
  elseif family in ["su-torus","su-torus-central-inverse","sumod-torus"]
    if family=="sumod-torus"
      WF=icc_unitary_group("sumod",args[1:2]);extra=args[3]
    else
      WF=rootdatum(:su,args[1]);extra=args[2]
    end
    G=Group(WF);padding=zeros(Int,semisimplerank(G),extra)
    H=rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
    F=Matrix{Int}(I,rank(H),rank(H));F[1:rank(G),1:rank(G)]=WF.F
    if family=="su-torus-central-inverse"
      for i in rank(G)+1:rank(H)
        F[i,i]=-1
      end
    end
    return spets(H,F)
  elseif family=="su-roots-reordered"
    WF=rootdatum(:su,args...);G=Group(WF)
    if only(args)==4
      perm=[2,3,1]
    else
      perm=[3,1,5,2,4]
    end
    H=rootdatum(simpleroots(G)[perm,:],simplecoroots(G)[perm,:])
    return spets(H,WF.F)
  end
  rootdatum(Symbol(family),args...)
end

function icc_unitary_relative(R)
  S=R
  if R isa Spets
    S=Group(R)
  end
  r=semisimplerank(S);indices=Int[]
  if r>0
    indices=Int.(only(refltype(S)).indices)
  end
  rawphi=collect(1:r)
  if R isa Spets
    rawphi=[Int(i^R.phi) for i in 1:r]
  end
  Dict("relativeRank"=>r,"relativeCartan"=>Int.(cartan(S)[indices,indices]),
    "relativeFrobenius"=>[findfirst(==(rawphi[i]),indices)-1 for i in indices],
    "sourceRelativeCartan"=>Int.(cartan(S)),"sourceRelativeFrobenius"=>rawphi.-1,
    "relativeSimpleRootOrder"=>indices.-1)
end

# QuotientAu in the source sends the cyclic generator to the quotient generator.
# Pull back using the literal character tables, rather than a display convention.
function icc_unitary_pullback(geometry,uc,locsys)
  map(locsys) do (c,a)
    effective=uc.classes[c].Au;geometric=geometry.classes[c].Au;phase=1
    if order(effective)>1
      column=position_class(effective,only(gens(effective)))
      phase=CharTable(effective).irr[a,column]
    end
    column=1
    if order(geometric)>1
      column=position_class(geometric,only(gens(geometric)))
    end
    index=findfirst(==(phase),CharTable(geometric).irr[:,column])
    isnothing(index) && error("Effective component character does not pull back")
    [c,index]
  end
end

function icc_unitary_matrices!(cache,W,uc,i,q)
  s=uc.springerseries[i];R=s[:relgroup];relative=icc_unitary_relative(R)
  b=Int.([uc.classes[c].dimBu for (c,a) in s[:locsys]])
  key=(nref(W),semisimplerank(W),Tuple(vec(relative["sourceRelativeCartan"])),
    Tuple(relative["sourceRelativeFrobenius"]),Tuple(charnames(R)),Tuple(b))
  if haskey(cache,key)
    return cache[key]
  end
  t=ICCTable(uc,i;q);omega=icc_center_omega(W,t,q)
  for matrix in [t.scalar,t.L,omega]
    icc_center_assert_exact(matrix)
  end
  transpose(t.scalar)*t.L*t.scalar==omega || error("Unitary ICC independent pairing identity differs")
  result=(scalar=t.scalar,L=t.L,omega=omega,blocks=t.blocks)
  cache[key]=result
  result
end

function icc_unitary_series(W,geometry,uc,i,q,p,Q,cache)
  s=uc.springerseries[i];R=s[:relgroup];data=icc_unitary_matrices!(cache,W,uc,i,q)
  pulled=icc_unitary_pullback(geometry,uc,s[:locsys]);d=get(s,:typeAOrder,1)
  center=Int(order(last(geometry.classes).Au));effective=Int(order(last(uc.classes).Au))
  fields=[q for q in [2,3,4,5,7,8,9,11,13,16,17,19,23,25,27,31,37,47,49,64,81]
    if (q+1)%d==0 && (p==0 || first(first(factor(q)))==p) && (Q==1 || gcd(center,q+1)==effective)]
  fields=fields[1:min(end,3)]
  numeric=map(fields) do value
    Dict("fieldSize"=>value,"scalar"=>[string(BigInt(x(big(value)))) for x in data.scalar],
      "L"=>[string(BigInt(x(big(value)))) for x in data.L],
      "omega"=>[string(BigInt(x(big(value)))) for x in data.omega])
  end
  merge(icc_unitary_relative(R),Dict("series"=>i-1,"seriesCount"=>length(uc.springerseries),
    "centralCharacter"=>meta_phase.(s[:Z]),"centralCharacterOrder"=>d,
    "levi"=>Int.(s[:levi]).-1,"dimBu"=>Int.([uc.classes[c].dimBu for (c,a) in s[:locsys]]),
    "blocks"=>[Int.(x).-1 for x in data.blocks],"localSystems"=>[Int.(x).-1 for x in pulled],
    "effectiveLocalSystems"=>[Int.(x).-1 for x in s[:locsys]],
    "rowNames"=>[name(IOContext(stdout,:TeX=>false,:locsys=>a),geometry.classes[c]) for (c,a) in pulled],
    "effectiveRowNames"=>[name(IOContext(stdout,:TeX=>false,:locsys=>a),uc.classes[c]) for (c,a) in s[:locsys]],
    "columnNames"=>charnames(R),"scalar"=>fixture_polynomial.(data.scalar),
    "L"=>fixture_polynomial.(data.L),"omega"=>fixture_polynomial.(data.omega),"specializations"=>numeric))
end

function icc_unitary_record(family,args,p,Q,selection,cache)
  WF=icc_unitary_group(family,args)
  if !(WF isa Spets)
    WF=spets(WF)
  end
  W=Group(WF);geometry=UnipotentClasses(W,p);uc=UnipotentClasses(WF,p;q=Q)
  q=Pol([big(0),big(1)]);indices=collect(eachindex(uc.springerseries));fieldBranch=nothing
  if Q!=1
    fieldBranch=Q
  end
  if selection=="nonprincipal"
    indices=indices[2:end]
  end
  classes=[Dict("partition"=>Int.(c.parameter),"name"=>c.name,
    "dimension"=>2*(nref(W)-c.dimBu),"dimBu"=>c.dimBu,"componentGroupOrder"=>Int(order(c.Au))) for c in geometry.classes]
  Dict("family"=>family,"parameters"=>args,"characteristic"=>p,"constructorField"=>Q,
    "fieldBranch"=>fieldBranch,"selection"=>selection,"sourceCharacteristic"=>uc.p,
    "rootRank"=>rank(W),"simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
    "F"=>Int.(WF.F),"rootFrobenius"=>[Int(i^WF.phi)-1 for i in 1:semisimplerank(W)],
    "geometricClasses"=>classes,"classPartitions"=>[c["partition"] for c in classes],
    "geometricComponentCharacterNames"=>[charnames(c.Au) for c in geometry.classes],
    "effectiveComponentOrders"=>[Int(order(c.Au)) for c in uc.classes],
    "effectiveComponentCharacterNames"=>[charnames(c.Au) for c in uc.classes],
    "seriesCount"=>length(uc.springerseries),"series"=>[icc_unitary_series(W,geometry,uc,i,q,p,Q,cache) for i in indices])
end

function icc_unitary_export(io=stdout)
  println(io,"TSCHEVIE_ICC_UNITARY_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-icc-unitary-a-v1")));flush(io)
  cache=Dict()
  for (family,args,p,Q,selection) in icc_unitary_cases()
    println(io,"TSCHEVIE_ICC_UNITARY "*meta_json(icc_unitary_record(family,args,p,Q,selection,cache)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:icc_unitary_definitions_only) || !icc_unitary_definitions_only
  icc_unitary_export()
end

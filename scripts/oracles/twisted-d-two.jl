# Frobenius-permuted A1 x A1 exact data from MIT Chevie.jl Ucl.jl and Uch.jl.
# Jean Michel, Goetz Pfeiffer, Frank Luebeck and The Chevie Team (1994-2012).
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Generation is explicit; ordinary tests read the committed exact coefficients.
split_so_four_definitions_only=true
include(joinpath(@__DIR__,"split-so-four.jl"))

function td2_base(family)
  if family=="cso-"
    return spets(rootdatum(:cso,4),Perm(1,2))
  elseif family=="gspin-"
    C=rootdatum(:cso,4)
    return spets(rootdatum(simplecoroots(C),simpleroots(C)),Perm(1,2))
  elseif family=="gl-orbit"
    G=rootdatum(:gl,2)*rootdatum(:gl,2)
    return spets(G,[0 0 1 0;0 0 0 1;1 0 0 0;0 1 0 0])
  end
  rootdatum(Symbol(family),4)
end

function td2_group(family,variant)
  W=td2_base(family);G=Group(W);R=Int.(simpleroots(G));S=Int.(simplecoroots(G));F=Int.(W.F);n=rank(G)
  if variant=="reordered"
    return spets(rootdatum(R[[2,1],:],S[[2,1],:]),F)
  elseif variant=="shear"
    U=Matrix{Int}(I,n,n);V=copy(U);U[1,n]=1;V[1,n]=-1
    return spets(rootdatum(R*U,S*transpose(V)),V*F*U)
  elseif variant in ["central-inverse","central-shear","central-four"]
    d=variant=="central-four" ? 2 : 1
    R=hcat(R,zeros(Int,2,d));S=hcat(S,zeros(Int,2,d))
    A=Matrix{Int}(I,n+d,n+d);A[1:n,1:n]=F
    if d==2 A[n+1:n+2,n+1:n+2]=[0 -1;1 0]
    else A[n+1,n+1]=-1 end
    if variant=="central-shear"
      U=Matrix{Int}(I,n+d,n+d);V=copy(U);U[1,n+d]=1;V[1,n+d]=-1
      R=R*U;S=S*transpose(V);A=V*A*U
    end
    return spets(rootdatum(R,S),A)
  end
  variant=="standard" || error("Unknown twisted-D2 frame")
  W
end

function td2_class(c,p)
  parameters=[Int.(part) for part in c.parameter]
  Dict("name"=>c.name,"rootPartitions"=>parameters,"partition"=>so4_jordan(parameters,p),
    "dimension"=>4-2c.dimBu,"dimBu"=>c.dimBu,"componentGroupOrder"=>Int(order(c.Au)),
    "componentClassNames"=>classnames(c.Au),"componentCharacterNames"=>charnames(c.Au),
    "componentClassSizes"=>Int.(classinfo(c.Au).classes),"characters"=>product_coefficient.(CharTable(c.Au).irr))
end

# Full geometric characters determine component multiplication, F-coinvariants,
# and the pullback of the effective source characters without a class-index guess.
function td2_component_descent(full,effective)
  C=CharTable(full.Au).irr;E0=CharTable(effective.Au).irr;n=size(C,2)
  names=classnames(full.Au)
  perm=collect(1:n)
  if n==4
    perm=[findfirst(==(join(reverse(split(name,",")),",")),names) for name in names]
  end
  character_perm=[findfirst(j->C[j,:]==C[i,perm],1:size(C,1)) for i in axes(C,1)]
  product(i,j)=only(k for k in 1:n if C[:,k]==C[:,i].*C[:,j])
  subgroup=Set([1])
  for i in 1:n
    d=product(i,perm[i]);union!(subgroup,[product(x,d) for x in collect(subgroup)])
  end
  remaining=Set(1:n);reps=Int[];sizes=Int[]
  while !isempty(remaining)
    i=minimum(remaining);coset=[product(i,x) for x in subgroup]
    push!(reps,i);push!(sizes,length(coset));setdiff!(remaining,coset)
  end
  length(reps)==size(E0,2) || error("Component coinvariant count differs")
  pullback=[only(i for i in axes(C,1) if character_perm[i]==i && C[i,reps]==E0[j,:]) for j in axes(E0,1)]
  Dict("classPermutation"=>perm.-1,"characterPermutation"=>character_perm.-1,
    "stableCharacterIndices"=>pullback.-1,"representatives"=>reps.-1,
    "twistedClassNames"=>classnames(effective.Au),"twistedClassSizes"=>sizes)
end

# A permuted A1 pair has one orbit character parameter, despite having two
# geometric irreducible root components. Read that native orbit parameter.
function td2_catalog(W,v)
  u=UnipotentCharacters(W);q=v^2
  records=map(eachindex(u.a)) do i
    length(u.charSymbols[i])==1 || error("Expected one Frobenius orbit")
    S=only(u.charSymbols[i]);length(S.S)==1 || error("Expected type-A partition")
    Dict("name"=>charnames(u)[i],"parameter"=>Dict("kind"=>"partition","parts"=>Int.(partβ(only(S.S)))),
      "degree"=>product_polynomial(degrees(u,q)[i]),"fakeDegree"=>product_polynomial(fakedegrees(u,q)[i]),
      "aTwice"=>2u.a[i],"ATwice"=>2u.A[i],"frobeniusEigenvalue"=>product_phase(eigen(u)[i]))
  end
  families=map(u.families) do f
    Dict("name"=>f.name,"characterIndices"=>Int.(f.charNumbers).-1,"labels"=>f.charLabels,
      "fourier"=>product_coefficient.(fourier(f)),"specialCharacter"=>f.charNumbers[special(f)]-1,
      "cospecialCharacter"=>f.charNumbers[cospecial(f)]-1)
  end
  sort!(families;by=f->minimum(f["characterIndices"]))
  function hc(s)
    R=reflection_group(s[:relativeType]);H=R isa Spets ? Group(R) : R;n=semisimplerank(H)
    d=Dict("relativeRank"=>n,"relativeCartan"=>product_coefficient.(cartan(H)),
      "levi"=>Int.(s[:levi]).-1,"characterIndices"=>Int.(s[:charNumbers]).-1,
      "parameterExponents"=>Int.(get(s,:parameterExponents,Int[])),"cuspidalName"=>s[:cuspidalName],
      "frobeniusEigenvalue"=>product_phase(s[:eigenvalue]))
    if R isa Spets && any(i^R.phi!=i for i in 1:n) d["relativeFrobenius"]=[Int(i^R.phi)-1 for i in 1:n] end
    d
  end
  Dict("characters"=>records,"families"=>families,"harishChandraSeries"=>hc.(u.harishChandra),
    "almostHarishChandraSeries"=>hc.(u.almostHarishChandra))
end

function td2_record(W,p,Q)
  G=Group(W);v=Mvp(:v);q=v^2;uc=UnipotentClasses(W,p;q=Q)
  split=UnipotentClasses(G,p;q=Q)
  geometric=[only(c for c in split.classes if c.name==effective.name) for effective in uc.classes]
  descent=[td2_component_descent(full,effective) for (full,effective) in zip(geometric,uc.classes)]
  pieces=[ICCTable(uc,i;q=Pol([big(0),big(1)])) for i in eachindex(uc.springerseries)]
  green=GreenTable(uc;q,classes=true,icc=pieces);local_green=GreenTable(uc;q,classes=false,icc=pieces)
  original_error="";value_uc=uc;value_pieces=pieces
  try
    UnipotentValues(uc;q,classes=true,icc=pieces)
  catch e
    original_error=sprint(showerror,e)
    occursin("Springer/Harish-Chandra correspondence",original_error) || rethrow()
    # Ucl.jl documents hc=0 for systems outside the unipotent Lusztig series.
    # The orbit constructor omits this field on the regular nontrivial centre.
    # Copy only the record and dictionaries; never modify its cached native data.
    series=[copy(s) for s in uc.springerseries]
    for (i,s) in enumerate(series)
      if i>1
        any(!isone,s[:Z]) || error("Unexpected principal-central nonprincipal series")
        s[:hc]=0
      end
    end
    value_uc=Chevie.Ucl.UnipotentClasses(uc.classes,uc.p,uc.orderclasses,series,copy(uc.prop))
    value_pieces=[ICCTable(value_uc,i;q=Pol([big(0),big(1)])) for i in eachindex(series)]
  end
  values=UnipotentValues(value_uc;q,classes=true,icc=value_pieces)
  local_values=UnipotentValues(value_uc;q,classes=false,icc=value_pieces)
  # Independent isogeny control: the adjoint routine succeeds with no metadata
  # adjustment, and every native rational class maps to its geometric support.
  adjoint=UnipotentClasses(rootdatum(Symbol("pso-"),4),p;q=Q)
  adjoint_values=UnipotentValues(adjoint;q,classes=true)
  values.scalar==adjoint_values.scalar[:,[pair[1] for pair in green.classes]] || error("Adjoint value pullback differs")
  classnames_public=[uc.classes[c].name*(order(uc.classes[c].Au)==1 ? "" : "("*classnames(uc.classes[c].Au)[a]*")") for (c,a) in green.classes]
  series=map(enumerate(uc.springerseries)) do (i,s)
    R=s[:relgroup];P=pieces[i];dims=Int.(P.dimBu)
    Dict("relativeRank"=>semisimplerank(R),"relativeCartan"=>Int.(cartan(Group(R))),
      "relativeFrobenius"=>[Int(j^R.phi)-1 for j in 1:semisimplerank(R)],
      "levi"=>sort(s[:levi].-1),"centralCharacter"=>product_phase.(s[:Z]),
      "hc"=>get(s,:hc,i==1 ? 1 : 0)-1,"localSystems"=>[pair.-1 for pair in s[:locsys]],
      "characterNames"=>charnames(R),"greenClassNames"=>classnames(R),"greenWords"=>[word.-1 for word in classinfo(R).classwords],
      "icc"=>Dict("scalar"=>product_matrix(map(x->x(q),P.scalar)),"L"=>product_matrix(map(x->x(q),P.L)),
        "omega"=>product_matrix(map(x->x(q),transpose(P.scalar)*P.L*P.scalar)),"dimBu"=>dims,
        "blocks"=>[[j-1 for j in eachindex(dims) if dims[j]==d] for d in sort(unique(dims);rev=true)]))
  end
  Dict("simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),"rank"=>rank(G),"F"=>Int.(W.F),
    "classes"=>td2_class.(uc.classes,p),"geometricClasses"=>td2_class.(geometric,p),"componentDescent"=>descent,
    "closure"=>so4_covers([sort(r.-1) for r in hasse(uc.orderclasses)]),"series"=>series,
    "rationalClasses"=>[pair.-1 for pair in green.classes],"columnNames"=>classnames_public,
    "localSystems"=>[pair.-1 for pair in local_green.locsys],
    "green"=>product_matrix(green.scalar),"localGreen"=>product_matrix(local_green.scalar),
    "unipotent"=>product_matrix(values.scalar),"localUnipotent"=>product_matrix(local_values.scalar),
    "classSizes"=>product_polynomial.(green.cardClass),"catalog"=>td2_catalog(W,v),
    "nativeValuesError"=>original_error,"adjointValueControl"=>product_matrix(adjoint_values.scalar))
end

function twisted_d_two_export(io=stdout)
  directory=dirname(pathof(Chevie))
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(directory,p))))) for p in ["Ucl.jl","Uch.jl","Families.jl"]]
  digest=bytes2hex(sha256(read(joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch"))))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay differs")
  println(io,"TSCHEVIE_TD2_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-twisted-d-two-v1",
    "sourceFiles"=>files,"sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest))));flush(io)
  families=["so-","pso-","spin-","gpin-","cso-","gspin-"]
  specs=[(f,"standard",p,Q) for f in families for (p,Q) in [(0,3),(3,3),(5,5),(3,9),(5,25)]]
  append!(specs,[(f,v,3,3) for f in families[1:3] for v in ["reordered","shear","central-inverse","central-shear","central-four"]])
  append!(specs,[(f,v,3,3) for f in families[4:6] for v in ["shear","central-inverse"]])
  append!(specs,[("gl-orbit","standard",p,Q) for (p,Q) in [(0,3),(3,3),(5,5)]])
  for (family,variant,p,Q) in specs
    record=Dict("family"=>family,"variant"=>variant,"characteristic"=>p,"fieldSize"=>Q,
      "data"=>td2_record(td2_group(family,variant),p,Q))
    println(io,"TSCHEVIE_TD2 "*meta_json(record));flush(io)
  end
end
if !isdefined(Main,:twisted_d_two_definitions_only) || !twisted_d_two_definitions_only
  twisted_d_two_export()
end

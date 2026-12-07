# Exact cyclic-factor oracles from MIT Chevie.jl Ucl.jl, Uch.jl and Cosets.jl.
# Jean Michel, Goetz Pfeiffer and The Chevie Team (1994-2012).
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only. Whole-coset Green/ICC data and return factors are separate checks.
cycle_levi_definitions_only=true
include(joinpath(@__DIR__,"factor-cycle-levi.jl"))
products_definitions_only=true
include(joinpath(@__DIR__,"products.jl"))

function cycle_table_catalog(W,v)
  u=UnipotentCharacters(W);q=v^2
  Dict("names"=>charnames(u),"parameters"=>[[Int.(partβ(only(S.S))) for S in row] for row in u.charSymbols],
    "degrees"=>product_polynomial.(degrees(u,q)),"fakeDegrees"=>product_polynomial.(fakedegrees(u,q)),
    "a"=>Int.(u.a),"A"=>Int.(u.A),"phases"=>product_phase.(eigen(u)))
end
function cycle_table_native(W,p,Q)
  uc=UnipotentClasses(W,p;q=Q);v=Mvp(:v)
  # Nontrivial type-A central characters have zero restriction on unipotent
  # characters. The pinned whole-product catalog omits this :hc=0 annotation.
  # Record the repaired metadata explicitly; no reference source is modified.
  zeroed=Int[]
  for (i,s) in enumerate(uc.springerseries)
    if !haskey(s,:hc) && any(!isone,s[:Z])
      all(t->all(x->x.series==:A,t.orbit),refltype(W)) || error("Uncertified missing hc annotation")
      s[:hc]=0;push!(zeroed,i-1)
    end
  end
  pieces=[ICCTable(uc,i) for i in eachindex(uc.springerseries)]
  tables=[GreenTable(uc;q=v^2,classes=c,icc=pieces) for c in [true,false]]
  values=[UnipotentValues(uc;q=v^2,classes=c,icc=pieces) for c in [true,false]]
  Dict("classNames"=>[c.name for c in uc.classes],"componentNames"=>[classnames(c.Au) for c in uc.classes],
    "componentCharacters"=>[product_coefficient.(CharTable(c.Au).irr) for c in uc.classes],
    "rationalClasses"=>[x.-1 for x in tables[1].classes],"localSystems"=>[x.-1 for x in tables[2].locsys],
    "green"=>product_matrix(tables[1].scalar),"localGreen"=>product_matrix(tables[2].scalar),
    "unipotent"=>product_matrix(values[1].scalar),"localUnipotent"=>product_matrix(values[2].scalar),
    "classSizes"=>product_polynomial.(Pol.(tables[1].cardClass)),"zeroCentralSeries"=>zeroed,
    "greenWords"=>[[w.-1 for w in classinfo(s[:relgroup]).classwords] for s in uc.springerseries],
    "series"=>[Dict("relativeRank"=>semisimplerank(s[:relgroup]),"relativeCartan"=>Int.(cartan(Group(s[:relgroup]))),
      "relativeFrobenius"=>[Int(j^s[:relgroup].phi)-1 for j in 1:semisimplerank(s[:relgroup])],
      "levi"=>sort(s[:levi].-1),"centralCharacter"=>product_phase.(s[:Z]),
      "localSystems"=>[x.-1 for x in s[:locsys]],
      "scalar"=>product_matrix(map(x->x(v^2),pieces[i].scalar)),
      "L"=>product_matrix(map(x->x(v^2),pieces[i].L)),
      "omega"=>product_matrix(map(x->x(v^2),transpose(pieces[i].scalar)*pieces[i].L*pieces[i].scalar)),
      "dimBu"=>pieces[i].dimBu) for (i,s) in enumerate(uc.springerseries)],
    "catalog"=>cycle_table_catalog(W,v))
end
function cycle_table_export(io=stdout)
  sourceDirectory=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(sourceDirectory)) rev-parse HEAD`)
  revision==f4_class_revision || error("Reference pin differs")
  paths=["Ucl.jl","Uch.jl","Cosets.jl","tbl/weyla.jl","tbl/weyl2a.jl"]
  println(io,"TSCHEVIE_CYCLE_TABLES_SOURCE "*hc_a_json(Dict("revision"=>revision,
    "sourceFiles"=>[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(sourceDirectory,p))))) for p in paths])));flush(io)
  specs=[(name="sl2-pair",n=2,d=2,p=3,q=3,flip=false,inverse=false,extra=false),
    (name="sl3-pair-q2",n=3,d=2,p=2,q=2,flip=false,inverse=false,extra=false),
    (name="sl3-pair-q4",n=3,d=2,p=2,q=4,flip=false,inverse=false,extra=false),
    (name="sl3-pair-q3",n=3,d=2,p=3,q=3,flip=false,inverse=false,extra=false),
    (name="sl3-return-flip",n=3,d=2,p=2,q=2,flip=true,inverse=false,extra=false),
    (name="sl3-inverse-flip",n=3,d=2,p=2,q=2,flip=true,inverse=true,extra=false),
    (name="sl2-triple",n=2,d=3,p=3,q=3,flip=false,inverse=false,extra=false),
    (name="sl3-pair-sl2",n=3,d=2,p=2,q=2,flip=false,inverse=false,extra=true)]
  for spec in specs
    H=rootdatum(:sl,spec.n);W=cycle_levi_group(H,spec.d;flip=spec.flip,inverse=spec.inverse,extra=spec.extra)
    F=Int.(W.F);r=rank(H);returned=(F^spec.d)[1:r,1:r];R=spets(H,returned);v=Mvp(:v)
    reference=product_factor_record(R,spec.p,spec.q^spec.d,v^spec.d)
    fixed=spec.extra ? product_factor_record(rootdatum(:sl,2),spec.p,spec.q,v) : nothing
    full=UnipotentClasses(Group(W),spec.p)
    geometric=Dict("names"=>[c.name for c in full.classes],"dimBu"=>[c.dimBu for c in full.classes],
      "componentOrders"=>[Int(order(c.Au)) for c in full.classes],"closure"=>[sort(r.-1) for r in hasse(full.orderclasses)],
      "series"=>[Dict("centralCharacter"=>product_phase.(s[:Z]),"localSystems"=>[x.-1 for x in s[:locsys]]) for s in full.springerseries])
    record=Dict("name"=>spec.name,"extensionDegree"=>spec.d,"dimension"=>spec.n,"fieldSize"=>spec.q,"characteristic"=>spec.p,
      "simpleRoots"=>Int.(simpleroots(Group(W))),"simpleCoroots"=>Int.(simplecoroots(Group(W))),"rank"=>rank(W),"F"=>F,
      "reference"=>reference,"fixedReference"=>fixed,"geometric"=>geometric,"native"=>cycle_table_native(W,spec.p,spec.q))
    println(io,"TSCHEVIE_CYCLE_TABLES "*hc_a_json(record));flush(io);GC.gc()
  end
end
if !isdefined(Main,:cycle_tables_definitions_only) || !cycle_tables_definitions_only cycle_table_export() end

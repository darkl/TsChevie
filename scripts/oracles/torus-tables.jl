# Exact torus and torus-product oracles from MIT Chevie.jl Ucl.jl and Uch.jl.
# Jean Michel, Goetz Pfeiffer, Frank Luebeck and The Chevie Team (1994-2012).
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; the common exporter supplies the exact Phi24 basis.
products_definitions_only=true
include(joinpath(@__DIR__,"products.jl"))

function torus_table_input(label)
  if label=="torus0" return torus(0)
  elseif label=="torus2" return torus(2)
  elseif label=="torus5" return torus(5)
  elseif label=="inverse2" return spets(torus(2),[-1 0;0 -1])
  elseif label=="swap2" return spets(torus(2),[0 1;1 0])
  elseif label=="cycle3" return spets(torus(3),[0 1 0;0 0 1;1 0 0])
  elseif label=="order3" return spets(torus(2),[0 -1;1 -1])
  elseif label=="order4" return spets(torus(2),[0 -1;1 0])
  elseif label=="order6" return spets(torus(2),[0 -1;1 1])
  elseif label=="gl1" return rootdatum(:gl,1)
  elseif label=="u1" return rootdatum(:u,1)
  elseif label=="gl2" return rootdatum(:gl,2)
  elseif label=="u2" return rootdatum(:u,2)
  elseif label=="sl2" return rootdatum(:sl,2)
  end
  error("Unknown fixed torus case")
end

function torus_table_datum(W)
  G=W isa Spets ? Group(W) : W
  Dict("rank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),
    "simpleCoroots"=>Int.(simplecoroots(G)),"coset"=>W isa Spets,
    "F"=>W isa Spets ? Int.(W.F) : Matrix{Int}(I,rank(G),rank(G)))
end

function torus_table_record(W,p,Q)
  G=W isa Spets ? Group(W) : W
  uc=UnipotentClasses(W,p;q=Q);v=Mvp(:v);q=v^2
  pieces=[ICCTable(uc,i;q=Pol([big(0),big(1)])) for i in eachindex(uc.springerseries)]
  green=GreenTable(uc;q,classes=true,icc=pieces)
  actual=UnipotentValues(uc;q,classes=true,icc=pieces)
  localGreen=GreenTable(uc;q,classes=false,icc=pieces)
  localActual=UnipotentValues(uc;q,classes=false,icc=pieces)
  classes=map(uc.classes) do c
    partition=semisimplerank(G)==0 ? Int[] : Int.(c.parameter)
    Dict("name"=>c.name,"partition"=>partition,"dimension"=>2*(nref(G)-c.dimBu),
      "dimBu"=>c.dimBu,"componentGroupOrder"=>Int(order(c.Au)),
      "componentClassNames"=>classnames(c.Au),"componentCharacterNames"=>charnames(c.Au),
      "componentClassSizes"=>Int.(classinfo(c.Au).classes),
      "componentCharacters"=>product_coefficient.(CharTable(c.Au).irr))
  end
  series=map(enumerate(uc.springerseries)) do (i,s)
    R=s[:relgroup];H=R isa Spets ? Group(R) : R;t=pieces[i]
    omega=transpose(t.scalar)*t.L*t.scalar
    Dict("relativeRank"=>semisimplerank(R),"relativeCartan"=>Int.(cartan(H)),
      "levi"=>sort(Int.(s[:levi]).-1),"centralCharacter"=>product_phase.(s[:Z]),
      "defect"=>get(s,:defect,0),"harishChandraSeries"=>get(s,:hc,i==1 ? 1 : 0)==0 ? nothing : get(s,:hc,1)-1,
      "localSystems"=>[Int.(x).-1 for x in s[:locsys]],
      "dimBu"=>Int.(t.dimBu),"blocks"=>[Int.(x).-1 for x in t.blocks],
      "rowNames"=>[uc.classes[c].name*(all(isone,CharTable(uc.classes[c].Au).irr[a,:]) ? "" : "^("*charnames(uc.classes[c].Au)[a]*")") for (c,a) in t.locsys],
      "columnNames"=>charnames(R),"greenRowNames"=>classnames(R),
      "scalar"=>product_matrix(map(x->x(q),t.scalar)),
      "L"=>product_matrix(map(x->x(q),t.L)),"omega"=>product_matrix(map(x->x(q),omega)))
  end
  pairs=[Int.(x).-1 for x in green.classes]
  names=[uc.classes[c+1].name*(order(uc.classes[c+1].Au)==1 ? "" : "("*classnames(uc.classes[c+1].Au)[a+1]*")") for (c,a) in pairs]
  Dict("datum"=>torus_table_datum(W),"classes"=>classes,
    "closureCovers"=>[sort(Int.(row).-1) for row in hasse(uc.orderclasses)],
    "springerSeries"=>series,"rationalClasses"=>pairs,"rationalClassNames"=>names,
    "localSystems"=>[Int.(x).-1 for x in localGreen.locsys],
    "greenRowNames"=>vcat([classnames(R) for R in green.relgroups]...),
    "characterNames"=>charnames(UnipotentCharacters(W)),
    "green"=>product_matrix(green.scalar),"unipotent"=>product_matrix(actual.scalar),
    "localGreen"=>product_matrix(localGreen.scalar),"localUnipotent"=>product_matrix(localActual.scalar),
    "classSizes"=>product_polynomial.([Pol(x) for x in green.cardClass]))
end

function torus_tables_export(io=stdout)
  sourceDirectory=dirname(pathof(Chevie))
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(sourceDirectory,p))))) for p in ["Ucl.jl","Uch.jl","Families.jl"]]
  println(io,"TSCHEVIE_TORUS_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-torus-tables-v1","sourceFiles"=>files)));flush(io)
  specs=[([label],0,3) for label in ["torus0","gl1","u1","torus2","torus5","inverse2","swap2","cycle3","order3","order4","order6"]]
  append!(specs,[([label],p,p) for label in ["gl1","u1"] for p in [2,3]])
  append!(specs,[(labels,p,Q) for (labels,p,Q) in [
    (["gl2","gl1"],0,3),(["gl2","u1"],0,3),(["u2","gl1"],0,3),
    (["sl2","gl1"],3,3),(["sl2","u1"],3,3),(["sl2","u1"],2,2),
    (["gl1","gl2","u1"],0,3),(["inverse2","gl2"],0,3),(["gl1","u1"],0,3)]])
  for (labels,p,Q) in specs
    factors=torus_table_input.(labels)
    W=first(factors)
    if length(factors)>1
      # Preserve central directions: multiplying cosets can retain only their reflection representation.
      groups=[f isa Spets ? Group(f) : f for f in factors]
      W=prod(groups)
      if any(f->f isa Spets,factors)
        F=cat([f isa Spets ? Int.(f.F) : Matrix{Int}(I,rank(f),rank(f)) for f in factors]...;dims=(1,2))
        W=spets(W,F)
      end
    end
    records=[torus_table_record(f,p,Q) for f in factors]
    record=Dict("name"=>join(labels," x "),"labels"=>labels,"characteristic"=>p,"fieldSize"=>Q,
      "factors"=>records,"whole"=>torus_table_record(W,p,Q))
    println(io,"TSCHEVIE_TORUS "*meta_json(record));flush(io)
  end
end
if !isdefined(Main,:torus_tables_definitions_only) || !torus_tables_definitions_only
  torus_tables_export()
end

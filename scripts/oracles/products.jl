# Direct-product exact oracles from MIT Chevie.jl Ucl.jl and Uch.jl.
# Jean Michel, Goetz Pfeiffer, Frank Luebeck and The Chevie Team (1994-2012).
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only. Factors and whole products have separate evidence.
ree_f4_icc_definitions_only=true
include(joinpath(@__DIR__,"ree-f4-icc.jl"))
unitary_characters_definitions_only=true
include(joinpath(@__DIR__,"unipotent-characters-unitary.jl"))

const product_units=[1,5,7,11,13,17,19,23]
const product_zeta=E(24)
const product_gram=[convert(Rational{BigInt},sum(galois(product_zeta^(i-j),k) for k in product_units)) for j in 0:7,i in 0:7]
const product_dual=inv(product_gram)
function product_coefficient(x)
  traces=[convert(Rational{BigInt},sum(galois(x*product_zeta^(-j),k) for k in product_units)) for j in 0:7]
  a=product_dual*traces
  sum(a[j+1]*product_zeta^j for j in 0:7)==x || error("Coefficient is outside Phi24")
  fixture_fraction.(a)
end
function product_polynomial(x)
  p=x isa Pol ? x : Pol(x)
  [Any[i-1+valuation(p),product_coefficient(c)] for (i,c) in enumerate(coefficients(p)) if !iszero(c)]
end
function product_matrix(A)
  product_polynomial.(A)
end
function product_group(spec)
  family,args=spec
  rootdatum(family,args...)
end
function product_phase(x)
  for n in 1:48,k in 0:n-1
    if E(n,k)==x return Dict("order"=>n,"exponent"=>k) end
  end
  error("Unexpected phase")
end
function product_character_data(W,v)
  u=UnipotentCharacters(W);g=W isa Spets ? Group(W) : W
  types=refltype(g);ree=Chevie.Ucl.ree_prime(W)!=0;q=ree ? v : v^2
  generic=degrees(u,q);fake=fakedegrees(u,q);phases=eigen(u)
  records=map(eachindex(generic)) do i
    parameters=map(enumerate(types)) do (j,t)
      if t.series in [:A,:B,:C,:D]
        S=u.charSymbols[i][j]
        if length(S.S)==1
          return Dict("kind"=>"partition","parts"=>Int.(partβ(only(S.S))))
        end
        return Dict("kind"=>"symbol","symbol"=>[Int.(r) for r in S.S])
      end
      cusp,relative=u.charParams[i][j];if isempty(cusp) cusp="Id" end
      if cusp=="B_2"
        return Dict("kind"=>"harishChandraBipartition","cuspidalName"=>cusp,"relativeParameter"=>[Int.(r) for r in relative])
      end
      Dict("kind"=>"harishChandra","cuspidalName"=>cusp,"relativeParameter"=>Int.(relative))
    end
    parameter=length(parameters)==1 ? only(parameters) : Dict("kind"=>"product","factors"=>parameters)
    Dict("name"=>charnames(u)[i],"parameter"=>parameter,"degree"=>product_polynomial(generic[i]),
      "fakeDegree"=>product_polynomial(fake[i]),"aTwice"=>u.a[i]*(ree ? 1 : 2),
      "ATwice"=>u.A[i]*(ree ? 1 : 2),"frobeniusEigenvalue"=>product_phase(phases[i]))
  end
  family=map(u.families) do f
    Dict("name"=>f.name,"characterIndices"=>Int.(f.charNumbers).-1,"labels"=>f.charLabels,
      "fourier"=>product_coefficient.(fourier(f)),"specialCharacter"=>f.charNumbers[special(f)]-1,
      "cospecialCharacter"=>f.charNumbers[cospecial(f)]-1)
  end
  sort!(family;by=f->minimum(f["characterIndices"]))
  function hc(s)
    R=reflection_group(s[:relativeType]);H=R isa Spets ? Group(R) : R;n=semisimplerank(H)
    d=Dict("relativeRank"=>n,"relativeCartan"=>product_coefficient.(cartan(H)),
      "levi"=>Int.(s[:levi]).-1,"characterIndices"=>Int.(s[:charNumbers]).-1,
      "parameterExponents"=>Int.(get(s,:parameterExponents,Int[])),"cuspidalName"=>s[:cuspidalName],
      "frobeniusEigenvalue"=>product_phase(s[:eigenvalue]))
    if R isa Spets && any(i^R.phi!=i for i in 1:n) d["relativeFrobenius"]=[Int(i^R.phi)-1 for i in 1:n] end
    d
  end
  Dict("characters"=>records,"families"=>family,"harishChandraSeries"=>hc.(u.harishChandra),
    "almostHarishChandraSeries"=>hc.(u.almostHarishChandra))
end
function product_factor_record(W,p,Q,v)
  g=W isa Spets ? Group(W) : W;ree=Chevie.Ucl.ree_prime(W)!=0;q=ree ? v : v^2
  uc=UnipotentClasses(W,p;q=Q);geo=UnipotentClasses(W,p)
  pieces=[ICCTable(uc,i;q=Pol([big(0),big(1)])) for i in eachindex(uc.springerseries)]
  green=GreenTable(uc;q,classes=true,icc=pieces);values=UnipotentValues(uc;q,classes=true,icc=pieces)
  localGreen=GreenTable(uc;q,classes=false,icc=pieces);localValues=UnipotentValues(uc;q,classes=false,icc=pieces)
  classes=map(geo.classes) do c
    Dict("name"=>f4_class_name(c.name),"partition"=>Int[],"dimension"=>2*(nref(g)-c.dimBu),"dimBu"=>c.dimBu,
      "componentGroupOrder"=>Int(order(c.Au)),"componentClassNames"=>classnames(c.Au),
      "componentCharacterNames"=>charnames(c.Au),"componentClassSizes"=>Int.(classinfo(c.Au).classes),"characters"=>product_coefficient.(CharTable(c.Au).irr))
  end
  series=map(enumerate(uc.springerseries)) do (i,s)
    R=s[:relgroup];H=R isa Spets ? Group(R) : R
    d=Dict("relativeRank"=>semisimplerank(R),"relativeCartan"=>Int.(cartan(H)),"levi"=>sort(s[:levi].-1),
      "centralCharacter"=>product_phase.(s[:Z]),"localSystems"=>[x.-1 for x in s[:locsys]],"hc"=>get(s,:hc,i==1 ? 1 : 0)-1,
      "greenClassNames"=>classnames(R),"greenWords"=>[w.-1 for w in classinfo(R).classwords],
      "icc"=>Dict("scalar"=>product_matrix(map(x->x(q),pieces[i].scalar)),"L"=>product_matrix(map(x->x(q),pieces[i].L)),
        "omega"=>product_matrix(map(x->x(q),transpose(pieces[i].scalar)*pieces[i].L*pieces[i].scalar)),"dimBu"=>pieces[i].dimBu))
    if R isa Spets d["relativeFrobenius"]=[Int(j^R.phi)-1 for j in 1:semisimplerank(R)] end
    d
  end
  Dict("simpleRoots"=>Int.(simpleroots(g)),"simpleCoroots"=>Int.(simplecoroots(g)),"rank"=>rank(g),
    "F"=>W isa Spets ? Int.(W.F) : Matrix{Int}(I,rank(g),rank(g)),"ree"=>ree,
    "classes"=>classes,"closure"=>[sort(r.-1) for r in hasse(geo.orderclasses)],"series"=>series,
    "rationalClasses"=>[x.-1 for x in green.classes],"localSystems"=>[x.-1 for x in localGreen.locsys],
    "green"=>product_matrix(green.scalar),"unipotent"=>product_matrix(values.scalar),
    "localGreen"=>product_matrix(localGreen.scalar),"localUnipotent"=>product_matrix(localValues.scalar),
    "classSizes"=>product_polynomial.([Pol(x) for x in green.cardClass]),"catalog"=>product_character_data(W,v))
end
function product_export(io=stdout)
  sourceDirectory=dirname(pathof(Chevie))
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(sourceDirectory,p))))) for p in ["Ucl.jl","Uch.jl","Families.jl"]]
  digest=bytes2hex(sha256(read(joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch"))))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay differs")
  println(io,"TSCHEVIE_PRODUCTS_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,"schema"=>"chevie-products-v1",
    "sourceFiles"=>files,"sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest))));flush(io)
  specs=[([(:sl,[2]),(:sl,[2])],3,3),([(:sl,[2]),(:sl,[2])],2,2),
    ([(:sp,[4]),(:gl,[2])],3,3),([(:sp,[4]),(:sl,[2])],3,3),
    ([(:sl,[3]),(:sl,[2])],7,7),([(:u,[3]),(:gl,[2])],3,3),
    ([(:so,[4]),(:sl,[2])],3,3),([(:so,[4]),(:sl,[2])],2,2)]
  for (spec,p,Q) in specs
    inputs=product_group.(spec);v=Mvp(:v)
    factors=[product_factor_record(W,p,Q,v) for W in inputs]
    whole=nothing
    try
      W=any(x->x isa Spets,inputs) ? prod([x isa Spets ? x : spets(x) for x in inputs]) : prod(inputs)
      whole=product_factor_record(W,p,Q,v)
    catch e
      whole=Dict("error"=>first(split(sprint(showerror,e),'\n')))
    end
    record=Dict("factors"=>[Dict("family"=>string(f),"parameters"=>args) for (f,args) in spec],
      "characteristic"=>p,"fieldSize"=>Q,"factorData"=>factors,"whole"=>whole)
    println(io,"TSCHEVIE_PRODUCTS "*f4_class_json(record));flush(io)
  end
end
if !isdefined(Main,:products_definitions_only) || !products_definitions_only product_export() end

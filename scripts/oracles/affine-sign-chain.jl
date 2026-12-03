# Compact sign forcing for affine Hecke/Bruhat traces.
# Work in t=q-2. Coefficientwise absolute values bound every unassigned sign
# for t>=0; a negative constant and nonpositive coefficients give a contradiction.
# Opposite class columns have the same base and negated sign coefficients,
# so global sign reversal permits a positive anchor without loss.

function etd_rational_shift(p,q)
  s=Pol(p(;q=big(1)*q+big(2)))
  Pol(Rational{BigInt}.(coefficients(s)),valuation(s))
end

# Promote the substituted value before exponentiation; converting its result
# afterward cannot repair machine-integer overflow.
etd_at_two(values)=map(p->convert(Rational{BigInt},p(;q=big(2))),values)

# This is a finite exact search, not a completeness theorem. It returns the
# unresolved indices if no coefficientwise bound forces another sign. Both
# rejected signs are tried; no all-positive answer is supplied to the search.
function etd_affine_sign_search(data)
  (;q,base,weights,functions,uniform,g,indices)=data
  width=length(indices);columns=size(functions,2)
  a2=etd_at_two(base);w2=etd_at_two(weights);x2=etd_at_two(functions)
  points=[]
  for c in 1:columns,d in c+1:columns
    g.classes[c][1]==g.classes[d][1] || continue
    any(!iszero,functions[:,c]) || continue
    functions[:,d]==-functions[:,c] || continue
    uniform[:,c]==uniform[:,d] || continue
    for h in axes(base,1)
      b=[w2[h,k]*x2[k,c] for k in 1:width]
      any(!iszero,b) || continue
      push!(points,(;h,c,d,a=a2[h,c],b))
    end
  end
  println("ETD_AFFINE_CANDIDATE_PAIRS ",length(points));flush(stdout)
  forms=Dict();selected=Int[];steps=Dict[]
  function form(index)
    get!(forms,index) do
      p=points[index]
      a=etd_rational_shift(base[p.h,p.c],q)
      b=[etd_rational_shift(weights[p.h,k]*functions[k,p.c],q) for k in 1:width]
      absolute=[Pol(abs.(coefficients(v)),valuation(v)) for v in b]
      (;a,b,absolute)
    end
  end

  function witness(state)
    candidates=[]
    for (j,p) in enumerate(points),orientation in [1,-1]
      bound=p.a
      for k in 1:width
        if iszero(state[k])
          bound+=abs(p.b[k])
        else
          bound+=state[k]*orientation*p.b[k]
        end
      end
      if bound<0
        push!(candidates,(bound,j,orientation))
      end
    end
    sort!(candidates;by=first)
    for (_,j,orientation) in candidates
      f=form(j)
      upper=f.a
      for k in 1:width
        if iszero(state[k])
          upper+=f.absolute[k]
        else
          upper+=state[k]*orientation*f.b[k]
        end
      end
      if upper(0)<0 && all(c->c<=0,coefficients(upper))
        return (;j,orientation,upper)
      end
    end
    nothing
  end
  state=zeros(Int,width);state[1]=1
  witness(state)===nothing || error("The anchor constraints are inconsistent")
  while any(iszero,state)
    found=false
    for i in eachindex(state)
      iszero(state[i]) || continue
      for rejectedSign in [-1,1]
        trial=copy(state);trial[i]=rejectedSign;w=witness(trial)
        w===nothing && continue
        pair=findfirst(==(w.j),selected)
        if pair===nothing
          push!(selected,w.j)
          pair=length(selected)
        end
        push!(steps,Dict("index"=>i-1,"rejectedSign"=>rejectedSign,"tracePair"=>pair-1,
          "orientation"=>w.orientation,"shiftedBound"=>higher_polynomial(w.upper)))
        state[i]=-rejectedSign;found=true
        println("ETD_AFFINE_FORCED ",i-1," sign=",state[i]," pairs=",length(selected));flush(stdout)
        witness(state)===nothing || error("The forced constraints are inconsistent")
        break
      end
      found && break
    end
    found || break
  end
  pairs=[Dict("heckeClass"=>points[j].h-1,"columns"=>[points[j].c-1,points[j].d-1]) for j in selected]
  unresolved=findall(iszero,state).-1
  if isempty(unresolved)
    status="complete"
  else
    status="incomplete"
  end
  Dict("kind"=>"chevie-affine-sign-search-v2","width"=>width,"anchor"=>0,
    "tracePairs"=>pairs,"steps"=>steps,"status"=>status,"unresolved"=>unresolved,
    "relativeSigns"=>state,"candidatePairs"=>length(points))
end

# The published rank-eight profile uses the original complete all-equal chain
# schema. Preserve it only after the general search has proved every step.
function etd_affine_sign_chain(data)
  result=etd_affine_sign_search(data)
  result["status"]=="complete" || error("Incomplete comparison search; unresolved indices: "*join(result["unresolved"],","))
  all(==(1),result["relativeSigns"]) || error("The legacy profile requires all-equal relative signs")
  steps=[Dict(k=>v for (k,v) in step if k!="rejectedSign") for step in result["steps"]]
  Dict("kind"=>"chevie-affine-sign-chain-v1","width"=>result["width"],
    "anchor"=>result["anchor"],"tracePairs"=>result["tracePairs"],"steps"=>steps)
end

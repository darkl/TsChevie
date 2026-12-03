# Compact sign forcing for affine Hecke/Bruhat traces.
# Work in t=q-2. Coefficientwise absolute values bound every unassigned sign
# for t>=0; a negative constant and nonpositive coefficients give a contradiction.
# Opposite class columns have the same base and negated sign coefficients,
# so global sign reversal permits a positive anchor without loss.

function etd_rational_shift(p,q)
  s=Pol(p(;q=q+2))
  Pol(Rational{BigInt}.(coefficients(s)),valuation(s))
end

function etd_affine_sign_chain(data)
  (;q,base,weights,functions,uniform,g,indices)=data
  width=length(indices);columns=size(functions,2)
  evaluate2(a)=map(p->convert(Rational{BigInt},p(;q=2)),a)
  a2=evaluate2(base);w2=evaluate2(weights);x2=evaluate2(functions)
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
      trial=copy(state);trial[i]=-1;w=witness(trial)
      w===nothing && continue
      pair=findfirst(==(w.j),selected)
      if pair===nothing
        push!(selected,w.j)
        pair=length(selected)
      end
      push!(steps,Dict("index"=>i-1,"tracePair"=>pair-1,"orientation"=>w.orientation,"shiftedBound"=>higher_polynomial(w.upper)))
      state[i]=1;found=true
      println("ETD_AFFINE_FORCED ",i-1," pairs=",length(selected));flush(stdout)
      break
    end
    found || error("No compact forced-sign step found")
  end
  pairs=[Dict("heckeClass"=>points[j].h-1,"columns"=>[points[j].c-1,points[j].d-1]) for j in selected]
  Dict("kind"=>"chevie-affine-sign-chain-v1","width"=>width,"anchor"=>0,"tracePairs"=>pairs,"steps"=>steps)
end

'use strict';
/* ---------- procedural geometry: every mesh spans roughly -1..1 so instance scale = half extent ---------- */
const MB={
  finish(V,F,flat){const v=[],ix=[];
    if(flat){for(const f of F){for(let k=1;k<f.length-1;k++){const a=V[f[0]],b=V[f[k]],c=V[f[k+1]];const n=MB.nrm(a,b,c);for(const p of[a,b,c]){ix.push(v.length/6);v.push(...p,...n)}}}}
    else{const N=V.map(()=>[0,0,0]);for(const f of F)for(let k=1;k<f.length-1;k++){const n=MB.nrm(V[f[0]],V[f[k]],V[f[k+1]],1);for(const i of[f[0],f[k],f[k+1]])for(let j=0;j<3;j++)N[i][j]+=n[j]}
      V.forEach((p,i)=>{const n=N[i],l=1/(Math.hypot(...n)||1);v.push(...p,n[0]*l,n[1]*l,n[2]*l)});for(const f of F)for(let k=1;k<f.length-1;k++)ix.push(f[0],f[k],f[k+1])}
    return{v:new Float32Array(v),i:new Uint16Array(ix),V}},
  nrm(a,b,c,raw){const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],w=c[1]-a[1],t=c[2]-a[2];const n=[y*t-z*w,z*u-x*t,x*w-y*u];if(raw)return n;const l=1/(Math.hypot(...n)||1);return[n[0]*l,n[1]*l,n[2]*l]},
  box(b=.12){const V=[],F=[];const c=1-b;/* chamfered cube: 24 verts */
    const id={};const add=p=>{const k=p.map(x=>x.toFixed(3)).join();if(!(k in id)){id[k]=V.length;V.push(p)}return id[k]};
    const ax=[[0,1,2],[1,2,0],[2,0,1]];const mk=(a,s,u,v)=>{const p=[0,0,0];p[a[0]]=s;p[a[1]]=u*c;p[a[2]]=v*c;return add(p)};
    for(const a of ax)for(const s of[1,-1]){const q=[mk(a,s,-1,-1),mk(a,s,1,-1),mk(a,s,1,1),mk(a,s,-1,1)];F.push(s>0?q:q.reverse())}
    for(const a of ax)for(const s of[1,-1])for(const t of[1,-1]){const e=(u)=>{const p=[0,0,0];p[a[0]]=s;p[a[1]]=t*c;p[a[2]]=u*c;return add(p)},g=(u)=>{const p=[0,0,0];p[a[0]]=s*c;p[a[1]]=t;p[a[2]]=u*c;return add(p)};const q=[e(-1),g(-1),g(1),e(1)];F.push(s*t>0?q:q.reverse())}
    for(const x of[1,-1])for(const y of[1,-1])for(const z of[1,-1]){const q=[add([x,y*c,z*c]),add([x*c,y,z*c]),add([x*c,y*c,z])];F.push(x*y*z>0?q:q.reverse())}
    return MB.finish(V,F,true)},
  ico(d){const t=(1+Math.sqrt(5))/2;let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>{const l=Math.hypot(...p);return p.map(x=>x/l)});
    let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    for(let k=0;k<d;k++){const m={},N=[];const mid=(a,b)=>{const key=a<b?a+'_'+b:b+'_'+a;if(!(key in m)){const p=[0,1,2].map(i=>V[a][i]+V[b][i]),l=Math.hypot(...p);m[key]=V.length;V.push(p.map(x=>x/l))}return m[key]};
      for(const[a,b,c]of F){const x=mid(a,b),y=mid(b,c),z=mid(c,a);N.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])}F=N}return{V,F}},
  sphere(d=2){const{V,F}=MB.ico(d);return MB.finish(V,F)},
  rock(seed,am=.35,d=2,flat=true){const{V,F}=MB.ico(d),r=new RNG(seed);const cuts=[];for(let i=0;i<9;i++){const a=r.f()*TAU,z=r.r(-1,1),q=Math.sqrt(1-z*z);cuts.push([Math.cos(a)*q,z,Math.sin(a)*q,r.r(.55,.9)])}
    const W=V.map(p=>{let k=1;for(const c of cuts){const d=p[0]*c[0]+p[1]*c[1]+p[2]*c[2];if(d*k>c[3])k=c[3]/d}k*=1-am*.4*vnoise(p[0]*2+seed,p[2]*2+p[1]*3);return p.map(x=>x*k*1.12)});return MB.finish(W,F,flat)},
  lathe(pr,S=12,mod,flat){const V=[],F=[];pr.forEach(([r,y],i)=>{for(let j=0;j<S;j++){const a=j/S*TAU;let k=r,yy=y;let p=[Math.cos(a)*k,yy,Math.sin(a)*k];if(mod)p=mod(p,a,i/(pr.length-1),r);V.push(p)}});
    for(let i=0;i<pr.length-1;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;F.push([a,a+S,b+S,b])}
    const c0=V.length;V.push([0,pr[0][1],0]);const c1=V.length;V.push([0,pr[pr.length-1][1],0]);const L=(pr.length-1)*S;for(let j=0;j<S;j++){F.push([c0,j,(j+1)%S]);F.push([c1,L+(j+1)%S,L+j])}
    return MB.finish(V,F,flat)},
  tube(path,rad,S=6){const V=[],F=[];path.forEach((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];let t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const q=qFromY([0,0,0,1],...t.map(x=>x/Math.hypot(...t)));const o=[0,0,0];for(let j=0;j<S;j++){qRot(o,q,Math.cos(j/S*TAU)*rad(i/(path.length-1)),0,Math.sin(j/S*TAU)*rad(i/(path.length-1)));V.push([p[0]+o[0],p[1]+o[1],p[2]+o[2]])}});
    for(let i=0;i<path.length-1;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;F.push([a,a+S,b+S,b])}return{V,F}},
  merge(list,flat){const V=[],F=[];for(const m of list){const o=V.length;V.push(...m.V);F.push(...m.F.map(f=>f.map(i=>i+o)))}return MB.finish(V,F,flat)},
  leaves(seed,n,sz,shell){const r=new RNG(seed),v=[],ix=[];for(let i=0;i<n;i++){const a=r.f()*TAU,z=r.r(-1,1),q=Math.sqrt(1-z*z);let R=Math.pow(r.f(),.4);if(shell)R=.80+.24*R;const c=[Math.cos(a)*q*R,z*R*.8,Math.sin(a)*q*R];const qq=qNorm([r.r(-1,1),r.r(-1,1),r.r(-1,1),r.r(-1,1)]);const s=sz*r.r(.6,1.3);const o=[0,0,0];const nn=[c[0]*.8,c[1]*.8+.45,c[2]*.8];const l=1/Math.hypot(...nn);const b=v.length/6;
      for(const[x,y]of[[0,-1],[.40,-.42],[.44,.18],[0,1],[-.44,.18],[-.40,-.42]]){qRot(o,qq,x*s,y*s,Math.abs(x)*s*.4);v.push(c[0]+o[0],c[1]+o[1],c[2]+o[2],nn[0]*l,nn[1]*l,nn[2]*l)}ix.push(b,b+1,b+2,b,b+2,b+3,b,b+3,b+4,b,b+4,b+5)}return{v:new Float32Array(v),i:new Uint16Array(ix)}}
};
function buildMeshes(){
  const L=(a,s,m,f)=>MB.lathe(a,s,m,f);
  batch('box',MB.box(.12),512);batch('slab',MB.box(.05),256);
  batch('sph',MB.sphere(2),512);batch('ball',MB.sphere(1),1024);batch('orb',MB.sphere(3),64);
  batch('rock',MB.rock(3),512);batch('rock2',MB.rock(11,.5),256);batch('rock3',MB.rock(29,.4),256);batch('chunk',MB.rock(41,.5,1),1024);
  batch('limb',L([[.35,-1],[.75,-.93],[.95,-.75],[1,-.3],[1,.3],[.95,.75],[.75,.93],[.35,1]],8),1024);
  batch('taper',L([[.25,-1],[.5,-.93],[.6,-.7],[.72,-.1],[.95,.5],[1,.75],[.8,.93],[.35,1]],8),512);
  batch('cyl',L([[1,-1],[1,1]].flatMap(p=>[p,p]),14,null,true),256);
  batch('cone',L([[1,-1],[.52,0],[.02,1]],9,null,true),256);
  batch('horn',(()=>{const p=[];for(let i=0;i<8;i++){const t=i/7;p.push([Math.sin(t*1.7)*.75-.2,-1+t*2,0])}const m=MB.tube(p,t=>.24*(1-t)+.015,6);return MB.finish(m.V,m.F)})(),128);
  batch('torso',L([[.5,-1],[.72,-.9],[.78,-.55],[.74,-.2],[.9,.25],[1,.62],[.82,.86],[.42,1]],10,(p,a)=>[p[0],p[1],p[2]*.68]),256);
  batch('robe',L([[1.05,-1],[.98,-.8],[.8,-.3],[.66,.15],[.6,.5],[.62,.75],[.42,.95],[.2,1]],16,(p,a,t,r)=>{const k=1+.12*(1-t)*Math.sin(a*7)+.05*Math.sin(a*3+1);return[p[0]*k,p[1]+(t<.1?.08*Math.sin(a*5):0),p[2]*k*.85]}),256);
  batch('hood',L([[.55,-1],[.85,-.6],[1,-.1],[.92,.4],[.6,.8],[.15,1.15]],10,(p,a,t)=>p[2]>.3&&t<.75?[p[0],p[1],p[2]*.45]:[p[0],p[1],p[2]-t*.25]),128);
  batch('hat',L([[1.9,-.55],[1.95,-.42],[.95,-.3],[.9,.25],[.82,.7],[.2,.85]],12,(p,a,t)=>[p[0],p[1]+(t<.3?Math.sin(a*2)*.12:Math.sin(a+1)*.12),p[2]]),128);
  batch('barrel',L([[.78,-1],[.8,-.96],[.92,-.6],[1,0],[.92,.6],[.8,.96],[.78,1],[.7,.93]],12),128);
  batch('pot',L([[.45,-1],[.75,-.75],[1,-.1],[.85,.45],[.5,.7],[.62,1],[.5,.95]],12),128);
  batch('grave',(()=>{const V=[],F=[],n=9;const pr=[[-1,-1],[1,-1]];for(let i=0;i<=n;i++){const a=i/n*PI;pr.push([Math.cos(a),.35+Math.sin(a)*.65])}for(const z of[1,-1])for(const p of pr)V.push([p[0],p[1],z]);const m=pr.length;F.push([...Array(m).keys()]);F.push([...Array(m).keys()].map(i=>m+i).reverse());for(let i=0;i<m;i++){const j=(i+1)%m;F.push([i,i+m,j+m,j])}return MB.finish(V,F,true)})(),128);
  batch('trunk',(()=>{const p=[];for(let i=0;i<11;i++){const t=i/10;p.push([Math.sin(t*3.1)*.12+Math.sin(t*9)*.03,-1+t*2,Math.sin(t*2.3+1)*.1-.08])}const m=MB.tube(p,t=>.62*(1-t*.72)+.55*Math.exp(-t*13)+.02,9);m.V.forEach((v,i)=>{const a=i%9;const k=i<27?1+.22*Math.sin(a*2.8):1+.07*Math.sin(a*3.3+i*.13);const c=p[Math.floor(i/9)];v[0]=c[0]+(v[0]-c[0])*k;v[2]=c[2]+(v[2]-c[2])*k});return MB.finish(m.V,m.F)})(),256);
  batch('bough',(()=>{const mk=(o,d,l,r,dep,R)=>{const p=[];for(let i=0;i<5;i++){const t=i/4;p.push([o[0]+d[0]*l*t+Math.sin(t*3+l*9)*.06*l,o[1]+d[1]*l*t+t*t*.18*l,o[2]+d[2]*l*t+Math.cos(t*4+l*5)*.06*l])}out.push(MB.tube(p,t=>r*(1-t*.65)+.006,5));if(dep>0)for(let k=0;k<3;k++){const q=p[2+Math.floor(R.f()*3)];const e=[d[0]+R.r(-.8,.8),d[1]+R.r(-.3,.6),d[2]+R.r(-.8,.8)],m=Math.hypot(...e);mk(q,e.map(x=>x/m),l*.6,r*.5,dep-1,R)}};const out=[],R=new RNG(5);mk([0,0,0],[.75,.6,0],1.0,.075,2,R);return MB.merge(out)})(),512);
  batch('leaf',MB.leaves(8,290,.10,1),512);batch('leafB',MB.leaves(19,72,.17,1),256);
  const lump=(s,am,fq,sq)=>{const{V,F}=MB.ico(2);return MB.finish(V.map(p=>{const n=vnoise(p[0]*fq+s*7+9,p[1]*fq+p[2]*fq*.7+s*3+9)*.65+vnoise(p[2]*fq*1.9+s+9,p[0]*fq*1.7-p[1]*fq+s*5+20)*.35;const k=1-am+am*1.7*n;return[p[0]*k,p[1]*k*sq,p[2]*k]}),F)};
  batch('crown',lump(3,.30,2.1,.8),512);batch('meat1',lump(5,.55,1.7,.75),256);batch('meat2',lump(8,.62,2.3,.6),256);batch('meat3',lump(12,.5,1.5,1.15),256);
  batch('bone',L([[.45,-1],[.85,-.96],[.92,-.84],[.5,-.68],[.36,-.4],[.34,.4],[.5,.68],[.95,.84],[.82,.96],[.4,1]],8,(p,a,t)=>t<.25||t>.75?[p[0]*(1+.35*Math.cos(a*2)),p[1],p[2]]:p),256);
  batch('torn',L([[.15,-.8],[.85,-.7],[1.02,-.1],[1.12,.25],[.80,.10],[.35,.02]],12,(p,a,t,r)=>{const k=t>.3&&t<.75?.82+.42*vnoise(a*2.2+3,4):1;return[p[0]*k,p[1]+(t>.45&&t<.7?.55*vnoise(a*2.9,9)-.12:0),p[2]*k]}),256);
  batch('ribs',(()=>{const o=[];o.push(MB.tube([[0,-1,-.45],[0,-.4,-.55],[0,.3,-.55],[0,1,-.42]],t=>.13+.03*Math.sin(t*40),6));for(let i=0;i<5;i++)for(const k of[1,-1]){if(i===3&&k>0||i===1&&k<0)continue;const y=-.75+i*.38,l=i===4?.6:1;const p=[];for(let j=0;j<7;j++){const a=j/6*2.5*l;p.push([k*Math.sin(a)*.72,y-.12*j/6,-.5+(1-Math.cos(a))*.52])}o.push(MB.tube(p,t=>.062*(1-t*.45),5))}return MB.merge(o)})(),64);batch('needle',MB.leaves(31,70,.12),512);
  batch('shard',MB.finish([[-.9,-.9,-.2],[.85,-.6,.15],[.1,1.1,0],[.05,-.1,.45],[-.1,.05,-.4]],[[0,1,3],[1,2,3],[2,0,3],[1,0,4],[2,1,4],[0,2,4]],true),512);
  batch('crystal',L([[.3,-1],[.85,-.7],[1,.1],[.72,.55],[.02,1.1]],6,(p,a,t)=>[p[0]*(1+.1*Math.sin(a*2)),p[1]+.06*Math.sin(a*3),p[2]],true),256);
  batch('gear',(()=>{const V=[],F=[],n=10,pr=[];for(let i=0;i<n;i++)for(const[d,r]of[[-.32,.8],[-.2,1],[.2,1],[.32,.8]]){const a=(i+d)/n*TAU;pr.push([Math.cos(a)*r,Math.sin(a)*r])}for(const y of[1,-1])for(const p of pr)V.push([p[0],y,p[1]]);const m=pr.length;for(let i=0;i<m;i++){const j=(i+1)%m;F.push([i,j,j+m,i+m])}const a=V.length;V.push([0,1,0]);const b=V.length;V.push([0,-1,0]);for(let i=0;i<m;i++){const j=(i+1)%m;F.push([a,j,i]);F.push([b,i+m,j+m])}return MB.finish(V,F,true)})(),128);
  batch('ring',(()=>{const V=[],F=[],n=28,s=8;for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i/n*TAU,b=j/s*TAU,r=1+Math.cos(b)*.09;V.push([Math.cos(a)*r,Math.sin(b)*.09,Math.sin(a)*r])}for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i*s+j,b=i*s+(j+1)%s,c=((i+1)%n)*s+j,d=((i+1)%n)*s+(j+1)%s;F.push([a,b,d,c])}return MB.finish(V,F)})(),64);
  batch('hoop',(()=>{const V=[],F=[],n=96,s=8;for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i/n*TAU,b=j/s*TAU,r=1+Math.cos(b)*(i%8===0?.024:.015);V.push([Math.cos(a)*r,Math.sin(b)*(i%8===0?.026:.016),Math.sin(a)*r])}for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i*s+j,b=i*s+(j+1)%s,c=((i+1)%n)*s+j,d=((i+1)%n)*s+(j+1)%s;F.push([a,b,d,c])}return MB.finish(V,F)})(),8);
  batch('bell',L([[1.12,-1],[1.06,-.9],[.86,-.5],[.7,0],[.6,.5],[.45,.8],[.12,.92],[.12,1.1],[.02,1.12]],20),16);
  batch('pillar',L([[1.35,-1],[1.35,-.94],[1.1,-.9],[1,-.86],[.95,0],[.93,.86],[1.1,.9],[1.3,.94],[1.3,1]],16,(p,a,t,r)=>{const k=t>.3&&t<.75?1-.05*Math.abs(Math.sin(a*4)):1;return[p[0]*k,p[1],p[2]*k]}),64);
  batch('stump',L([[1.05,-1],[.98,-.5],[.94,0],[.9,.4],[.95,.7],[.6,.95],[.2,.8]],12,(p,a,t)=>t>.6?[p[0],p[1]+.35*vnoise(a*2,3),p[2]]:p,true),64);
  batch('fang',L([[1,-1],[.75,-.3],[.4,.4],[.02,1]],6,(p,a,t)=>[p[0]+t*t*.5,p[1],p[2]]),256);
  batch('eye',MB.sphere(2),128);
  batch('blade',MB.finish([[-.12,-1,0],[.12,-1,0],[.16,.4,0],[0,1,0],[-.16,.4,0],[0,-1,.35],[0,.4,.35],[0,-1,-.35],[0,.4,-.35]],[[0,5,6,4],[4,6,3],[5,1,2,6],[6,2,3],[1,7,8,2],[2,8,3],[7,0,4,8],[8,4,3]],true),128);
  batch('antler',(()=>{const out=[];const add=(p,r)=>out.push(MB.tube(p,t=>r*(1-t*.8)+.012,5));add([[0,-1,0],[.18,-.55,0],[.42,-.1,.05],[.5,.4,.1],[.38,1,.1]],.085);add([[.2,-.5,0],[.5,-.45,.25],[.7,-.15,.4]],.05);add([[.42,-.1,.05],[.8,.05,0],[1,.45,0]],.055);add([[.5,.4,.1],[.75,.6,-.1],[.8,1,-.15]],.045);add([[.45,.65,.1],[.15,.9,.3]],.035);return MB.merge(out)})(),16);
}

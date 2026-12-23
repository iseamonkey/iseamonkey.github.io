'use strict';
/* ---------- rigid bodies, breakable joints, ropes, particles, liquid droplets ---------- */
const PH={bodies:[],joints:[],g:26,lvl:-99,liq:-1,drag:.12};
const T3=[0,0,0],T3b=[0,0,0],T3c=[0,0,0];
/* world sampling (grids filled by world.js) */
const WG={n:161,h:new Float32Array(161*161),s:new Float32Array(161*161),statics:[],void:false};
function gridS(a,x,z){let u=(x+40)*2,v=(z+40)*2;u=clamp(u,0,159.99);v=clamp(v,0,159.99);const i=u|0,j=v|0,f=u-i,g=v-j,o=j*161+i;return(a[o]*(1-f)+a[o+1]*f)*(1-g)+(a[o+161]*(1-f)+a[o+162]*f)*g}
const groundH=(x,z)=>gridS(WG.h,x,z),sdfAt=(x,z)=>gridS(WG.s,x,z);
function sdfN(x,z,o){const e=.6;let a=sdfAt(x+e,z)-sdfAt(x-e,z),b=sdfAt(x,z+e)-sdfAt(x,z-e);const l=Math.hypot(a,b)||1;o[0]=a/l;o[1]=b/l;return o}
const N2=[0,0];
const deep=(x,z)=>PH.liq>=0&&PH.liq!==2?PH.lvl-groundH(x,z):-1;
/* a body: half extents hx,hy,hz ; draw = [[mesh,ox,oy,oz,quat,sx,sy,sz,rgb,mat,em],...] */
function addBody(o){const b=Object.assign({x:0,y:0,z:0,q:[0,0,0,1],vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,hx:.3,hy:.3,hz:.3,m:1,fr:.6,re:.22,kind:'debris',ttl:0,age:0,sleep:0,still:0,blood:0,state:0,em:0,dens:.6,solid:0,hp:0,fade:0,r:0,wet:0,hurl:null,held:null,flash:0,seed:Math.random()*10},o);
  b.im=1/b.m;const k=b.m/3;b.ix=1/Math.max(k*(b.hy*b.hy+b.hz*b.hz),b.m*.004);b.iy=1/Math.max(k*(b.hx*b.hx+b.hz*b.hz),b.m*.004);b.iz=1/Math.max(k*(b.hy*b.hy+b.hx*b.hx),b.m*.004);
  b.r=b.r||Math.cbrt(b.hx*b.hy*b.hz)*1.15;PH.bodies.push(b);return b}
function applyII(b,x,y,z,o){qInvRot(T3c,b.q,x,y,z);return qRot(o,b.q,T3c[0]*b.ix,T3c[1]*b.iy,T3c[2]*b.iz)}
function impulse(b,ix,iy,iz,rx,ry,rz){b.sleep=0;b.still=0;b.vx+=ix*b.im;b.vy+=iy*b.im;b.vz+=iz*b.im;if(rx!==undefined){const w=applyII(b,ry*iz-rz*iy,rz*ix-rx*iz,rx*iy-ry*ix,[0,0,0]);b.wx+=w[0];b.wy+=w[1];b.wz+=w[2]}}
function kick(b,vx,vy,vz,spin){impulse(b,vx*b.m,vy*b.m,vz*b.m);b.wx+=rr(-spin,spin);b.wy+=rr(-spin,spin);b.wz+=rr(-spin,spin)}
function joint(a,b,x,y,z,brk){const la=qInvRot([0,0,0],a.q,x-a.x,y-a.y,z-a.z),lb=qInvRot([0,0,0],b.q,x-b.x,y-b.y,z-b.z);const j={a,b,la,lb,brk:brk||0,dead:0};PH.joints.push(j);return j}
function solveJoint(j,dt){const a=j.a,b=j.b;const ra=qRot([0,0,0],a.q,...j.la),rb=qRot([0,0,0],b.q,...j.lb);
  const ex=b.x+rb[0]-a.x-ra[0],ey=b.y+rb[1]-a.y-ra[1],ez=b.z+rb[2]-a.z-ra[2];const k=.25/dt;
  let vx=ex*k+b.vx+b.wy*rb[2]-b.wz*rb[1]-a.vx-a.wy*ra[2]+a.wz*ra[1],vy=ey*k+b.vy+b.wz*rb[0]-b.wx*rb[2]-a.vy-a.wz*ra[0]+a.wx*ra[2],vz=ez*k+b.vz+b.wx*rb[1]-b.wy*rb[0]-a.vz-a.wx*ra[1]+a.wy*ra[0];
  const l=Math.hypot(vx,vy,vz);if(l<1e-5)return;const nx=vx/l,ny=vy/l,nz=vz/l;let em=a.im+b.im;
  applyII(a,ra[1]*nz-ra[2]*ny,ra[2]*nx-ra[0]*nz,ra[0]*ny-ra[1]*nx,T3);em+=(T3[1]*ra[2]-T3[2]*ra[1])*nx+(T3[2]*ra[0]-T3[0]*ra[2])*ny+(T3[0]*ra[1]-T3[1]*ra[0])*nz;
  applyII(b,rb[1]*nz-rb[2]*ny,rb[2]*nx-rb[0]*nz,rb[0]*ny-rb[1]*nx,T3);em+=(T3[1]*rb[2]-T3[2]*rb[1])*nx+(T3[2]*rb[0]-T3[0]*rb[2])*ny+(T3[0]*rb[1]-T3[1]*rb[0])*nz;
  const J=l/em;if(Math.hypot(ex,ey,ez)>.9){j.dead=1;return}
  impulse(a,nx*J,ny*J,nz*J,ra[0],ra[1],ra[2]);impulse(b,-nx*J,-ny*J,-nz*J,rb[0],rb[1],rb[2])}
const CORN=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])CORN.push([x,y,z]);
let onImpact=()=>{},onSplash=()=>{},onBodyBreak=()=>{};
function stepBodies(dt){const B=PH.bodies;
  for(let i=PH.joints.length-1;i>=0;i--){const j=PH.joints[i];if(j.dead||j.a.dead||j.b.dead)PH.joints.splice(i,1)}
  for(const b of B)if(!b.sleep){b.vy-=PH.g*dt*(b.grav===undefined?1:b.grav);const d=Math.exp(-PH.drag*dt);b.vx*=d;b.vz*=d;const w=Math.exp(-(b.adrag||.5)*dt);b.wx*=w;b.wy*=w;b.wz*=w;
    const wl=Math.hypot(b.wx,b.wy,b.wz);if(wl>26){const k=26/wl;b.wx*=k;b.wy*=k;b.wz*=k}const vl=Math.hypot(b.vx,b.vy,b.vz);if(vl>60){const k=60/vl;b.vx*=k;b.vy*=k;b.vz*=k}}
  for(let it=0;it<5;it++)for(const j of PH.joints)if(!j.dead&&!(j.a.sleep&&j.b.sleep))solveJoint(j,dt);
  for(let i=B.length-1;i>=0;i--){const b=B[i];b.age+=dt;if(b.flash>0)b.flash=Math.max(0,b.flash-dt*7);
    if(b.ttl&&b.age>b.ttl){b.sink=(b.sink||0)+dt;if(b.sink>1.4)b.dead=1}
    if(b.dead||b.y<-24){b.dead=1;B[i]=B[B.length-1];B.pop();continue}
    if(b.sleep)continue;
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;qInteg(b.q,b.wx,b.wy,b.wz,dt);
    const lv=PH.liq>=0&&PH.liq!==2?PH.lvl:-99;let mp=0,hit=0,nc=0,wetN=0;
    if(!WG.void||sdfAt(b.x,b.z)>-1.2){
      if(b.round){const r=b.hx,g=groundH(b.x,b.z),pen=g-(b.y-r);if(pen>0){mp=pen;nc=1;contact(b,0,-r,0,dt);if(b.im_>hit)hit=b.im_}if(b.y-r<lv)wetN=sat((lv-b.y+r)/(2*r))*8}
      else if(b.y-b.hx-b.hy-b.hz<Math.max(groundH(b.x,b.z)+1.4,lv))for(const c of CORN){qRot(T3b,b.q,c[0]*b.hx,c[1]*b.hy,c[2]*b.hz);const rx=T3b[0],ry=T3b[1],rz=T3b[2],px=b.x+rx,pz=b.z+rz,py=b.y+ry;if(py<lv)wetN++;const pen=groundH(px,pz)-py;if(pen>0){if(pen>mp)mp=pen;nc++;contact(b,rx,ry,rz,dt);if(b.im_>hit)hit=b.im_}}
    }
    if(mp>0){b.y+=Math.min(mp,.5)*.6}
    /* buoyancy */
    if(wetN>0){const f=wetN/8;if(!b.wet){b.wet=1;const sp=-b.vy;if(sp>2)onSplash(b,sp)}
      if(PH.liq===1){b.melt=(b.melt||0)+dt*f;b.state=Math.max(-1,b.state-dt*1.5);if(b.melt>.9){b.dead=1;onSplash(b,3,1)}}
      b.vy+=PH.g*f*(1.15/Math.max(b.dens,.3))*dt;const d=Math.exp(-3.2*f*dt);b.vx*=d;b.vy*=Math.exp(-4.5*f*dt);b.vz*=d;b.wx*=d;b.wy*=d;b.wz*=d}else b.wet=0;
    /* arena edge and fixed scenery */
    const s=sdfAt(b.x,b.z);if(s<b.r&&!WG.void){sdfN(b.x,b.z,N2);const vn=b.vx*N2[0]+b.vz*N2[1];b.x+=N2[0]*(b.r-s)*.5;b.z+=N2[1]*(b.r-s)*.5;if(vn<0){if(-vn>hit)hit=-vn;b.vx-=N2[0]*vn*1.35;b.vz-=N2[1]*vn*1.35;b.wx+=N2[1]*vn*.3;b.wz-=N2[0]*vn*.3;if(-vn>6)b.wall=-vn}}
    for(const o of WG.statics){if(!o.r||o.dead)continue;const dx=b.x-o.x,dz=b.z-o.z,R=o.r+b.r;if(dx*dx+dz*dz<R*R&&b.y<(o.h||4)){const l=Math.hypot(dx,dz)||.01,nx=dx/l,nz=dz/l;b.x+=nx*(R-l);b.z+=nz*(R-l);const vn=b.vx*nx+b.vz*nz;if(vn<0){b.vx-=nx*vn*1.4;b.vz-=nz*vn*1.4;b.wy+=vn*.3;if(-vn>hit)hit=-vn;if(-vn>5&&o.hit)o.hit(-vn*b.m*.6,-nx,-nz,b)}}}
    if(hit>3.2)onImpact(b,hit);
    if(b.vx*b.vx+b.vy*b.vy+b.vz*b.vz+.15*(b.wx*b.wx+b.wy*b.wy+b.wz*b.wz)<.10&&nc&&!b.held){b.still+=dt;if(b.still>.45&&!b.wet){b.sleep=1;b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0}}else b.still=0}
  /* solid props against each other */
  const S=PH.bodies.filter(b=>b.solid);for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],b=S[j];if(a.sleep&&b.sleep)continue;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,R=a.r+b.r;const d2=dx*dx+dy*dy+dz*dz;if(d2>R*R||d2<1e-5)continue;const l=Math.sqrt(d2),nx=dx/l,ny=dy/l,nz=dz/l,im=a.im+b.im,p=(R-l)*.4/im;
    a.x-=nx*p*a.im;a.y-=ny*p*a.im;a.z-=nz*p*a.im;b.x+=nx*p*b.im;b.y+=ny*p*b.im;b.z+=nz*p*b.im;const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+(b.vz-a.vz)*nz;if(vn<0){const J=-vn*1.25/im;if(vn<-1.2){a.sleep=b.sleep=0}impulse(a,-nx*J,-ny*J,-nz*J,nx*a.r,ny*a.r,nz*a.r);impulse(b,nx*J,ny*J,nz*J,-nx*b.r,-ny*b.r,-nz*b.r);if(vn<-4){onImpact(a,-vn);onImpact(b,-vn)}}}
}
function contact(b,rx,ry,rz,dt){const vx=b.vx+b.wy*rz-b.wz*ry,vy=b.vy+b.wz*rx-b.wx*rz,vz=b.vz+b.wx*ry-b.wy*rx;b.im_=0;let jn=0;
  if(vy<0){applyII(b,-rz,0,rx,T3);const k=b.im+(T3[2]*rx-T3[0]*rz);const e=vy<-1.5?b.re:0;jn=-(1+e)*vy/k*.6;b.im_=-vy;impulse2(b,0,jn,0,rx,ry,rz)}
  const vt=Math.hypot(vx,vz);if(vt>1e-3){const nx=vx/vt,nz=vz/vt;applyII(b,ry*nz,rz*nx-rx*nz,-ry*nx,T3);const k=b.im+((T3[1]*rz-T3[2]*ry)*nx+(T3[0]*ry-T3[1]*rx)*nz);const mx=b.fr*Math.max(jn,b.m*PH.g*dt*.35);const J=-Math.min(vt/k*.6,mx);impulse2(b,nx*J,0,nz*J,rx,ry,rz)}}
function impulse2(b,ix,iy,iz,rx,ry,rz){b.vx+=ix*b.im;b.vy+=iy*b.im;b.vz+=iz*b.im;applyII(b,ry*iz-rz*iy,rz*ix-rx*iz,rx*iy-ry*ix,T3);b.wx+=T3[0];b.wy+=T3[1];b.wz+=T3[2]}
function drawBodies(){const o=[0,0,0],q=[0,0,0,1];for(const b of PH.bodies){if(!inView(b.x,b.z,3))continue;const sk=b.sink?b.sink*.7:0;for(const p of b.draw){qRot(o,b.q,p[1],p[2],p[3]);if(p[4])qMul(q,b.q,p[4]);put(p[0],b.x+o[0],b.y+o[1]-sk,b.z+o[2],p[4]?q:b.q,p[5],p[6],p[7],p[8],p[9],(p[10]||0)*(b.emK===undefined?1:b.emK)+b.em,b.blood,b.flash,b.state,b.fade,b.seed)}}}
/* radial blast on loose bodies */
function blast(x,y,z,r,pow,up=.5){for(const b of PH.bodies){if(b.held)continue;const dx=b.x-x,dy=b.y-y,dz=b.z-z,l=Math.hypot(dx,dy,dz);if(l>r+b.r)continue;const k=(1-sat(l/(r+b.r)))*pow/Math.pow(b.m,.45),n=1/(l||1);kick(b,dx*n*k,(Math.abs(dy)*n+up)*k,dz*n*k,k*.6);if(b.hp>0)hurtBody(b,k*4,dx*n,dz*n)}}
function hurtBody(b,d,nx,nz){if(!(b.hp>0)||b.dead)return;b.hp-=d;b.flash=.6;if(b.hp<=0){b.dead=1;onBodyBreak(b,nx||0,nz||0)}}

/* ---------- verlet rope / tendril ---------- */
class Rope{constructor(n,len,x,y,z){this.n=n;this.seg=len/(n-1);this.p=new Float32Array(n*3);this.o=new Float32Array(n*3);for(let i=0;i<n;i++){this.p[i*3]=this.o[i*3]=x;this.p[i*3+1]=this.o[i*3+1]=y-i*.01;this.p[i*3+2]=this.o[i*3+2]=z}}
  step(dt,g,dr){const p=this.p,o=this.o,n=this.n;for(let i=0;i<n;i++){const k=i*3;const vx=(p[k]-o[k])*dr,vy=(p[k+1]-o[k+1])*dr,vz=(p[k+2]-o[k+2])*dr;o[k]=p[k];o[k+1]=p[k+1];o[k+2]=p[k+2];p[k]+=vx;p[k+1]+=vy-g*dt*dt;p[k+2]+=vz}}
  pin(i,x,y,z){const k=i*3;this.p[k]=x;this.p[k+1]=y;this.p[k+2]=z}
  push(i,x,y,z){const k=i*3;this.p[k]+=x;this.p[k+1]+=y;this.p[k+2]+=z}
  relax(it,a,b){const p=this.p,n=this.n,s=this.seg;for(let k=0;k<it;k++)for(let i=0;i<n-1;i++){const u=i*3,v=u+3;const dx=p[v]-p[u],dy=p[v+1]-p[u+1],dz=p[v+2]-p[u+2],l=Math.hypot(dx,dy,dz)||1e-5,d=(l-s)/l;const wa=(i===0&&a)?0:1,wb=(i===n-2&&b)?0:1,w=wa+wb;if(!w)continue;const c=d/w;p[u]+=dx*c*wa;p[u+1]+=dy*c*wa;p[u+2]+=dz*c*wa;p[v]-=dx*c*wb;p[v+1]-=dy*c*wb;p[v+2]-=dz*c*wb}}
  ground(r){const p=this.p;for(let i=0;i<this.n;i++){const k=i*3,g=groundH(p[k],p[k+2])+r;if(p[k+1]<g){p[k+1]=g;this.o[k]+=(p[k]-this.o[k])*.35;this.o[k+2]+=(p[k+2]-this.o[k+2])*.35}}}}

/* ---------- particles ---------- types: see parVS */
const FXP=[];const PCAP=2600;
function fx(t,x,y,z,o){if(FXP.length>=PCAP)FXP.splice(0,60);const p=Object.assign({t,x,y,z,vx:0,vy:0,vz:0,s:.3,gs:0,r:1,g:1,b:1,a:1,l:0,d:1,rot:Math.random()*6.28,vr:0,gr:0,dr:0,add:1,st:0,sd:Math.random(),fi:.1,ax:0,ay:0,az:0},o);FXP.push(p);return p}
function stepFX(dt){for(let i=FXP.length-1;i>=0;i--){const p=FXP[i];p.l+=dt/p.d;if(p.l>=1){FXP[i]=FXP[FXP.length-1];FXP.pop();continue}if(p.dl>0){}const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy=p.vy*k-p.gr*(PH.g<15?.45:1)*dt;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.gs*dt;p.rot+=p.vr*dt;if(p.gr>0&&p.t!==3){const g=groundH(p.x,p.z);if(p.y<g+.03&&p.vy<0){p.y=g+.03;p.vy*=-.35;p.vx*=.6;p.vz*=.6;p.vr*=.4}}}}
/* flames that live as long as whatever is burning: re-issued every frame, animated in the shader */
const TONG=[];const FIREC=[3.2,1.05,.18];
function tongue(x,y,z,w,h,seed,k,c){if(TONG.length<520&&inView(x,z,2))TONG.push([x,y,z,w,h,seed,k===undefined?1:k,c||FIREC])}
function drawFX(){PART.n=0;const add=(p)=>{if(!inView(p.x,p.z,4))return;const f=Math.min(1,p.l/p.fi)*(1-p.l)*(p.t===7?3:1.6);const a=p.a*Math.min(1,f);
    if(p.t===2||p.t===11){const vm=Math.hypot(p.vx,p.vy,p.vz),vk=Math.min(1,(p.vy<-30?60:13)/(vm||1));PART.add(p.x,p.y,p.z,p.s,p.vx*vk,p.vy*vk,p.vz*vk,p.st||.04,p.r,p.g,p.b,p.t===11?1:a,p.t,p.l,p.add,p.sd)}
    else if(p.t===9||p.t===6||p.t===12)PART.add(p.x,p.y,p.z,p.s,p.ax,p.ay,p.az,0,p.r,p.g,p.b,p.t===6?p.a:a,p.t,p.l,p.add,p.sd);
    else PART.add(p.x,p.y,p.z,p.s,p.vx,p.vy,p.vz,p.rot,p.r,p.g,p.b,p.t===5?p.a:a,p.t,p.l,p.add,p.sd)};
  for(const p of FXP)if(p.t===5||p.t===6||p.t===3||p.t===8||p.t===12)add(p);for(const p of FXP)if(p.t===1||p.t===7||p.t===11)add(p);
  TONG.sort((a,b)=>a[2]-b[2]);const wx=U.uWind[0],wz=U.uWind[1];for(const t of TONG)PART.add(t[0],t[1]-.04,t[2],t[3],(wx*.13+Math.sin(t[5]*40+G.time*1.7)*.10)*t[4],t[4],(wz*.13+Math.cos(t[5]*31+G.time*1.4)*.08)*t[4],0,t[7][0],t[7][1],t[7][2],t[6],10,0,0,t[5]%1);TONG.length=0;
  for(const p of FXP)if(p.t===4)add(p);for(const p of FXP)if(p.t===0||p.t===2||p.t===9)add(p)}

/* ---------- droplets: real lit geometry that splats, ripples and stains ---------- */
const DROP=[];
function drop(x,y,z,vx,vy,vz,s,alt){if(DROP.length>900)DROP.shift();DROP.push({x,y,z,vx,vy,vz,s,alt:alt||0,l:0})}
function stepDrops(dt){for(let i=DROP.length-1;i>=0;i--){const d=DROP[i];d.l+=dt;d.vy-=PH.g*.85*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const g=groundH(d.x,d.z),lv=PH.liq>=0&&PH.liq!==2?PH.lvl:-99;
    if(d.y<Math.max(g,lv)||d.l>4){const sz=d.s*rr(7,14);if(d.y>-3){stSplat(d.x+d.vx*.01,d.z+d.vz*.01,sz,d.alt?0:rr(.6,1),0,0,d.alt?rr(.6,1):0,d.s>.035);if(g<lv)stRip(d.x,d.z,.35,-.12)}DROP[i]=DROP[DROP.length-1];DROP.pop()}}}
function drawDrops(){const q=[0,0,0,1];for(const d of DROP){if(!inView(d.x,d.z,1))continue;const v=Math.hypot(d.vx,d.vy,d.vz)||1;qFromY(q,d.vx/v,d.vy/v,d.vz/v);const st=1+Math.min(v*.26,4.2),k=d.s/Math.sqrt(st);put('ball',d.x,d.y,d.z,q,k,d.s*st,k,d.alt?U.uGoo2:U.uGoo,15,d.alt?U.gooEm:0,0,0,0,0,0)}}

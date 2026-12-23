'use strict';
/* ---------- maths, random, quaternions ---------- */
const TAU=Math.PI*2,PI=Math.PI;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sat=x=>x<0?0:x>1?1:x;
const smooth=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
const damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const rr=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rr(a,b+1)),chance=p=>Math.random()<p;
const pick=a=>a[Math.floor(Math.random()*a.length)];
class RNG{constructor(s){this.s=(s>>>0)||1}
  f(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
  r(a,b){return a+this.f()*(b-a)} i(a,b){return Math.floor(this.r(a,b+1))} pick(a){return a[Math.floor(this.f()*a.length)]}
  shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}}

const qMul=(o,a,b)=>{const ax=a[0],ay=a[1],az=a[2],aw=a[3],bx=b[0],by=b[1],bz=b[2],bw=b[3];
  o[0]=aw*bx+ax*bw+ay*bz-az*by;o[1]=aw*by-ax*bz+ay*bw+az*bx;o[2]=aw*bz+ax*by-ay*bx+az*bw;o[3]=aw*bw-ax*bx-ay*by-az*bz;return o};
const qRot=(o,q,x,y,z)=>{const a=q[0],b=q[1],c=q[2],w=q[3];const tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);
  o[0]=x+w*tx+b*tz-c*ty;o[1]=y+w*ty+c*tx-a*tz;o[2]=z+w*tz+a*ty-b*tx;return o};
const qInvRot=(o,q,x,y,z)=>{const a=-q[0],b=-q[1],c=-q[2],w=q[3];const tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);
  o[0]=x+w*tx+b*tz-c*ty;o[1]=y+w*ty+c*tx-a*tz;o[2]=z+w*tz+a*ty-b*tx;return o};
const qNorm=q=>{const l=1/(Math.hypot(q[0],q[1],q[2],q[3])||1);q[0]*=l;q[1]*=l;q[2]*=l;q[3]*=l;return q};
const qAxis=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]};
const qYaw=a=>[0,Math.sin(a/2),0,Math.cos(a/2)];
/* yaw so that local +Z faces direction (dx,dz) */
const qFace=(dx,dz)=>qYaw(Math.atan2(dx,dz));
/* rotation taking +Y onto d (unit) */
const qFromY=(o,x,y,z)=>{if(y<-.9999){o[0]=1;o[1]=0;o[2]=0;o[3]=0;return o}
  o[0]=z;o[1]=0;o[2]=-x;o[3]=1+y;return qNorm(o)};
const qEuler=(x,y,z)=>{const o=[0,0,0,1];qMul(o,qAxis(0,1,0,y),qAxis(1,0,0,x));return qMul(o,o.slice(),qAxis(0,0,1,z))};
const qRand=()=>qNorm([rr(-1,1),rr(-1,1),rr(-1,1),rr(-1,1)]);
const qSlerpTo=(o,q,k)=>{const d=o[0]*q[0]+o[1]*q[1]+o[2]*q[2]+o[3]*q[3],s=d<0?-1:1;for(let i=0;i<4;i++)o[i]+=(q[i]*s-o[i])*k;return qNorm(o)};
const qInteg=(q,x,y,z,dt)=>{const h=dt*.5,a=q[0],b=q[1],c=q[2],w=q[3];
  q[0]+=h*(x*w+y*c-z*b);q[1]+=h*(y*w+z*a-x*c);q[2]+=h*(z*w+x*b-y*a);q[3]+=h*(-x*a-y*b-z*c);return qNorm(q)};

/* ---------- matrices (column major) ---------- */
const M4={
  persp(f,a,n,r){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])},
  ortho(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])},
  look(e,c,u){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2],l=1/Math.hypot(zx,zy,zz);zx*=l;zy*=l;zz*=l;
    let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=1/Math.hypot(xx,xy,xz);xx*=l;xy*=l;xz*=l;
    const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
    return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])},
  mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
  inv(m){const a=m,o=new Float32Array(16),b=[];
    b[0]=a[0]*a[5]-a[1]*a[4];b[1]=a[0]*a[6]-a[2]*a[4];b[2]=a[0]*a[7]-a[3]*a[4];b[3]=a[1]*a[6]-a[2]*a[5];b[4]=a[1]*a[7]-a[3]*a[5];b[5]=a[2]*a[7]-a[3]*a[6];
    b[6]=a[8]*a[13]-a[9]*a[12];b[7]=a[8]*a[14]-a[10]*a[12];b[8]=a[8]*a[15]-a[11]*a[12];b[9]=a[9]*a[14]-a[10]*a[13];b[10]=a[9]*a[15]-a[11]*a[13];b[11]=a[10]*a[15]-a[11]*a[14];
    const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
    o[0]=(a[5]*b[11]-a[6]*b[10]+a[7]*b[9])*d;o[1]=(a[2]*b[10]-a[1]*b[11]-a[3]*b[9])*d;o[2]=(a[13]*b[5]-a[14]*b[4]+a[15]*b[3])*d;o[3]=(a[10]*b[4]-a[9]*b[5]-a[11]*b[3])*d;
    o[4]=(a[6]*b[8]-a[4]*b[11]-a[7]*b[7])*d;o[5]=(a[0]*b[11]-a[2]*b[8]+a[3]*b[7])*d;o[6]=(a[14]*b[2]-a[12]*b[5]-a[15]*b[1])*d;o[7]=(a[8]*b[5]-a[10]*b[2]+a[11]*b[1])*d;
    o[8]=(a[4]*b[10]-a[5]*b[8]+a[7]*b[6])*d;o[9]=(a[1]*b[8]-a[0]*b[10]-a[3]*b[6])*d;o[10]=(a[12]*b[4]-a[13]*b[2]+a[15]*b[0])*d;o[11]=(a[9]*b[2]-a[8]*b[4]-a[11]*b[0])*d;
    o[12]=(a[5]*b[7]-a[4]*b[9]-a[6]*b[6])*d;o[13]=(a[0]*b[9]-a[1]*b[7]+a[2]*b[6])*d;o[14]=(a[13]*b[1]-a[12]*b[3]-a[14]*b[0])*d;o[15]=(a[8]*b[3]-a[9]*b[1]+a[10]*b[0])*d;return o}
};

/* ---------- tiling value noise (also baked into the detail texture) ---------- */
const NZ=(()=>{const r=new RNG(77),t=new Float32Array(65536);for(let i=0;i<65536;i++)t[i]=r.f();return t})();
function vnoise(x,y,per){const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*fx*(fx*(fx*6-15)+10);fy=fy*fy*fy*(fy*(fy*6-15)+10);
  per=per||256;const m=v=>((v%per)+per)%per;const a=m(xi),b=m(xi+1),c=m(yi)*256,d=m(yi+1)*256;
  return lerp(lerp(NZ[a+c],NZ[b+c],fx),lerp(NZ[a+d],NZ[b+d],fx),fy)}
function fbm(x,y,o,per){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vnoise(x+i*17,y+i*31,per);n+=a;a*=.5;x*=2;y*=2;if(per)per*=2}return s/n}
const hexRGB=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];

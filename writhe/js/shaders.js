'use strict';
/* All GLSL. Biomes: 0 moor, 1 drowned nave, 2 cinderworks, 3 pale reach, 4 orrery */
const GLSL={};
GLSL.common=`
#define FS 80.0
#define PI 3.14159265
vec2 fuv(vec2 p){return p/FS+.5;}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
GLSL.quad=`out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
GLSL.empty=`void main(){}`;

/* directional light cookies: moving shade patterns, stained glass, turning fan blades */
GLSL.cookie=`
uniform sampler2D uNoise;uniform vec3 uSunDir;uniform float uT;uniform int uBio;
vec3 cookie(vec3 w){vec2 p=w.xz-uSunDir.xz*(w.y/max(uSunDir.y,.2));
  if(uBio==0){float c=textureLod(uNoise,p*.012+uT*vec2(.006,.002),0.).r;float l=textureLod(uNoise,p*.06+.01*sin(uT*.7+p.yx*.3),0.).r;return vec3(smoothstep(.3,.62,c)*.75+.25)*(smoothstep(.36,.56,l)*.65+.35);}
  if(uBio==1){vec2 q=p;q.x+=q.y*.35;vec2 cell=vec2(9.,15.);vec2 id=floor(q/cell);vec2 g=(fract(q/cell)-.5)*cell;float w0=2.5;
    float arch=length(vec2(g.x,max(g.y-2.6,0.)*.75))-w0;float ins=smoothstep(.12,-.12,max(arch,-g.y-5.));
    vec2 pc=vec2(atan(g.x,g.y-1.4)*1.6,length(vec2(g.x,g.y-1.4))*1.1);vec2 pid=floor(pc*vec2(1.6,1.));float lead=smoothstep(.03,.09,min(min(fract(pc.x*1.6),1.-fract(pc.x*1.6)),min(fract(pc.y),1.-fract(pc.y))*.9));
    float h=h21(pid+id*7.3);vec3 c=h<.3?vec3(1.,.62,.18):h<.55?vec3(.15,.55,1.):h<.75?vec3(1.,.16,.12):h<.9?vec3(.12,.85,.5):vec3(1.,.95,.8);
    return mix(vec3(.02),c*c*3.0*lead,ins*(h21(id)>.25?1.:0.));}
  if(uBio==2){vec2 q=(fract(p/26.+.5)-.5)*26.;float r=length(q),a=atan(q.y,q.x)+uT*.55;float bl=smoothstep(.0,.25,sin(a*4.)+.15);float in1=smoothstep(8.6,8.2,r)*smoothstep(1.3,1.7,r);return vec3(mix(.12,1.7*bl+.12,in1));}
  if(uBio==3){float a=textureLod(uNoise,vec2(p.x*.01+uT*.008,p.y*.004),0.).r;float b=textureLod(uNoise,vec2(p.x*.018-uT*.006,p.y*.006+.4),0.).r;return mix(vec3(.85,.92,1.),vec3(.55,1.22,1.0),smoothstep(.45,.72,a))*(.7+.5*b)+vec3(.35,.1,.5)*smoothstep(.55,.75,b);}
  float r=length(p);float c=0.;for(int i=0;i<3;i++){float R=7.+float(i)*7.5;vec2 o=vec2(cos(uT*.13*float(3-i)+float(i)*2.),sin(uT*.13*float(3-i)+float(i)*2.));c+=smoothstep(.35,.0,abs(r-R)-.05)*.5+smoothstep(1.6,.6,length(p-o*R))*1.2;}
  return vec3(.55)+vec3(.8,.7,1.3)*c;}
`;
GLSL.shadow=`
uniform sampler2DShadow uSh;uniform mat4 uSVP;
float shadow(vec3 w,float n){vec4 s=uSVP*vec4(w,1.);vec3 q=s.xyz*.5+.5;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998)return 1.;q.z-=.0012;
  float a=n*6.283,c=cos(a),d=sin(a),r=1.6/2048.;float o=0.;vec2 k[4]=vec2[4](vec2(.3,.8),vec2(-.9,.2),vec2(.1,-.6),vec2(.9,-.5));
  for(int i=0;i<4;i++)o+=textureLod(uSh,vec3(q.xy+mat2(c,-d,d,c)*k[i]*r*1.4,q.z),0.);return o*.25;}
`;
GLSL.depth=`
uniform sampler2D uDepth;uniform mat4 uIVP;uniform vec2 uNF;uniform vec3 uCam;
float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
vec3 wpos(vec2 uv,float d){vec4 p=uIVP*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
`;

/* ---------- instanced solid geometry ---------- */
GLSL.instVS=`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 i0;layout(location=3)in vec4 i1;layout(location=4)in vec4 i2;layout(location=5)in vec4 i3;layout(location=6)in vec4 i4;
uniform mat4 uVP;uniform float uT;uniform vec2 uWind,uWindO;uniform sampler2D uNoise,uTr;
out vec3 vW,vN,vO;flat out vec4 vM,vC,vF;
vec3 rot(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vec3 s=vec3(i0.w,i2.x,i2.y);vec3 p=aP*s;vec3 n=normalize(aN/max(abs(s),vec3(1e-4))*sign(s));
  vO=aP*abs(s);vec3 w=rot(i1,p)+i0.xyz;vN=rot(i1,n);
  if(i2.z>5.5&&i2.z<6.5){float k=length(aP);vec2 g=textureLod(uNoise,i0.xz*.02+w.xz*.004-uWindO*.03,0.).rr-.45;float hh=clamp(w.y*.2,.1,1.);
    w.xz+=(uWind*(g.x*.7+.12)+vec2(sin(uT*1.25+i2.w+w.x*.5),cos(uT*1.05+i2.w*1.7+w.z*.5))*.035)*k*hh*(1.+i4.y*2.);
    vec4 t=textureLod(uTr,fuv(w.xz),0.);float low=smoothstep(2.2,.0,w.y);w.xz+=t.xy*.8*low*k;w.y-=length(t.xy)*.35*low*k*min(w.y,1.);}
  vW=w;vM=vec4(i2.z,i2.w,i4.w,i3.w);vC=vec4(i3.rgb,i3.w);vF=i4;gl_Position=uVP*vec4(w,1.);}`;
GLSL.gbufOut=`layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
/* flag: 0 plain, .33 flesh, .66 foliage */
void outG(vec3 a,float em,vec3 n,float flag,float ro,float me,float ao,float rim){o0=vec4(sqrt(clamp(a,0.,1.)),sqrt(clamp(em,0.,1.)));o1=vec4(normalize(n)*.5+.5,flag);o2=vec4(ro,me,ao,rim);}`;
GLSL.bump=`vec3 bump(vec3 N,vec3 P,float h){vec3 dx=dFdx(P),dy=dFdy(P);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);return normalize(abs(det)*N-clamp(g,-abs(det)*2.5,abs(det)*2.5));}`;
GLSL.instFS=GLSL.gbufOut+GLSL.bump+`
in vec3 vW,vN,vO;flat in vec4 vM,vC,vF;uniform sampler2D uNoise;uniform float uWet,uSnow,uT;uniform vec4 uFocus;uniform vec3 uCam;uniform vec3 uGoo;
vec4 tri(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture(uNoise,p.zy*s)*w.x+texture(uNoise,p.xz*s)*w.y+texture(uNoise,p.xy*s)*w.z;}
void main(){int m=int(vM.x+.5);
  if(vM.z>0.){vec2 d=(gl_FragCoord.xy-uFocus.xy)/uFocus.z;float near=uFocus.w-distance(uCam,vW);float a=smoothstep(.5,1.,length(d))+smoothstep(1.2,.0,near);if(a<ign(gl_FragCoord.xy)*.92+.06)discard;}
  vec3 N=normalize(vN);float seed=vM.y;vec3 op=vO+seed*vec3(3.7,1.3,2.9);vec4 t=tri(op,N,.35),t2=tri(op,N,1.3);
  vec3 a=vC.rgb;float ro=.8,me=0.,h=0.,flag=0.,rim=0.,em=vC.a,ao=1.;
  if(m==0){h=t2.g*.035+t.r*.03;ro=.28+t2.r*.25;a*=.65+.7*t.r;a=mix(a,a*vec3(1.4,.5,.5),smoothstep(.55,.8,t2.b)*.5);flag=.334;rim=1.;}
  else if(m==1){h=t2.b*.03+t.r*.03;ro=.92;a*=.55+.8*t.r;a*=.85+.3*t2.b;rim=.7;}
  else if(m==2){vec4 g=texture(uNoise,vec2(vO.x+vO.z,vO.y*.12)*1.6+seed);h=g.b*.045+t2.r*.02;a*=.45+.95*g.b*(.6+.6*t.r);ro=.78;}
  else if(m==3){h=t.g*.05+t2.r*.05;a*=.6+.55*t.r+.25*t2.g;a=mix(a,a*vec3(.55,.75,.45),smoothstep(.55,.75,t.r)*step(uSnow,.1)*smoothstep(.1,.8,N.y+.3)*.6);ro=.85-t2.r*.1;}
  else if(m==4){h=t2.r*.008+smoothstep(.62,.7,t.g)*-.01;ro=.26+t.r*.3;me=1.;a*=.7+.5*t.r;}
  else if(m==5){vec4 g=texture(uNoise,vec2(atan(vO.x,vO.z)*.6,vO.y*.18)+seed);h=g.b*.09+g.g*.04;a*=.4+.9*g.b;a=mix(a,vec3(.1,.16,.05),smoothstep(.5,.72,t.r)*.6*step(uSnow,.1));ro=.88;}
  else if(m==6){a*=.55+.45*t.r+.5*t2.r;ro=.8;flag=.667;N=normalize(N+vec3(0,.35,0));}
  else if(m==7){h=t2.r*.02+t2.g*.02;a*=.7+.45*t.r;ro=.5;rim=.6;}
  else if(m==8){vec4 c=tri(op,N,.6);h=c.g*.05;ro=.08;a*=.6+.9*c.g;vec3 V=normalize(uCam-vW);em=max(em,pow(1.-abs(dot(N,V)),2.)*.18);rim=1.;}
  else if(m==9){ro=.5;em=max(em,.25);}
  else if(m==10){vec4 g=texture(uNoise,vec2(vO.x*1.1+vO.y*.8,vO.z*.35-vO.y*.25)*.9+seed);h=g.b*.022+t2.r*.012;a*=.5+.75*g.b*(.6+.7*t.r);ro=.85;rim=1.;}
  else if(m==11){vec4 g=texture(uNoise,vec2((vO.x+vO.z)*2.5,vO.y*.3)+seed);h=g.b*.07;a*=.5+.9*g.b;ro=.95;rim=.6;}
  else if(m==12){float r=smoothstep(.42,.62,t.r*.7+t2.r*.35);h=r*.02+t2.r*.015;me=1.-r;a=mix(a,vec3(.3,.115,.04)*(.5+t2.r),r);ro=mix(.32,.9,r);}
  else if(m==13){float v=smoothstep(.46,.5,t.r)*smoothstep(.54,.5,t.r);a=mix(a,a*.45,v);ro=.2+t2.r*.2;h=v*-.01;}
  else if(m==14){float c=smoothstep(.36,.2,t.g);h=t.g*.12;a=mix(vec3(.035,.03,.03),vC.rgb,c);em=c*(.20+.10*sin(uT*2.+seed*9.+vW.x));ro=.75;rim=.5;}
  else if(m==15){h=t.g*.04;ro=.35;a*=.8+.3*t.r;}
  else if(m==16){vec4 g=texture(uNoise,vec2((vO.x+vO.z*.7)*1.9+t.r*.25,vO.y*.4)+seed);float fat=smoothstep(.60,.74,t.r+t2.g*.12-.04);a=vC.rgb*(.30+1.25*g.b);a=mix(a,vec3(.50,.30,.19)*(.6+.5*t2.r),fat*.65);a=mix(a,vC.rgb*vec3(.35,.2,.25),smoothstep(.30,.12,t2.g)*.8);h=g.b*.05+t2.r*.03;ro=.16+.22*g.r;flag=.334;rim=.5;}
  N=bump(N,vW,h);
  if(uSnow>.0&&m!=9&&m!=15&&m!=16&&m!=1&&flag<.3&&m!=8&&rim<.5){float s=smoothstep(.35,.75,vN.y+t.r*.5-.25)*uSnow;a=mix(a,vec3(.8,.87,.95),s);ro=mix(ro,.85,s);me*=1.-s;}
  if(uWet>0.&&m!=6){float w=uWet*(.5+.5*max(N.y,0.));a*=1.-.35*w*(1.-me);ro=mix(ro,.16,w*.75);}
  /* gore soaking in, freezing over, charring */
  if(vF.x>0.){float b=smoothstep(1.-vF.x,1.15-vF.x,t.r*.55+t2.g*.45);vec3 goo=uGoo;a=mix(a,goo*(.35+.5*t2.r),b);ro=mix(ro,.12,b);me*=1.-b;em*=1.-b*.8;}
  if(vF.z>0.){float f=vF.z;a=mix(a,vec3(.45,.75,.95)*(.6+.6*t.g),f*.85);ro=mix(ro,.08,f);em=max(em,f*.12*t2.g);}
  if(vF.z<0.){float f=-vF.z;a=mix(a,vec3(.02,.017,.015),f*.92);float c=smoothstep(.20,.06,t2.g)*smoothstep(.45,.7,t.r)*f;a=mix(a,vec3(1.,.22,.03),c);em=max(em,c*.30);}
  if(vF.y>0.&&m!=6){a=mix(a,vec3(1.,.93,.86),vF.y);em=max(em,vF.y*.10);}
  outG(a,em,N,flag,ro,me,ao,rim);}`;

/* ---------- strands ---------- */
GLSL.strVS=`
layout(location=0)in vec2 aU;layout(location=1)in vec4 i0;layout(location=2)in vec4 i1;layout(location=3)in vec4 i2;
uniform mat4 uVP;uniform highp sampler2D uNodes;uniform float uT;out vec3 vW,vN;out vec2 vU;flat out vec4 vA,vB;flat out vec2 vS;
vec3 nd(int i){return texelFetch(uNodes,ivec2(clamp(i,0,int(i0.y)-1),int(i0.x)),0).xyz;}
void main(){float n=i0.y-1.,f=aU.x*n;int i=int(min(floor(f),n-1.));float t=f-float(i);vec3 a=nd(i-1),b=nd(i),c=nd(i+1),d=nd(i+2);if(i==0)a=2.*b-c;if(i+2>int(n))d=2.*c-b;
  float t2=t*t,t3=t2*t;vec3 p=.5*((2.*b)+(-a+c)*t+(2.*a-5.*b+4.*c-d)*t2+(-a+3.*b-3.*c+d)*t3);vec3 T=normalize(.5*((-a+c)+2.*(2.*a-5.*b+4.*c-d)*t+3.*(-a+3.*b-3.*c+d)*t2)+vec3(1e-5));
  vec3 N=mix(texelFetch(uNodes,ivec2(${SN}+i,int(i0.x)),0).xyz,texelFetch(uNodes,ivec2(${SN}+i+1,int(i0.x)),0).xyz,t);N=normalize(N-T*dot(N,T));vec3 B=cross(T,N);
  float u=aU.x,r=i0.z;float seed=fract(i2.w);
  if(i0.w<.5)r*=smoothstep(0.,.09,u+.012)*(1.-smoothstep(.55,1.,u)*.62)*(1.-smoothstep(.96,1.,u))*(1.+.10*sin(uT*5.+u*14.+seed*40.));
  else if(i0.w<1.5)r*=mix(1.,.13,pow(u,.8))*(1.-smoothstep(.975,1.,u));
  else if(i0.w<2.1)r*=1.;else if(i0.w<2.5)r*=(1.+.16*sin(u*n*5.3+sin(u*n*2.1)*1.5+seed*9.))*smoothstep(0.,.05,u+.01)*(1.-smoothstep(.95,1.,u)*.7);else r*=(1.-u)*(1.+.25*sin(u*40.));
  float ring=sin(u*n*9.);r*=1.+(i0.w<1.5?.055*ring:0.);
  vec3 dir=cos(aU.y)*N+sin(aU.y)*B;vW=p+dir*r;vN=normalize(dir-T*(i0.w<1.5?.22*cos(u*n*9.):0.));vU=vec2(u,aU.y);vA=i1;vB=vec4(i2.xyz,seed);vS=vec2(n,floor(i2.w));gl_Position=uVP*vec4(vW,1.);}`;
GLSL.strFS=GLSL.gbufOut+`
in vec3 vW,vN;in vec2 vU;flat in vec4 vA,vB;flat in vec2 vS;uniform sampler2D uNoise;uniform float uWet;
void main(){vec3 N=normalize(vN);vec4 t=texture(uNoise,vec2(vU.x*vS.x*.22+vB.w*7.,vU.y*.16));float ring=.5+.5*sin(vU.x*vS.x*9.);
  if(vS.y>.5){vec3 a=mix(vA.rgb,vB.rgb,vU.x)*(.5+.8*t.b);outG(a,vA.a,N,0.,.7,vS.y>1.5?1.:0.,1.,.3);return;}
  vec3 a=mix(vA.rgb,vB.rgb,smoothstep(.55,1.,vU.x)*.8+.2*(1.-smoothstep(.0,.12,vU.x)));float vein=smoothstep(.62,.72,t.g);
  a*=.62+.42*ring+.35*t.r;a=mix(a,vB.rgb*1.1,vein*.35);
  outG(a,vA.a*(.35+.65*ring)*smoothstep(.2,1.,vU.x+.25),N,.334,.2+.22*t.r,0.,mix(.75,1.,ring),1.);}`;

/* ---------- ground ---------- */
GLSL.groundVS=`
layout(location=0)in vec2 aP;uniform mat4 uVP;uniform sampler2D uHgt,uTr,uNoise;uniform float uSnowD;out vec3 vW;out float vSn;
void main(){vec2 u=fuv(aP);float h=textureLod(uHgt,u,0.).r;vSn=0.;
  if(uSnowD>0.){vec4 t=textureLod(uTr,u,0.);float ice=smoothstep(-.12,.08,h+.12);float s=uSnowD*ice*(1.-t.z)*(.75+.5*textureLod(uNoise,aP*.05,0.).r);vSn=s;h+=s;}
  vW=vec3(aP.x,h,aP.y);gl_Position=uVP*vec4(vW,1.);}`;
GLSL.groundFS=GLSL.gbufOut+`
in vec3 vW;in float vSn;uniform sampler2D uHgt,uTr,uNoise,uSplat,uFog;uniform int uBio;uniform float uSnowD,uT,uWet,uLvl;uniform vec3 uGoo,uGoo2;
float sH(vec2 p){float h=texture(uHgt,fuv(p)).r;if(uSnowD>0.){float z=texture(uTr,fuv(p)).z;h+=uSnowD*(1.-z)*smoothstep(-.12,.08,h+.12);}return h;}
void main(){vec2 p=vW.xz;vec4 H=texture(uHgt,fuv(p));float sdf=H.g;vec4 n1=texture(uNoise,p*.045),n2=texture(uNoise,p*.21),n3=texture(uNoise,p*.83);
  float e=.18;vec3 N=normalize(vec3(sH(p-vec2(e,0))-sH(p+vec2(e,0)),2.*e,sH(p-vec2(0,e))-sH(p+vec2(0,e))));
  vec3 a;float ro=.9,me=0.,h=0.,em=0.,ao=1.;
  float shore=smoothstep(.22,-.02,H.r-uLvl);
  if(uBio==0){vec3 mud=mix(vec3(.055,.042,.03),vec3(.11,.085,.055),n2.r);vec3 moss=mix(vec3(.03,.05,.018),vec3(.07,.095,.03),n3.r);
    float g=smoothstep(.40,.6,n1.r+n3.r*.2);a=mix(mud,moss,g);float st=smoothstep(.70,.76,n3.g)*(1.-g);a=mix(a,vec3(.16,.16,.15)*(.6+n2.r),st);h=n3.r*.055+st*.05+n2.g*.018;
    float lf=smoothstep(.70,.73,texture(uNoise,p*.6+.3).a*.6+n2.r*.5);a=mix(a,mix(vec3(.22,.09,.02),vec3(.16,.13,.03),n3.a),lf*.55);
    ro=mix(.75,.22,shore);a*=mix(1.,.5,shore);ro=mix(ro,.3,uWet*.55*(1.-g*.5));}
  else if(uBio==1){vec2 q=p/2.;float row=floor(q.y);q.x+=mod(row,2.)*.5;vec2 id=floor(q),f=fract(q);float k=h21(id);vec2 d=min(f,1.-f);float ed=min(d.x,d.y);
    float crack=smoothstep(.06,.02,abs(texture(uNoise,p*.09+k).r-.5))*step(.55,k);float gr=smoothstep(.0,.045,ed+n3.r*.02-.015);
    a=mix(vec3(.13,.135,.125),vec3(.24,.225,.19),k)*(.6+.6*n2.r);float inlay=step(abs(mod(id.x+id.y*2.,7.)),.5);a=mix(a,vec3(.20,.09,.06)*(.7+.5*n2.r),inlay*.8);
    a=mix(vec3(.02,.03,.025),a,gr);a*=1.-crack*.75;h=gr*.10+k*.03-crack*.05+n3.r*.015;float moss=smoothstep(.5,.75,n1.r+.25*(1.-gr));a=mix(a,vec3(.025,.05,.03),moss*.75);
    ro=mix(.42,.8,moss)*(.7+.5*n2.r);ro=mix(ro,.2,shore);a*=mix(1.,.65,shore);}
  else if(uBio==2){vec2 q=p/3.;vec2 id=floor(q),f=fract(q);float k=h21(id);vec2 d=min(f,1.-f)*3.;float ed=min(d.x,d.y);
    vec2 rv=abs(fract(f*3.*1.25)-.5);float rivet=smoothstep(.16,.1,length(fract((f*3.-.2)/.65)-.5))*smoothstep(.45,.3,ed)*smoothstep(.1,.2,ed);
    vec2 dm=fract(vec2(p.x+p.y,p.x-p.y)*1.4);float dia=smoothstep(.12,.0,abs(dm.x-.5))*step(abs(dm.y-.5),.32);float plate=step(.35,k);
    float rust=smoothstep(.45,.65,n1.r*.6+n2.r*.5);a=mix(vec3(.10,.10,.105),vec3(.16,.07,.03)*(.6+n3.r),rust*.8);me=1.-rust;me*=plate;
    vec3 rock=vec3(.045,.04,.04)*(.6+n2.r);a=mix(rock,a,plate);h=mix(n2.g*.18+n3.r*.05,smoothstep(.0,.06,ed)*.06+rivet*.05+dia*.03,plate);ro=mix(.9,mix(.4,.85,rust),plate);
    float hot=smoothstep(.24,.02,H.r-uLvl);float veins=smoothstep(.30,.08,n2.g)*hot;a=mix(a,vec3(.02),hot*.7);a=mix(a,vec3(1.,.28,.04),veins);em=veins*.35*hot;me*=1.-hot;h*=1.-hot*.5;}
  else if(uBio==3){float dep=smoothstep(.03,.2,vSn);float tz=texture(uTr,fuv(p)).z;vec3 rock=vec3(.09,.10,.12)*(.6+n2.r);vec3 sn=mix(vec3(.62,.74,.9),vec3(.9,.95,1.),n2.r*.6+N.y*.4);sn=mix(sn,vec3(.42,.58,.82),clamp(tz,0.,1.)*.65);
    a=mix(rock,sn,dep);h=mix(n2.g*.12,n3.r*.022+n2.r*.035,dep);ro=mix(.6,.75,dep);float sp=step(.985,texture(uNoise,p*2.7).a);ro=mix(ro,.12,sp*dep);}
  else{float r=length(p),an=atan(p.y,p.x);vec2 q=p/2.5;vec2 id=floor(q),f=fract(q);vec2 d=min(f,1.-f);float ed=min(d.x,d.y);float k=h21(id);
    a=vec3(.022,.02,.034)*(.6+.9*n2.r+k*.5);h=smoothstep(.0,.05,ed)*.012;a*=.55+.45*smoothstep(.0,.03,ed);ro=.16+n2.r*.12;float L=0.;for(int i=0;i<5;i++){float R=4.+float(i)*5.;L=max(L,smoothstep(.07,.03,abs(r-R)));float tk=smoothstep(.05,.02,abs(fract(an*(6.+float(i)*6.)/PI)-.5)*R*PI/(6.+float(i)*6.))*step(abs(r-R-.3),.3);L=max(L,tk);}
    vec2 sg=floor(p/3.1),sp=(sg+.2+.6*h22(sg))*3.1;float st=smoothstep(.24,.0,length(p-sp))*.7;L=max(L,st);
    a=mix(a,vec3(.75,.55,.25),L);me=L;ro=mix(ro,.3,L);em=L*(.14+.10*sin(uT*.8+r*.6))+st*.3;if(sdf<-.5){float v=smoothstep(-.5,-2.,sdf);a*=1.-v;em*=1.-v;float s=step(.992,texture(uNoise,p*.9).a);em+=s*v*.7;a=mix(a,vec3(.8,.85,1.),s*v);}}
  /* gore, scorch, frost, goo */
  vec4 S=texture(uSplat,fuv(p));float br=.12*(n3.r-.5)+.1*(n2.r-.5);
  float bl=smoothstep(.22,.34,S.r+br),go=smoothstep(.22,.34,S.a+br),sc=smoothstep(.1,.7,S.g+br);
  a=mix(a,vec3(.012,.01,.01),sc*.9);me*=1.-sc;float cr=smoothstep(.36,.24,n3.g)*smoothstep(.75,1.,S.g);a=mix(a,vec3(1.,.3,.05),cr*.5);em=max(em,cr*.25);
  float ht=clamp(texture(uFog,fuv(p)).w,0.,1.);if(ht>.02){vec4 em2=texture(uNoise,p*.47+.21);float ck=smoothstep(.045,.0,abs(n3.r-.5))*smoothstep(.45,.75,em2.r)+smoothstep(.72,.86,em2.r)*smoothstep(.5,.8,n3.r)*.6;ck*=.6+.4*sin(uT*2.3+em2.g*18.);a=mix(a,vec3(.016,.012,.011),smoothstep(.1,.6,ht)*.8);float hk=smoothstep(.22,.8,ht);a=mix(a,vec3(1.,.20,.02),clamp(ck*hk,0.,1.));em=max(em,ck*hk*.30);}
  vec2 ps=vec2(.06,0);float hb=(S.r+S.a);vec2 gb=vec2(texture(uSplat,fuv(p+ps)).r-S.r,texture(uSplat,fuv(p+ps.yx)).r-S.r);
  float rimB=smoothstep(.62,.30,S.r+br);a=mix(a,uGoo*(.30+.55*n2.r+.75*rimB),bl*.96);a=mix(a,uGoo2*(.4+.5*n3.r),go*.9);float g2=max(bl,go);ro=mix(ro,uBio==3?.35:.13+.25*n3.r,g2);me*=1.-g2;h=mix(h,(S.r+S.a)*.05+n2.r*.10+n3.r*.03,g2*.85);
  float fr=smoothstep(.15,.6,S.b+br);a=mix(a,vec3(.55,.8,.95)*(.7+.5*n3.g),fr*.8);ro=mix(ro,.1,fr);
  vec3 dx=dFdx(vW),dy=dFdy(vW);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);N=normalize(abs(det)*N-clamp(g,-abs(det)*2.,abs(det)*2.));
  outG(a,em,N,0.,ro,me,ao,0.);}`;

/* ---------- grass ---------- */
GLSL.grassVS=`
layout(location=0)in vec3 aP;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;
uniform mat4 uVP;uniform sampler2D uHgt,uTr,uNoise,uSplat;uniform float uT,uSnowD;uniform vec2 uWind,uWindO;uniform sampler2D uFog;out vec3 vN,vW;out vec4 vC;out float vK,vH;
void main(){vec2 b=iA.xy;float c=cos(iA.z),s=sin(iA.z);vec3 l=vec3(c*aP.x-s*aP.z,aP.y,s*aP.x+c*aP.z);vec2 wp=b+l.xz*(1.+iA.w*.2);vec2 u=fuv(wp);
  vec4 tr=textureLod(uTr,u,0.),sp=textureLod(uSplat,u,0.);float y0=textureLod(uHgt,u,0.).r;if(uSnowD>0.)y0+=uSnowD*(1.-tr.z)*.5;
  float cut=uSnowD>0.?1.:clamp(1.-tr.z*.82,.1,1.);float H=iA.w*cut*(1.-.8*smoothstep(.15,.7,sp.g));float t=aP.y;
  float g=textureLod(uNoise,b*.018-uWindO*.045,0.).r,g2=textureLod(uNoise,b*.06-uWindO*.09,0.).r;
  vec2 L=uWind*(g*1.5-.28+g2*.35)*.75+vec2(sin(uT*2.6+iB.w*60.),cos(uT*2.1+iB.w*90.))*.05+tr.xy*1.35;if(uSnowD>0.)L*=.4;float m=length(L);if(m>1.25)L*=1.25/m;m=min(m,1.25);
  float up=cos(min(m,1.45));vec3 w=vec3(wp.x,y0,wp.y);w.xz+=L*t*t*H*.95;w.y+=t*H*mix(1.,up,t)+.02;
  vW=w;vN=normalize(vec3(L.x*-.4+(l.x)*1.2,1.,L.y*-.4+l.z*1.2+.35));vC=vec4(iB.rgb,sp.r);vK=t;vH=textureLod(uFog,u,0.).w;gl_Position=uVP*vec4(w,1.);}`;
GLSL.grassFS=GLSL.gbufOut+`in vec3 vN,vW;in vec4 vC;in float vK,vH;uniform int uBio;uniform float uWet;uniform vec3 uGoo;
void main(){vec3 a=vC.rgb*mix(.22,1.25,vK);float em=0.;if(uBio==4){em=smoothstep(.72,1.,vK)*.42;}a=mix(a,uGoo*.5,smoothstep(.2,.5,vC.a)*.75);float H=clamp(vH,0.,1.);a=mix(a,mix(vec3(.015),vec3(1.,.22,.02),smoothstep(.1,.9,vK)),smoothstep(.05,.5,H));em=max(em,H*smoothstep(.1,1.,vK)*.5);outG(a,em,vN,.667,mix(.85,.62,uWet),0.,mix(.35,1.,vK),0.);}`;

/* ---------- ambient occlusion ---------- */
GLSL.aoFS=GLSL.depth+`in vec2 uv;out vec4 o;uniform sampler2D uG1;uniform mat4 uVP;uniform float uAOk;
void main(){float d=texture(uDepth,uv).r;if(d>.9999){o=vec4(1);return;}vec3 p=wpos(uv,d),n=texture(uG1,uv).xyz*2.-1.;float a=ign(gl_FragCoord.xy)*6.283,s=0.;
  for(int i=0;i<9;i++){float f=(float(i)+.5)/9.;float an=a+float(i)*2.4;float z=sqrt(1.-f*.8);vec3 v=vec3(cos(an)*sqrt(f),sin(an)*sqrt(f),z);vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):vec3(1,0,0));t=normalize(t-n*dot(t,n));vec3 b=cross(n,t);
    float R=mix(.12,1.1,fract(f*3.7+a));vec3 q=p+n*.04+(t*v.x+b*v.y+n*v.z)*R;vec4 c=uVP*vec4(q,1.);vec3 r=c.xyz/c.w*.5+.5;float sd=lin(textureLod(uDepth,r.xy,0.).r),qd=lin(r.z);float df=qd-sd;s+=step(.03,df)*smoothstep(1.8,.4,df);}
  o=vec4(pow(1.-s/9.,1.5));}`;

/* ---------- BRDF + sun ---------- */
GLSL.brdf=`
vec3 F_(vec3 f0,float v){return f0+(1.-f0)*pow(1.-v,5.);}
vec3 brdf(vec3 a,vec3 N,vec3 V,vec3 L,float ro,float me,float flag,vec3 lc){float nl=dot(N,L),nv=max(dot(N,V),.02);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
  float al=max(ro*ro,.012),a2=al*al,d=nh*nh*(a2-1.)+1.;float D=min(a2/(PI*d*d),60.);float k=al*.5+.03;float n1=max(nl,0.);float G=.25/((n1*(1.-k)+k)*(nv*(1.-k)+k));
  vec3 F=F_(mix(vec3(.04),a,me),vh);vec3 df=a*(1.-me)/PI*3.;vec3 o=(df*n1+F*D*G*n1)*lc;
  if(flag>.2&&flag<.5)o+=a*(1.-me)*lc*smoothstep(-.55,.3,nl)*(1.-smoothstep(.0,.7,nl))*vec3(.55,.13,.1);
  if(flag>.5)o+=a*lc*(max(-nl,0.)*.75+pow(max(dot(-V,L),0.),4.)*.6);return o;}`;
GLSL.sunFS=GLSL.depth+GLSL.cookie+GLSL.shadow+GLSL.brdf+`in vec2 uv;out vec4 o;uniform sampler2D uG0,uG1,uG2,uAO;uniform vec3 uSunCol,uAmbS,uAmbG,uRim,uSky;uniform vec2 uRes;uniform float uFlash,uEmK;
void main(){vec4 g0=texture(uG0,uv);float d=texture(uDepth,uv).r;if(d>.99999){o=vec4(uSky,1);return;}vec4 g1=texture(uG1,uv),g2=texture(uG2,uv);
  vec3 a=g0.rgb*g0.rgb,N=normalize(g1.xyz*2.-1.),p=wpos(uv,d),V=normalize(uCam-p);vec2 px=1./uRes;
  float ao=0.;for(int i=0;i<4;i++)ao+=texture(uAO,uv+(vec2(i&1,i>>1)*2.-1.)*px*1.5).r;ao=ao*.25*g2.z;
  float sh=shadow(p+N*.05,ign(gl_FragCoord.xy));vec3 ck=cookie(p);
  vec3 c=brdf(a,N,V,uSunDir,g2.x,g2.y,g1.a,uSunCol*ck*sh);
  vec3 amb=mix(uAmbG,uAmbS,N.y*.5+.5);c+=a*(1.-g2.y*.7)*amb*ao;vec3 R=reflect(-V,N);vec3 env=mix(uAmbG,uAmbS*1.6,smoothstep(-.3,.8,R.y));
  c+=env*F_(mix(vec3(.04),a,g2.y),max(dot(N,V),0.))*(1.-g2.x*.85)*ao;
  float rim=pow(1.-max(dot(N,V),0.),3.4)*g2.w*smoothstep(-.2,.7,N.y);c+=uRim*rim*(.2+.6*ao)*(.35+a*3.);c+=a*g2.w*ao*(uAmbS*1.7+.10);
  c+=uFlash*.55*(a*(.35+.65*max(dot(N,normalize(vec3(-.4,.8,.3))),0.))*vec3(1.6,1.9,2.6)*mix(.35,1.,sh));
  float e=g0.a*g0.a;vec3 ec=a/max(max(a.r,max(a.g,a.b)),.05);c+=mix(a,ec*max(a.r,max(a.g,a.b)),.5)*e*uEmK;o=vec4(c,1);}`;

/* ---------- point lights, with screen-space shadows for hero lights ---------- */
GLSL.lightVS=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;uniform mat4 uVP;uniform vec3 uCam,uCR,uCU;flat out vec4 vA,vB;
void main(){vA=iA;vB=iB;vec3 tc=normalize(uCam-iA.xyz);vec3 w=iA.xyz+tc*iA.w*.98+(uCR*aQ.x+uCU*aQ.y)*iA.w;gl_Position=uVP*vec4(w,1.);gl_Position.z=0.;}`;
GLSL.lightFS=GLSL.depth+GLSL.brdf+`flat in vec4 vA,vB;out vec4 o;uniform sampler2D uG0,uG1,uG2;uniform vec2 uRes;uniform mat4 uVP;
void main(){vec2 uv=gl_FragCoord.xy/uRes;float d=texture(uDepth,uv).r;if(d>.99999)discard;vec3 p=wpos(uv,d);vec3 L=vA.xyz-p;float l=length(L);if(l>vA.w)discard;L/=l;
  vec4 g0=texture(uG0,uv),g1=texture(uG1,uv),g2=texture(uG2,uv);vec3 a=g0.rgb*g0.rgb,N=normalize(g1.xyz*2.-1.),V=normalize(uCam-p);
  float q=l/vA.w,at=pow(1.-q*q*q*q,2.)/(1.+l*l*1.1)*3.2;if(at<.002)discard;float sh=1.;
  if(vB.w>.5){float j=ign(gl_FragCoord.xy);float R=min(max(l-.5,.05),7.);vec3 s=p+N*.06;for(int i=0;i<12;i++){float t=(float(i)+j)/12.;vec3 r=s+L*t*R;vec4 c=uVP*vec4(r,1.);vec2 u=c.xy/c.w*.5+.5;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))break;
      float df=lin(c.z/c.w*.5+.5)-lin(textureLod(uDepth,u,0.).r);if(df>.06&&df<1.5){sh*=.25;if(sh<.1)break;}}}
  o=vec4(brdf(a,N,V,L,g2.x,g2.y,g1.a,vB.rgb*at*sh),0.);}`;
/* top-down irradiance map for fog, smoke and particles */
GLSL.lmVS=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec2 q;flat out vec4 vA,vB;void main(){q=aQ;vA=iA;vB=iB;gl_Position=vec4((iA.xz+aQ*iA.w)/FS*2.,0,1);}`;
GLSL.lmFS=`in vec2 q;flat in vec4 vA,vB;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float l=r*vA.w;o=vec4(vB.rgb*pow(1.-r*r,2.)/(1.+l*l*.55+vA.y*vA.y*.1)*1.4,1.);}`;

/* ---------- liquids: water, lava, ice, mirror ---------- */
GLSL.liqVS=`layout(location=0)in vec2 aP;uniform mat4 uVP;uniform float uLvl;uniform sampler2D uRip;out vec3 vW;void main(){float h=textureLod(uRip,fuv(aP),0.).r;vW=vec3(aP.x,uLvl+clamp(h,-.5,.5)*.5,aP.y);gl_Position=uVP*vec4(vW,1.);}`;
GLSL.liqFS=GLSL.depth+GLSL.cookie+GLSL.shadow+`in vec3 vW;out vec4 o;uniform sampler2D uScene,uRip,uHgt,uSplat,uLM;uniform vec2 uRes;uniform mat4 uVP;uniform int uLiq;uniform float uLvl,uRain,uFlash,uSSR;uniform vec3 uSunCol,uAmbS,uSky,uAbs,uDeep,uGoo;uniform vec4 uLP[10];uniform vec4 uLC[10];
float rip(vec2 p){return texture(uRip,fuv(p)).r;}
void main(){vec2 uv=gl_FragCoord.xy/uRes;float sd=texture(uDepth,uv).r;float fd=gl_FragCoord.z;if(sd<fd)discard;vec4 H=texture(uHgt,fuv(vW.xz));if(H.r>uLvl+.35)discard;
  if(uBio==4&&H.g<-.6)discard;
  vec3 sp=wpos(uv,sd);float dep=max(vW.y-sp.y,0.);float th=distance(sp,vW);vec2 p=vW.xz;float e=.16;
  vec2 g=vec2(rip(p-vec2(e,0))-rip(p+vec2(e,0)),rip(p-vec2(0,e))-rip(p+vec2(0,e)))/(2.*e);
  vec3 V=normalize(uCam-vW);
  if(uLiq==1){ /* lava */
    /* cooling plates drifting on a molten bed: glow lives in the seams, with slow upwellings */
    float ph=uT*.018;vec2 wq=vec2(texture(uNoise,p*.035+ph).r,texture(uNoise,p.yx*.035-ph+.4).r)-.5;vec2 q=p*.105+wq*.55+g*.04;vec4 n1=texture(uNoise,q+vec2(ph*.8,-ph*.5)),n2=texture(uNoise,q*2.3-wq*.6+vec2(-ph,ph*.7));
    float seam=1.-smoothstep(.0,.085,abs(n1.r-.5));float fine=1.-smoothstep(.0,.055,abs(n2.r-.48));float up=smoothstep(.56,.86,texture(uNoise,p*.026-ph*.35).r+n2.r*.18);float pul=.8+.2*sin(uT*.9+n1.g*9.+p.x*.3);
    float ht=seam*.62*pul+fine*.24*(.35+up)+up*(.30+.45*n2.r)+abs(g.x+g.y)*.9;ht=max(ht,smoothstep(.16,.0,dep)*.50*(.6+.8*n2.r));
    vec3 c=vec3(.020,.013,.012)*(.4+1.3*n2.r);c+=vec3(.9,.085,.008)*smoothstep(.10,.55,ht);c=mix(c,vec3(2.1,.42,.035),smoothstep(.55,.95,ht));c=mix(c,vec3(3.2,1.15,.18),smoothstep(.95,1.35,ht));
    float bl=smoothstep(.2,.5,texture(uSplat,fuv(p)).b);c=mix(c,vec3(.02),bl);o=vec4(c,1.);return;}
  vec3 N;float rough=0.;vec3 col;
  if(uLiq==2){ /* ice sheet */
    vec4 c1=texture(uNoise,p*.05),c2=texture(uNoise,p*.17+.3);float ck=smoothstep(.018,.0,abs(c1.r-.5))+smoothstep(.02,.0,abs(c2.r-.52))*.6;vec2 par=p-V.xz/V.y*.45;float ck2=smoothstep(.03,.0,abs(texture(uNoise,par*.05+.37).r-.5));
    float bub=smoothstep(.75,.8,texture(uNoise,par*.4).g);N=normalize(vec3((c2.rg-.5)*.05+g*.15,1.)).xzy;vec3 dp=mix(vec3(.008,.035,.06),vec3(.035,.13,.18),smoothstep(.1,.8,c1.r));
    float fr=smoothstep(.5,.75,c2.r+c1.b*.2);col=dp*(uAmbS*2.2+texture(uLM,fuv(p)).rgb*.8+uSunCol*.25*shadow(vW,.3));col+=(ck*.26+ck2*.07+bub*.03+fr*.05)*(uAmbS*2.+uSunCol*.35*shadow(vW,.3)*cookie(vW)+texture(uLM,fuv(p)).rgb*.7);rough=fr;float bl=smoothstep(.22,.34,texture(uSplat,fuv(p)).r+c2.r*.1-.05);col=mix(col,uGoo*(uAmbS+texture(uLM,fuv(p)).rgb*.5+uSunCol*.2),bl*.9);
  }else{
    vec2 q=p*.33;float w1=texture(uNoise,q*.35+uT*vec2(.018,.011)).r-texture(uNoise,q*.35+uT*vec2(.018,.011)+vec2(.012,0)).r,w2=texture(uNoise,q*.35-uT*vec2(.013,.016)).r-texture(uNoise,q*.35-uT*vec2(.013,.016)+vec2(0,.012)).r;
    float am=uLiq==3?.10:.45;N=normalize(vec3(g.x*1.3+w1*am,1.,g.y*1.3+w2*am));
    if(uRain>0.){for(int k=0;k<2;k++){vec2 c=p*(1.7+float(k)*.9)+float(k)*7.1;vec2 id=floor(c);vec2 r=h22(id);float t=fract(uT*(.9+.5*r.x)+r.y);vec2 dv=fract(c)-.5-(r-.5)*.5;float l=length(dv);float s=sin((l-t*.5)*38.)*smoothstep(.09,.0,abs(l-t*.5))*(1.-t)*uRain;N.xz+=dv/max(l,.01)*s*.24;}N=normalize(N);}
    vec2 off=N.xz*min(dep*.12,.05)*vec2(1,-1);float sd2=texture(uDepth,uv+off).r;vec2 ruv=sd2<fd?uv:uv+off;vec3 rp=wpos(ruv,texture(uDepth,ruv).r);float d2=max(vW.y-rp.y,0.),t2=min(distance(rp,vW),6.);
    vec3 re=texture(uScene,ruv).rgb;
    /* caustics */
    float ca=0.;vec2 cq=rp.xz*.22;float c1=texture(uNoise,cq+uT*vec2(.02,.013)).g,c2=texture(uNoise,cq*1.1-uT*vec2(.016,.021)).g;ca=pow(clamp(1.-abs(c1-c2)*3.2,0.,1.),7.)*smoothstep(.03,.25,d2)*(uLiq==3?0.:1.);re*=1.+ca*1.5;
    vec4 S=texture(uSplat,fuv(p));vec3 ab=uAbs+vec3(.2,5.,5.)*S.r*1.5;vec3 tr=exp(-ab*t2);vec3 lm=texture(uLM,fuv(p)).rgb;float shd=shadow(vW,ign(gl_FragCoord.xy));vec3 sun=uSunCol*cookie(vW)*shd;
    vec3 inS=mix(uDeep,uGoo*.35,clamp(S.r*1.3,0.,1.))*(uAmbS*1.6+lm*.5+sun*.35);col=re*tr+inS*(1.-tr);
    float foam=smoothstep(.22,.75,abs(g.x)+abs(g.y))*.26+smoothstep(.07,.0,d2)*.05;foam*=texture(uNoise,p*.5+uT*.03).r*1.5;col+=foam*(uAmbS*1.8+lm*.6+sun*.4)*(uLiq==3?.3:1.);}
  /* reflections */
  vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 rc=uSky*1.0+uAmbS*(.35+.4*R.y)*(uLiq==3?.35:1.);float hit=0.;
  if(uSSR>.5){float j=ign(gl_FragCoord.xy);float st=.10+.05*j;float t=st;vec3 q;vec2 hu=vec2(0);for(int i=0;i<34;i++){q=vW+R*t;vec4 c=uVP*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))break;
      float df=lin(c.z/c.w*.5+.5)-lin(textureLod(uDepth,u,0.).r);if(df>0.&&df<.28+t*.28){float a=t-st,b=t;for(int k=0;k<4;k++){float m=(a+b)*.5;q=vW+R*m;c=uVP*vec4(q,1.);u=c.xy/c.w*.5+.5;if(lin(c.z/c.w*.5+.5)>lin(textureLod(uDepth,u,0.).r))b=m;else a=m;}hu=u;vec2 ed=smoothstep(vec2(0),vec2(.08),u)*smoothstep(vec2(0),vec2(.08),1.-u);hit=ed.x*ed.y;break;}
      st*=1.105;t+=st;}
    if(hit>0.)rc=mix(rc,min(texture(uScene,hu).rgb,vec3(12.)),hit);}
  float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);fr=uLiq==3?.36+.5*fr:uLiq==2?.10+.8*fr:.14+fr;fr*=1.-rough*.6;
  float edge=uLiq==0?smoothstep(.0,.05,dep):1.;
  col=mix(col,rc,clamp(fr,0.,1.)*edge);
  float shd2=shadow(vW,.5);vec3 Hv=normalize(uSunDir+V);col+=uSunCol*cookie(vW)*shd2*pow(max(dot(N,Hv),0.),uLiq==3?1400.:700.)*(uLiq==3?1.0:.7)*edge;
  for(int i=0;i<10;i++){if(uLC[i].a<=0.)break;vec3 L=uLP[i].xyz-vW;float l=length(L);L/=l;float at=uLP[i].w/(1.+l*l*.35)*max(0.,1.-l/22.);float s=pow(max(dot(N,normalize(L+V)),0.),uLiq==2?120.:260.);col+=uLC[i].rgb*at*s*.8*edge;}
  col+=uFlash*vec3(.5,.6,.9)*(.1+pow(max(dot(N,normalize(vec3(-.4,.8,.3)+V)),0.),40.));
  o=vec4(mix(texture(uScene,uv).rgb,col,edge),1.);}`;

/* ---------- volumetric ground fog ---------- */
GLSL.fogFS=GLSL.depth+GLSL.cookie+GLSL.shadow+`in vec2 uv;out vec4 o;uniform sampler2D uFog,uLM;uniform vec3 uSunCol,uFogA,uSky;uniform vec4 uFogP;uniform float uFlash,uFogN;uniform vec2 uWindO;uniform float uFrame;
void main(){float d=texture(uDepth,uv).r;vec3 p=wpos(uv,d),D=p-uCam;float L=length(D);D/=L;float top=uFogP.x;float t0=max((top-uCam.y)/D.y,0.),t1=min(L,(uCam.y+1.)/-min(D.y,-.05));
  vec3 S=vec3(0);float T=1.;if(t1>t0){float n=uFogN,dt=(t1-t0)/n,j=fract(ign(gl_FragCoord.xy)+uFrame*.618);for(float i=0.;i<n;i++){vec3 q=uCam+D*(t0+(i+j)*dt);vec2 fu=fuv(q.xz);
      vec2 fz=textureLod(uFog,fu,0.).zw;float f=fz.x;float nz=textureLod(uNoise,q.xz*.055+vec2(q.y*.06)-uWindO*.012,0.).r*1.3+textureLod(uNoise,q.xz*.16-uWindO*.03+q.y*.13,0.).r*.7;
      float h=clamp(q.y/top,0.,1.);float den=f*uFogP.y*smoothstep(.35,1.35,nz)*exp(-h*uFogP.z)*(1.-h);
      vec3 li=uFogA+uSunCol*cookie(q)*shadow(q,.5)*uFogP.w+textureLod(uLM,fu,0.).rgb*(.30*exp(-h*1.2))+uFlash*vec3(.35,.42,.6)+vec3(1.,.30,.06)*fz.y*.35*exp(-h*2.2);
      float a=exp(-den*dt);S+=T*(1.-a)*li;T*=a;
      /* faint dust so shafts of light read even in clear air */
      S+=T*dt*.0045*uFogP.w*uSunCol*cookie(q)*shadow(q,.5)*2.;}}
  o=vec4(S,T);}`;
GLSL.fogUpFS=`in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;void main(){vec4 c=texture(uTex,uv)*.16;c+=(texture(uTex,uv+uPx*vec2(1,.5))+texture(uTex,uv+uPx*vec2(-.5,1))+texture(uTex,uv+uPx*vec2(-1,-.5))+texture(uTex,uv+uPx*vec2(.5,-1)))*.11;c+=(texture(uTex,uv+uPx*vec2(2.6,-1.3))+texture(uTex,uv+uPx*vec2(1.3,2.6))+texture(uTex,uv+uPx*vec2(-2.6,1.3))+texture(uTex,uv+uPx*vec2(-1.3,-2.6)))*.10;o=c;}`;

/* ---------- particles ---------- */
GLSL.parVS=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;layout(location=4)in vec4 iD;
uniform mat4 uVP;uniform vec3 uCam,uCR,uCU;uniform sampler2D uLM;out vec2 q;out vec4 vC;out vec3 vW;flat out vec4 vD;flat out float vS;
/* A pos,size  B vel,rot  C rgba  D type,life,additive,seed */
void main(){q=aQ;vD=iD;vC=iC;vS=iA.w;int ty=int(iD.x+.5);vec3 w=iA.xyz;vec3 lm=textureLod(uLM,fuv(w.xz),0.).rgb;
  if(ty==1||ty==7)vC.rgb*=.25+min(lm,vec3(1.1))*.8;
  if(ty==3||ty==5||ty==8){w.xz+=aQ*iA.w;w.y+=.04;}
  else if(ty==6||ty==12){vec2 d=normalize(iB.xz);vec2 s=vec2(-d.y,d.x);w.xz+=iB.xz*(aQ.y*.5+.5)+s*aQ.x*iA.w;w.y+=.04;}
  else if(ty==10){float v=aQ.y*.5+.5;vec3 up=normalize(vec3(0,1,0)+uCU*1.1);w+=uCR*aQ.x*iA.w+up*v*iB.y+vec3(iB.x,0,iB.z)*v*v;}
  else if(ty==2||ty==11){vec3 v=iB.xyz;vec3 c=normalize(uCam-w);vec3 s=normalize(cross(v,c)+1e-5);w+=v*(aQ.y*.5)*iB.w+s*aQ.x*iA.w;}
  else if(ty==9){vec3 v=iB.xyz;vec3 c=normalize(uCam-w);vec3 s=normalize(cross(v,c)+1e-5);w+=v*(aQ.y*.5+.5)+s*aQ.x*iA.w;}
  else{float r=iB.w,c=cos(r),s=sin(r);vec2 k=vec2(c*aQ.x-s*aQ.y,s*aQ.x+c*aQ.y)*iA.w;if(ty==7){k.x*=.35+.65*abs(sin(r*2.3));}if(ty==4)k.y*=1.12;w+=uCR*k.x+uCU*k.y;}
  vW=w;gl_Position=uVP*vec4(w,1.);}`;
GLSL.parFS=GLSL.depth+`in vec2 q;in vec4 vC;in vec3 vW;flat in vec4 vD;flat in float vS;out vec4 o;uniform sampler2D uNoise,uLM;uniform vec2 uRes;uniform float uT;
/* heat to colour: soot, ember red, body, white-hot heart; the particle tint picks the family */
vec3 burnC(float h,vec3 c){vec3 n=c/max(max(c.r,max(c.g,c.b)),.01);vec3 lo=n*n*vec3(.55,.35,.5),mi=n*1.35,hi=mix(n,vec3(1.,.80,.48),.42)*2.1;return mix(mix(lo*smoothstep(-.05,.28,h),mi,smoothstep(.26,.70,h)),hi,smoothstep(.82,1.30,h));}
void main(){vec2 uv=gl_FragCoord.xy/uRes;float sd=lin(texture(uDepth,uv).r),fd=lin(gl_FragCoord.z);int ty=int(vD.x+.5);float l=vD.y;float r=length(q);float a=0.;vec3 c=vC.rgb;float soft=1.;
  if(ty==3||ty==5||ty==6||ty==8||ty==12){if(fd>sd+.35)discard;}else{if(fd>sd)discard;soft=ty==2||ty==9||ty==11?1.:ty==10?clamp((sd-fd)/.25,0.,1.):clamp((sd-fd)/(vS*.8+.05),0.,1.);}
  if(ty==0)a=pow(max(1.-r,0.),2.2);
  else if(ty==1){float n=texture(uNoise,q*.16+vD.w*9.+uT*.01).r*.75+texture(uNoise,q*.38-vD.w*5.).r*.35;a=smoothstep(1.,.15,r+(n-.5)*1.1)*smoothstep(l*.9-.25,l*.9+.35,n+.15);c*=.65+.7*n;}
  else if(ty==2){a=(1.-abs(q.x))*(1.-q.y*q.y);a*=a;}
  else if(ty==3){float w=.18*(1.-l)+.02;a=smoothstep(w,.0,abs(r-.88))*.9+smoothstep(.9,.3,r)*0.;a*=.55+.9*texture(uNoise,q*.4+vD.w).r;}
  else if(ty==4){ /* rolling fireball that cools into smoke */
    vec2 k=q+(vec2(texture(uNoise,q*.17+vD.w*5.+uT*.06).r,texture(uNoise,q.yx*.17-vD.w*3.-uT*.05).r)-.5)*.75;float n=texture(uNoise,k*.21+vD.w*9.).r*.65+texture(uNoise,k*.52-vD.w*4.).r*.35;
    float d=smoothstep(1.02,.34,length(k)+(n-.5)*1.15+l*.18);float h=1.0-l*1.35+(n-.5)*1.75-r*.30;float cool=1.-smoothstep(.02,.34,h);vec3 sm=vec3(.022,.019,.018)+min(textureLod(uLM,fuv(vW.xz),0.).rgb,vec3(1.))*.055*(.5+n);
    vec3 e=burnC(h,vC.rgb);float A=d*vC.a*soft*mix(.82,.50,cool);if(A<.004)discard;o=vec4(mix(e,sm,cool)*A,A);return;}
  else if(ty==10){ /* a licking tongue of flame, rooted at its base */
    float v=q.y*.5+.5,x=q.x,sd2=vD.w*13.;float n1=texture(uNoise,vec2(x*.10+sd2,v*.20-uT*.42)).r,n2=texture(uNoise,vec2(x*.26-sd2*.7,v*.42-uT*.85)).r,n3=texture(uNoise,vec2(x*.6+sd2*.3,v*.9-uT*1.5)).r;
    x+=(n1-.5)*1.15*smoothstep(.12,1.,v);float w=mix(.88,.24,pow(v,1.1))*(.75+.5*n1);float b=1.-abs(x)/w;float h=b*.85+(n2-.5)*1.25+(n3-.5)*.5-v*v*.62+.16;float A=smoothstep(.02,.34,h)*smoothstep(-.02,.20,v-x*x*.22)*smoothstep(1.,.86,v)*vC.a*soft;if(A<.004)discard;
    vec3 e=burnC(h*.78+(1.-v)*.30-.06,vC.rgb);o=vec4(e*A,A*mix(.12,.78,smoothstep(.15,.7,h)));return;}
  else if(ty==11){ /* a thrown sheet of blood */
    vec4 n=texture(uNoise,q*vec2(.20,.10)+vD.w*7.),m=texture(uNoise,q*vec2(.5,.22)-vD.w*5.);float d=1.-length(q*vec2(1.,.92));float f=d*.75+n.r*.62+m.r*.34-l*.50;float A=smoothstep(.70,.78,f);if(A<.02)discard;vec3 lm=min(textureLod(uLM,fuv(vW.xz),0.).rgb,vec3(1.5));float sp=smoothstep(.86,.78,f)*.8+smoothstep(.7,.85,m.r)*.5;c=vC.rgb*(.30+lm*.4)*(.6+.8*n.r)+lm*sp*vec3(.05,.022,.02);o=vec4(c*A,A);return;}
  else if(ty==12){ /* wave crest */
    float x=q.x;float n=texture(uNoise,vW.xz*.16).r;a=pow(smoothstep(-1.,.70,x),2.2)*smoothstep(1.,.80,x)*(.55+.9*n)+smoothstep(.50,.72,x)*smoothstep(.96,.80,x)*.8;}
  else if(ty==5){float ed=smoothstep(1.,.96,r);a=(ed*smoothstep(.88,.97,r)+ed*step(r,l)*.15+ed*.05)*(.8+.2*sin(uT*18.));}
  else if(ty==6){float ed=smoothstep(1.,.93,abs(q.x));float y=q.y*.5+.5;a=(ed*smoothstep(.82,.95,abs(q.x))+step(y,l)*.3+.07)*(.8+.2*sin(uT*18.))*smoothstep(1.,.96,y);}
  else if(ty==7){a=step(r,.9);}
  else if(ty==8){float R=.35+l*.6;a=smoothstep(.12,.0,abs(r-R))*(.5+.5*sin(atan(q.y,q.x)*9.+vD.w*20.));}
  else if(ty==9){float x=abs(q.x);a=pow(max(1.-x,0.),3.)+smoothstep(.22,.0,x)*3.;}
  a*=vC.a*soft;if(a<.003)discard;o=vec4(c*a,a*(1.-vD.z));}`;

/* ---------- weather ---------- */
GLSL.wthVS=`uniform mat4 uVP;uniform vec3 uCam,uCR,uCU,uTgt;uniform float uT;uniform int uWth;uniform vec2 uWind,uWindO;uniform sampler2D uLM;out vec2 q;out vec4 vC;
void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=a;float i=float(gl_InstanceID);vec3 h=vec3(h11(i*1.13+.3),h11(i*2.17+.7),h11(i*3.31+.1));vec3 B=vec3(46.,20.,46.);vec3 v,p;
  if(uWth==1){v=vec3(uWind.x*4.,-27.,uWind.y*4.)*(.85+.3*h.x);p=h*B+vec3(uWindO.x*4.,-27.*uT,uWindO.y*4.)*(.85+.3*h.x);}
  else if(uWth==2){v=vec3(uWind.x*5.,-2.6-h.x*1.5,uWind.y*5.);p=h*B+vec3(uWindO.x*5.,v.y*uT,uWindO.y*5.);p.xz+=vec2(sin(uT*1.3+i),cos(uT*1.1+i*1.7))*.5;}
  else if(uWth==3){v=vec3(uWind.x*2.,1.2+h.x*2.,uWind.y*2.);p=h*B+vec3(uWindO.x*2.,v.y*uT,uWindO.y*2.);p.xz+=vec2(sin(uT*1.7+i),cos(uT*1.4+i*1.7))*.7;}
  else{v=vec3(.15,.12*sin(i),.1);p=h*B+v*uT+vec3(sin(uT*.3+i),cos(uT*.4+i),sin(uT*.35+i*2.))*.6;}
  vec3 o=uTgt-B*.5;p=mod(p-o,B)+o;p.y=mod(p.y-uTgt.y*0.,B.y);vec3 w=p;vec3 lm=textureLod(uLM,fuv(p.xz),0.).rgb*exp(-p.y*.16);
  if(uWth==1){vec3 s=normalize(cross(v,uCam-p));w+=normalize(v)*a.y*.42+s*a.x*.011;vC=vec4(vec3(.20,.26,.32)+lm*.8,.32);}
  else{float z=uWth==2?.028+.03*h.y:uWth==3?.022+.03*h.y:.03;w+=(uCR*a.x+uCU*a.y)*z;vC=uWth==2?vec4(vec3(.45,.55,.7)+lm*.8,.85):uWth==3?vec4(vec3(3.2,.9,.15)*(.4+.6*sin(uT*6.+i)),.9):vec4(mix(vec3(1.4,.9,2.4),vec3(.7,1.5,2.4),h.z)*(.4+.6*sin(uT*1.5+i*3.)),.7);}
  gl_Position=uVP*vec4(w,1.);}`;
GLSL.wthFS=GLSL.depth+`in vec2 q;in vec4 vC;out vec4 o;uniform vec2 uRes;uniform int uWth;void main(){if(gl_FragCoord.z>texture(uDepth,gl_FragCoord.xy/uRes).r)discard;float a=uWth==1?(1.-abs(q.x))*(1.-q.y*q.y):smoothstep(1.,.2,length(q));a*=vC.a;o=vec4(vC.rgb*a,uWth==2?a*.7:uWth==1?a*.15:0.);}`;

/* ---------- bloom + final ---------- */
GLSL.brightFS=`in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;void main(){vec3 c=vec3(0);float w=0.;for(int i=0;i<4;i++){vec3 s=min(texture(uTex,uv+(vec2(i&1,i>>1)*2.-1.)*uPx).rgb,vec3(24.));float k=1./(1.+max(s.r,max(s.g,s.b)));c+=s*k;w+=k;}c/=w;float b=max(c.r,max(c.g,c.b));c*=smoothstep(.55,1.8,b);o=vec4(c,1);}`;
GLSL.downFS=`in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;void main(){vec3 c=texture(uTex,uv).rgb*.25;c+=(texture(uTex,uv+uPx*vec2(1.5,0)).rgb+texture(uTex,uv-uPx*vec2(1.5,0)).rgb+texture(uTex,uv+uPx*vec2(0,1.5)).rgb+texture(uTex,uv-uPx*vec2(0,1.5)).rgb)*.1125;c+=(texture(uTex,uv+uPx*1.2).rgb+texture(uTex,uv-uPx*1.2).rgb+texture(uTex,uv+uPx*vec2(1.2,-1.2)).rgb+texture(uTex,uv-uPx*vec2(1.2,-1.2)).rgb)*.075;o=vec4(c,1);}`;
GLSL.finalFS=GLSL.depth+`in vec2 uv;out vec4 o;uniform sampler2D uScene,uFogT,uBloom,uNoise;uniform float uT,uVig,uHurt,uCA,uExp,uHeat,uFade,uSat;uniform vec2 uRes,uFadeC;uniform vec3 uLift,uGain,uHurtC;uniform vec4 uShk[6];uniform float uAsp,uBloomK;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 sc(vec2 u){vec4 f=texture(uFogT,u);return texture(uScene,u).rgb*f.a+f.rgb;}
void main(){vec2 u=uv;for(int i=0;i<6;i++){vec4 s=uShk[i];if(s.w<=0.)continue;vec2 d=(uv-s.xy)*vec2(uAsp,1.);float l=length(d);float k=(l-s.z)/.05;u-=d/max(l,.001)*exp(-k*k)*s.w*.03;}
  if(uHeat>0.){float n=texture(uNoise,uv*vec2(3.,2.)-vec2(0,uT*.35)).r+texture(uNoise,uv*vec2(6.,4.)-vec2(0,uT*.6)).r-1.;u+=vec2(n*.0022,n*.0012)*uHeat;}
  vec2 c=uv-.5;float ca=uCA+dot(c,c)*.0016;vec3 x;if(ca>.0004){x=vec3(sc(u+c*ca).r,sc(u).g,sc(u-c*ca).b);}else x=sc(u);
  x+=texture(uBloom,u).rgb*uBloomK;x*=uExp;x=x*uGain+uLift*.02;x=aces(x);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,uSat);x=pow(x,vec3(1./2.2));x=mix(x,x*x*(3.-2.*x),.35);
  float v=dot(c*vec2(1.,1.1),c*vec2(1.,1.1));x*=1.-uVig*smoothstep(.12,.62,v);x=mix(x,uHurtC*max(l,.15),uHurt*smoothstep(.08,.5,v));
  if(uFade>0.){vec2 fd=(uv-uFadeC)*vec2(uAsp,1.);float R=(1.-uFade)*1.9;float n=texture(uNoise,vec2(atan(fd.y,fd.x)*.35,uT*.08)).r*.25+texture(uNoise,vec2(atan(fd.y,fd.x)*1.3,uT*.2)).r*.08;x*=smoothstep(R,R*.9-.05,length(fd)+n*min(1.,uFade*3.)*.8);}
  o=vec4(x,l);}`;
GLSL.fxaaFS=`in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;uniform float uT,uGrain;
float L(vec2 p){return dot(texture(uTex,p).rgb,vec3(.3,.59,.11));}
void main(){vec3 m=texture(uTex,uv).rgb;float M=dot(m,vec3(.3,.59,.11)),a=L(uv+uPx*vec2(-1,-1)),b=L(uv+uPx*vec2(1,-1)),c=L(uv+uPx*vec2(-1,1)),d=L(uv+uPx*vec2(1,1));float mn=min(M,min(min(a,b),min(c,d))),mx=max(M,max(max(a,b),max(c,d)));
  if(mx-mn>max(.03,mx*.09)){vec2 dir=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float r=max((a+b+c+d)*.03,.008);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+r),-8.,8.)*uPx;vec3 A=.5*(texture(uTex,uv-dir*.166).rgb+texture(uTex,uv+dir*.166).rgb);vec3 B=A*.5+.25*(texture(uTex,uv-dir*.5).rgb+texture(uTex,uv+dir*.5).rgb);float lb=dot(B,vec3(.3,.59,.11));m=lb<mn||lb>mx?A:B;}
  else{vec3 s=(texture(uTex,uv+uPx*vec2(1,0)).rgb+texture(uTex,uv-uPx*vec2(1,0)).rgb+texture(uTex,uv+uPx*vec2(0,1)).rgb+texture(uTex,uv-uPx*vec2(0,1)).rgb)*.25;m=clamp(m+(m-s)*.22*smoothstep(.95,.6,mx),0.,1.);}
  float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;o=vec4(m+g*uGrain,1);}`;

/* ---------- field simulations ---------- */
GLSL.trSim=`in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec4 uDec;void main(){vec4 t=texture(uTex,uv);t.xy*=uDec.x;t.z=mix(t.z,min(max(t.z,0.),uDec.z),uDec.y);if(t.z<0.)t.z*=uDec.w;o=t;}`;
GLSL.ripSim=`in vec2 uv;out vec4 o;uniform sampler2D uTex,uHgt;uniform float uLvl;uniform vec2 uPx;void main(){vec4 c=texture(uTex,uv);float s=texture(uTex,uv+vec2(uPx.x,0)).r+texture(uTex,uv-vec2(uPx.x,0)).r+texture(uTex,uv+vec2(0,uPx.y)).r+texture(uTex,uv-vec2(0,uPx.y)).r;
  float v=c.g+(s*.25-c.r)*.62;v*=.985;float h=(c.r+v)*.994;float g=texture(uHgt,uv).r;if(g>uLvl+.12){h*=.6;v*=.6;}o=vec4(clamp(h,-1.5,1.5),v,0,1);}`;
GLSL.fogSim=`in vec2 uv;out vec4 o;uniform sampler2D uTex,uHgt,uNoise;uniform float uDt,uT,uBase;uniform vec2 uWind;void main(){vec2 v=texture(uTex,uv).xy;vec2 q=uv-(v+uWind*.35)*uDt/FS;vec4 c=texture(uTex,q);vec2 e=vec2(1./160.,0);
  float dv=texture(uTex,uv+e.xy).x-texture(uTex,uv-e.xy).x+texture(uTex,uv+e.yx).y-texture(uTex,uv-e.yx).y;c.z*=clamp(1.-dv*.5*uDt,.6,1.25);c.xy*=exp(-uDt*1.15);
  float n=texture(uNoise,uv*1.6+uT*.004).r*texture(uNoise,uv*3.1-uT*.006).r*3.;c.z+=(uBase*n-c.z)*(1.-exp(-uDt*.11));c.z=clamp(c.z,0.,3.);c.w=min(c.w*exp(-uDt*1.7),1.15);o=c;}`;
/* stamps: A = pos.xy, radius, mode ; B = params.  modes: 0 radial push, 1 directional, 2 raw value blob, 3 splatter */
GLSL.stVS=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec2 q;flat out vec4 vA,vB;void main(){q=aQ;vA=iA;vB=iB;gl_Position=vec4((iA.xy+aQ*iA.z)/FS*2.,0,1);}`;
GLSL.trSt=`in vec2 q;flat in vec4 vA,vB;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float f=1.-r*r;vec2 d=vA.w<.5?(q/max(r,.05))*vB.x*(1.-r*.4)+vB.yz:vB.xy;o=vec4(d,vA.w>1.5?vB.z:vB.w,smoothstep(0.,.45,f));}`;
GLSL.addSt=`in vec2 q;flat in vec4 vA,vB;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float f=(1.-r*r);f*=f;if(vA.w<.5)o=vec4(q/max(r,.05)*vB.x*f+vB.yz*f,vB.w*f,0);else o=vB*f;}`;
GLSL.splSt=`in vec2 q;flat in vec4 vA,vB;out vec4 o;uniform sampler2D uNoise;void main(){float r=length(q);if(r>1.)discard;vec2 w=vA.xy*.13;float an=atan(q.y,q.x)*.16;float n=texture(uNoise,vec2(an+w.x,r*.12+w.y)).r*.75+texture(uNoise,q*.35+w).g*.35;float v;
  if(vA.w>2.5){v=smoothstep(.95,.1,r+(n-.5)*1.7);float dr=smoothstep(.68,.76,texture(uNoise,q*.9+w*3.).g)*smoothstep(1.,.5,r);v=max(v,dr*.8);}else v=smoothstep(1.,.2,r+(n-.5)*.5);o=vB*v;}`;

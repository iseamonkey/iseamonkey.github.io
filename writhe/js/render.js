'use strict';
/* ---------- frame pipeline ---------- */
const CAM={vx:24,vs:16,vn:21,x:0,y:0,z:0,tx:0,ty:0,tz:0,dist:27,pitch:.93,fov:.62,sh:0,shx:0,shy:0,kx:0,kz:0,VP:null,IVP:null,R:[1,0,0],Up:[0,1,0]};
const FIELD={};const LIGHTS=[];const SHOCK=[];let PART,LS,STAMP={};
const FX={hurt:0,ca:0,fade:0,fadeC:[.5,.5],flash:0,exp:1,haze:0};
const FSZ=80;
const PG={};
function gfxInit(){
  U.uT=0;U.uWindO=[0,0];gl.disable(gl.DITHER);quadVAO=gl.createVertexArray();buildMeshes();strandInit();
  const P=(n,v,f)=>PG[n]=prog(n,GLSL[v],GLSL[f]);
  P('inst','instVS','instFS');P('instS','instVS','empty');P('str','strVS','strFS');P('strS','strVS','empty');P('ground','groundVS','groundFS');P('groundS','groundVS','empty');P('grass','grassVS','grassFS');
  P('ao','quad','aoFS');P('sun','quad','sunFS');P('light','lightVS','lightFS');P('lm','lmVS','lmFS');P('liq','liqVS','liqFS');P('fog','quad','fogFS');P('fogUp','quad','fogUpFS');P('par','parVS','parFS');P('wth','wthVS','wthFS');
  P('bright','quad','brightFS');P('down','quad','downFS');P('final','quad','finalFS');P('fxaa','quad','fxaaFS');P('trSim','quad','trSim');P('ripSim','quad','ripSim');P('fogSim','quad','fogSim');P('trSt','stVS','trSt');P('addSt','stVS','addSt');P('splSt','stVS','splSt');
  /* detail noise: R fbm, G cells, B grain streaks, A white */
  const N=256,d=new Uint8Array(N*N*4),r=new RNG(5),pts=[];for(let i=0;i<16*16;i++)pts.push([r.f(),r.f()]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;let f=fbm(u*6,v*6,5,6);f=sat((f-.5)*1.9+.5);let m1=9,m2=9;const cx=u*16,cy=v*16,ix=Math.floor(cx),iy=Math.floor(cy);
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pts[((iy+j+16)%16)*16+(ix+i+16)%16];const D=Math.hypot(ix+i+p[0]-cx,iy+j+p[1]-cy);if(D<m1){m2=m1;m1=D}else if(D<m2)m2=D}
    const g=sat((m2-m1)*1.35),s=fbm(u*48,v*6,3,48)*.7+fbm(u*20+f*2,v*4,2,20)*.4;const o=(y*N+x)*4;d[o]=f*255;d[o+1]=g*255;d[o+2]=sat((s-.3)*1.5)*255;d[o+3]=r.f()*255}
  U.uNoise=tex(N,N,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d,{rep:1,mip:1});const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
  /* grids */
  const grid=(n)=>{const v=[],ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)v.push((i/n-.5)*FSZ,(j/n-.5)*FSZ);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
    const o={vao:gl.createVertexArray(),n:ix.length};gl.bindVertexArray(o.vao);vbo(new Float32Array(v));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);return o};
  GX.gridLo=grid(160);GX.gridHi=grid(400);
  /* grass tuft */
  {const v=[],ix=[],R=new RNG(9);for(let b=0;b<4;b++){const a=R.f()*TAU,ox=R.r(-.12,.12),oz=R.r(-.12,.12),w=R.r(.022,.036),h=R.r(.65,1);const c=Math.cos(a),s=Math.sin(a),o=v.length/3;for(let i=0;i<4;i++){const t=i/3.4;const k=w*(1-t*.55);v.push(ox-c*k,t*h,oz-s*k,ox+c*k,t*h,oz+s*k);if(i<3)ix.push(o+i*2,o+i*2+1,o+i*2+2,o+i*2+1,o+i*2+3,o+i*2+2)}v.push(ox,h,oz);ix.push(o+6,o+7,o+8)}
    GX.gr={vb:new Float32Array(v),ix:new Uint16Array(ix)};const G=GX.gr;G.vao=gl.createVertexArray();gl.bindVertexArray(G.vao);vbo(G.vb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,G.ix,gl.STATIC_DRAW);G.buf=gl.createBuffer();G.chunks=[];for(const l of[1,2]){gl.enableVertexAttribArray(l);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null)}
  /* fields */
  const pair=(n)=>[fbo(n,n,['hdr']),fbo(n,n,['hdr'])];FIELD.tr=pair(512);FIELD.rip=pair(384);FIELD.fog=pair(160);FIELD.lm=fbo(128,128,['hdr']);FIELD.sp=fbo(GX.low?1024:2048,GX.low?1024:2048,['rgba8']);
  FIELD.hgt=tex(161,161,gl.RGBA16F,gl.RGBA,gl.FLOAT,null);FIELD.sh=fbo(2048,2048,[],{cmp:1});
  for(const k of['tr','rip','fog','spl'])STAMP[k]=stream(2,k==='spl'?256:128);
  PART=stream(4,GX.low?2200:4200);LS=stream(2,96);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
function resize(force){const cw=innerWidth,ch=innerHeight,dpr=Math.min(devicePixelRatio||1,GX.low?1.5:2);const w=Math.max(2,Math.round(cw*dpr*GX.scale)),h=Math.max(2,Math.round(ch*dpr*GX.scale));
  /* the page canvas stays at screen size; only the 3D buffers shrink, and the last pass scales up cleanly */
  const ow=Math.round(cw*Math.max(dpr*GX.scale,Math.min(dpr,1.5))),oh=Math.round(ch*Math.max(dpr*GX.scale,Math.min(dpr,1.5)));if(canvas.width!==ow||canvas.height!==oh){canvas.width=ow;canvas.height=oh}
  const fd=GX.q>0?1:2;if(!force&&w===GX.w&&h===GX.h&&fd===GX.fd)return;GX.w=w;GX.h=h;GX.fd=fd;const f=GX.f;['gb','hdr','hdr2','ao','fog','fog2','ldr'].forEach(k=>freeF(f[k]));(f.bl||[]).forEach(freeF);
  f.gb=fbo(w,h,['rgba8','a2','rgba8'],{near:1});f.hdr=fbo(w,h,['hdr']);f.hdr2=fbo(w,h,['hdr']);f.ao=fbo(w>>1,h>>1,['rgba8']);f.fog=fbo(w>>fd,h>>fd,['hdr']);f.fog2=fbo(w>>fd,h>>fd,['hdr']);f.ldr=fbo(w,h,['rgba8']);
  f.bl=[];let a=w>>1,b=h>>1;for(let i=0;i<6;i++){f.bl.push(fbo(Math.max(2,a),Math.max(2,b),['hdr']));a>>=1;b>>=1}}
function camUpdate(){const a=GX.w/GX.h,p=CAM.pitch;const zo=CAM.dist*(a<1?1+(1-a)*.55:1);const sx=CAM.shx+CAM.kx,sz=CAM.shy+CAM.kz;
  const tx=CAM.tx+sx,ty=CAM.ty,tz=CAM.tz+sz;CAM.vx=Math.tan(CAM.fov/2)*Math.max(a,.6)*zo*1.36+2.5;CAM.vn=zo*.55+4.5;CAM.vs=zo*.33+6.5;CAM.x=tx;CAM.y=ty+Math.sin(p)*zo;CAM.z=tz+Math.cos(p)*zo;const e=[CAM.x,CAM.y,CAM.z];
  const V=M4.look(e,[tx,ty,tz],[0,1,0]),P=M4.persp(CAM.fov,a,3,120);CAM.V=V;CAM.VP=M4.mul(P,V);CAM.IVP=M4.inv(CAM.VP);CAM.R=[V[0],V[4],V[8]];CAM.Up=[V[1],V[5],V[9]];U.uNF=[3,120];
  U.uVP=CAM.VP;U.uIVP=CAM.IVP;U.uCam=e;U.uCR=CAM.R;U.uCU=CAM.Up;U.uRes=[GX.w,GX.h];U.uTgt=[tx,ty,tz]}
function project(x,y,z){const m=CAM.VP,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5,(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5+.5,w]}
/* screen point (0..1, y up) to the plane y=h */
function unproject(u,v,h){const m=CAM.IVP,f=(z)=>{const x=u*2-1,y=v*2-1,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,(m[2]*x+m[6]*y+m[10]*z+m[14])/w]};const a=f(-1),b=f(1),t=(h-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t]}
/* what the camera can see, plus room for tall things and their shadows */
const inView=(x,z,m)=>Math.abs(x-CAM.tx)<CAM.vx+m&&z-CAM.tz<CAM.vs+m&&z-CAM.tz>-CAM.vn-m;
function light(x,y,z,r,c,k,hero){if(LIGHTS.length<96&&inView(x,z,r))LIGHTS.push({x,y,z,r,c,k,hero:hero&&GX.q>0?1:0})}
/* field stamps */
const stTr=(x,z,r,push,vx,vz,w)=>STAMP.tr.add(x,z,r,0,push,vx||0,vz||0,w||0);
const stCut=(x,z,r,v)=>STAMP.tr.add(x,z,r,2,0,0,v,0);
const stRip=(x,z,r,h)=>STAMP.rip.add(x,z,r,2,h,0,0,0);
const stFog=(x,z,r,push,vx,vz,clear)=>STAMP.fog.add(x,z,r,0,push,vx||0,vz||0,clear||0);
const stHeat=(x,z,r,k)=>STAMP.fog.add(x,z,r,2,0,0,0,k);
const stSplat=(x,z,r,R,G,B,A,spray)=>STAMP.spl.add(x,z,r,spray?3:2,R,G,B,A);
function clearFields(){for(const k of['tr','rip','fog'])for(const F of FIELD[k]){target(F);gl.clearColor(0,0,k==='fog'?(U.uBase||0):0,0);gl.clear(gl.COLOR_BUFFER_BIT)}target(FIELD.sp);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);for(const k in STAMP)STAMP[k].n=0}
function pass(P,F,ex){target(F);use(P,ex);full()}
function swap(k){const f=FIELD[k];const t=f[0];f[0]=f[1];f[1]=t}
function fieldsTick(dt){gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  pass(PG.trSim,FIELD.tr[1],{uTex:FIELD.tr[0].t[0],uDec:U.uTrDec});swap('tr');
  if(STAMP.tr.n){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);target(FIELD.tr[0]);use(PG.trSt);STAMP.tr.draw();gl.disable(gl.BLEND)}
  if(U.uLiq>=0&&U.uLiq!==2){const n=FIELD.rip[0].w;if(STAMP.rip.n){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);target(FIELD.rip[0]);use(PG.addSt);STAMP.rip.draw();gl.disable(gl.BLEND)}pass(PG.ripSim,FIELD.rip[1],{uTex:FIELD.rip[0].t[0],uPx:[1/n,1/n]});swap('rip')}
  if(STAMP.fog.n){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);target(FIELD.fog[0]);use(PG.addSt);STAMP.fog.draw();gl.disable(gl.BLEND)}
  pass(PG.fogSim,FIELD.fog[1],{uTex:FIELD.fog[0].t[0],uDt:dt});swap('fog');
  if(STAMP.spl.n){gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);target(FIELD.sp);use(PG.splSt);STAMP.spl.draw();gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND)}
  for(const k in STAMP)STAMP[k].n=0;
  U.uTr=FIELD.tr[0].t[0];U.uRip=FIELD.rip[0].t[0];U.uFog=FIELD.fog[0].t[0];U.uSplat=FIELD.sp.t[0]}
function drawGrid(hi){const g=hi?GX.gridHi:GX.gridLo;gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0)}
function setGrass(list){const G=GX.gr,C=10,m=new Map();for(const g of list){const k=Math.floor((g[0]+40)/C)+','+Math.floor((g[1]+40)/C);if(!m.has(k))m.set(k,[]);m.get(k).push(g)}
  const d=new Float32Array(list.length*8);let o=0;G.chunks=[];for(const[k,a]of m){const[i,j]=k.split(',').map(Number);G.chunks.push({x:i*C-40+C/2,z:j*C-40+C/2,o,n:a.length});for(const g of a)d.set(g,o++*8)}
  gl.bindBuffer(gl.ARRAY_BUFFER,G.buf);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW)}
function drawGrass(){const G=GX.gr;if(!G.chunks.length)return;use(PG.grass);gl.bindVertexArray(G.vao);gl.bindBuffer(gl.ARRAY_BUFFER,G.buf);const k=GX.q===0?.45:GX.q===1?.7:1;
  for(const c of G.chunks){if(!inView(c.x,c.z,5))continue;gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,c.o*32);gl.vertexAttribPointer(2,4,gl.FLOAT,false,32,c.o*32+16);gl.drawElementsInstanced(gl.TRIANGLES,G.ix.length,gl.UNSIGNED_SHORT,0,Math.floor(c.n*k))}}
function renderFrame(time){
  resize();const f=GX.f;U.uT=time%3600;U.uFrame=(GX.fr=(GX.fr||0)+1)%64;camUpdate();U.uHgt=FIELD.hgt;U.uNodes=ST.tex;U.uFlash=FX.flash;
  /* sun matrix, snapped to texels */
  {const s=U.uSunDir,R=27,e=[CAM.tx+s[0]*50,s[1]*50,CAM.tz-4+s[2]*50];const V=M4.look(e,[CAM.tx,0,CAM.tz-4],[0,0,-1]);const t=R*2/2048;V[12]=Math.round(V[12]/t)*t;V[13]=Math.round(V[13]/t)*t;U.uSVP=M4.mul(M4.ortho(R,R,1,100),V)}
  const fp=project(FX.fx||0,(FX.fy||0)+.8,FX.fz||0);U.uFocus=[fp[0]*GX.w,fp[1]*GX.h,GX.h*.15,fp[2]-1.2];
  uploadBatches();uploadStrands();const hi=U.uSnowD>0;
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  /* shadow map */
  target(FIELD.sh);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2);use(PG.instS,{uVP:U.uSVP});drawBatches();use(PG.strS,{uVP:U.uSVP});drawStrands();use(PG.groundS,{uVP:U.uSVP});drawGrid(false);gl.disable(gl.POLYGON_OFFSET_FILL);U.uSh=FIELD.sh.d;
  /* g-buffer */
  target(f.gb);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);use(PG.inst);drawBatches();use(PG.str);drawStrands();use(PG.ground);drawGrid(hi);drawGrass();
  gl.disable(gl.DEPTH_TEST);U.uDepth=f.gb.d;U.uG0=f.gb.t[0];U.uG1=f.gb.t[1];U.uG2=f.gb.t[2];
  /* top-down irradiance */
  LS.n=0;LIGHTS.sort((a,b)=>b.k*b.r-a.k*a.r);const lp=new Float32Array(40),lc=new Float32Array(40);let li=0;
  for(const l of LIGHTS){LS.add(l.x,l.y,l.z,l.r,l.c[0]*l.k,l.c[1]*l.k,l.c[2]*l.k,l.hero&&li<(GX.q>1?6:3)?1:0);if(li<10){lp.set([l.x,l.y,l.z,l.k],li*4);lc.set([l.c[0],l.c[1],l.c[2],1],li*4)}li++}
  U.uLP=lp;U.uLC=lc;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);target(FIELD.lm);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);use(PG.lm);LS.draw();U.uLM=FIELD.lm.t[0];gl.disable(gl.BLEND);
  if(GX.q>0)pass(PG.ao,f.ao);else{target(f.ao);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT)}U.uAO=f.ao.t[0];
  pass(PG.sun,f.hdr);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);use(PG.light);LS.draw();gl.disable(gl.BLEND);
  /* liquids read a copy of the lit scene */
  if(U.uLiq>=0){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f.hdr.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f.hdr2.fb);gl.blitFramebuffer(0,0,GX.w,GX.h,0,0,GX.w,GX.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);target(f.hdr);use(PG.liq,{uScene:f.hdr2.t[0],uSSR:GX.q>0?1:0});drawGrid(false)}
  /* particles + weather */
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);target(f.hdr);use(PG.par);PART.draw();
  if(U.uWth>0){use(PG.wth);gl.bindVertexArray(quadVAO);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,[0,2600,2000,420,260][U.uWth]*(GX.q<1?.5:1)|0)}gl.disable(gl.BLEND);
  /* fog */
  U.uFogN=GX.q>1?14:GX.q>0?10:8;pass(PG.fog,f.fog);pass(PG.fogUp,f.fog2,{uTex:f.fog.t[0],uPx:[1/f.fog.w,1/f.fog.h]})
  /* bloom */
  const B=f.bl;pass(PG.bright,B[0],{uTex:f.hdr.t[0],uPx:[1/GX.w,1/GX.h]});for(let i=1;i<B.length;i++)pass(PG.down,B[i],{uTex:B[i-1].t[0],uPx:[1/B[i-1].w,1/B[i-1].h]});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=B.length-1;i>0;i--)pass(PG.down,B[i-1],{uTex:B[i].t[0],uPx:[1/B[i].w,1/B[i].h]});gl.disable(gl.BLEND);
  /* final grade */
  const sk=new Float32Array(24);SHOCK.slice(-6).forEach((s,i)=>{const p=project(s.x,s.y,s.z);const q=s.t/s.d;sk.set([p[0],p[1],s.r*q*.03*27/CAM.dist,(1-q)*s.k],i*4)});
  pass(PG.final,f.ldr,{uScene:f.hdr.t[0],uFogT:f.fog2.t[0],uBloom:B[0].t[0],uShk:sk,uAsp:GX.w/GX.h,uHurt:FX.hurt,uCA:FX.ca,uExp:U.uExpo*FX.exp,uFade:FX.fade,uFadeC:FX.fadeC,uHeat:U.uHeatB+FX.haze,uHurtC:[.55,.02,.02]});
  pass(PG.fxaa,null,{uTex:f.ldr.t[0],uPx:[1/GX.w,1/GX.h],uGrain:.035});
}

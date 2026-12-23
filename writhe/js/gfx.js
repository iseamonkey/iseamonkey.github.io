'use strict';
/* ---------- WebGL2 plumbing ---------- */
const canvas=document.getElementById('gl');
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__KEEP});
const GX={ok:!!gl,w:0,h:0,scale:1,f:{},U:{},B:{},q:2};
const U=GX.U;
if(gl){gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear')}
function shader(t,src,name){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost()){const log=gl.getShaderInfoLog(s);const n=+(/:(\d+):/.exec(log)||[])[1]||0;
    throw new Error('Shader '+name+': '+log+'\n'+src.split('\n').slice(Math.max(0,n-3),n+2).join('\n'))}return s}
function prog(name,vs,fs){const p=gl.createProgram(),H='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n';
  gl.attachShader(p,shader(gl.VERTEX_SHADER,H+GLSL.common+vs,name+'.vs'));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,H+GLSL.common+fs,name+'.fs'));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error('Link '+name+': '+gl.getProgramInfoLog(p));
  const us=[];for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);us.push({n:a.name.replace('[0]',''),t:a.type,s:a.size,l:gl.getUniformLocation(p,a.name)})}
  return{p,us,name}}
function use(P,ex){gl.useProgram(P.p);let unit=0;
  for(const u of P.us){let v=ex?ex[u.n]:undefined;if(v===undefined)v=U[u.n];if(v===undefined){if(!P.warn){P.warn=1;console.warn('uniform unset',P.name,u.n)}continue}
    switch(u.t){case 0x1406:u.s>1?gl.uniform1fv(u.l,v):gl.uniform1f(u.l,v);break;case 0x8B50:gl.uniform2fv(u.l,v);break;case 0x8B51:gl.uniform3fv(u.l,v);break;case 0x8B52:gl.uniform4fv(u.l,v);break;
      case 0x1404:gl.uniform1i(u.l,v);break;case 0x8B5C:gl.uniformMatrix4fv(u.l,false,v);break;
      default:gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,v);gl.uniform1i(u.l,unit++)}}}
function tex(w,h,ifmt,fmt,type,data,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data||null);const f=o.near?gl.NEAREST:gl.LINEAR,wr=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:f);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);
  if(o.mip)gl.generateMipmap(gl.TEXTURE_2D);if(o.cmp){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)}return t}
const FM=gl?{rgba8:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE],a2:[gl.RGB10_A2,gl.RGBA,gl.UNSIGNED_INT_2_10_10_10_REV],hdr:[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]}:{};
function fbo(w,h,fmts,depth,o={}){const F={w,h,t:[],fb:gl.createFramebuffer()};
  for(const f of fmts)F.t.push(tex(w,h,...FM[f],null,o));if(depth)F.d=tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,depth);
  gl.bindFramebuffer(gl.FRAMEBUFFER,F.fb);F.t.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));
  if(F.d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,F.d,0);
  if(F.t.length)gl.drawBuffers(F.t.map((_,i)=>gl.COLOR_ATTACHMENT0+i));else{gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
  const s=gl.checkFramebufferStatus(gl.FRAMEBUFFER);if(s!==gl.FRAMEBUFFER_COMPLETE&&!gl.isContextLost())throw new Error('FBO '+fmts+' '+s.toString(16));
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|(depth?gl.DEPTH_BUFFER_BIT:0));return F}
function freeF(F){if(!F)return;F.t.forEach(t=>gl.deleteTexture(t));if(F.d)gl.deleteTexture(F.d);gl.deleteFramebuffer(F.fb)}
function target(F){gl.bindFramebuffer(gl.FRAMEBUFFER,F?F.fb:null);gl.viewport(0,0,F?F.w:canvas.width,F?F.h:canvas.height)}
let quadVAO;function full(){gl.bindVertexArray(quadVAO);gl.drawArrays(gl.TRIANGLES,0,3)}

/* ---------- instanced mesh batches: 20 floats per instance ---------- */
const IS=20;
function vbo(data,usage){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage||gl.STATIC_DRAW);return b}
function instAttribs(base,count){for(let i=0;i<count;i++){gl.enableVertexAttribArray(base+i);gl.vertexAttribPointer(base+i,4,gl.FLOAT,false,count*16,i*16);gl.vertexAttribDivisor(base+i,1)}}
function batch(name,mesh,cap=256){const b={name,cap,n:0,data:new Float32Array(cap*IS)};b.vao=gl.createVertexArray();gl.bindVertexArray(b.vao);
  vbo(mesh.v);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
  b.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.i,gl.STATIC_DRAW);b.ic=mesh.i.length;
  b.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);gl.bufferData(gl.ARRAY_BUFFER,b.data.byteLength,gl.DYNAMIC_DRAW);instAttribs(2,5);gl.bindVertexArray(null);GX.B[name]=b;return b}
/* put(mesh, pos, quat, scale, rgb, material, emissive, blood, flash, state, fade, seed) */
function put(name,px,py,pz,q,sx,sy,sz,c,mat,em,blood,flash,state,fade,seed){const b=GX.B[name];
  if(b.n>=b.cap){b.cap*=2;const d=new Float32Array(b.cap*IS);d.set(b.data);b.data=d;b.grow=1}
  const d=b.data,o=b.n++*IS;d[o]=px;d[o+1]=py;d[o+2]=pz;d[o+3]=sx;d[o+4]=q[0];d[o+5]=q[1];d[o+6]=q[2];d[o+7]=q[3];d[o+8]=sy;d[o+9]=sz;d[o+10]=mat;d[o+11]=seed||0;
  d[o+12]=c[0];d[o+13]=c[1];d[o+14]=c[2];d[o+15]=em||0;d[o+16]=blood||0;d[o+17]=flash||0;d[o+18]=state||0;d[o+19]=fade||0}
function uploadBatches(){for(const k in GX.B){const b=GX.B[k];if(!b.n)continue;gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);if(b.grow){gl.bufferData(gl.ARRAY_BUFFER,b.data.byteLength,gl.DYNAMIC_DRAW);b.grow=0}gl.bufferSubData(gl.ARRAY_BUFFER,0,b.data,0,b.n*IS)}}
function drawBatches(){for(const k in GX.B){const b=GX.B[k];if(!b.n)continue;gl.bindVertexArray(b.vao);gl.drawElementsInstanced(gl.TRIANGLES,b.ic,gl.UNSIGNED_SHORT,0,b.n)}}
function clearBatches(){for(const k in GX.B)GX.B[k].n=0}

/* small streaming buffers of N vec4s per instance on a unit quad */
function stream(vecs,cap){const s={vecs,cap,n:0,data:new Float32Array(cap*vecs*4)};s.vao=gl.createVertexArray();gl.bindVertexArray(s.vao);
  vbo(new Float32Array([-1,-1,1,-1,-1,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  s.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.bufferData(gl.ARRAY_BUFFER,s.data.byteLength,gl.DYNAMIC_DRAW);instAttribs(1,vecs);gl.bindVertexArray(null);
  s.add=(...v)=>{if(s.n<cap){s.data.set(v,s.n++*vecs*4)}};
  s.draw=()=>{if(!s.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,s.data,0,s.n*vecs*4);gl.bindVertexArray(s.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.n)};return s}

/* ---------- strands: worms, tendrils, ropes, eels ---------- */
const SN=16,SMAX=288; // nodes per strand, max strands per frame
const ST={n:0,nodes:gl?new Float32Array(SN*2*SMAX*4):null,inst:gl?new Float32Array(SMAX*12):null};
function strandInit(){const R=30,S=8,v=[],ix=[];for(let i=0;i<=R;i++)for(let j=0;j<S;j++)v.push(i/R,j/S*TAU);
  for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}
  ST.vao=gl.createVertexArray();gl.bindVertexArray(ST.vao);vbo(new Float32Array(v));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);ST.ic=ix.length;
  ST.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ST.buf);gl.bufferData(gl.ARRAY_BUFFER,ST.inst.byteLength,gl.DYNAMIC_DRAW);instAttribs(1,3);gl.bindVertexArray(null);
  ST.tex=tex(SN*2,SMAX,gl.RGBA32F,gl.RGBA,gl.FLOAT,null,{near:1})}
/* P: Float32Array of xyz nodes (n<=SN). radius profile: 0 worm (fat, blunt head), 1 whip (taper), 2 rope (constant), 3 spike */
function strand(P,n,rad,prof,c1,c2,em,seed,gloss,state){if(ST.n>=SMAX)return;const r=ST.n,N=ST.nodes,o=r*SN*8;let nx=.3,ny=.9,nz=.2;
  for(let i=0;i<n;i++){const a=Math.max(0,i-1)*3,b=Math.min(n-1,i+1)*3;let tx=P[b]-P[a],ty=P[b+1]-P[a+1],tz=P[b+2]-P[a+2];const l=1/(Math.hypot(tx,ty,tz)||1e-6);tx*=l;ty*=l;tz*=l;
    const d=nx*tx+ny*ty+nz*tz;nx-=d*tx;ny-=d*ty;nz-=d*tz;let m=Math.hypot(nx,ny,nz);if(m<1e-3){nx=ty;ny=tz;nz=tx;m=Math.hypot(nx,ny,nz)||1}nx/=m;ny/=m;nz/=m;
    N[o+i*4]=P[i*3];N[o+i*4+1]=P[i*3+1];N[o+i*4+2]=P[i*3+2];N[o+i*4+3]=1;const k=o+(SN+i)*4;N[k]=nx;N[k+1]=ny;N[k+2]=nz}
  const I=ST.inst,q=r*12;I[q]=r;I[q+1]=n;I[q+2]=rad;I[q+3]=prof;I[q+4]=c1[0];I[q+5]=c1[1];I[q+6]=c1[2];I[q+7]=em||0;I[q+8]=c2[0];I[q+9]=c2[1];I[q+10]=c2[2];I[q+11]=(seed||0)%1*.98+Math.floor((state||0));ST.n++}
function uploadStrands(){if(!ST.n)return;gl.bindTexture(gl.TEXTURE_2D,ST.tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,SN*2,ST.n,gl.RGBA,gl.FLOAT,ST.nodes,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,ST.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,ST.inst,0,ST.n*12)}
function drawStrands(){if(!ST.n)return;gl.bindVertexArray(ST.vao);gl.drawElementsInstanced(gl.TRIANGLES,ST.ic,gl.UNSIGNED_SHORT,0,ST.n)}

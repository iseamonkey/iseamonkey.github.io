// Stained glass, stone and light. Everything is drawn in code.
const Art=(()=>{
const TAU=Math.PI*2,PI=Math.PI,cos=Math.cos,sin=Math.sin;
// per glass colour: deep, body, bright, glow
const G=[['#5c0718','#c8102e','#ff6a5c','255,52,60'],['#7a3d00','#e89a0c','#ffe07a','255,178,40'],['#0a1a6e','#1f55e0','#7fc4ff','62,120,255']];
const X={clear:['#6d8499','#b9ccd8','#f2fbff','220,235,255'],dark:['#1a1020','#3a2740','#6b4b6e','120,80,130'],bone:['#8f7448','#d9bf8c','#fff0d0','255,235,200'],green:['#04412c','#0f9a5f','#7df0b0','60,230,150'],violet:['#34075c','#8a2be0','#d9a0ff','170,80,255'],amber:['#7c2300','#f0600c','#ffb45c','255,120,30']};
const TCOL=['214,206,220','255,60,66','255,190,50','255,122,30','70,130,255','176,90,255','50,230,150','255,250,235'];
const LEAD='#120c16';
const seed=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
const path=(g,p,round)=>{g.beginPath();const n=p.length;if(round){const m=i=>[(p[i%n][0]+p[(i+1)%n][0])/2,(p[i%n][1]+p[(i+1)%n][1])/2];const s=m(0);g.moveTo(s[0],s[1]);for(let i=1;i<=n;i++){const q=m(i);g.quadraticCurveTo(p[i%n][0],p[i%n][1],q[0],q[1])}}else{g.moveTo(p[0][0],p[0][1]);for(let i=1;i<n;i++)g.lineTo(p[i][0],p[i][1])}g.closePath()};
const cen=p=>p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);
function pane(g,p,c,o={}){const C=typeof c==='number'?G[c]:X[c],m=cen(p);let r=0;for(const q of p)r=Math.max(r,Math.hypot(q[0]-m[0],q[1]-m[1]));const j=o.j??.5,gr=g.createRadialGradient(m[0]-r*.3,m[1]-r*.35,r*.05,m[0],m[1],r*1.15);
 gr.addColorStop(0,C[2]);gr.addColorStop(.3+j*.25,C[1]);gr.addColorStop(1,C[0]);path(g,p,o.round);g.fillStyle=gr;g.fill();
 g.save();g.clip();g.globalAlpha=.22;g.strokeStyle='#fff';g.lineWidth=r*.09;for(let i=-1;i<2;i++){g.beginPath();g.moveTo(m[0]-r,m[1]+i*r*.55+j*r*.4);g.quadraticCurveTo(m[0],m[1]+i*r*.55-r*.3,m[0]+r,m[1]+i*r*.5+r*.25*j);g.stroke()}g.restore();
 path(g,p,o.round);g.lineJoin='round';g.strokeStyle=LEAD;g.lineWidth=o.lw||.085;g.stroke();g.strokeStyle='rgba(190,178,205,.5)';g.lineWidth=(o.lw||.085)*.22;g.stroke()}
const mir=a=>[...a,...a.map(([p,c,o])=>[p.map(q=>[q[0],-q[1]]).reverse(),c,o])];
const disc=(x,y,r,n=14,a0=0)=>[...Array(n)].map((_,i)=>[x+r*cos(a0+i*TAU/n),y+r*sin(a0+i*TAU/n)]);
const sect=(r0,r1,a,b,n=4)=>{const o=[];for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;o.push([r1*cos(t),r1*sin(t)])}for(let i=n;i>=0;i--){const t=a+(b-a)*i/n;o.push([r0*cos(t),r0*sin(t)])}return o};
const R=1;
// each creature faces +x. [polygon, colour, options]; c = own colour, d = its partner
const BEAST={
 moth:(c,d)=>[...mir([[[[.22,.1],[.62,.75],[.5,1.12],[-.1,1.08],[-.3,.32]],c,{round:0}],[[[-.3,.32],[-.1,1.08],[-.62,.98],[-.95,.62],[-.62,.14]],d],[disc(.2,.72,.17,10),'bone'],[disc(-.5,.62,.13,9),c]]),[[[.5,.12],[.5,-.12],[.1,-.2],[-.75,-.09],[-.75,.09],[.1,.2]],'dark'],[disc(.55,0,.17,10),'bone'],...mir([[[[.62,.08],[1,.34],[.92,.42],[.56,.16]],'bone',{lw:.05}]])],
 wasp:(c,d)=>[...mir([[[[.15,.12],[.2,.95],[-.35,1.15],[-.5,.7],[-.15,.12]],'clear']]),[[[.3,.25],[.3,-.25],[-.05,-.3],[-.05,.3]],'dark'],[[[-.05,.3],[-.05,-.3],[-.4,-.34],[-.4,.34]],c],[[[-.4,.34],[-.4,-.34],[-.7,-.25],[-.7,.25]],'dark'],[[[-.7,.25],[-.7,-.25],[-1.15,0]],c],[disc(.52,0,.27,11),c],...mir([[disc(.66,.14,.08,7),'bone',{lw:.04}]])],
 boar:(c,d)=>[...mir([[[[.1,0],[.1,.62],[-.45,.8],[-.5,0]],c],[[[-.5,0],[-.45,.8],[-.9,.5],[-1,0]],d],[[[.1,.62],[.55,.42],[.5,0],[.1,0]],c],[[[.1,.62],[.3,.95],[.5,.46]],'dark'],[[[.6,.3],[.82,.5],[1.18,.42],[.95,.3]],'bone'],[disc(.5,.25,.09,8),'bone',{lw:.05}]]),[[[.5,.42],[.5,-.42],[.95,-.24],[.95,.24]],d],[[[.95,.22],[.95,-.22],[1.08,-.14],[1.08,.14]],'dark']],
 heron:(c,d)=>[...mir([[[[.3,.1],[.1,.5],[-.5,.72],[-1.05,.35],[-.4,.1]],c],[[[.1,.5],[.25,.9],[-.35,1.05],[-.5,.72]],'clear']]),[[[.35,.17],[.35,-.17],[-.4,-.16],[-1,0],[-.4,.16]],d],[disc(.48,0,.26,11),c],[[[.68,.12],[.68,-.12],[1.35,0]],'amber'],...mir([[disc(.55,.12,.07,7),'bone',{lw:.04}],[[[.35,.2],[.05,.36],[-.15,.28],[.28,.1]],'dark',{lw:.05}]])],
 thistle:(c,d)=>[...[...Array(6)].map((_,i)=>[sect(.36,.8,i*TAU/6,(i+1)*TAU/6,3),i%2?c:'violet']),[disc(0,0,.36,10),'bone']],
 wick:(c,d)=>[...[...Array(8)].map((_,i)=>[sect(.55,1,i*TAU/8,(i+1)*TAU/8,2),i%2?'bone':c]),[disc(0,0,.55,14),'dark'],[[[.4,0],[.1,.28],[-.25,.2],[-.38,0],[-.25,-.2],[.1,-.28]],'amber',{round:1}]],
 toad:(c,d)=>[...mir([[[[.35,0],[.3,.55],[-.2,.8],[-.75,.55],[-.8,0]],c],[[[.35,0],[.3,.55],[.7,.5],[.9,.2],[.92,0]],d],[[[.3,.6],[.75,.72],[.72,1],[.4,.98],[.05,.75]],c],[[[-.4,.76],[-.3,1.08],[-.85,1.05],[-1.05,.6],[-.75,.5]],d],[disc(.55,.4,.2,10),'bone'],[disc(.6,.4,.08,7),'dark',{lw:.02}]]),[disc(-.25,0,.28,9),'green'],...mir([[disc(-.3,.42,.12,7),'green',{lw:.05}]])],
 snail:(c,d)=>[[[[.35,.45],[1.15,.22],[1.3,0],[1.15,-.22],[.35,-.45]],'bone'],...[...Array(9)].map((_,i)=>{const a=i*TAU/9,q=sect(.45,.95,a,a+TAU/9,3);return[q.map(p=>[p[0]-.1,p[1]]),i%2?c:'clear']}),...[...Array(5)].map((_,i)=>[sect(.12,.45,i*TAU/5+.2,(i+1)*TAU/5+.2,3).map(p=>[p[0]-.1,p[1]]),i%2?c:'violet']),...mir([[[[1.15,.15],[1.5,.35],[1.45,.42],[1.08,.24]],'dark',{lw:.04}]])],
 gemini:(c,d)=>[[sect(.2,1,.08,PI/2,5),c],[sect(.2,1,PI/2,PI-.0,5),'clear'],[sect(.2,1,PI+.08,PI*1.5,5),d],[sect(.2,1,PI*1.5,TAU,5),'clear'],[disc(.1,.48,.19,9),'bone'],[disc(-.1,-.48,.19,9),'bone'],[disc(0,0,.2,9),'dark']],
 twin:(c,d)=>[[sect(.2,1,-PI/2,0,5),c],[sect(.2,1,0,PI/2,5),c],[[[0,1],[0,-1],[-.5,-.6],[-.62,0],[-.5,.6]],'clear'],[disc(.35,0,.22,9),'bone']],
 mender:(c,d)=>[...[...Array(6)].map((_,i)=>{const a=i*TAU/6;return[[[.3*cos(a-.4),.3*sin(a-.4)],[.85*cos(a-.42),.85*sin(a-.42)],[1.1*cos(a),1.1*sin(a)],[.85*cos(a+.42),.85*sin(a+.42)],[.3*cos(a+.4),.3*sin(a+.4)]],i%2?'green':c,{round:0}]}),[disc(0,0,.36,12),'bone'],[[[.2,.07],[.07,.07],[.07,.2],[-.07,.2],[-.07,.07],[-.2,.07],[-.2,-.07],[-.07,-.07],[-.07,-.2],[.07,-.2],[.07,-.07],[.2,-.07]],'green',{lw:.03}]],
 lode:(c,d)=>[...[...Array(8)].flatMap((_,i)=>{const a=i*TAU/8,l=i%2?.72:1.2,w=.36;return[[[[0,0],[l*cos(a),l*sin(a)],[w*cos(a+PI/8),w*sin(a+PI/8)]],i%2?'dark':c,{lw:.06}],[[[0,0],[l*cos(a),l*sin(a)],[w*cos(a-PI/8),w*sin(a-PI/8)]],i%2?'violet':'bone',{lw:.06}]]}),[disc(0,0,.2,10),'amber']],
 stag:(c,d)=>[...mir([[[[.3,0],[.28,.42],[-.3,.62],[-.4,0]],c],[[[-.4,0],[-.3,.62],[-.85,.5],[-1.05,0]],'amber'],[[[.3,0],[.28,.42],[.6,.3],[.72,0]],'amber'],[[[.5,.3],[.62,.62],[.55,1.05],[.4,1.1],[.44,.66],[.34,.4]],'bone'],[[[.6,.6],[.95,.68],[1.2,.5],[1.22,.6],[.98,.82],[.6,.74]],'bone',{lw:.05}],[[[.55,1],[.9,1.05],[1.15,.95],[1.14,1.06],[.86,1.2],[.46,1.12]],'bone',{lw:.05}],[[[.42,1.05],[.5,1.3],[.4,1.42],[.28,1.12]],'bone',{lw:.05}],[disc(.62,.14,.07,7),'clear',{lw:.04}]]),[[[.72,.14],[.72,-.14],[1.02,-.09],[1.02,.09]],'dark'],[disc(-.28,0,.19,10),1]],
 wyrm:(c,d)=>[...mir([[[[.2,0],[.1,.7],[-.5,.8],[-.8,0]],c],[[[.2,0],[.1,.7],[.75,.42],[1.15,.18],[1.2,0]],'clear'],[[[.05,.72],[-.1,1.2],[-.6,1.1],[-.5,.8]],'green'],[[[-.5,.8],[-.6,1.05],[-1.05,.7],[-.8,0]],'violet'],[disc(.4,.34,.15,9),'amber'],[disc(.45,.34,.05,6),'dark',{lw:.01}]])],
 seg:(c,d)=>[...[...Array(6)].map((_,i)=>[sect(.4,1,i*TAU/6,(i+1)*TAU/6,3),i%2?c:'green']),[disc(0,0,.42,8),'clear']],
 petal:(c,d)=>[[[[-.8,0],[-.3,.75],[.5,.8],[1,0]],c],[[[-.8,0],[1,0],[.5,-.8],[-.3,-.75]],c],[disc(.15,0,.3,9),'bone']],
 wheel:(c,d)=>[...[...Array(12)].map((_,i)=>[sect(.62,1,i*TAU/12,(i+1)*TAU/12,3),[0,1,2][i%3]]),...[...Array(6)].map((_,i)=>[sect(.26,.62,i*TAU/6+.26,(i+1)*TAU/6+.26,3),['violet',1,'amber'][i%3]]),[disc(0,0,.27,12),'clear']],
 glazier:(c,d)=>[...[...Array(5)].map((_,i)=>[sect(.0,1,i*TAU/5,(i+1)*TAU/5,4),['clear',0,1,2,'violet'][i]]),[disc(0,0,.35,10),'clear']]};
const SP=new Map();
function sprite(t,c,px){const k=t+c+'|'+px;if(SP.has(k))return SP.get(k);const e=1.62,C=cv(px*e*2),g=C.getContext('2d');g.translate(C.width/2,C.width/2);g.scale(px,px);const r=seed(t.length*77+c);const ps=BEAST[t](c,(c+1)%3);
 g.save();g.globalAlpha=1;g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=px*.12;g.shadowOffsetY=px*.1;g.strokeStyle=LEAD;g.lineWidth=.16;g.lineJoin='round';g.fillStyle=LEAD;for(const[p,,o]of ps){path(g,p,o&&o.round);g.fill();g.stroke()}g.restore();
 for(const[p,q,o]of ps)pane(g,p,q,{...o,j:r()});const s={c:C,e,ps};SP.set(k,s);return s}
const GL=new Map();
function glow(rgb){if(GL.has(rgb))return GL.get(rgb);const C=cv(128),g=C.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,`rgba(${rgb},.9)`);q.addColorStop(.25,`rgba(${rgb},.42)`);q.addColorStop(.6,`rgba(${rgb},.1)`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(0,0,128,128);GL.set(rgb,C);return C}
// ---------- the rose window. petals: array of {c} or null (dark), or 'full'
const pl=(cx,cy,r,a)=>[cx+r*cos(a),cy+r*sin(a)];
function rose(g,cx,cy,R,petals,sd=3,o={}){const rnd=seed(sd),P=i=>petals==='full'?((i*7+((i/3)|0))%3):petals[i]?petals[i].c:'dark';g.save();g.translate(cx,cy);g.scale(R,R);g.rotate(-PI/2-PI/12);
 const full=petals==='full';
 if(!o.bare){const st=g.createRadialGradient(-.3,-.4,.2,0,0,1.16);st.addColorStop(0,'#6d6378');st.addColorStop(.8,'#463d52');st.addColorStop(1,'#241d2c');g.fillStyle=st;g.beginPath();g.arc(0,0,1.12,0,TAU);g.fill();g.lineWidth=.02;g.strokeStyle='#8c8298';g.stroke();g.strokeStyle='#1b1522';g.lineWidth=.03;g.beginPath();g.arc(0,0,1.03,0,TAU);g.stroke()}
 const lw=.018;
 for(let i=0;i<24;i++){const a=(i+.5)*TAU/24;pane(g,disc(...pl(0,0,.925,a),.075,10),full||petals[i>>1]?[P(i>>1),'bone','violet'][i%2?0:1+(i%4>1)]:'dark',{lw,j:rnd()})}
 for(let i=0;i<12;i++){const a=i*TAU/12+TAU/24,w=TAU/24*.94,c=P(i),lit=c!=='dark',u=(r,t)=>pl(0,0,r,a+t*w);
  const alt=lit?[c,(c+1)%3,c===2?'violet':c===0?'amber':'green']:['dark','dark','dark'];
  pane(g,[u(.44,-.75),u(.44,.0),u(.6,0),u(.62,-.9)],alt[0],{lw,j:rnd()});pane(g,[u(.44,0),u(.44,.75),u(.62,.9),u(.6,0)],alt[2],{lw,j:rnd()});
  pane(g,[u(.62,-.9),u(.6,0),u(.72,0),u(.79,-.62),u(.74,-.95)],alt[2],{lw,j:rnd()});pane(g,[u(.6,0),u(.62,.9),u(.74,.95),u(.79,.62),u(.72,0)],alt[0],{lw,j:rnd()});
  pane(g,[u(.72,0),u(.79,-.62),u(.84,0),u(.79,.62)],lit?'bone':'dark',{lw,j:rnd()});pane(g,disc(...u(.6,0),.052,9),alt[1],{lw,j:rnd()})}
 for(let i=0;i<12;i++){const a=i*TAU/12,c=P(i),lit=c!=='dark';pane(g,[pl(0,0,.2,a+.06),pl(0,0,.32,a+.02),pl(0,0,.41,a+TAU/24),pl(0,0,.32,a+TAU/12-.02),pl(0,0,.2,a+TAU/12-.06)],lit?(i%2?c:(c+2)%3):'dark',{lw,j:rnd()})}
 const core=o.core??(full?3:0);for(let i=0;i<6;i++)pane(g,sect(.07,.19,i*TAU/6,(i+1)*TAU/6,3),i<core*2?['amber','bone','violet'][i>>1]:'dark',{lw,j:rnd()});pane(g,disc(0,0,.075,10),core>2?'clear':'dark',{lw});
 g.restore()}
function soft(draw,w,h,k){let a=cv(w/k,h/k),g=a.getContext('2d');g.scale(1/k,1/k);draw(g);for(let i=0;i<2;i++){const b=cv(a.width/2,a.height/2),q=b.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(a,0,0,b.width,b.height);const c=cv(a.width,a.height),z=c.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(b,0,0,c.width,c.height);a=c}return a}
// ---------- the room: masonry, slabs, carved rim, window-light lying across the floor
function stoneFill(g,x0,y0,x1,y1,rowH,rnd,base,jit,bev){for(let y=y0,r=0;y<y1;y+=rowH,r++){let x=x0-rnd()*rowH*1.4;while(x<x1){const w=rowH*(1.1+rnd()*1.5),l=base[2]+(rnd()-.5)*jit,h=base[0]+(rnd()-.5)*16;const q=g.createLinearGradient(x,y,x+w*.3,y+rowH);q.addColorStop(0,`hsl(${h},${base[1]}%,${l+2.5}%)`);q.addColorStop(1,`hsl(${h},${base[1]}%,${l-2.5}%)`);g.fillStyle=q;g.fillRect(x,y,w,rowH);g.fillStyle='rgba(255,240,255,.07)';g.fillRect(x,y,w,bev);g.fillStyle='rgba(8,3,14,.5)';g.fillRect(x,y+rowH-bev,w,bev);g.fillRect(x+w-bev,y,bev,rowH);
   for(let i=0;i<5;i++){g.fillStyle=`rgba(${rnd()<.5?'10,4,18':'255,235,255'},${rnd()*.06})`;const s=rnd()*rowH*.3;g.beginPath();g.ellipse(x+rnd()*w,y+rnd()*rowH,s,s*.5,rnd()*3,0,TAU);g.fill()}
   if(rnd()<.14){g.strokeStyle='rgba(8,3,14,.45)';g.lineWidth=bev*.8;g.beginPath();let a=x+rnd()*w,b=y;g.moveTo(a,b);for(let i=0;i<4;i++){a+=(rnd()-.5)*w*.4;b+=rowH/4;g.lineTo(a,b)}g.stroke()}x+=w}}}
function room(F,W,H,S,ox,oy,petals){const C=cv(W,H),g=C.getContext('2d'),rnd=seed(F.room.seed|0),poly=F.poly;const base=[[278,11,15],[232,16,14],[318,14,14]][F.room.act];
 g.fillStyle='#0e0a14';g.fillRect(0,0,W,H);stoneFill(g,0,0,W,H,S*.95,rnd,[base[0],base[1],9],3.5,Math.max(1,S*.03));
 const P=g=>{g.beginPath();poly.forEach((p,i)=>i?g.lineTo(ox+p[0]*S,oy+p[1]*S):g.moveTo(ox+p[0]*S,oy+p[1]*S));g.closePath()};
 g.lineJoin='round';for(const[w,c]of[[1.5,'rgba(0,0,0,.35)'],[1.05,'#17111d'],[.92,'#4d4459'],[.8,'#7c718a'],[.62,'#3b3246'],[.5,'#665b74'],[.3,'#1a131f']]){P(g);g.lineWidth=w*S;g.strokeStyle=c;g.stroke()}
 // rim ornament: small glass beads set in the moulding
 let acc=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=(.62-acc%.62)%.62;t<l;t+=.62){const x=a[0]+(b[0]-a[0])*t/l,y=a[1]+(b[1]-a[1])*t/l,n=[(b[1]-a[1])/l,-(b[0]-a[0])/l],k=Core.inside(poly,x+n[0]*.1,y+n[1]*.1)?-1:1,X0=ox+(x+n[0]*k*.33)*S,Y0=oy+(y+n[1]*k*.33)*S,c=((acc+t)/.62|0)%3;g.fillStyle=G[c][0];g.beginPath();g.arc(X0,Y0,S*.085,0,TAU);g.fill();g.fillStyle=G[c][1];g.beginPath();g.arc(X0-S*.01,Y0-S*.015,S*.055,0,TAU);g.fill()}acc+=l}
 g.save();P(g);g.clip();stoneFill(g,ox-5.6*S,oy-7*S,ox+5.6*S,oy+7*S,S*1.12,rnd,[base[0],base[1],30],8,Math.max(1,S*.035));
 // inlaid brass tracery
 g.strokeStyle='rgba(214,170,96,.2)';g.lineWidth=S*.05;for(const r of[1.7,1.9,4.1]){g.beginPath();g.arc(ox,oy,r*S,0,TAU);g.stroke()}for(let i=0;i<8;i++){const a=i*PI/4;g.beginPath();g.arc(ox+cos(a)*2.9*S,oy+sin(a)*2.9*S,1.1*S,0,TAU);g.stroke()}
 // projected window light
 const lit=petals&&petals.length?[...petals,...Array(12)].slice(0,12):[{c:1},null,{c:2},null,{c:0},null,{c:1},null,{c:2},null,{c:0},null];
 const L=soft(q=>{q.save();q.translate(ox,oy);q.transform(1,0,-.18,1.32,0,0);rose(q,0,0,4.9*S,lit.map((p,i)=>p||((i*5)%4?null:{c:i%3})),F.room.seed|0,{bare:1,core:F.room.act});q.restore()},W,H,6);
 g.globalCompositeOperation='lighter';g.globalAlpha=.2;g.drawImage(L,0,0,W,H);g.globalCompositeOperation='overlay';g.globalAlpha=.6;g.drawImage(L,0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const[w,a]of[[2.2,.16],[1.2,.22],[.5,.3]]){P(g);g.lineWidth=w*S;g.strokeStyle=`rgba(6,2,12,${a})`;g.stroke()}g.restore();
 const v=g.createRadialGradient(ox,oy-S,S*4,ox,oy,Math.max(W,H)*.75);v.addColorStop(0,'rgba(5,2,10,0)');v.addColorStop(1,'rgba(5,2,10,.72)');g.fillStyle=v;g.fillRect(0,0,W,H);return C}
// light lying on the floor
const LP=new Map();
function pool(c,px){const k=c+'|'+px;if(LP.has(k))return LP.get(k);const draw=g=>{g.save();g.translate(px*1.3,px*1.3);g.scale(px,px);const r=seed(c*9+4);[...Array(8)].forEach((_,i)=>pane(g,sect(.42,1,i*TAU/8,(i+1)*TAU/8,3),c,{lw:.05,j:r()}));[...Array(4)].forEach((_,i)=>pane(g,sect(0,.42,i*TAU/4+.4,(i+1)*TAU/4+.4,3),c,{lw:.05,j:r()}));g.restore()};const s=soft(draw,px*2.6,px*2.6,1.6),C=cv(px*2.6),g=C.getContext('2d');g.drawImage(s,0,0,C.width,C.height);LP.set(k,C);return C}
// ---------- WebGL finish: bloom, shafts, shock ripples, grade
function post(canvas){let gl;try{gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'})}catch(e){}if(!gl)return null;
 const VS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
 const mk=fs=>{const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;'+fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);const L={};return{pr,l:n=>n in L?L[n]:L[n]=gl.getUniformLocation(pr,n)}};
 let A,B,F;try{
 A=mk('uniform sampler2D s;void main(){vec3 c=texture2D(s,u).rgb;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));float k=smoothstep(.52,1.,m)*(.45+.75*(m-n));gl_FragColor=vec4(c*k,1.);}');
 B=mk('uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture2D(s,u).rgb*.204;c+=(texture2D(s,u+d*1.4).rgb+texture2D(s,u-d*1.4).rgb)*.304;c+=(texture2D(s,u+d*3.3).rgb+texture2D(s,u-d*3.3).rgb)*.094;gl_FragColor=vec4(c,1.);}');
 F=mk('uniform sampler2D s,b;uniform vec4 r[4];uniform float a,t,hurt;uniform vec3 tc;void main(){vec2 v=u;for(int i=0;i<4;i++){vec2 q=(u-r[i].xy)*vec2(1.,a);float d=length(q),w=d-r[i].z;v-=normalize(q+1e-5)/vec2(1.,a)*r[i].w*exp(-w*w*900.);}vec3 c=texture2D(s,v).rgb;vec3 bl=texture2D(b,v).rgb;vec3 ry=vec3(0.);vec2 st=(vec2(.5+.1*sin(t*.13),1.18)-v)/10.*.42;vec2 p=v;for(int i=0;i<10;i++){p+=st;ry+=texture2D(b,p).rgb*(1.-float(i)*.085);}c+=bl*.95+ry*.1;c+=tc*.05*(1.-v.y);float e=length((u-.5)*vec2(1.,.9));c*=1.-.5*smoothstep(.35,.8,e);c=mix(c,vec3(.75,.02,.06),hurt*smoothstep(.2,.75,e));float g=fract(sin(dot(u*(t+1.),vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.022;c=c*(1.06+.1*c)-.006;gl_FragColor=vec4(c,1.);}');
 }catch(e){console.warn('post',e);return null}
 const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);return t};
 const T=tex(),f=[0,1].map(()=>({t:tex(),b:gl.createFramebuffer()}));let w=0,h=0,lost=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
 const size=()=>{w=Math.max(8,canvas.width>>2);h=Math.max(8,canvas.height>>2);for(const o of f){gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,o.b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0)}};
 const pass=(P,src,dst)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst);gl.useProgram(P.pr);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src);gl.uniform1i(P.l('s'),0)},tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
 return{get lost(){return lost},size,draw(src,o){if(lost)return;gl.bindTexture(gl.TEXTURE_2D,T);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  gl.viewport(0,0,w,h);pass(A,T,f[0].b);tri();for(let i=0;i<2;i++){const k=1+i*1.6;pass(B,f[0].t,f[1].b);gl.uniform2f(B.l('d'),k/w,0);tri();pass(B,f[1].t,f[0].b);gl.uniform2f(B.l('d'),0,k/h);tri()}
  gl.viewport(0,0,canvas.width,canvas.height);pass(F,T,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,f[0].t);gl.uniform1i(F.l('b'),1);gl.uniform4fv(F.l('r[0]'),o.rip);gl.uniform1f(F.l('a'),canvas.height/canvas.width);gl.uniform1f(F.l('t'),o.t%97);gl.uniform1f(F.l('hurt'),o.hurt);gl.uniform3f(F.l('tc'),...o.tc);tri();gl.activeTexture(gl.TEXTURE0)}}}
return{G,X,TCOL,LEAD,sprite,glow,rose,room,pool,post,pane,path,disc,sect,cv,seed,BEAST}})();

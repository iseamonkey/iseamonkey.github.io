'use strict';
/* ---------- all sound is synthesised ---------- */
let AC=null,AO={};
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{AC=new C()}catch(e){return}
  const m=AC.createGain(),cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=7;cp.attack.value=.003;cp.release.value=.18;m.connect(cp);cp.connect(AC.destination);AO.master=m;
  AO.sfx=AC.createGain();AO.sfx.connect(m);AO.mus=AC.createGain();AO.mus.connect(m);AO.amb=AC.createGain();AO.amb.connect(m);
  const L=AC.sampleRate*2,b=AC.createBuffer(1,L,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<L;i++)d[i]=Math.random()*2-1;AO.noise=b;const br=AC.createBuffer(1,L,AC.sampleRate),q=br.getChannelData(0);let s=0;for(let i=0;i<L;i++){s=(s+.02*d[i])/1.02;q[i]=s*3.5}AO.brown=br;
  const iL=AC.sampleRate*2.6,ir=AC.createBuffer(2,iL,AC.sampleRate);for(let c=0;c<2;c++){const e=ir.getChannelData(c);for(let i=0;i<iL;i++)e[i]=(Math.random()*2-1)*Math.pow(1-i/iL,3.2)}AO.rev=AC.createConvolver();AO.rev.buffer=ir;AO.rg=AC.createGain();AO.rg.gain.value=.35;AO.rev.connect(AO.rg);AO.rg.connect(m);volumes();music()}
function volumes(){if(!AC)return;AO.master.gain.value=SET.vol;AO.sfx.gain.value=.85;AO.mus.gain.value=SET.mus*.5;AO.amb.gain.value=SET.vol>0?.5:0}
const _last={};
function vox(x,z,g,wet=.2){const o=AC.createGain();let k=g,p=0;if(x!==undefined){const dx=x-CAM.tx,dz=z-CAM.tz;p=clamp(dx/15,-.8,.8);k*=1/(1+Math.max(0,Math.hypot(dx,dz)-8)*.12)}o.gain.value=k;let n=o;if(AC.createStereoPanner){const s=AC.createStereoPanner();s.pan.value=p;o.connect(s);n=s}n.connect(AO.sfx);if(wet){const w=AC.createGain();w.gain.value=wet;n.connect(w);w.connect(AO.rev)}return o}
function ns(o,f0,f1,d,g,type='bandpass',q=1,at=.002,dl=0,buf){const t=AC.currentTime+dl,s=AC.createBufferSource();s.buffer=buf||AO.noise;s.loop=true;const f=AC.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);const e=AC.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+at);e.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(e);e.connect(o);s.start(t,Math.random()*1.5);s.stop(t+d+.05)}
function tn(o,f0,f1,d,g,type='sine',at=.003,dl=0){const t=AC.currentTime+dl,s=AC.createOscillator();s.type=type;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(Math.max(15,f1),t+d);const e=AC.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+at);e.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(e);e.connect(o);s.start(t);s.stop(t+d+.05)}
const _r=()=>rr(.88,1.13);
const SF={
 brk(k,x,z){const o=vox(x,z,.75);if(k==='plank'){for(let i=0;i<4;i++){ns(o,rr(700,1600),300,rr(.05,.12),.6,'bandpass',2,.001,i*.035);tn(o,rr(180,320),90,.09,.4,'triangle',.001,i*.04)}}else if(k==='stone'){tn(o,95,38,.35,.9);ns(o,900,150,.4,.7,'lowpass',.7);for(let i=0;i<5;i++)ns(o,rr(1200,2600),700,.05,.25,'bandpass',4,.001,.08+i*.05)}else if(k==='metal'){for(const f of[310,547,893,1480])tn(o,f*_r(),f*.97,rr(.3,.8),.16,'triangle');ns(o,3000,900,.15,.5)}else if(k==='pulp'){ns(o,600,160,.18,.8,'lowpass');tn(o,160,60,.14,.5)}else{for(let i=0;i<9;i++)tn(o,rr(2200,6200),rr(2000,5000),rr(.06,.25),.10,'sine',.001,i*rr(.008,.03));ns(o,6000,3000,.16,.4,'highpass')}},
 creak(x,z){const o=vox(x,z,.4,.4);for(let i=0;i<9;i++)tn(o,rr(110,190),rr(80,130),.09,.3,'sawtooth',.01,i*.07+rr(0,.04))},
 thunder(){const o=vox(undefined,0,.9,.6);const d=rr(.15,.9);ns(o,500,40,2.8,1.4,'lowpass',.5,.02,d,AO.brown);ns(o,1800,200,.35,.5,'lowpass',.7,.005,d);ns(o,300,40,2.2,1,'lowpass',.5,.2,d+.4,AO.brown)},
 strike(x,z){const o=vox(x,z,.8,.5);ns(o,5000,400,.22,1,'highpass');ns(o,900,60,.8,1.1,'lowpass',.6,.002,.02,AO.brown);tn(o,120,30,.4,.8)},
 zap(x,z){const o=vox(x,z,.4);for(let i=0;i<3;i++)tn(o,rr(900,2200),rr(120,400),.07,.25,'sawtooth',.001,i*.03);ns(o,5000,1800,.12,.5,'highpass')},
 boom(x,z,v=1){const o=vox(x,z,.95*v,.45);tn(o,130,26,.65,1.3);ns(o,1400,60,.75,1.3,'lowpass',.6,.002,0,AO.brown);ns(o,3500,300,.2,.6,'lowpass')},
 whump(x,z){const o=vox(x,z,.5);ns(o,700,120,.35,1,'lowpass',.7,.03,0,AO.brown);tn(o,90,50,.2,.5)},
 freeze(x,z){const o=vox(x,z,.45,.5);for(let i=0;i<7;i++)tn(o,rr(1800,4200),rr(2500,5200),.22,.09,'sine',.005,i*.02);ns(o,7000,4500,.3,.25,'highpass')},
 sizzle(x,z){const o=vox(x,z,.4);ns(o,6000,3000,.6,.5,'highpass',.7,.02)},
 steam(x,z){const o=vox(x,z,.5);ns(o,3500,1800,1.1,.6,'highpass',.7,.05)},
 kill(m,g,x,z){const o=vox(x,z,.8,.25);if(g==='oil'||g==='stone'){SF.brk(g==='oil'?'metal':'stone',x,z);if(g==='oil')ns(o,900,200,.3,.5,'lowpass');return}if(g==='straw'){ns(o,2400,900,.3,.6);return}if(g==='star'){SF.brk('crys',x,z);return}
   if(m==='gib'){ns(o,900,90,.32,1.3,'lowpass',1.4);tn(o,150,34,.25,1);for(let i=0;i<4;i++)ns(o,rr(300,900),150,.08,.7,'bandpass',3,.002,.04+i*.045)}else{ns(o,600,130,.16,.9,'lowpass',1.5);tn(o,120,50,.13,.6)}},
 tear(x,z){const o=vox(x,z,.85,.2);for(let i=0;i<7;i++)ns(o,rr(700,2200),rr(250,600),.06,.8,'bandpass',2.5,.002,i*.028);ns(o,500,80,.4,1.1,'lowpass',1.5,.004,.12);tn(o,190,45,.3,.7,'sine',.004,.12)},
 bite(x,z,v=1){const o=vox(x,z,.4*v);ns(o,1800,500,.05,.8,'bandpass',2);ns(o,400,140,.1,.8,'lowpass',1,.002,.04)},
 splat(x,z,v){const o=vox(x,z,.15+.35*v,.1);ns(o,rr(350,700),110,.12,.9,'lowpass',2);},
 squelch(x,z){const o=vox(x,z,.28,.05);ns(o,rr(260,520),rr(500,900),.08,.8,'bandpass',4);ns(o,rr(500,800),200,.09,.6,'bandpass',3,.002,.05)},
 step(x,z){const o=vox(x,z,.10,.05);ns(o,rr(200,400),rr(350,650),.06,.8,'bandpass',4)},
 foot(x,z){const o=vox(x,z,.10,.1);ns(o,W.b===3?1500:W.b===1?700:350,150,.07,.7,'lowpass')},
 hitmat(m,x,z,v=1){const o=vox(x,z,.12+.5*v,.2);if(m==='wood'){tn(o,rr(190,260),110,.08,.8,'triangle',.001);ns(o,900,300,.05,.6)}else if(m==='metal'){for(const f of[420,760,1310])tn(o,f*_r(),f*.98,.35,.18,'triangle',.001);ns(o,4000,1500,.04,.5)}else if(m==='ice'){tn(o,rr(1500,2400),1200,.09,.3);ns(o,5000,2500,.05,.5,'highpass')}else{tn(o,rr(100,140),60,.1,.8);ns(o,1100,300,.07,.7,'lowpass')}},
 splash(x,z,k){const o=vox(x,z,.10+.24*k,.25);ns(o,rr(900,1500),rr(400,700),.12+.16*k,.7,'bandpass',.8,.004);ns(o,3500,2000,.10+.1*k,.35,'highpass',.7,.01,.03);tn(o,rr(300,500),rr(600,900),.06,.12,'sine',.003,.06)},
 thud(x,z,v){const o=vox(x,z,.8*v,.15);tn(o,130*_r(),38,.17,1.2);ns(o,700,110,.10,.9,'lowpass')},
 ready(){const o=vox(undefined,0,.5,.6);[196,294,392].forEach((f,i)=>tn(o,f,f,.9,.2,'triangle',.02,i*.07));ns(o,300,1800,.6,.3,'bandpass',3,.2)},
 hurt(){const o=vox(undefined,0,.8,.2);tn(o,220,60,.24,.9,'sawtooth');ns(o,800,140,.2,1,'lowpass',1.5)},
 die(){const o=vox(undefined,0,1,.8);tn(o,200,24,1.8,1.1,'sawtooth',.01);ns(o,900,60,1.6,1.1,'lowpass',1);tn(o,61,30,2.4,.9)},
 spike(x,z){const o=vox(x,z,.5);ns(o,900,3400,.1,.8,'bandpass',2);ns(o,500,120,.15,.7,'lowpass')},
 whoosh(h){const o=vox(undefined,0,h?.5:.36,.08);ns(o,h?300:450,h?1500:2300,h?.26:.17,.8,'bandpass',1.6,.06);ns(o,220,480,.12,.4,'bandpass',4,.02)},
 swish(x,z,h){const o=vox(x,z,h?.5:.35);ns(o,600,2600,h?.24:.14,.9,'bandpass',2,.04)},
 hit(g,x,z,tip){const o=vox(x,z,.62,.12);if(g==='oil'||g==='stone'){SF.hitmat(g==='oil'?'metal':'stone',x,z,.8);tn(o,140,50,.1,.7);return}ns(o,rr(900,1500),180,.09,1,'lowpass',2);tn(o,170*_r(),52,.11,1);ns(o,rr(2200,3200),900,.035,.5,'bandpass',1.4)},
 crack(x,z){const o=vox(x,z,.5,.3);ns(o,5200,2400,.045,1.3,'highpass',.7,.0005);tn(o,1900,300,.03,.4,'square',.0005)},
 slam(x,z){const o=vox(x,z,.85,.3);tn(o,110,28,.38,1.3);ns(o,900,70,.36,1.1,'lowpass',.8,.002,0,AO.brown);ns(o,2400,400,.08,.5,'lowpass')},
 crackle(x,z){const o=vox(x,z,.45);ns(o,1400,200,.13,.9,'lowpass',2);tn(o,95,40,.14,.8)},
 reach(){const o=vox(undefined,0,.3,.05);ns(o,500,1700,.12,.9,'bandpass',3,.01)},
 latch(x,z){const o=vox(x,z,.5);ns(o,700,220,.09,1.1,'lowpass',3);tn(o,260,90,.08,.5)},
 hurl(m){const o=vox(undefined,0,.6,.1);ns(o,250,1400,.22,.9,'bandpass',1.3,.05);tn(o,90,170,.14,.5)},
 dash(){const o=vox(undefined,0,.45,.12);ns(o,300,1900,.2,.9,'bandpass',1,.02);ns(o,500,180,.12,.5,'lowpass',2)},
 erupt(){const o=vox(undefined,0,1,.7);tn(o,60,24,1.3,1.4);ns(o,400,60,1.2,1.3,'lowpass',.7,.01,0,AO.brown);for(let i=0;i<8;i++)ns(o,rr(400,1500),200,.13,.7,'bandpass',2,.003,.05+i*.045);tn(o,110,330,.4,.4,'sawtooth',.05)},
 mote(k){const o=vox(undefined,0,.16,.3);const f=k==='hp'?523:pick([784,880,988,1175]);tn(o,f,f*1.01,.18,.6,'sine',.004);if(k==='hp')tn(o,f*1.5,f*1.5,.3,.4,'sine',.004,.06)},
 rise(x,z){const o=vox(x,z,.35,.3);ns(o,150,700,.4,.8,'lowpass',2,.12)},
 tele(v,x,z){const o=vox(x,z,.34,.35);if(v==='man'){const f=rr(120,190);tn(o,f*1.3,f*.8,.28,.6,'sawtooth',.03);ns(o,900,700,.25,.3,'bandpass',4,.04)}else if(v==='dog'){tn(o,95,70,.4,.6,'sawtooth',.05);ns(o,400,300,.4,.4,'bandpass',3,.05)}else if(v==='wet'){ns(o,300,700,.4,.9,'bandpass',6,.1);tn(o,140,95,.4,.35,'sawtooth',.08)}else if(v==='metal'){tn(o,70,210,.5,.35,'sawtooth',.1);ns(o,2500,3500,.4,.2,'bandpass',5,.1)}else if(v==='stone'){ns(o,300,160,.4,1,'lowpass',2,.05,0,AO.brown)}else if(v==='glass'){tn(o,900,1500,.45,.22,'sine',.1);tn(o,1350,2250,.45,.14,'sine',.1)}else if(v==='beast'){tn(o,75,48,.8,.9,'sawtooth',.08);ns(o,500,250,.7,.7,'bandpass',2,.1)}else ns(o,2000,1200,.25,.4)},
 bark(x,z){const o=vox(x,z,.5,.25);tn(o,320*_r(),130,.13,.8,'sawtooth',.004);ns(o,1100,500,.12,.7,'bandpass',2)},
 wing(x,z){const o=vox(x,z,.4);for(let i=0;i<3;i++)ns(o,300,160,.12,.9,'lowpass',1,.04,i*.14)},
 charge(x,z){const o=vox(x,z,.55,.4);tn(o,60,130,.7,.8,'sawtooth',.1);ns(o,300,900,.6,.6,'bandpass',1.5,.2)},
 beam(x,z){const o=vox(x,z,.4,.3);tn(o,220,240,.9,.5,'sawtooth',.02);tn(o,447,430,.9,.35,'square',.02);ns(o,3000,2600,.9,.35,'bandpass',3,.02)},
 bell(x,z,v){const o=vox(x,z,.6*v,1.2);[110,220.7,263,331,441,587].forEach((f,i)=>tn(o,f,f*.998,3.2-i*.4,.34/(1+i*.5),'sine',.004));ns(o,2500,900,.05,.6)},
 rumbleS(x,z){const o=vox(x,z,.4);ns(o,160,60,.5,1.3,'lowpass',1,.1,0,AO.brown)},
 ui(k){const o=vox(undefined,0,k===2?.35:.16,.15);if(k===2){tn(o,180,90,.18,.8);ns(o,900,250,.1,.6,'lowpass')}else tn(o,k?420:300,k?520:300,.05,.6,'triangle',.002)},
 pick(r){const o=vox(undefined,0,.5,.9);const s=[[196,247,294],[196,247,294,392],[220,277,330,440,554],[147,220,294,370,440,587]][r];s.forEach((f,i)=>tn(o,f,f,1.1,.22,'triangle',.01,i*.07));ns(o,300,120,.25,.8,'lowpass',2)},
 clear(){const o=vox(undefined,0,.45,1);[147,220,294].forEach((f,i)=>tn(o,f,f,1.6,.25,'triangle',.03,i*.12))},
 boss(){const o=vox(undefined,0,.9,1);tn(o,49,41,2.8,1.1,'sawtooth',.04);tn(o,73,69,2.6,.5,'sawtooth',.06);ns(o,200,60,2,1.2,'lowpass',1,.02,0,AO.brown)}
};
const SFX=new Proxy({},{get:(_,k)=>(...a)=>{if(!AC||AC.state!=='running'||SET.vol<=0)return;const t=AC.currentTime,g={step:.07,foot:.06,splat:.05,splash:.06,squelch:.05,hitmat:.05,brk:.05,mote:.04,zap:.06,kill:.04,rumbleS:.25,creak:.4,tele:.09,thud:.04,crackle:.03,ui:.03,hit:.025,boom:.05}[k]||.02;if(t-(_last[k]||-9)<g)return;_last[k]=t;try{SF[k]&&SF[k](...a)}catch(e){}}});
/* ---------- adaptive score: drone, pulse and melody per world ---------- */
const MU={step:0,next:0,heat:0,amb:[]};
const SCORE=[{r:55,s:[0,3,5,7,10,12,15],bpm:92,w:'triangle'},{r:49,s:[0,2,3,7,8,12,14],bpm:76,w:'sine'},{r:46.2,s:[0,1,5,7,8,12,13],bpm:108,w:'sawtooth'},{r:58.3,s:[0,2,5,7,9,12,14],bpm:84,w:'sine'},{r:43.7,s:[0,2,6,7,11,12,14],bpm:88,w:'triangle'}];
function ambient(b){if(!AC)return;MU.amb.forEach(n=>{try{n.g.gain.linearRampToValueAtTime(0,AC.currentTime+1);n.s.stop(AC.currentTime+1.2)}catch(e){}});MU.amb=[];const mk=(buf,f,type,q,g)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const F=AC.createBiquadFilter();F.type=type;F.frequency.value=f;F.Q.value=q;const G_=AC.createGain();G_.gain.value=0;G_.gain.linearRampToValueAtTime(g,AC.currentTime+1.5);s.connect(F);F.connect(G_);G_.connect(AO.amb);s.start(0,Math.random());MU.amb.push({s,g:G_})};
  if(b===0){mk(AO.noise,5200,'highpass',.4,.10);mk(AO.noise,900,'bandpass',.5,.10);mk(AO.brown,220,'lowpass',.6,.30)}else if(b===1){mk(AO.brown,300,'lowpass',.6,.22);mk(AO.noise,700,'bandpass',3,.02)}else if(b===2){mk(AO.brown,140,'lowpass',.8,.75);mk(AO.noise,2400,'bandpass',.7,.025)}else if(b===3){mk(AO.noise,480,'bandpass',2.2,.10);mk(AO.brown,260,'lowpass',.6,.32)}else mk(AO.brown,110,'lowpass',.8,.5)}
function music(){setInterval(()=>{if(!AC||AC.state!=='running'||SET.mus<=0)return;const S=SCORE[W.b],spb=60/S.bpm/4;if(MU.next<AC.currentTime-.5)MU.next=AC.currentTime+.05;const foes=EN.length,bs=G.boss?1:0;MU.heat=damp(MU.heat,G.state!=='play'?.15:foes?(bs?1:.45+Math.min(.4,foes*.05)):.18,1.2,.05);
  while(MU.next<AC.currentTime+.18){const dl=MU.next-AC.currentTime,i=MU.step,bar=Math.floor(i/16),h=MU.heat;const o=AC.createGain();o.gain.value=1;o.connect(AO.mus);const w=AC.createGain();w.gain.value=.5;o.connect(w);w.connect(AO.rev);const n=(k,oc=1)=>S.r*oc*Math.pow(2,k/12);const seq=[0,0,3,-2,0,5,3,-4][bar%8];
    if(i%16===0){tn(o,n(seq),n(seq)*.998,spb*17,.38,'sawtooth',.6,dl);tn(o,n(seq,2)*1.004,n(seq,2),spb*17,.13,S.w,.8,dl);tn(o,n(seq+7,2),n(seq+7,2),spb*17,.10,S.w,1,dl)}
    if(h>.3){if(i%8===0||(h>.7&&i%8===5)){tn(o,95,34,.24,.9*h,'sine',.002,dl)}if(i%8===4)ns(o,W.b===2?2600:1500,500,.11,.35*h,'bandpass',1.2,.002,dl);if(h>.5&&i%2===0)ns(o,8000,6000,.03,.10*h,'highpass',.7,.001,dl);if(i%2===0&&h>.4){const k=S.s[(i*5+bar*3)%4];tn(o,n(seq+k,2),n(seq+k,2),spb*1.5,.16*h,'sawtooth',.004,dl)}}
    if((i%4===0&&(NZ[(i*37+bar*11)%4096]>.52))||(h>.7&&i%4===2&&NZ[(i*13+bar*7)%4096]>.6)){const k=S.s[Math.floor(NZ[(i*7+bar*29)%4096]*S.s.length)];tn(o,n(seq+k,8),n(seq+k,8),spb*7,.055+.03*h,S.w,.01,dl)}
    MU.step++;MU.next+=spb}},50)}

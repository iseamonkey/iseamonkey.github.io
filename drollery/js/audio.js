/* Drollery sound. The body is the instrument: every part that goes off plays its own note. */
const SND=(()=>{
let A,out,mus,fxg,verb,drone=null,on=true,musOn=true,last=0,cnt=0;
const SC=[0,2,3,5,7,9,10],root=146.83; /* D dorian */
const hz=n=>{const o=Math.floor(n/7),d=((n%7)+7)%7;return root*Math.pow(2,o+SC[d]/12)};
function init(){if(A){if(A.state!=='running')A.resume().catch(()=>{});return}
 try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 out=A.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=5;const m=A.createGain();m.gain.value=.8;out.connect(m);m.connect(A.destination);
 mus=A.createGain();mus.gain.value=musOn?.55:0;mus.connect(out);fxg=A.createGain();fxg.gain.value=on?.8:0;fxg.connect(out);
 const L=A.sampleRate*1.900|0,b=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.600)}
 verb=A.createConvolver();verb.buffer=b;const w=A.createGain();w.gain.value=.32;verb.connect(w);w.connect(mus)}
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(f,type,v,a,d,o={}){const t=A.currentTime+(o.at||0),s=A.createOscillator(),g=A.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d*.8);env(g,t,a,d,v);let n=s;if(o.lp){const q=A.createBiquadFilter();q.type='lowpass';q.frequency.value=o.lp;q.Q.value=o.q||1;s.connect(q);n=q}n.connect(g);g.connect(o.fx?fxg:mus);if(!o.fx&&verb)g.connect(verb);s.start(t);s.stop(t+a+d+.05)}
function noise(v,d,f,o={}){const t=A.currentTime+(o.at||0),L=A.sampleRate*d|0,b=A.createBuffer(1,L,A.sampleRate),x=b.getChannelData(0);for(let i=0;i<L;i++)x[i]=Math.random()*2-1;const s=A.createBufferSource();s.buffer=b;const q=A.createBiquadFilter();q.type=o.t||'bandpass';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);q.Q.value=o.q||1;const g=A.createGain();env(g,t,.004,d,v);s.connect(q);q.connect(g);g.connect(fxg);s.start(t)}
const V={
 music(f,v){tone(f,'triangle',v*1.100,.004,.700);tone(f*2,'sine',v*.35,.004,.4)},
 metal(f,v){tone(f*2,'sine',v*.6,.002,.9);tone(f*5.400,'sine',v*.16,.002,.35)},
 beast(f,v){tone(f,'sawtooth',v*.5,.012,.22,{lp:f*3.500,q:5})},
 holy(f,v){tone(f,'sine',v*.8,.03,1.200);tone(f*1.500,'sine',v*.25,.05,1)},
 bone(f,v){tone(f*4,'square',v*.22,.001,.06,{lp:3000});tone(f*2,'triangle',v*.6,.001,.12)},
 wood(f,v){tone(f*2,'triangle',v*.9,.002,.25)},
 flesh(f,v){tone(f*.5,'triangle',v*1.200,.006,.3,{to:f*.42})}
};
const ok=()=>A&&A.state==='running';
return{
 init,set(a,b){on=a;musOn=b;if(A){fxg.gain.value=on?.8:0;mus.gain.value=musOn?.55:0}},
 part(p,pow){if(!ok()||!musOn)return;const t=A.currentTime;if(t-last<.022){if(++cnt>3)return}else{last=t;cnt=0}const n=Math.max(-5,Math.min(16,p.q*2-p.r*3+4));(V[PARTS[p.id].t]||V.wood)(hz(n),.085+Math.min(.07,pow*.012))},
 beat(){if(!ok()||!musOn)return;tone(95,'sine',.5,.004,.16,{to:48});tone(74,'sine',.3,.004,.14,{to:42,at:.11})},
 drone(i){if(!ok())return;this.hush();const f=[73.42,65.41,55,49][i]||73.42,g=A.createGain();g.gain.setValueAtTime(.0001,A.currentTime);g.gain.exponentialRampToValueAtTime(.05,A.currentTime+2.500);const q=A.createBiquadFilter();q.type='lowpass';q.frequency.value=330;const l=[];for(const m of[1,1.498,2.003]){const s=A.createOscillator();s.type='sawtooth';s.frequency.value=f*m;s.connect(q);s.start();l.push(s)}const lf=A.createOscillator(),lg=A.createGain();lf.frequency.value=.13;lg.gain.value=130;lf.connect(lg);lg.connect(q.frequency);lf.start();l.push(lf);q.connect(g);g.connect(mus);drone={g,l}},
 hush(){if(!drone)return;const d=drone,t=A.currentTime;drone=null;d.g.gain.cancelScheduledValues(t);d.g.gain.setTargetAtTime(.0001,t,.3);for(const s of d.l)s.stop(t+1.500)},
 fx(k){if(!ok()||!on)return;switch(k){
  case'ow':noise(.4,.18,500,{to:140});tone(210,'sawtooth',.22,.004,.22,{to:80,fx:1,lp:900});break;
  case'leap':noise(.16,.2,700,{to:2400,q:2});break;
  case'coin':tone(1318,'sine',.07,.002,.16,{fx:1});tone(1975,'sine',.05,.002,.2,{fx:1,at:.04});break;
  case'clang':tone(1400,'square',.05,.001,.15,{fx:1});tone(2310,'sine',.07,.001,.3,{fx:1});break;
  case'pop':noise(.14,.09,900,{to:260});break;
  case'miasma':noise(.35,.4,900,{to:110,t:'lowpass'});break;
  case'lit':[0,2,4,7].forEach((n,i)=>tone(hz(n+7),'triangle',.13,.005,.6,{at:i*.06,fx:1}));break;
  case'clear':[0,2,4,7,9,11,14].forEach((n,i)=>tone(hz(n),'triangle',.14,.005,.9,{at:i*.07,fx:1}));break;
  case'ill':[0,4,7,11,14,18].forEach((n,i)=>tone(hz(n+3),'sawtooth',.05,.02,1.100,{at:i*.04,fx:1,lp:2600}));noise(.2,.9,400,{to:5000});break;
  case'boss':[-7,-7,-5,-8].forEach((n,i)=>tone(hz(n),'sawtooth',.2,.03,.7,{at:i*.28,fx:1,lp:700}));break;
  case'bossdie':noise(.6,1.300,900,{to:60,t:'lowpass'});[7,4,2,0,-3,-7].forEach((n,i)=>tone(hz(n),'sawtooth',.13,.01,.6,{at:i*.1,fx:1,lp:1300}));break;
  case'dead':[4,2,0,-3,-7].forEach((n,i)=>tone(hz(n),'triangle',.2,.01,1,{at:i*.2,fx:1}));break;
  case'pair':[0,4,7,4,11,14].forEach((n,i)=>tone(hz(n+7),'square',.05,.004,.3,{at:i*.07,fx:1,lp:3200}));break;
  case'sew':noise(.12,.06,2600);noise(.12,.06,2200,{at:.09});tone(hz(4),'triangle',.13,.005,.4,{at:.14,fx:1});break;
  case'up':[0,4,7,11].forEach((n,i)=>tone(hz(n+4),'triangle',.13,.005,.5,{at:i*.06,fx:1}));break;
  case'tap':noise(.07,.035,1800);break;
  case'page':noise(.22,.35,1400,{to:4200,q:.7});break;
  case'phase':noise(.5,.7,200,{to:60,t:'lowpass'});tone(hz(-7),'sawtooth',.25,.01,1.200,{fx:1,lp:500});break;
 }}
};
})();

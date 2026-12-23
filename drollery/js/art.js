/* Drollery: everything drawn. Each figure is a handful of inked shapes in a box about 44 units wide, facing right. */
const ART=(()=>{
const K='#1d1320',CR='#fbf3dd',RED='#d8331f',BLU='#2c5fc9',GRN='#3c8f4f',GLD='#f0b41c',PNK='#f0a493',TAN='#d9a05f',BRN='#8a5230',GRY='#b9b7c4',DK='#4a3550',SK='#f3c9a5';
let c,halo=0,cache={};const P2={};
const path=d=>P2[d]||(P2[d]=new Path2D(d));
const p=(d,f,lw=1.7)=>{const q=path(d);c.lineJoin=c.lineCap='round';if(halo){c.strokeStyle=c.fillStyle=halo;c.lineWidth=(lw||0)+4.2;c.stroke(q);if(f)c.fill(q);return}if(f){c.fillStyle=f;c.fill(q)}if(lw){c.strokeStyle=K;c.lineWidth=lw;c.stroke(q)}};
const ln=(d,col,w=2.4)=>{const q=path(d);c.lineJoin=c.lineCap='round';c.strokeStyle=halo||K;c.lineWidth=w+(halo?6:2.6);c.stroke(q);if(!halo){c.strokeStyle=col;c.lineWidth=w;c.stroke(q)}};
const fine=(d,col=K,w=1.1)=>{if(halo)return;c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;c.stroke(path(d))};
const o=(x,y,r,f,lw=1.7,ry)=>{c.beginPath();c.ellipse(x,y,r,ry||r,0,0,7);if(halo){c.fillStyle=c.strokeStyle=halo;c.lineWidth=(lw||0)+4.2;c.fill();c.stroke();return}if(f){c.fillStyle=f;c.fill()}if(lw){c.strokeStyle=K;c.lineWidth=lw;c.stroke()}};
const eye=(x,y,r=2.6,lx=.8)=>{if(halo)return;o(x,y,r,'#fff',1.1);c.fillStyle=K;c.beginPath();c.arc(x+lx,y,r*.52,0,7);c.fill()};
const dot=(x,y,r,f=K)=>{if(halo)return;c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
/* a small unimpressed medieval face */
const face=(x,y,s=1,m=0)=>{if(halo)return;eye(x-4*s,y-1*s,2.3*s);eye(x+4*s,y-1*s,2.3*s);fine(`M${x-7*s},${y-5*s}q3,-2 ${5*s},0M${x+2*s},${y-5*s}q3,-2 ${5*s},0`);fine(`M${x+.5*s},${y}l${1.5*s},${4*s}l${-2*s},0`);fine(m?`M${x-4*s},${y+8*s}q${4*s},${m*3*s} ${8*s},0`:`M${x-3*s},${y+7.5*s}h${6*s}`,K,1.4)};
const PA={
 fork(){ln('M-19,9L6,-2',TAN,3);ln('M6,-2L21,-9M4,-7Q10,-8 18,-14M9,3Q14,2 23,-3M4,-7L9,3',GRY,2)},
 axe(){ln('M-9,19L4,-15',TAN,3.4);p('M1,-16Q14,-20 19,-9Q13,-9 8,3Q2,0 -3,-4Z',GRY);fine('M17,-10Q12,-8 8,1','#fff',1.6)},
 bow(){fine('M-2,-19L-2,19',K,1.2);ln('M-2,-19Q16,-10 14,0Q16,10 -2,19',BRN,3);ln('M-15,0H17',TAN,1.6);p('M16,-4L23,0L16,4Z',GRY);p('M-18,-4L-11,0L-18,4L-14,0Z',RED,1.1)},
 trump(){ln('M-19,4L4,0',GLD,4);p('M3,-4Q12,-7 20,-15Q24,0 20,14Q12,5 3,4Z',GLD);o(20,-.5,3,'#8a5a10',1.4,13);p('M-12,5l0,9l8,-2l0,-8Z',RED,1.3)},
 frog(){p('M-18,12Q-22,-2 -8,-6Q-6,-17 2,-12Q12,-18 14,-7Q22,-2 17,6Q12,14 -18,12Z',GRN);o(0,-11,4.4,'#e8efb0',1.5);o(11,-10,4.4,'#e8efb0',1.5);dot(1.5,-11,2);dot(12.5,-10,2);fine('M2,3Q11,6 18,0',K,1.5);p('M-17,12q4,-10 10,-6q2,6 -2,8Z','#2f7540',1.3)},
 goose(){p('M-20,5Q-12,-6 2,0Q8,-3 6,-12Q7,-20 14,-18Q19,-16 17,-9Q16,6 8,12Q-8,18 -20,5Z',CR);p('M17,-15L26,-12L17,-9Z','#f08a24',1.3);dot(13,-14,1.5);fine('M-12,5Q-4,10 4,5M-8,8Q-3,12 3,9')},
 bees(){p('M-14,14Q-16,-2 -8,-12Q0,-20 8,-12Q16,-2 14,14Z','#e9b94a');fine('M-14,6Q0,10 14,6M-14,-1Q0,3 14,-1M-11,-8Q0,-4 11,-8');o(0,9,4,K,1);for(const[x,y]of[[16,-13],[-17,-8]]){o(x,y,3.6,'#ffd02b',1.2,2.8);fine(`M${x},${y-2.6}v5`)}},
 candle(){p('M-6,-4H6V16H-6Z',CR);p('M-11,16Q0,21 11,16L9,11H-9Z',GLD);p('M0,-19Q7,-11 3,-5Q0,-3 -3,-5Q-7,-10 0,-19Z','#ff9a1f');p('M0,-13Q3,-9 1,-6H-1Q-3,-9 0,-13Z','#fff3a0',0);fine('M-6,1q3,5 4,0')},
 bomb(){p('M-17,-6L13,-11Q18,-1 13,9L-17,6Q-21,0 -17,-6Z','#6a6475');o(14,-1,4,'#2b2430',1.4,10);o(-7,11,6.5,BRN);fine('M-7,5v12M-13,11h12');fine('M-8,-7v13M3,-9v16')},
 harp(){ln('M-12,15Q-18,-12 -4,-15Q6,-10 14,-16L12,-4Q4,12 -12,15Z',GLD,3);fine('M-9,-11V13M-4,-11V10M1,-10V6M6,-12V1','#fff',1.1);o(14,-16,3,GLD,1.3)},
 bell(){p('M-15,11Q-9,6 -9,-4Q-8,-15 0,-15Q8,-15 9,-4Q9,6 15,11Z',GLD);o(0,13,4,BRN);fine('M-13,8H13M-9,-2H9');p('M-3,-15Q0,-21 3,-15Z',GLD,1.5)},
 eye(){p('M-20,0Q-8,-16 4,-13Q15,-10 20,0Q10,13 -2,13Q-13,11 -20,0Z',CR);o(2,-1,8.5,BLU);dot(3,-1,4);dot(5,-4,1.8,'#fff');fine('M-13,-9l-4,-5M-5,-14l-2,-6M5,-14l2,-6M13,-9l5,-4',K,1.6);fine('M-16,1q5,-2 8,0M-12,6q4,-3 6,-3',RED,1)},
 adder(){ln('M-17,13Q-4,18 -4,8Q-4,-1 -13,-2Q-18,-12 -5,-13Q4,-13 9,-7',GRN,7);p('M6,-13Q16,-17 21,-7Q16,-1 6,-2Z',GRN);dot(13,-10,1.7);ln('M20,-7L26,-8M24,-8l3,-3',RED,1)},
 cat(){p('M-17,14Q-20,-3 -5,-3L-4,-17L3,-12L10,-18L14,-6Q18,4 8,7Q12,14 6,16Z','#8d8798');eye(4,-6,2.6);eye(10.5,-6.5,2.4);fine('M5,0q2,2 3,0q2,2 4,-1');fine('M12,-1l8,-2M12,1l8,1M-14,6h7M-13,1h8');ln('M-16,12Q-24,4 -19,-6','#8d8798',3.4)},
 fish(){p('M-20,-9L-11,-2Q0,-15 17,-4Q21,0 17,4Q2,14 -11,4L-20,10Q-16,0 -20,-9Z','#7fb3d9');eye(11,-3,2.8);fine('M4,-7Q8,0 4,6M-2,-7q3,3 0,6M-2,0q3,3 0,6M-8,-4q3,3 0,6');ln('M-3,9L-5,18H0M5,8L5,18H10',PNK,2.2)},
 drake(){p('M-19,12Q-18,-8 -4,-10Q-2,-18 4,-13Q14,-16 22,-6L20,-1L10,0Q6,14 -19,12Z',GRN);p('M-12,-6L-15,-18L-3,-11Z',RED,1.4);eye(5,-8,2.6);fine('M12,-4l3,2l3,-3',K,1.4);p('M20,-3Q27,-7 25,0Q28,4 20,2Z','#ff8a1f',1.2)},
 hedge(){p('M-19,9L-21,2L-15,2L-17,-7L-10,-5L-9,-14L-3,-9L2,-16L5,-8L12,-11L11,-3Q21,0 22,6Q10,13 -19,9Z',BRN);p('M8,9Q8,-2 14,-1Q21,1 22,6Q16,10 8,9Z','#eec79a',1.4);dot(22,5.5,1.9);dot(15,2,1.6);fine('M-12,4l-2,-4M-5,2l-2,-5M2,1l-1,-5')},
 owl(){p('M-13,14Q-17,-4 -12,-17L-5,-12H5L12,-17Q17,-4 13,14Q0,20 -13,14Z',TAN);o(-5.5,-5,5.4,CR,1.4);o(5.5,-5,5.4,CR,1.4);dot(-5,-5,2.4);dot(6,-5,2.4);p('M-2,-2L2,-2L0,4Z','#f08a24',1.1);fine('M-7,8q2,3 4,0q2,3 4,0q2,3 4,0')},
 skull(){p('M-14,-2Q-14,-17 1,-17Q16,-16 15,-1Q15,5 10,7L9,15H-7L-8,7Q-14,5 -14,-2Z',CR);dot(-4,-2,4.2);dot(7,-2,4.2);p('M1.5,3l2.5,4h-4.4Z',K,0);fine('M-4,10v5M0,10v5M4,10v5')},
 psalt(){p('M-18,-10Q-8,-16 0,-9Q8,-16 18,-10V12Q8,7 0,13Q-8,7 -18,12Z',CR);fine('M0,-9V13');fine('M-14,-5h9M-14,0h9M-14,5h7M5,0h9M5,5h8','#7a6a6a');if(!halo){c.fillStyle=RED;c.fillRect(5,-8,5,5)}p('M-18,12Q-8,7 0,13Q8,7 18,12L18,15Q8,11 0,16Q-8,11 -18,15Z',BLU,1.3)},
 barrel(){p('M-16,-10Q0,-17 16,-10Q20,0 16,10Q0,17 -16,10Q-20,0 -16,-10Z',TAN);fine('M-17,-4H18M-17,4H18');fine('M-9,-13Q-12,0 -9,13M9,-13Q12,0 9,13',K,2.6);dot(0,0,2.2)},
 hand(){p('M-20,-6L-10,-7Q-4,-13 2,-8L20,-9Q24,-6 20,-4L6,-3Q10,-1 8,2Q10,5 6,7Q6,11 0,11L-10,10L-20,11Z',SK);p('M-22,-8H-15V13H-22Z',RED,1.5);fine('M6,-3H-1M8,2H1M6,7H0')},
 inkh(){p('M-8,-15H12L4,17Q1,20 -1,17Z','#c9a77a');o(2,-15,10,K,1.5,3.2);ln('M4,-16L17,-24',CR,3);fine('M-5,-5H8M-3,4H6');p('M-12,12q4,-6 5,1q0,4 -3,4q-3,0 -2,-5Z',K,0)},
 wheel(){o(0,0,17,TAN,2);o(0,0,12,'#6b4a35',1.4);fine('M0,-17V17M-17,0H17M-12,-12L12,12M12,-12L-12,12',TAN,3);o(0,0,4.5,GLD);dot(0,-17,2.4,RED);dot(0,17,2.4,BLU)},
 egg(){p('M0,-17Q13,-10 13,4Q12,16 0,16Q-12,16 -13,4Q-13,-10 0,-17Z',CR);fine('M-12,-1l5,4l4,-5l5,5l4,-5l6,4',K,1.4);dot(-3,8,1.8);dot(4,8,1.8)},
 pot(){p('M-16,-5H16Q20,14 0,16Q-20,14 -16,-5Z','#4b4454');o(0,-6,16,'#6fbf4a',1.7,4.5);o(-5,-11,3.2,'#a5e07b',1.2);o(5,-13,2.2,'#a5e07b',1.2);fine('M-12,15l-2,5M12,15l2,5',K,2.2)},
 boar(){p('M-20,11Q-22,-9 -5,-11Q2,-18 6,-10Q20,-9 22,2Q21,8 12,9Q6,14 -20,11Z',BRN);p('M12,4Q18,-2 15,-8Q21,-3 18,6Z',CR,1.3);o(20,1,2.6,PNK,1.3,4);eye(8,-4,2.2);fine('M-18,-6l-4,-4M-12,-10l-2,-5M-5,-12l-1,-5',K,1.8)},
 moth(){p('M0,-4Q-10,-20 -20,-9Q-20,2 -4,4Q-16,8 -11,16Q-4,16 0,6Q4,16 11,16Q16,8 4,4Q20,2 20,-9Q10,-20 0,-4Z','#e5d3a8');o(-12,-5,3.4,RED,1.2);o(12,-5,3.4,RED,1.2);p('M-2,-6Q0,-9 2,-6L2,9Q0,13 -2,9Z',BRN,1.2);fine('M-1,-8q-3,-6 -7,-7M1,-8q3,-6 7,-7')},
 bolt(){p('M-17,2Q-22,-8 -11,-10Q-8,-19 2,-15Q12,-19 14,-9Q23,-6 18,2Z','#cfd8ee');p('M0,2L-6,11H0L-3,21L10,8H4L8,2Z',GLD,1.4);face(1,-7,.65)},
 scythe(){ln('M-12,20L8,-15',TAN,3);p('M9,-17Q-10,-20 -20,-2Q-8,-11 7,-10Z',GRY);fine('M-18,-4Q-8,-13 6,-12','#fff',1.2)},
 sun(){let s='';for(let i=0;i<12;i++){const a=i/12*6.283,b=a+.26;s+=(i?'L':'M')+(Math.cos(a)*21).toFixed(1)+','+(Math.sin(a)*21).toFixed(1)+'L'+(Math.cos(b)*13).toFixed(1)+','+(Math.sin(b)*13).toFixed(1)}p(s+'Z',GLD);o(0,0,12.5,'#ffd75a');face(0,-1,1)},
 horn(){p('M16,-15Q20,10 -4,15Q-18,16 -20,9Q-4,10 2,-9Z',CR);o(9,-12,8,BRN,1.6,3.4);fine('M2,-3q8,3 14,1M-3,7q8,3 12,3');fine('M3,-6q7,3 13,1',GLD,2.4)},
 lungs(){p('M-18,0Q-16,-14 0,-9Q16,-14 18,0Q14,12 0,8Q-14,12 -18,0Z',TAN);fine('M-9,-10Q-5,0 -9,9M0,-9V8M9,-10Q5,0 9,9',K,1.6);ln('M17,0H25',GRY,3);p('M-22,-4L-16,-2V3L-22,5Z',BRN,1.3)},
 gburn(){pot(RED)},gpois(){pot(GRN)},gchill(){pot(BLU)},ggold(){pot(GLD)},
 mirror(){ln('M-9,19L-2,7',GLD,4);o(3,-5,14,GLD);o(3,-5,10.5,'#bfe2f2',1.3);fine('M-3,-5L4,-12M0,0L10,-10','#fff',2)},
 cock(){fine('M0,20V4',K,3);p('M-18,-3Q-14,-14 -8,-6Q-2,0 5,-7Q4,-18 11,-15L19,-11L13,-8Q13,6 0,6Q-12,7 -18,-3Z',GLD);p('M7,-15Q8,-21 11,-18Q14,-21 13,-15Z',RED,1.2);dot(11,-11,1.4);ln('M-15,12H17M13,8l5,4l-5,4',GRY,1.8)},
 knot(){ln('M-12,-12Q16,-12 12,12Q-16,12 -12,-12',GLD,3.4);ln('M12,-12Q-16,-12 -12,12Q16,12 12,-12',BLU,3.4);ln('M-12,-12Q0,-12 7,-6',GLD,3.4);ln('M12,12Q0,12 -7,6',GLD,3.4)},
 ouro(){ln('M8,-13A15,15 0 1,1 -3,-15',GRN,6.5);p('M-5,-21Q8,-22 12,-13Q4,-9 -5,-11Z',GRN);dot(3,-17,1.6);fine('M-13,4l5,-2M-5,13l3,-4M9,11l-3,-5M14,0l-5,-1')},
 jest(){p('M-12,6Q-22,-2 -18,-15Q-8,-12 -3,-4Q0,-18 10,-19Q12,-8 8,-2Q16,-8 21,-1Q18,7 10,7Z',RED);p('M-3,-4Q0,-18 10,-19Q12,-8 8,-2Q4,6 -2,6Z',GLD,1.5);o(-18,-15,2.6,GLD,1.2);o(10,-19,2.6,GLD,1.2);o(21,-1,2.6,GLD,1.2);p('M-10,6H10Q10,17 0,18Q-10,17 -10,6Z',SK);dot(-4,10,1.4);dot(4,10,1.4);fine('M-5,14q5,3 10,0')},
 rope(){ln('M0,-22V8',TAN,4);fine('M-2,-16l4,3M-2,-9l4,3M-2,-2l4,3');p('M-5,6Q0,2 5,6L7,18Q0,22 -7,18Z',RED);fine('M-3,12v7M1,12v8')},
 heart2(){p('M0,17Q-20,3 -17,-8Q-12,-18 0,-9Q12,-18 17,-8Q20,3 0,17Z',RED);fine('M-11,-9q-3,4 0,8','#ffb7a5',2.4);ln('M2,-10Q4,-18 11,-19',BLU,2.6)},
 crown(){p('M-17,11L-19,-9L-9,0L0,-15L9,0L19,-9L17,11Q0,16 -17,11Z',GLD);dot(0,7,3,RED);dot(-9,6,2.4,BLU);dot(9,6,2.4,GRN);o(0,-15,2.4,CR,1.2);o(-19,-9,2.2,CR,1.2);o(19,-9,2.2,CR,1.2)},
 drum(){p('M-14,-8V9Q0,17 14,9V-8Z',RED);o(0,-8,14,CR,1.7,5);fine('M-14,-5L-7,11L0,-3L7,11L14,-5',GLD,1.8);ln('M2,-10L16,-20',TAN,2.2);o(2,-10,2,BRN,1)},
 tree(){ln('M0,19V-2M0,8L-9,0M0,5L10,-2',BRN,4);o(0,-9,10,GRN);o(-11,-3,7,GRN);o(11,-4,7,GRN);for(const[x,y]of[[-11,-4],[-1,-12],[5,-5],[11,-3]])o(x,y,2.4,RED,1)},
 ladder(){ln('M-9,19L-5,-20M9,19L5,-20',TAN,2.8);ln('M-8,11H8M-7,3H7M-6,-5H6M-6,-13H6',TAN,2)},
 shield(){p('M-13,-15Q0,-20 13,-15Q16,6 0,20Q-16,6 -13,-15Z',BLU);p('M-4,-18H4V17L0,20L-4,17Z',CR,1.2);p('M-13,-6H14V1H-13Z',CR,1.2);p('M-5,-1Q-5,-8 2,-7Q7,-5 5,0Z',TAN,1.2)},
 shell(){p('M-17,13Q-22,-6 -6,-15Q14,-20 18,-2Q19,10 10,13Z',TAN);fine('M12,10Q16,-8 2,-11Q-11,-11 -10,1Q-8,10 1,7Q8,3 3,-3Q-2,-5 -3,1',K,2)},
 gob(){p('M-18,-5Q-14,-17 0,-15Q16,-17 19,-4Q22,12 4,15Q-18,16 -18,-5Z',RED);p('M-13,-4Q-8,-10 0,-9Q11,-11 14,-3Q15,9 3,10Q-12,11 -13,-4Z','#3a0f16',1.3);p('M-11,-7l4,7l4,-8l4,7l4,-7l4,7l3,-6Q4,-13 -11,-7Z',CR,1.1);p('M-9,8l3,-5l3,6l4,-6l4,6l4,-6l2,3Q4,12 -9,8Z',CR,1.1)},
 moon(){p('M6,-18Q-16,-14 -14,4Q-11,20 8,17Q-3,10 -2,4L-7,1L-1,-2Q-2,-12 6,-18Z','#e7ecf7');eye(-5,-4,2.2);fine('M-6,8q3,-1 5,1');fine('M-11,-6q2,-4 5,-6')},
 vult(){p('M-19,12Q-18,-8 0,-5Q4,-16 12,-15Q18,-14 17,-8L23,-3L14,-5Q12,12 -19,12Z',DK);p('M-1,-6Q4,-17 12,-15Q18,-14 17,-8L23,-3L13,-5Q7,-4 5,0Z',PNK,1.4);dot(13,-10,1.6);fine('M-14,8q4,-5 8,0M-6,9q4,-6 9,-1','#8a7a94',1.4)},
 holly(){p('M0,-19L5,-9L16,-14L11,-3L20,4L9,6L11,17L1,11L-9,18L-8,7L-20,5L-11,-3L-16,-13L-5,-9Z',GRN);o(-3,0,3.2,RED,1.2);o(4,-2,3.2,RED,1.2);o(1,4,3.2,RED,1.2)},
 mandr(){p('M0,-8Q9,-8 8,2Q15,4 12,12Q7,9 5,10L7,20L0,13L-7,20L-5,10Q-9,9 -13,12Q-14,3 -8,2Q-9,-8 0,-8Z',TAN);p('M0,-8Q-14,-10 -13,-19Q-4,-17 0,-8Q1,-20 6,-21Q9,-14 0,-8Q10,-13 16,-9Q11,-4 0,-8Z',GRN,1.4);dot(-3,-1,1.5);dot(3,-1,1.5);o(0,4,2,K,0,2.6)},
 leech(){ln('M-16,11Q-18,-8 -4,-4Q6,0 8,-12',DK,11);o(8,-13,7,'#6d3a52');o(9,-14,3.4,RED,1.3);fine('M-19,2l8,-2M-13,-7l3,6M-5,-9l-1,9M2,-7l-4,7','#8f6e96',1.2)},
 mimic(){p('M-13,15Q-15,0 -6,-2Q-14,-5 -12,-10Q-10,-19 2,-18Q14,-17 13,-6Q11,0 7,0Q15,4 13,15Z',BRN);p('M-7,-7Q-7,-13 1,-13Q10,-13 9,-5Q7,1 1,1Q-6,1 -7,-7Z','#eec79a',1.3);dot(-2,-8,1.7);dot(5,-8,1.7);fine('M-2,-2q3,2 6,0');o(-12,-9,3,'#eec79a',1.3);p('M2,5h13v9h-13Z',CR,1.3);fine('M5,8h7M5,11h5')},
 phyl(){p('M-9,19V2H9V19Z',GLD);p('M-5,2Q-5,-15 0,-16Q5,-15 5,2Z',SK);fine('M-3,-6h6M-3,-3h6');p('M-3,-16Q0,-18 3,-16L2,-11H-2Z',CR,1);dot(0,10,3.4,RED);fine('M-9,6H9M-9,15H9');fine('M-12,-12l-6,-4M12,-12l6,-4M-13,-4h-7M13,-4h7',GLD,1.8)},
 wings(){p('M-2,12Q-20,10 -21,-6Q-21,-17 -13,-18Q-10,-6 -1,0Z',CR);p('M2,12Q20,10 21,-6Q21,-17 13,-18Q10,-6 1,0Z',CR);fine('M-18,-7Q-12,2 -4,6M-17,1Q-11,7 -4,9M18,-7Q12,2 4,6M17,1Q11,7 4,9',BLU,1.6);fine('M-16,-13Q-11,-3 -3,3M16,-13Q11,-3 3,3',RED,1.6)},
 legs(){ln('M-9,-8Q-16,2 -10,8L-12,17H-5M9,-8Q4,2 10,8L8,17H16',PNK,4);p('M-14,-14H14V-5Q0,1 -14,-5Z',RED);fine('M-14,-9H14',GLD,2)},
 belly(){o(0,1,18,SK,1.8,16);dot(2,6,2);fine('M-10,-7Q-4,-13 4,-12','#fff',2.4);fine('M-11,12Q0,17 11,11');fine('M-6,-2q-3,3 -1,6')},
 magpie(){p('M-22,8L-6,1Q-4,-9 4,-13Q13,-16 15,-9L23,-7L15,-4Q14,9 0,11Q-8,12 -22,8Z',K);p('M-4,4Q0,-3 9,-2Q10,8 0,10Z',CR,1.2);dot(11,-9,1.7,'#fff');o(24,-7,2.8,GLD,1.2)},
 worm(){ln('M-19,11Q-13,2 -6,9Q1,15 5,6Q7,-2 10,-8',PNK,8);o(11,-10,7,PNK);ln('M6,-11H18',GRY,.8);o(9,-11,2.8,'#fff',1.2);o(15,-11,2.8,'#fff',1.2);dot(9.5,-11,1.1);dot(15.5,-11,1.1);fine('M-13,3l1,6M-5,7l-2,6M3,5l4,4')},
 purse(){p('M-8,-8Q-20,3 -15,13Q0,20 15,13Q20,3 8,-8Z',BRN);p('M-10,-8Q0,-12 10,-8L12,-16Q6,-13 0,-17Q-6,-13 -12,-16Z',BRN);fine('M-9,-8Q0,-5 9,-8',GLD,2.4);o(0,5,5,GLD,1.3);fine('M0,2v6')},
 mitre(){p('M-13,13L-15,-3Q-10,-16 0,-21Q10,-16 15,-3L13,13Q0,17 -13,13Z',CR);p('M-3,-18H3V14H-3Z',GLD,1.1);p('M-14,6H14L13,13Q0,17 -13,13Z',GLD,1.1);dot(-8,1,2,RED);dot(8,1,2,RED);p('M-14,-2L-18,-12L-9,-10Z',CR,1.4);p('M14,-2L18,-12L9,-10Z',CR,1.4)},
 bladder(){o(0,3,15,PNK,1.8,14);ln('M0,-10Q2,-16 -3,-20',PNK,3);fine('M-9,-2Q-6,-8 0,-8','#fff',2.2);fine('M6,10Q10,6 10,1',RED,1.1);p('M-5,-12H5V-8H-5Z',TAN,1.2)}
};
function pot(col){p('M-13,-3H13Q17,16 0,17Q-17,16 -13,-3Z',CR);o(0,-4,13,col,1.7,5);fine('M-13,5Q0,9 13,5',col,2.4);ln('M3,-5L14,-21',TAN,2.4);p('M1,-3L4,-9L7,-7L4,-2Z',col,1.2)}
/* faces for the heart */
const HE={
 gry(){o(0,0,19,SK,1.9,18);p('M-19,-4Q-16,-21 0,-20Q17,-21 19,-4Q10,-12 0,-11Q-10,-12 -19,-4Z',RED);face(3,0,1.25,1)},
 hare(){p('M-10,-12Q-17,-36 -8,-35Q-2,-30 -2,-14Z',CR);p('M3,-14Q4,-36 12,-34Q17,-28 10,-12Z',CR);fine('M-8,-30Q-6,-22 -5,-16M10,-29Q8,-22 7,-16',PNK,2.4);o(0,0,17,CR,1.9,16);eye(-2,-3,3.2,1.2);eye(9,-3,3.2,1.2);p('M5,3l5,0l-2.5,3Z',PNK,1);p('M4,9h7v5h-7Z','#fff',1.1);fine('M7.5,9v5M7.5,6v3');fine('M-6,-8l6,2M13,-8l-5,2',K,1.8)},
 snail(){ln('M-3,-12L-7,-25M7,-12L11,-25',TAN,3);o(-7,-26,3.2,CR,1.4);o(11,-26,3.2,CR,1.4);dot(-6,-26,1.4);dot(12,-26,1.4);o(0,0,18,'#d9c27e',1.9,16);p('M-18,-2Q-15,-17 0,-17Q15,-17 18,-2L12,-2Q0,-7 -12,-2Z',GRY);fine('M-14,-6H14');fine('M-4,8Q4,11 12,6',K,1.6);dot(2,2,1.3);dot(9,2,1.3)},
 twin(){o(-9,1,13,SK,1.9,15);o(10,-1,13,SK,1.9,15);for(const x of[-9,10]){p(`M${x-13},-3Q${x-11},-17 ${x},-17Q${x+11},-17 ${x+13},-3Q${x},-13 ${x-13},-3Z`,BRN,1.4)}eye(-13,0,2.2,-.8);eye(-6,0,2.2,-.8);eye(7,-2,2.2);eye(14,-2,2.2);fine('M-13,8h7M7,6q4,4 8,0',K,1.4)},
 bone(){p('M-17,-2Q-17,-20 1,-20Q19,-19 18,0Q18,7 12,9L11,18H-8L-9,9Q-17,7 -17,-2Z',CR,1.9);dot(-4,-2,5);dot(9,-2,5);dot(-3,-2,1.6,RED);dot(10,-2,1.6,RED);p('M2,4l3,4.5h-5.2Z',K,0);fine('M-5,12v6M0,12v6M5,12v6');fine('M-12,-12q4,-5 9,-5',K,1.2)},
 pig(){p('M-15,-10L-19,-22L-6,-16Z',PNK);p('M14,-11L18,-23L6,-16Z',PNK);o(0,0,18,PNK,1.9,17);o(6,4,8,'#e58a80',1.6,6);dot(3.5,4,1.6);dot(8.5,4,1.6);eye(-4,-6,2.6);eye(9,-6,2.6);p('M-16,-9Q0,-19 16,-9L13,-13Q0,-24 -13,-13Z',CR,1.5);fine('M1,13q5,2 9,-1',K,1.5)}
};
/* creatures: f = walk phase -1..1 */
const legs2=(f,x1,x2,y,col,w=3)=>ln(`M${x1},${y}L${x1+f*5},${y+11}h4M${x2},${y}L${x2-f*5},${y+11}h4`,col,w);
const MO={
 hare(f){legs2(f,-5,4,9,CR,3.4);p('M-15,9Q-16,-5 -2,-5Q10,-6 10,6Q6,14 -15,9Z',CR);p('M4,-13Q-4,-30 2,-31Q9,-27 9,-14Z',CR,1.5);p('M10,-14Q12,-32 18,-29Q20,-22 15,-12Z',CR,1.5);o(10,-9,8,CR);dot(13,-10,1.9,RED);fine('M9,-14l5,2',K,1.6);p('M14,-4h4v4h-4Z','#fff',1);ln('M6,4L19,-4',TAN,2);p('M16,-12Q24,-11 23,-2L17,-3Z',GRY,1.3)},
 fishy(f){legs2(f,-4,4,6,PNK,3);PA.fish()},
 snailk(f){p('M-24,14Q-22,7 -6,8L12,6Q14,-4 20,-5Q26,-4 24,4Q22,14 14,15Z','#d9c27e');ln('M19,-5L17,-14M23,-4L26,-13','#d9c27e',1.6);dot(17,-14,1.8);dot(26,-13,1.8);o(-5,0,14,TAN,1.9);fine('M6,6Q9,-9 -5,-9Q-15,-7 -13,2Q-10,9 -3,6Q3,1 -3,-3',K,1.8);p('M-11,-13V-24Q-5,-30 1,-24V-13Z',GRY);fine('M-8,-21H0',K,2);ln('M2,-15L27,-24',BRN,1.8)},
 ape(f){legs2(f,-4,4,9,BRN,3.4);p('M-11,11Q-13,-3 -1,-4Q11,-4 9,11Z',BRN);o(3,-10,9,BRN);o(6,-9,5.6,'#eec79a',1.3);dot(5,-11,1.3);dot(9,-11,1.3);fine('M5,-6h5');ln('M13,-12Q22,-2 13,10',GLD,2);fine('M13,-12V10');ln('M-9,9Q-20,8 -18,-4',BRN,2.6)},
 trum(f){legs2(f,-4,5,8,BLU,3.4);p('M-10,10L-8,-7H8L11,10Z',RED);fine('M-9,2H10',GLD,2);o(0,-13,7.5,SK);p('M-9,-14Q-6,-25 3,-22Q12,-25 9,-14Q0,-19 -9,-14Z',GRN,1.4);dot(3,-13,1.3);dot(-2,-13,1.3);ln('M5,-9L16,-7',GLD,2.6);p('M15,-9L25,-15V0L15,-4Z',GLD,1.5);o(5,-9,3,SK,1)},
 goosey(f){legs2(f,-3,2,7,'#f08a24',2);PA.goose()},
 frogg(){PA.frog()},
 skel(f,e){if(e&&e.down){p('M-14,8Q-10,2 -4,6Q0,0 5,6Q12,3 14,9Q0,15 -14,8Z',CR);o(2,0,7,CR);dot(0,0,1.8);dot(5,0,1.8);return}legs2(f,-3,3,8,CR,2);ln('M0,-6V8M-7,-3H7M-6,1H6M-5,5H5',CR,1.6);ln(`M-7,-3L-14,${4-f*6}M7,-3L14,${-8+f*5}`,CR,2);o(1,-13,8,CR);dot(-1.5,-13,2.1);dot(5,-13,2.1);fine('M-1,-8h5')},
 dogk(f){legs2(f,-11,7,8,TAN,3.4);p('M-18,9Q-20,-4 -4,-6L12,-5Q16,8 6,10Z',GRY);fine('M-12,-4V9M-4,-6V10M4,-5V10');p('M6,-4Q4,-18 14,-18Q21,-17 22,-10L27,-7Q26,-1 18,-2Q12,2 6,-4Z',TAN);p('M8,-16Q2,-12 5,-4Q10,-7 11,-14Z',BRN,1.4);dot(17,-12,1.7);dot(27,-7,1.8);ln('M-18,0L-25,-9',TAN,2.6)},
 owly(f){fine(`M-4,15l${f*2},5M4,15l${-f*2},5`,K,2);PA.owl()},
 catb(f){legs2(f,-4,4,10,GRY,3);p('M-13,12L-9,-5H9L13,12Z',RED);p('M-2,-5H2V12H-2Z',GLD,1.1);o(0,-10,8.5,'#a5a0b2');p('M-8,-13L-9,-21L-3,-17Z','#a5a0b2',1.3);p('M8,-13L9,-21L3,-17Z','#a5a0b2',1.3);p('M-5,-17Q-4,-28 0,-30Q4,-28 5,-17Z',CR,1.5);fine('M0,-28V-18M-5,-20H5',GLD,1.8);eye(-3,-11,2);eye(4,-11,2);fine('M-1,-6q1.500,1.500 3,0');ln('M14,14V-14Q14,-21 20,-19Q22,-13 17,-12',GLD,2)},
 pigp(f){legs2(f,-5,5,9,PNK,3.4);o(0,1,14,PNK,1.8,12);p('M-12,2Q-18,-8 -6,-10Q8,-12 9,-2Q4,8 -12,2Z',GRN);ln('M-9,-8L-16,-22M-4,-10L-7,-25',BRN,2.2);ln('M7,-2L17,9',BRN,2.4);o(9,-12,8.5,PNK);o(16,-11,3.4,'#e58a80',1.3,4);dot(9,-14,1.5);p('M3,-18L1,-25L9,-20Z',PNK,1.4)},
 hogg(f,e){if(e&&e.s===1){o(0,0,16,BRN);for(let i=0;i<10;i++){const a=i/10*6.283;ln(`M${(Math.cos(a)*13).toFixed(1)},${(Math.sin(a)*13).toFixed(1)}L${(Math.cos(a)*21).toFixed(1)},${(Math.sin(a)*21).toFixed(1)}`,BRN,2)}return}legs2(f,-7,8,4,'#eec79a',2.4);PA.hedge()},
 fox(f){legs2(f,-4,4,10,TAN,3);p('M-11,13L-8,-5H8L12,13Z',BRN);fine('M-9,5H10',CR,1.8);p('M-8,-6Q-12,-18 0,-19Q8,-19 10,-13L20,-8Q12,-2 -8,-6Z','#e0702a');p('M-6,-16L-7,-26L2,-19Z','#e0702a',1.4);p('M10,-13L20,-8Q14,-5 8,-6Z',CR,1.1);dot(20,-8,1.8);dot(7,-13,1.6);ln('M9,0L17,4',BRN,3);p('M15,-4H19V7H15Z',CR,1.2);p('M17,-12Q20,-7 17,-5Q14,-7 17,-12Z','#ff9a1f',1.1)},
 blem(f){legs2(f,-8,7,14,SK,5);p('M-19,-12Q0,-20 19,-12Q24,8 10,17H-10Q-24,8 -19,-12Z',SK,2);ln(`M-19,-8L-27,${4+f*3}M19,-8L28,${-4-f*3}`,SK,5);face(1,-3,1.8,-1);ln('M28,-22V12',TAN,3);o(28,-24,6,BRN,1.7,8);fine('M24,-26l-4,-2M32,-26l4,-2M28,-32v-4',K,1.8)},
 blot(f){p('M-18,4Q-25,-5 -13,-9Q-14,-21 -2,-16Q8,-24 12,-11Q25,-10 19,2Q26,14 10,13Q2,22 -6,14Q-20,17 -18,4Z',K,1.5);eye(-4,-3,4.2,1);eye(7,-4,4.2,1);fine('M-5,6q6,5 12,0',CR,1.6)},
 blotl(){p('M0,-15Q12,-2 10,4Q6,11 0,10Q-10,10 -10,3Q-10,-3 0,-15Z',K,1.4);eye(-2,2,2.8);eye(5,2,2.8)},
 wyrm(f){p('M-6,-4Q-24,-30 -30,-12Q-26,-12 -23,-5Q-16,-6 -8,4Z',RED,1.7);legs2(f,-4,5,9,GRN,3.4);ln('M-10,6Q-26,12 -24,-2',GRN,4);p('M-14,7Q-12,-8 4,-5Q6,-14 4,-20Q10,-28 18,-22L28,-17L25,-12L16,-12Q18,10 2,12Q-10,13 -14,7Z',GRN,1.8);p('M4,-3Q12,0 9,10Q2,13 0,10Z','#e8efb0',1.2);eye(14,-19,2.4);fine('M19,-14l2,2l2,-2l2,1');fine('M-27,-12Q-18,-10 -10,0M-25,-18Q-16,-14 -8,-3')},
 seg(){o(0,0,20,PNK,2);fine('M-8,-17Q-3,0 -8,17M6,-18Q11,0 6,18','#c9705f',2);fine('M-12,-10Q-8,-15 -2,-16','#fff',2.4)}
};
const BO={
 snail(f,e){const sp=e&&(e.s===4||e.s===3);if(!sp){p('M-31,17Q-28,8 -8,9L15,7Q16,-8 24,-9Q32,-8 30,4Q28,17 18,18Z','#d9c27e',1.6);ln('M22,-9L19,-21M27,-8L32,-20','#d9c27e',2);o(19,-22,2.6,CR,1.2);o(32,-21,2.6,CR,1.2);dot(19.600,-22,1.2);dot(32.600,-21,1.2);fine('M22,6Q27,8 30,4',K,1.3);fine('M22,-3l3,1.500M29,-3l-2,1.500',K,1.3)}
  o(-6,-1,19,TAN,1.8);fine('M9,9Q16,-13 -5,-15Q-22,-14 -20,2Q-16,14 -4,11Q6,7 4,-3Q0,-10 -9,-7Q-13,0 -6,3Q-1,2 -3,-2',K,1.7);fine('M-19,-8Q-12,-15 -2,-14',GLD,1.8);
  if(!sp){p('M-15,-18Q-14,-27 -6,-27Q2,-27 2,-18Z',GRY,1.4);p('M-11,-27V-35Q-6,-39 -1,-35V-27Z',GRY,1.4);fine('M-9,-32H-1',K,1.5);p('M-6,-38Q-14,-46 -19,-38Q-12,-38 -6,-37Z',RED,1.1);ln('M2,-22L34,-31',BRN,1.600);p('M34,-34L41,-33L34,-28Z',GRY,1)}},
 king(f){legs2(f,-7,6,15,CR,5);p('M-17,17Q-19,-5 -2,-7Q17,-7 16,17Q0,23 -17,17Z',RED);p('M-6,-6Q0,4 6,-6L5,19H-5Z',CR,1.2);fine('M-3,3h1M2,8h1M-2,13h1',K,2);p('M-6,-20Q-15,-44 -7,-44Q0,-38 0,-21Z',CR,1.5);p('M3,-21Q4,-45 12,-42Q15,-34 9,-19Z',CR,1.5);o(2,-14,11,CR,1.7,10);p('M-8,-21L-10,-31L-3,-26L2,-33L7,-26L14,-31L12,-21Z',GLD,1.4);eye(1,-15,2.600,1);eye(9,-15,2.600,1);fine('M-3,-19l5,2M13,-19l-4,2',K,1.6);p('M3,-8h6v4h-6Z','#fff',1);ln('M16,12L24,-26',TAN,2.400);p('M22,-28Q37,-31 36,-13Q29,-17 21,-15Z',GRY,1.5);ln('M-15,0L-23,7',CR,4)},
 worm(){o(0,0,22,PNK,2);o(4,-5,7.5,'#fff',1.800);o(16,-5,6,'#fff',1.800);fine('M11,-6H10M-4,-6L-18,-10',K,2);dot(6,-4,2.600);dot(17,-4,2.400);p('M4,7Q12,3 20,7Q18,18 11,17Q5,16 4,7Z','#3a0f16',1.400);p('M6,7l3,4l3,-4l3,4l3,-4Z',CR,1);p('M-12,-18Q-2,-30 10,-19L8,-15Q-2,-22 -10,-14Z',RED,1.500)},
 hand(f,e){ln('M6,14L34,-32',CR,3);p('M34,-32Q46,-46 44,-60Q30,-52 27,-34Z',CR,1.6);fine('M33,-34Q40,-46 43,-57');p('M6,14L2,22L9,17Z',K,1);p('M-50,-34L-22,-22Q-10,-30 2,-22Q14,-20 20,-10Q22,-5 18,-5L8,-9L12,4Q13,10 8,11Q4,11 3,6L-2,-3Q4,10 0,13Q-5,15 -8,9L-13,-1Q-9,8 -13,10Q-18,11 -20,5L-28,-4L-54,-16Z',SK,1.9);p('M-58,-42L-38,-34L-44,-8L-62,-16Z',BLU,1.800);fine('M-42,-35L-48,-10',GLD,2.400);fine('M8,-9L-4,-13M-2,-3L-8,-10M-13,-1L-17,-7');fine('M8,2l4,1M-4,8l4,0',K,1)}
};
const SH={
 axe(){c.scale(.8,.8);PA.axe()},arrow(){ln('M-16,0H8',TAN,1.6);p('M7,-4L16,0L7,4Z',GRY,1.2);p('M-18,-4L-11,0L-18,4Z',RED,1)},goose(){c.scale(.8,.8);PA.goose()},
 bee(){o(0,0,5.5,'#ffd02b',1.3,4);fine('M-1,-4v8M2,-3.500v7',K,1.5);o(-1,-5,3,'#fff',1,2.2)},note(){o(-3,4,4.600,K,0,3.600);ln('M1,4V-10L8,-7',GLD,1.600)},spit(){o(0,0,6,'#8fe06a',1.3,4.600);dot(2,-1,1.6,'#fff')},
 drop(){p('M9,0Q0,-6 -8,0Q0,6 9,0Z','#8cc8ff',1.2)},quill(){ln('M-10,0H10',CR,1.6)},moth(){c.scale(.6,.6);PA.moth()},ray(){p('M12,0L-9,-5L-4,0L-9,5Z','#ffc02e',1.300)},barrel(){PA.barrel()},wheel(){PA.wheel()},skull(){c.scale(.8,.8);PA.skull()},
 seed(){o(0,0,7,RED,1.600);dot(-2,-2,2,'#ffd9c9')},feather(){p('M11,0Q0,-7 -11,0Q0,7 11,0Z','#c99a5a',1.300);fine('M-13,0H9')},letter(){},harerun(){c.scale(.95,.95);MO.hare(Math.sin(performance.now()*.02))},earrow(){ln('M-16,0H8',RED,1.800);p('M7,-5L17,0L7,5Z',CR,1.300)},enote(){o(0,0,7.5,'#b04be0',1.600,6);ln('M5,0V-13L11,-9','#b04be0',1.600)},coin(){o(0,0,5.500,GLD,1.500);dot(-1.500,-1.500,1.600,'#fff3b0')},coin5(){o(0,0,9,GLD,1.700);fine('M-4,0H4M0,-4V4',K,1.600)},egg(){PA.egg()},ball(){o(0,0,8,'#2b2430',1.500);dot(-3,-3,2,'#fff')}
};
let DPR=2;
/* cached sprite. set: PA HE MO BO SH. z: pixels per unit */
function spr(set,id,z,v=0,st=''){
 const k=set+id+'|'+z+'|'+v+st;let s=cache[k];if(s)return s;
 const tbl={PA,HE,MO,BO,SH}[set],R=set==='BO'?70:set==='HE'?44:set==='SH'?28:set==='PA'?34:40,n=Math.ceil(R*2*z);
 const cv=document.createElement('canvas');cv.width=cv.height=n;const old=c;c=cv.getContext('2d');
 const fr=h=>{halo=h;c.save();c.translate(n/2,n/2);c.scale(z,z);tbl[id]&&tbl[id](v,st==='d'?{down:1}:st==='s'?{s:1}:st==='4'?{s:4}:null);c.restore();halo=0};
 if(st!=='n')fr(CR);fr(0);
 if(st==='w'||st==='f'){c.globalCompositeOperation='source-atop';c.fillStyle=st==='w'?'rgba(255,255,255,.82)':'rgba(90,160,255,.62)';c.fillRect(0,0,n,n)}
 c=old;s={cv,R,n};cache[k]=s;return s;
}
const put=(g,s,x,y,w=1,h=w,rot=0,a=1)=>{g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(w,h);if(a<1)g.globalAlpha=a;g.drawImage(s.cv,-s.R,-s.R,s.R*2,s.R*2);g.restore()};
/* a part as an icon in html */
function icon(id,px=56,set='PA'){const z=px/((set==='BO'?118:set==='HE'?76:set==='MO'?76:57)),cv=document.createElement('canvas'),n=px*2;cv.width=cv.height=n;cv.style.width=cv.style.height=px+'px';const old=c;c=cv.getContext('2d');
 for(const h of[CR,0]){halo=h;c.save();c.translate(n/2,n/2+(set==='HE'?px*.16:0));c.scale(z*2,z*2);({PA,HE,MO,BO,SH})[set][id](0,null);c.restore()}halo=0;c=old;return cv}

/* ---------- the body ---------- */
const S=SIM.S;
function body(g,R,o){ /* o: x,y,fx,t,walk,mv,vx,vy,z(sprite res),inv,thump,hide,ghost */
 const on=SIM.on(R),sk=o.skin||HERO[R.hero].col,fx=o.fx,t=o.t||0;
 const pos=on.map(p=>{const d=SIM.dist(p.q,p.r),w=Math.sin(t*5+p.q*1.7+p.r*2.3)*1.1;return{p,x:o.x+SIM.px(p.q,p.r)*fx-(o.vx||0)*.011*d,y:o.y+SIM.py(p.r)+w-(o.vy||0)*.009*d}});
 const H={x:o.x,y:o.y+Math.sin(t*5)*.8};const by={'0,0':H};for(const a of pos)by[a.p.q+','+a.p.r]=a;
 /* legs under the lowest parts */
 const low=[H,...pos].filter(a=>{const p=a.p||{q:0,r:0};return !SIM.at(R,p.q,p.r+1)&&!SIM.at(R,p.q-1,p.r+1)&&!(a!==H&&((p.q===0&&p.r===-1)||(p.q===1&&p.r===-1)))}).sort((a,b)=>b.y-a.y).filter((a,i,l)=>l[0].y-a.y<78).slice(0,5);
 const gy=Math.max(...low.map(a=>a.y))+34;
 g.lineCap='round';g.lineJoin='round';
 low.forEach((a,i)=>{const ph=(o.walk||0)+i*2.1,mv=Math.min(1,(o.mv||0)/90);for(const s of[-1,1]){const st=Math.sin(ph+(s>0?Math.PI:0)),lx=a.x+s*8,fy=gy-Math.max(0,Math.cos(ph+(s>0?Math.PI:0)))*9*mv,fxx=lx+st*11*mv;for(const[w,col]of[[9.5,CR],[7,K],[4,sk]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(lx,a.y+10);g.quadraticCurveTo(lx+s*3+fx*3*mv,(a.y+10+fy)/2,fxx,fy);g.lineTo(fxx+6*(fx<0?-1:1),fy);g.stroke()}}});
 /* skin */
 const link=[];for(const a of[H,...pos]){const p=a.p||{q:0,r:0};for(const d of[[1,0],[1,-1],[0,1]]){const b=by[(p.q+d[0])+','+(p.r+d[1])];if(b)link.push([a,b])}}
 for(const[e,col]of[[5,CR],[2.6,K],[0,sk]]){g.fillStyle=g.strokeStyle=col;g.lineWidth=30+e*2;g.beginPath();for(const[a,b]of link){g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}g.stroke();g.beginPath();for(const a of[H,...pos]){g.moveTo(a.x+20+e,a.y);g.arc(a.x,a.y,20+e,0,7)}g.fill()}
 g.strokeStyle='rgba(120,50,40,.35)';g.lineWidth=1.3;g.beginPath();for(const a of[H,...pos])for(let i=0;i<3;i++){const an=.6+i*.45;g.moveTo(a.x+Math.cos(an)*18,a.y+Math.sin(an)*18);g.lineTo(a.x+Math.cos(an)*13,a.y+Math.sin(an)*13)}g.stroke();
 /* the pulse: gold along the links */
 for(const[a,b]of link){const l=Math.max(a.p&&a.p.lit||0,b.p&&b.p.lit||0);if(l>.35){g.strokeStyle='rgba(255,206,70,'+(l*.9)+')';g.lineWidth=5*l;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
 pos.sort((a,b)=>a.p.r-b.p.r);
 for(const a of pos){const p=a.p,l=Math.max(0,p.lit||0),q=p.quiet>0,sc=(1+.3*l*l)*(1+.07*(p.lv-1));
  if(l>.05){const ink=p.li&&p.li[0];g.globalAlpha=l;g.strokeStyle=ink?INK[ink].c:'#ffd75a';g.lineWidth=4;g.beginPath();g.arc(a.x,a.y,20+(1-l)*12,0,7);g.stroke();g.globalAlpha=1}
  put(g,spr('PA',p.id,o.z),a.x,a.y,fx*sc,sc*(1-.12*l),q?Math.sin(t*40)*.09:0,q?.55:1);
  if(p.err&&!o.plain){g.fillStyle='#7d2ad6';g.beginPath();g.arc(a.x+14,a.y-14,3.6,0,7);g.fill();g.strokeStyle=CR;g.lineWidth=1.4;g.stroke()}
 }
 const th=1+.16*(o.thump||0);
 if(o.hide>0){put(g,spr('PA','shell',o.z),o.x,o.y,1.7*fx,1.7)}else put(g,spr('HE',R.hero,o.z,0,o.ow>0?'w':''),o.x,o.y-2,.98*th*fx,.98*th);
 return pos;
}

/* ---------- the page itself ---------- */
const BG={lapis:['#23499f','#1b3a86','#e3b23c','#f4ead0'],verm:['#b02c1f','#8f2017','#f0bb4a','#f4ead0'],green:['#1f7358','#175b46','#e6b840','#f1e8cd'],black:['#211a2b','#17121f','#c99a3a','#3a3040']};
function bg(W,H,kind,z,seed=1){
 const M=90,cv=document.createElement('canvas');cv.width=(W+M*2)*z;cv.height=(H+M*2)*z;const g=cv.getContext('2d');g.scale(z,z);const[b1,b2,gd,pa]=BG[kind];
 let s=seed*9301+7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 g.fillStyle=pa;g.fillRect(0,0,W+M*2,H+M*2);
 const blk=kind==='black';
 /* vine border */
 g.lineCap='round';const vine=(x,y,dx,dy,len)=>{const px=-dy,py=dx;g.strokeStyle=blk?'#b98b34':'#2d4a8f';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y);for(let i=0;i<=len;i+=8){const w=Math.sin(i*.045)*20;g.lineTo(x+dx*i+px*w,y+dy*i+py*w)}g.stroke();
  for(let i=16;i<len;i+=23){const w=Math.sin(i*.045)*20,sd=r()<.5?-1:1,bx=x+dx*i+px*w,by=y+dy*i+py*w,ex=bx+px*sd*13+dx*8,ey=by+py*sd*13+dy*8;g.lineWidth=1.4;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+px*sd*9,by+py*sd*9,ex,ey);g.stroke();
   const k=r();g.fillStyle=k<.4?gd:k<.6?'#c8321f':k<.8?'#3c8f4f':'#2c5fc9';g.beginPath();if(k<.4){for(let a=0;a<3;a++){const t=a/3*6.28+i;g.moveTo(ex,ey);g.arc(ex+Math.cos(t)*4,ey+Math.sin(t)*4,4,0,7)}}else g.ellipse(ex,ey,6.5,3.8,r()*3,0,7);g.fill();g.strokeStyle=K;g.lineWidth=.9;g.stroke();g.strokeStyle=blk?'#b98b34':'#2d4a8f'}};
 vine(M*.45,20,0,1,H+M*2-40);vine(W+M*1.55,20,0,1,H+M*2-40);vine(M,M*.45,1,0,W);vine(M,H+M*1.55,1,0,W);
 /* the field */
 g.save();g.translate(M,M);g.fillStyle=b1;g.fillRect(0,0,W,H);g.beginPath();g.rect(0,0,W,H);g.clip();
 const T=60;g.fillStyle=b2;for(let y=-1;y<H/T*2+1;y++)for(let x=-1;x<W/T+1;x++){if(y%2)continue;const cx=x*T+(y/2%2?T/2:0),cy=y*T/2;g.beginPath();g.moveTo(cx,cy-T/2);g.lineTo(cx+T/2,cy);g.lineTo(cx,cy+T/2);g.lineTo(cx-T/2,cy);g.fill()}
 g.globalAlpha=blk?.28:.34;g.strokeStyle=gd;g.lineWidth=1.3;g.beginPath();for(let i=-H;i<W+H;i+=T){g.moveTo(i,0);g.lineTo(i+H,H);g.moveTo(i+H,0);g.lineTo(i,H)}g.stroke();
 g.fillStyle=gd;for(let y=0;y<H/T*2+1;y++)for(let x=-1;x<W/T+1;x++){const cx=x*T+(y%2?T/2:0),cy=y*T/2;g.beginPath();if(kind==='verm'){g.arc(cx,cy,4,0,7)}else if(kind==='green'){for(let a=0;a<4;a++)g.ellipse(cx+Math.cos(a*1.571)*5,cy+Math.sin(a*1.571)*5,4.4,2.2,a*1.571,0,7)}else if(kind==='black'){g.moveTo(cx,cy-6);g.quadraticCurveTo(cx,cy,cx+6,cy);g.quadraticCurveTo(cx,cy,cx,cy+6);g.quadraticCurveTo(cx,cy,cx-6,cy);g.quadraticCurveTo(cx,cy,cx,cy-6)}else{g.moveTo(cx,cy-8);g.quadraticCurveTo(cx+5,cy-2,cx,cy+3);g.quadraticCurveTo(cx-5,cy-2,cx,cy-8);g.moveTo(cx,cy+2);g.quadraticCurveTo(cx+7,cy-4,cx+7,cy+3);g.moveTo(cx,cy+2);g.quadraticCurveTo(cx-7,cy-4,cx-7,cy+3);g.rect(cx-4,cy+4,8,1.6)}g.fill()}
 g.globalAlpha=1;
 for(let i=0;i<46;i++){const x=r()*W,y=r()*H,R0=50+r()*130,q=g.createRadialGradient(x,y,0,x,y,R0);const l=r()<.5;q.addColorStop(0,l?'rgba(255,240,210,.055)':'rgba(0,0,20,.075)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-R0,y-R0,R0*2,R0*2)}
 const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.68);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,2,20,.42)');g.fillStyle=v;g.fillRect(0,0,W,H);
 g.restore();
 /* gilt frame */
 const fr=(i,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.strokeRect(M-i,M-i,W+i*2,H+i*2)};
 const gl=g.createLinearGradient(0,0,W,H);['#f7d774','#c98f1e','#ffe9a0','#d79a24','#f7d774'].forEach((x,i)=>gl.addColorStop(i/4,x));
 fr(7,20,K);fr(7,16.500,gl);fr(7,5,kind==='lapis'?'#b02c1f':'#23499f');fr(7,1.200,'#fff6d8');
 for(const[x,y]of[[M-7,M-7],[M+W+7,M-7],[M-7,M+H+7],[M+W+7,M+H+7]]){g.fillStyle=K;g.fillRect(x-17,y-17,34,34);g.fillStyle=gl;g.fillRect(x-15,y-15,30,30);g.fillStyle=kind==='verm'?'#23499f':'#b02c1f';g.beginPath();for(let a=0;a<4;a++)g.ellipse(x+Math.cos(a*1.571)*6,y+Math.sin(a*1.571)*6,6,4.5,a*1.571,0,7);g.fill();g.fillStyle='#fff6d8';g.beginPath();g.arc(x,y,3,0,7);g.fill()}
 return{cv,M,W,H,kind};
}

/* ---------- the fight ---------- */
const splats=[];
function view(g0){return{page:g0,cam:{x:g0.me.x,y:g0.me.y},bg:null,bits:[],t:0}}
function frame(g,V,w,h,dpr){
 const G=V.page,R=G.R,me=G.me,t=G.t;g.setTransform(1,0,0,1,0,0);
 const port=h>w,rad=G.rad||60,view0=(port?450+Math.max(0,w-430)*.4:840)+Math.max(0,rad-60)*1.5;
 const sc=Math.max(port?w/Math.min(view0,G.W+90):h/Math.min(view0*.82,G.H+120),.3)*1;V.sc=sc;
 const vw=w/sc,vh=h/sc,pad=62;
 const cx=vw>G.W+pad*2?G.W/2:SIM.cl(me.x+me.vx*.16,vw/2-pad,G.W-vw/2+pad),cy=vh>G.H+pad*2?G.H/2:SIM.cl(me.y+me.vy*.16,vh/2-pad-18,G.H-vh/2+pad+26);
 const q=V.init?.11:1;V.init=1;V.cam.x+=(cx-V.cam.x)*q;V.cam.y+=(cy-V.cam.y)*q;
 const sh=(V.noShake?0:1)*G.shake,ox=-V.cam.x+vw/2+(Math.random()-.5)*sh,oy=-V.cam.y+vh/2+(Math.random()-.5)*sh;V.ox=ox;V.oy=oy;
 const z=dpr*sc;g.fillStyle=BG[V.bg.kind][3];g.fillRect(0,0,w*dpr,h*dpr);g.setTransform(z,0,0,z,ox*z,oy*z);
 const b=V.bg;g.drawImage(b.cv,-b.M,-b.M,b.W+b.M*2,b.H+b.M*2);
 const sz=Math.min(3.200,Math.ceil(z*2.400)/2);V.sz=sz;
 /* ground things */
 for(const z0 of G.zones){const a=Math.min(1,z0.life*1.500,z0.t*5),k=z0.k;g.globalAlpha=a;g.beginPath();
  if(k==='fire'||k==='efire'){g.fillStyle=k==='fire'?'rgba(255,150,30,.5)':'rgba(255,60,20,.55)';blob(g,z0.x,z0.y,z0.r,t*2,.1);g.fill();for(let i=0;i<5;i++){const an=i*1.257+z0.x,rr=z0.r*.5;flame(g,z0.x+Math.cos(an)*rr,z0.y+Math.sin(an)*rr*.8,9+Math.sin(t*12+i)*3,k==='efire')}}
  else if(k==='hole'){g.fillStyle='#0c0710';blob(g,z0.x,z0.y,z0.r,1,.14);g.fill();g.strokeStyle='#f4ead0';g.lineWidth=5;g.stroke();g.strokeStyle=K;g.lineWidth=1.500;g.stroke()}
  else{g.fillStyle=k==='ink'?'rgba(20,20,70,.75)':k==='goo'?'rgba(110,200,60,.55)':z0.ink?'rgba(20,10,24,.7)':'rgba(225,235,170,.42)';blob(g,z0.x,z0.y,z0.r,z0.x,.13);g.fill()}
  g.globalAlpha=1}
 if(G.init)for(const i of G.init){const s=58;g.save();g.translate(i.x,i.y);g.globalAlpha=.9;g.setLineDash([9,8]);g.lineDashOffset=-t*20;g.strokeStyle=i.v>=1?'#ffd75a':'#fbf3dd';g.lineWidth=2.500;g.beginPath();g.arc(0,0,i.r,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=1;
  g.fillStyle=K;g.fillRect(-s/2-5,-s/2-5,s+10,s+10);g.fillStyle='#f4ead0';g.fillRect(-s/2-3,-s/2-3,s+6,s+6);g.fillStyle=V.bg.kind==='verm'?'#23499f':'#b02c1f';g.fillRect(-s/2,-s/2,s,s);g.fillStyle='#f0b41c';g.fillRect(-s/2,s/2-s*i.v,s,s*i.v);
  g.font='700 50px "Grenze Gotisch",serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle=K;g.strokeText(i.l,0,3);g.fillStyle=i.v>=1?'#fff6d8':'#fbf3dd';g.fillText(i.l,0,3);g.restore();
  if(i.v<1){g.strokeStyle='#ffd75a';g.lineWidth=7;g.beginPath();g.arc(i.x,i.y,i.r,-1.571,-1.571+6.283*i.v);g.stroke()}}
 /* warnings */
 for(const w0 of G.warns){const u=Math.min(1,w0.t/w0.d);g.save();g.translate(w0.x,w0.y);const bl=w0.blot||w0.strike||w0.erase;const col=w0.erase?'255,245,215':bl?'15,6,20':'255,70,30';
  if(w0.k==='circ'){g.fillStyle=`rgba(${col},${.18+.1*u})`;g.beginPath();g.arc(0,0,w0.r,0,7);g.fill();g.strokeStyle=bl?'#fbf3dd':`rgba(255,225,190,.95)`;g.lineWidth=2.500;g.stroke();g.fillStyle=`rgba(${col},.45)`;g.beginPath();g.arc(0,0,w0.r*u,0,7);g.fill();
   if(w0.lob){const x=(w0.lob[0]-w0.x)*(1-u),y=(w0.lob[1]-w0.y)*(1-u)-Math.sin(u*3.14)*110;put(g,spr('PA','candle',sz),x,y,.600,.600,t*9)}}
  else if(w0.k==='line'){g.rotate(w0.a);g.fillStyle=`rgba(${col},.22)`;g.fillRect(0,-w0.w,w0.r,w0.w*2);g.strokeStyle='rgba(255,235,205,.9)';g.lineWidth=2;g.setLineDash([14,10]);g.strokeRect(0,-w0.w,w0.r,w0.w*2);g.setLineDash([]);g.fillStyle=`rgba(${col},.42)`;g.fillRect(0,-w0.w,w0.r*u,w0.w*2)}
  else{g.fillStyle=`rgba(${col},.2)`;g.beginPath();g.moveTo(0,0);g.arc(0,0,w0.r,w0.a-w0.w,w0.a+w0.w);g.closePath();g.fill();g.strokeStyle='rgba(255,225,190,.95)';g.lineWidth=2.500;g.stroke();g.fillStyle=`rgba(${col},.42)`;g.beginPath();g.moveTo(0,0);g.arc(0,0,w0.r*u,w0.a-w0.w,w0.a+w0.w);g.fill()}
  g.restore()}
 for(const s of G.spawn){const u=Math.max(0,1-s.t/.8);if(s.t<.8){g.fillStyle=s.el?'rgba(200,20,10,.7)':'rgba(15,8,22,.65)';blob(g,s.x,s.y,26*u*(s.el?1.5:1),s.x,.2);g.fill()}}
 for(const c0 of G.coins)put(g,spr('SH',c0.v>1?'coin5':'coin',sz),c0.x,c0.y,.700+.3*Math.abs(Math.cos(t*6+c0.x)),1);
 for(const f of G.fx)if(LOW[f.k]&&!f.foe)fx(g,f,t,sz,G);
 /* shadows */
 g.fillStyle='rgba(8,2,18,.36)';for(const e of G.foes){if(e.under)continue;g.beginPath();g.ellipse(e.x,e.y+e.r*.8,e.r*(1-.3*Math.min(1,(e.z||0)/130)),e.r*.34,0,0,7);g.fill()}
 {const low=rad*.6+12;g.beginPath();g.ellipse(me.x,me.y+Math.max(34,low),rad*.85,14,0,0,7);g.fill()}
 /* who is in front of whom */
 const L=[...G.foes.filter(e=>!e.under)];L.push({me:1,y:me.y+10});L.sort((a,b)=>(a.par||a.boss==='worm'?a.y-400:a.y)-(b.par||b.boss==='worm'?b.y-400:b.y));
 for(const e of L){if(e.me){const bl=me.inv>0&&G.phase==='fight'&&!(me.lt>0)&&Math.sin(t*38)>.2;g.globalAlpha=bl?.45:1;
   if(me.lt>0)for(let i=1;i<3;i++){g.globalAlpha=.14;g.fillStyle='#ffd75a';g.beginPath();g.arc(me.x-me.ld[0]*i*30,me.y-me.ld[1]*i*30,rad*.8,0,7);g.fill()}g.globalAlpha=bl?.45:1;
   if(G.illT>0){const q=g.createRadialGradient(me.x,me.y,10,me.x,me.y,rad+90);q.addColorStop(0,'rgba(255,225,110,.75)');q.addColorStop(1,'rgba(255,200,60,0)');g.fillStyle=q;g.fillRect(me.x-rad-90,me.y-rad-90,rad*2+180,rad*2+180)}
   if(G.phase!=='dead')body(g,R,{x:me.x,y:me.y,fx:Math.abs(me.fx)<.15?.15*Math.sign(me.fx||1):me.fx,t,walk:me.walk,mv:me.mv,vx:me.vx,vy:me.vy,z:sz,thump:me.thump,hide:me.hide,ow:me.ow});g.globalAlpha=1;
   G.skulls.forEach(s=>{if(s.x)put(g,spr('SH','skull',sz),s.x,s.y,s.x>me.x?1:-1,1)});continue}
  foe(g,e,t,sz)}
 for(const e of G.foes){if(e.par||e.under)continue;if(e.el){const b0=e.y-e.r*1.9-(e.z||0);g.fillStyle=K;g.fillRect(e.x-27,b0-1,54,8);g.fillStyle='#e8371f';g.fillRect(e.x-25,b0+1,50*Math.max(0,e.hp/e.mhp),4);g.font='700 17px Grenze,serif';g.textAlign='center';g.textBaseline='alphabetic';g.lineWidth=4;g.strokeStyle=K;g.strokeText(NAMED[e.el].n,e.x,b0-5);g.fillStyle='#ff8a70';g.fillText(NAMED[e.el].n,e.x,b0-5)}}
 /* shots */
 const thin=G.shots.length>36?.62:1;
 for(const s of G.shots){const up=s.k==='bee'||s.k==='goose'||s.k==='moth'||s.k==='note',rot=s.k==='axe'||s.k==='wheel'||s.k==='barrel'?s.t*(s.k==='axe'?18:7):up?0:s.a;const fl=up&&s.vx<0?-1:1,k=s.r/(({axe:15,goose:14,bee:8,note:12,barrel:24,wheel:20,moth:11})[s.k]||9);const ik=s.ink&&s.ink.find(i=>i!==(PARTS[s.p&&s.p.id]||{}).ink);if(ik){g.globalAlpha=.5;g.fillStyle=INK[ik].c;g.beginPath();g.arc(s.x,s.y,s.r+5,0,7);g.fill();g.globalAlpha=1}put(g,spr('SH',s.k,sz),s.x,s.y+(up?Math.sin(s.t*14)*3:0),fl*Math.max(.8,k),Math.max(.8,k),rot,thin)}
 for(const f of G.fx)if(!(LOW[f.k]&&!f.foe))fx(g,f,t,sz,G);
 if(G.fx.length<1e3)enemyShots(g,G,t,sz);
 bits(g,V);
 if(G.tw==='dark'&&G.phase!=='dead'){const q=g.createRadialGradient(me.x,me.y,rad+80,me.x,me.y,rad+310);q.addColorStop(0,'rgba(6,2,14,0)');q.addColorStop(1,'rgba(6,2,14,.93)');g.fillStyle=q;g.fillRect(-ox,-oy,vw,vh)}
 if(G.boss&&G.boss.p2&&G.phase==='fight'){g.fillStyle=`rgba(30,4,20,${G.boss.p3?.26:.13})`;g.fillRect(-ox,-oy,vw,vh)}
 if(me.ow>0){g.strokeStyle=`rgba(230,40,20,${me.ow*2.6})`;g.lineWidth=26;g.strokeRect(-ox,-oy,vw,vh)}
}
const LOW={boom:1,miasma:1,toxic:1,yolk:1,flameup:1,thud:1,splat:1,ring:1,flame:1,toot:1,gore:1,sweep:1,hoot:1,smite:1,beam:1,egg:1};
function enemyShots(g,G,t,sz){for(const s of G.eshots){if(s.k==='letter'){g.font='700 34px "Grenze Gotisch",serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#fbf3dd';g.strokeText(s.l,s.x,s.y);g.lineWidth=3;g.strokeStyle=K;g.strokeText(s.l,s.x,s.y);g.fillStyle='#d8331f';g.fillText(s.l,s.x,s.y)}else if(s.k==='harerun'){g.fillStyle='rgba(8,2,18,.36)';g.beginPath();g.ellipse(s.x,s.y+16,18,6,0,0,7);g.fill();put(g,spr('MO','hare',sz,Math.sin(t*20+s.y)>0?1:-1),s.x,s.y-Math.abs(Math.sin(t*14+s.x*.01))*9,(s.vx<0?-1:1)*1.250,1.250)}else put(g,spr('SH',s.k==='arrow'?'earrow':s.k==='note'?'enote':s.k,sz),s.x,s.y,1.150,1.150,s.k==='axe'?s.t*14:s.k==='note'?0:s.a)}}
function foe(g,e,t,sz){
 const q=e.hit>0&&(t*4+e.born)%1<.34?'w':e.frz>0?'f':'';
 if(e.boss){const ph=e.mv?Math.sin(t*9):0,k=e.r/(e.boss==='worm'?22:e.boss==='hand'?42:e.boss==='king'?21:22);let rot=e.boss==='worm'?0:ph*.04;if(e.spin)rot=e.spin;
  const lift=e.boss==='hand'?18+Math.sin(t*2.500)*6:0;const s=spr('BO',e.boss,Math.min(3.500,sz*k*.600),Math.round(ph),e.s>=3&&e.boss==='snail'&&e.spin?'4':q);put(g,s,e.x,e.y-(e.z||0)-lift,(e.boss==='hand'?1:e.f)*k,k*(1+Math.sin(t*5)*.02),rot);aura(g,e,t);return}
 if(e.id==='seg'){put(g,spr('MO','seg',sz,0,q),e.x,e.y,e.r/20,e.r/20,Math.atan2(e.par.y-e.y,e.par.x-e.x));return}
 const ph=e.mv?Math.sin(t*(8+e.sp*.04)+e.born*7):0,k=e.r/MOBS[e.id].r*(e.id==='blem'?1.35:e.id==='wyrm'?1.15:e.id==='snailk'?1.15:e.id==='goosey'?.85:e.id==='blotl'?.95:1.08);
 const st=e.down>0?'d':e.id==='hogg'&&e.s===1?'s':q;const sq=1+(e.mv?Math.abs(ph)*.06:Math.sin(t*3+e.born)*.03);let rot=e.id==='hogg'&&e.s===1?t*16*e.f:ph*.07;
 const wob=e.s===1&&e.t<.6&&!e.z?Math.sin(t*50)*1.600:0;
 put(g,spr('MO',e.id,sz,Math.round(ph*2)/2,st),e.x+wob,e.y-(e.z||0),e.f*k/Math.sqrt(sq),k*sq,rot);aura(g,e,t);
}
function aura(g,e,t){
 if(e.guard>0){g.strokeStyle='rgba(255,225,120,.9)';g.lineWidth=3;g.beginPath();g.arc(e.x,e.y-(e.z||0),e.r+8,0,7);g.stroke()}
 if(e.burn>0)for(let i=0;i<2;i++)flame(g,e.x+Math.sin(t*9+i*3)*e.r*.5,e.y-e.r*.3-i*7-(e.z||0),6+Math.sin(t*15+i)*2);
 if(e.pois>0){g.fillStyle='rgba(120,210,80,.85)';for(let i=0;i<Math.min(4,e.pois);i++){const u=(t*1.200+i*.27)%1;g.beginPath();g.arc(e.x+Math.sin(i*4+t)*e.r*.6,e.y-u*e.r*1.500,3.500*(1-u)+1,0,7);g.fill()}}
 if(e.mark>0){g.strokeStyle='#fbf3dd';g.lineWidth=3;g.beginPath();g.arc(e.x,e.y,e.r+14,t*3,t*3+4.500);g.stroke()}
 if(e.holy>0){g.strokeStyle='rgba(255,214,80,.95)';g.lineWidth=3;g.beginPath();g.ellipse(e.x,e.y-e.r*1.350-(e.z||0),e.r*.6,e.r*.2,0,0,7);g.stroke()}
}
function blob(g,x,y,r,s,w){g.beginPath();const N=r>60?44:22;for(let i=0;i<=N;i++){const a=i/N*6.283,q=r*(1+w*Math.sin(a*3+s)+w*.6*Math.sin(a*5-s*1.700));i?g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.92):g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.92)}g.closePath()}
function flame(g,x,y,s,e){g.fillStyle=e?'#ff5a1f':'#ff9a1f';g.beginPath();g.moveTo(x,y-s*1.900);g.quadraticCurveTo(x+s*1.200,y-s*.3,x,y+s*.5);g.quadraticCurveTo(x-s*1.200,y-s*.3,x,y-s*1.900);g.fill();g.fillStyle='#ffe27a';g.beginPath();g.moveTo(x,y-s);g.quadraticCurveTo(x+s*.6,y,x,y+s*.3);g.quadraticCurveTo(x-s*.6,y,x,y-s);g.fill()}
const fmt=v=>v>=1e6?(v/1e6).toFixed(1)+'m':v>=1e4?(v/1e3).toFixed(0)+'k':v>=1e3?(v/1e3).toFixed(1)+'k':Math.max(1,Math.round(v));
function fx(g,f,t,sz,G){
 const D=f.d||(f.k==='num'?.75:.5),u=f.t/D,a=1-u;g.save();
 const ring=(col,w,r=f.r)=>{g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w*a+1;g.beginPath();g.arc(f.x,f.y,r*(.35+.65*Math.sqrt(u)),0,7);g.stroke()};
 switch(f.k){
 case'num':{const y=f.y-30*Math.sqrt(u)-8;g.globalAlpha=Math.min(1,a*2.500);const b=f.c?26:f.me?25:Math.min(24,15+Math.log10(f.v+1)*2.600);g.font=`700 ${b}px Grenze,serif`;g.textAlign='center';g.textBaseline='alphabetic';g.lineWidth=5;g.strokeStyle=f.me||f.heal?'#fff6e0':K;g.strokeText(fmt(f.v),f.x,y);g.fillStyle=f.heal?'#1d8a3c':f.me?'#c2190b':f.col?({'#e8371f':'#ff9468','#3fa34d':'#a5ea86'})[f.col]||'#fff':f.c?'#ffd02b':'#fff';g.fillText((f.heal?'+':'')+fmt(f.v),f.x,y);break}
 case'die':{const b=f.b?3:1;if(f.t<.016||!f.sp){f.sp=[];for(let i=0;i<(f.b?16:5);i++)f.sp.push([Math.random()*6.283,(.5+Math.random())*f.r*2.200])}g.fillStyle=K;g.globalAlpha=Math.min(1,a*1.600);for(const[an,d]of f.sp){const q=d*Math.sqrt(u);g.beginPath();g.arc(f.x+Math.cos(an)*q,f.y+Math.sin(an)*q+u*u*26,Math.max(0,(5.500*b)*(1-u)),0,7);g.fill()}blob(g,f.x,f.y,f.r*(.9-u*.5),f.x,.22);g.fill();break}
 case'puff':g.globalAlpha=a*.8;g.fillStyle='#fbf3dd';for(let i=0;i<6;i++){g.beginPath();g.arc(f.x+Math.cos(i*1.047)*f.r*u*1.300,f.y+Math.sin(i*1.047)*f.r*u,7*a,0,7);g.fill()}break;
 case'boom':case'miasma':case'toxic':case'yolk':case'flameup':case'thud':case'splat':{const C={boom:['#ffcf4a','#ff7a1f'],miasma:['#d8ff7a','#e8571f'],toxic:['#a8ea6a','#3c8f4f'],yolk:['#fff3c0','#ffbe1f'],flameup:['#ffcf4a','#e8371f'],thud:['#f4ead0','#b08a5a'],splat:['#1d1320','#1d1320']}[f.k];g.globalAlpha=a*(f.k==='splat'?.85:.5);g.fillStyle=C[1];blob(g,f.x,f.y,f.r*(.6+.4*Math.sqrt(u)),f.x+f.t,.08);g.fill();g.globalAlpha=a*a*.7;g.fillStyle=C[0];blob(g,f.x,f.y,f.r*.7*(1-u*.6),f.y,.12);g.fill();ring(CR,5);break}
 case'ring':ring('#ffd75a',9);ring('#fff6d8',4,f.r*.8);break;case'holyring':ring('#ffd75a',14);ring('#fff6d8',6,f.r*.85);break;case'hoot':ring(CR,7);break;case'clang':ring('#cfe2ff',6);break;
 case'shard':g.globalAlpha=a;g.fillStyle='#cfe8ff';for(let i=0;i<7;i++){const n=i*.9+f.x,q=f.r*(.4+u*1.500);g.save();g.translate(f.x+Math.cos(n)*q,f.y+Math.sin(n)*q);g.rotate(n);g.fillRect(-7*a,-2.500,14*a,5);g.restore()}break;
 case'stab':g.globalAlpha=a;g.translate(f.x,f.y);g.rotate(f.a);{const l=f.r*Math.min(1,u*3.500);g.strokeStyle='#fff6e0';g.lineWidth=12*a;g.lineCap='round';g.beginPath();g.moveTo(20,0);g.lineTo(l,0);g.stroke();g.translate(l*(1-u*.4)-16,0);g.rotate(.43);put(g,spr('PA','fork',sz),0,0,1.200)}break;
 case'toot':case'gore':case'flame':{g.translate(f.x,f.y);g.rotate(f.a);const q=f.r*Math.sqrt(u);g.globalAlpha=a*.6;g.fillStyle=f.k==='flame'?'#ff8a1f':f.k==='gore'?'#fff3df':f.foe?'#d9e08a':'#ffe9a0';g.beginPath();g.moveTo(0,0);g.arc(0,0,q,-f.w,f.w);g.fill();g.globalAlpha=a;if(f.k==='flame')for(let i=0;i<7;i++)flame(g,q*(.35+.09*i),Math.sin(i*2.300+t*9)*q*f.w*.6,10+i);else{g.strokeStyle=CR;g.lineWidth=5*a+1;for(let i=1;i<4;i++){g.beginPath();g.arc(0,0,q*i/3,-f.w,f.w);g.stroke()}}break}
 case'tongue':g.globalAlpha=Math.min(1,a*2);{const v=u<.4?u/.4:1-(u-.4)/.6,x=f.x+(f.x2-f.x)*v,y=f.y+(f.y2-f.y)*v;g.lineCap='round';for(const[w,q]of[[10,K],[6.500,'#f27a86']]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(x,y);g.stroke()}g.fillStyle='#f27a86';g.beginPath();g.arc(x,y,8,0,7);g.fill()}break;
 case'beam':g.globalAlpha=a;g.translate(f.x,f.y);g.rotate(f.a);g.fillStyle='#7fc0ff';g.fillRect(0,-11*a,f.r,22*a);g.fillStyle='#fff';g.fillRect(0,-5*a,f.r,10*a);break;
 case'lob':{const x=f.x+(f.x2-f.x)*u,y=f.y+(f.y2-f.y)*u-Math.sin(u*3.142)*120;put(g,spr('SH','ball',sz),x,y,1.200);break}
 case'egg':put(g,spr('SH','egg',sz),f.x,f.y,.8*(1+.12*u*Math.sin(t*30*u+1)),.8,Math.sin(t*24*u)*.25);break;
 case'claw':g.globalAlpha=a;g.strokeStyle='#fff';g.lineCap='round';g.translate(f.x,f.y);g.rotate(.7+f.a);for(let i=-1;i<2;i++){g.lineWidth=6*a;g.beginPath();g.moveTo(i*9,-f.r);g.quadraticCurveTo(i*9+8,0,i*9,f.r*(u*3-1>1?1:u*3-1));g.stroke()}break;
 case'smite':g.globalAlpha=a;{const q=g.createLinearGradient(0,f.y-420,0,f.y);q.addColorStop(0,'rgba(255,214,80,0)');q.addColorStop(1,'rgba(255,224,110,.95)');g.fillStyle=q;g.fillRect(f.x-f.r*.5*a,f.y-420,f.r*a,420)}ring('#ffd75a',9);break;
 case'point':put(g,spr('PA','hand',sz),f.x,f.y-60+Math.min(1,u*3.500)*28,1.600,1.600,1.571,Math.min(1,a*2));break;
 case'zap':g.globalAlpha=a;for(const[w,q]of[[9,'#f0b41c'],[3.500,'#fff']]){g.strokeStyle=q;g.lineWidth=w*a;g.lineJoin='round';g.beginPath();f.pts.forEach((p0,i)=>{if(!i){g.moveTo(...p0);return}const b=f.pts[i-1];for(let k=1;k<4;k++)g.lineTo(b[0]+(p0[0]-b[0])*k/4+Math.sin(k*9+f.t*60)*11,b[1]+(p0[1]-b[1])*k/4+Math.cos(k*7+f.t*70)*11);g.lineTo(...p0)});g.stroke()}break;
 case'sweep':g.globalAlpha=a;g.translate(f.x,f.y);{const s=u*9;g.strokeStyle='#fff6e0';g.lineWidth=26*a;g.beginPath();g.arc(0,0,f.r*.8,s-2.600,s);g.stroke();put(g,spr('PA','scythe',sz),Math.cos(s)*f.r*.75,Math.sin(s)*f.r*.75,1.700,1.700,s+2.200)}break;
 case'strike':case'erase':g.translate(f.x,f.y);g.rotate(f.a);g.globalAlpha=Math.min(1,a*1.800);g.fillStyle=f.k==='erase'?'#f4ead0':'#100814';g.beginPath();for(let i=0;i<=24;i++)g.lineTo(i/24*f.r,-f.w*(.8+.25*Math.sin(i*2.100)));for(let i=24;i>=0;i--)g.lineTo(i/24*f.r,f.w*(.8+.25*Math.cos(i*1.700)));g.fill();break;
 }g.restore();
}
/* loose scraps: gold flecks and bits of parchment */
function bits(g,V){for(const b of V.bits){b.t+=.016;b.vy+=520*.016*(b.g||1);b.x+=b.vx*.016;b.y+=b.vy*.016;b.r+=b.vr*.016;const a=1-b.t/b.d;if(a<=0)continue;g.globalAlpha=Math.min(1,a*2);g.save();g.translate(b.x,b.y);g.rotate(b.r);g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s/2*Math.abs(Math.cos(b.r*2)),b.s,b.s*Math.abs(Math.cos(b.r*2)));g.restore()}g.globalAlpha=1;V.bits=V.bits.filter(b=>b.t<b.d)}
function scatter(V,x,y,n,cols,sp=260){for(let i=0;i<n&&V.bits.length<160;i++){const a=Math.random()*6.283,s=Math.random()*sp;V.bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-140,r:a,vr:(Math.random()-.5)*14,s:4+Math.random()*6,c:cols[i%cols.length],t:0,d:.5+Math.random()*.7})}}
return{spr,put,icon,body,bg,view,frame,scatter,fmt,BG,K,CR,PA,HE,MO,BO,clear(){cache={}}};
})();

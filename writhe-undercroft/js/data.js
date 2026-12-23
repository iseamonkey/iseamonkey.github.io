'use strict';
/* ============ icons (24px stroke paths) ============ */
const ICON={
  lash:'M3 20c3-6 6-2 9-8s5-6 9-8',quill:'M4 20 20 4M9 20l11-11M4 15 15 4',spore:'M6 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0M10 10h.01M14 13h.01M11 15h.01',
  acid:'M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z',barbs:'M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M5 19l3.5-3.5M15.5 8.5 19 5M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  brood:'M4 9a3 2 0 1 0 6 0a3 2 0 1 0-6 0M13 15a3 2 0 1 0 6 0a3 2 0 1 0-6 0M7 18a2 1.5 0 1 0 4 0a2 1.5 0 1 0-4 0M15 7a2 1.5 0 1 0 4 0a2 1.5 0 1 0-4 0',
  volt:'M13 2 5 14h6l-1 8 8-12h-6z',pulse:'M2 12h4l2-5 4 10 3-7 2 2h5',maw:'M3 9c4-4 14-4 18 0c-4 8-14 8-18 0zM7 9l1 2 1-2 1 2 1-2 1 2 1-2 1 2 1-2',
  teeth:'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 4l-1.5 3h3zM20 12l-3-1.5v3zM12 20l1.5-3h-3zM4 12l3 1.5v-3z',
  hyper:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',cilia:'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  tendril:'M12 22V12M12 12C12 7 7 7 5 3M12 12c0-5 5-5 7-9M12 16c-3 0-6 1-8 3M12 16c3 0 6 1 8 3',elong:'M3 21 21 3M14 3h7v7',
  chitin:'M12 2l8 5v10l-8 5-8-5V7zM12 2v20M4 7l16 10M20 7 4 17',ocelli:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  metab:'M12 21s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM8 11h2l1-2 2 4 1-2h2',venom:'M8 3v6l4 6 4-6V3M12 15v3M10 21a2 2 0 1 0 4 0c0-1-2-3-2-3s-2 2-2 3',
  fecund:'M5 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M13 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  mutagen:'M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12M8 7h8M8 17h8M9 12h6',
  heal:'M12 5v14M5 12h14',dna:'M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12'
};
const svgI=(id,col)=>`<svg class="ic" viewBox="0 0 24 24" style="color:${col}"><path d="${ICON[id]}"/></svg>`;

/* ============ organs: auto-firing weapons. 5 levels + one evolution each ============ */
const ORG={
  lash:{name:'Whip tendrils',col:'#ff5a6e',desc:['Worms snap out and lash the nearest prey','+1 lash','+35% damage, longer reach','+1 lash, faster','+1 lash, +30% damage'],
    p:lv=>({cd:[1.1,1.05,.95,.85,.75][lv-1],n:[2,3,3,4,5][lv-1],dmg:[14,14,19,19,25][lv-1],range:[150,150,172,180,190][lv-1]}),
    evo:{need:'venom',name:'Flayer whips',desc:'Eight barbed lashes that strip flesh and leave prey bleeding.',p:{cd:.55,n:8,dmg:40,range:250,bleed:14}}},
  quill:{name:'Bone quills',col:'#efe2c8',desc:['Fires bone quills at the nearest prey','+1 quill','+1 pierce, +30% damage','+1 quill, faster','+1 quill, +1 pierce'],
    p:lv=>({cd:[1.2,1.2,1.2,1,1][lv-1],n:[2,3,3,4,5][lv-1],dmg:[10,10,13,13,13][lv-1],pierce:[1,1,2,2,3][lv-1],spd:560}),
    evo:{need:'fecund',name:'Ossuary storm',desc:'Erupts in a ring of eighteen piercing quills, again and again.',p:{cd:.7,n:18,dmg:20,pierce:5,spd:620,ring:1}}},
  spore:{name:'Spore sacs',col:'#d7e64e',desc:['Lobs sacs that burst into toxic clouds','+1 sac','+30% cloud size','+1 sac, +40% toxicity','+1 sac, longer clouds'],
    p:lv=>({cd:[2.8,2.6,2.6,2.3,2.1][lv-1],n:[1,2,2,3,4][lv-1],rad:[50,50,65,65,70][lv-1],dps:[12,12,12,17,17][lv-1],dur:[2.5,2.5,2.5,2.5,3.5][lv-1]}),
    evo:{need:'metab',name:'Plague bloom',desc:'Anything that dies inside a cloud bursts into a new one.',p:{cd:1.8,n:4,rad:85,dps:26,dur:4,bloom:1}}},
  acid:{name:'Acid trail',col:'#7cf06a',desc:['Bleeds acid behind you as you crawl','+25% puddle size','+40% damage','Puddles last longer','+40% damage, +20% size'],
    p:lv=>({cd:.16,rad:[24,30,30,30,36][lv-1],dps:[10,10,14,14,20][lv-1],dur:[2,2,2,3,3][lv-1]}),
    evo:{need:'cilia',name:'Corrosive wake',desc:'A broad river of acid that dissolves and slows everything in it.',p:{cd:.12,rad:50,dps:36,dur:3.5,slow:.5}}},
  barbs:{name:'Barbed hide',col:'#ff8a5c',desc:['Spines tear anything that touches you','+40% damage','Longer spines','+40% damage, harder shove','+50% damage, longer spines'],
    p:lv=>({dps:[20,28,28,40,60][lv-1],reach:[10,10,20,20,30][lv-1],push:[120,120,120,220,260][lv-1]}),
    evo:{need:'chitin',name:'Iron maiden',desc:'A crown of spikes. Attackers take back double what they deal.',p:{dps:110,reach:40,push:320,reflect:2}}},
  brood:{name:'Parasite brood',col:'#f6b9cc',desc:['Births larvae that hunt and burrow into prey','+1 larva','+40% damage','+1 larva, faster births','+2 larvae'],
    p:lv=>({cd:[3,3,3,2.4,2.4][lv-1],n:[2,3,3,4,6][lv-1],dps:[9,9,13,13,13][lv-1],life:6}),
    evo:{need:'mutagen',name:'Hive queen',desc:'Larvae that kill their host hatch two more.',p:{cd:2,n:6,dps:18,life:8,hive:1}}},
  volt:{name:'Bioelectric organ',col:'#7ad8ff',desc:['Discharges an arc that leaps between prey','+2 leaps','+35% damage','+2 leaps, faster','+35% damage, +1 leap'],
    p:lv=>({cd:[1.8,1.8,1.8,1.4,1.3][lv-1],n:[3,5,5,7,8][lv-1],dmg:[16,16,22,22,30][lv-1],jump:140}),
    evo:{need:'ocelli',name:'Storm eel',desc:'Twin arcs that leap a dozen times and stun.',p:{cd:.9,n:12,dmg:40,jump:180,bolts:2,stun:.3}}},
  pulse:{name:'Shock heart',col:'#ff4f7b',desc:['A heartbeat shockwave hurls prey away by their weight','+25% radius','+50% damage','Harder shove, faster beat','+25% radius, +40% damage'],
    p:lv=>({cd:[3.5,3.3,3.3,2.7,2.5][lv-1],rad:[110,135,135,140,170][lv-1],dmg:[15,15,23,23,32][lv-1],imp:[380,380,380,520,560][lv-1]}),
    evo:{need:'hyper',name:'Seismic heart',desc:'Each beat cracks the ground wide and stuns everything it reaches.',p:{cd:2,rad:250,dmg:60,imp:700,stun:1}}},
  maw:{name:'Devouring maw',col:'#e0304a',desc:['Swallows weak prey whole and bites the rest','Swallow tougher prey','+50% bite, heal more','Swallow tougher prey, faster bites','+50% bite'],
    p:lv=>({thr:[18,30,30,48,48][lv-1],bite:[20,20,30,30,45][lv-1],cd:[1,1,1,.7,.7][lv-1],heal:[1,1,2,2,3][lv-1]}),
    evo:{need:'tendril',name:'Abyssal maw',desc:'Tendrils drag prey into a mouth that swallows almost anything.',p:{thr:150,bite:80,cd:.5,heal:4,drag:1}}},
  teeth:{name:'Gnasher orbit',col:'#f3ead8',desc:['Teeth swing around you on elastic sinew','+1 tooth','+30% damage, wider swing','+1 tooth','+1 tooth, +30% damage'],
    p:lv=>({n:[2,3,3,4,5][lv-1],dmg:[12,12,16,16,21][lv-1],rad:[78,78,92,92,100][lv-1],size:10}),
    evo:{need:'elong',name:'Bone halo',desc:'Eight great molars whirl on long sinews.',p:{n:8,dmg:34,rad:130,size:15}}},
};
/* ============ traits: passive mutations that physically change the body ============ */
const TRA={
  hyper:{name:'Hypertrophy',col:'#ff7a8c',desc:'+20 max health. Bigger and heavier, so you need more grip'},
  cilia:{name:'Cilia carpet',col:'#f2a3b0',desc:'+10% grip, +6% crawl speed. Hairs carpet your underside'},
  tendril:{name:'Tendril bloom',col:'#ff4060',desc:'+1 gripping tendril, +4 worms'},
  elong:{name:'Elongation',col:'#d98ab8',desc:'+12% tendril reach, +10% area. Worms stretch longer'},
  chitin:{name:'Chitin plates',col:'#c9b79c',desc:'+1 armour. Plates grow over the body, slightly heavier'},
  ocelli:{name:'Ocelli',col:'#f4e7a0',desc:'+25% pickup range, +5% critical chance. Eyes open on your hide'},
  metab:{name:'Metabolism',col:'#ff9f7a',desc:'+0.4 health per second. Veins throb visibly'},
  venom:{name:'Venom glands',col:'#a8f05a',desc:'+10% damage. Your worms drip green'},
  fecund:{name:'Fecundity',col:'#f0d0b0',desc:'+1 projectile, larva or lash at levels 1, 3 and 5. Egg sacs swell'},
  mutagen:{name:'Mutagen',col:'#b89cff',desc:'+10% XP, organs fire 4% faster. Iridescent sheen'},
};
/* ============ starting strains ============ */
const STRAINS={
  writhe:{name:'Writhe',desc:'Balanced. Starts with whip tendrils.',organ:'lash',hp:100,mass:1,grip:1,speed:1,worms:16,anchors:4,hue:352,cost:0},
  leech:{name:'Leech',desc:'Light and quick, fragile. Starts with the maw; 3% of damage heals.',organ:'maw',hp:70,mass:.72,grip:.95,speed:1.22,worms:11,anchors:3,hue:318,cost:150,lifesteal:.03},
  bloat:{name:'Bloat',desc:'Huge, armoured, slow. Starts with spore sacs and +1 armour.',organ:'spore',hp:165,mass:1.7,grip:1.15,speed:.84,worms:26,anchors:5,hue:14,cost:300,armor:1},
};
/* ============ genome shop (meta) ============ */
const SHOP=[
  {id:'vit',name:'Thick blood',desc:'+8% max health',max:5,cost:l=>40+l*45},
  {id:'mus',name:'Dense musculature',desc:'+5% grip and crawl speed',max:5,cost:l=>40+l*45},
  {id:'mag',name:'Chemoreceptors',desc:'+15% pickup range',max:3,cost:l=>50+l*50},
  {id:'gest',name:'Spare genome',desc:'+1 reroll each run',max:3,cost:l=>80+l*80},
  {id:'ban',name:'Selective pressure',desc:'+1 banish each run',max:2,cost:l=>90+l*90},
  {id:'start',name:'Primed mutation',desc:'Begin each run one level higher',max:2,cost:l=>150+l*150},
  {id:'greed',name:'Hoarding instinct',desc:'+12% DNA earned',max:4,cost:l=>60+l*70},
  {id:'revive',name:'Regenerative core',desc:'Once per run, rise again at half health',max:1,cost:()=>400},
];
/* ============ enemies ============ */
const ET={
  mite:{name:'Mite swarm',r:7,m:.5,hp:7,dmg:5,spd:88,xp:1,desc:'Flocking mites. They push each other into you.'},
  flea:{name:'Flea',r:10,m:1,hp:16,dmg:6,spd:0,xp:2,desc:'Coils, then leaps on a ballistic arc. Untouchable in the air.'},
  slime:{name:'Slime',r:19,m:3,hp:40,dmg:10,spd:0,xp:3,desc:'A soft body that wobbles when struck and splits when killed.'},
  roller:{name:'Pillbug',r:15,m:6,hp:55,dmg:14,spd:260,xp:4,desc:'Builds momentum, turns badly, bounces off rock.'},
  jelly:{name:'Medusa',r:17,m:1.6,hp:38,dmg:8,spd:0,xp:4,desc:'Jet-pulses towards you, then drifts.'},
  eel:{name:'Lamprey',r:10,m:2,hp:70,dmg:10,spd:135,xp:6,desc:'Slithers on a sinuous body. Every segment can be hit.'},
  drone:{name:'Containment drone',r:12,m:1.2,hp:30,dmg:12,spd:0,xp:5,desc:'Hovers on thrust with overshoot, fires darts after a warning line.'},
  tick:{name:'Tick',r:8,m:.6,hp:14,dmg:2.5,spd:165,xp:2,desc:'Latches on and drinks. Each one adds weight you have to haul. Lunge or whip around hard to shake them off.'},
  burrower:{name:'Burrower',r:15,m:4,hp:65,dmg:16,spd:210,xp:7,desc:'Travels under the floor. Watch for the ripple: it erupts beneath you, then is exposed for a moment.'},
  pod:{name:'Bile pod',r:14,m:1e5,hp:10,dmg:0,xp:0,desc:'Bursts into acid when struck and sets off its neighbours. Throw prey into them.'},
  egg:{name:'Egg cluster',r:16,m:1e5,hp:28,dmg:0,xp:0,desc:'Crack it for biomass, or for whatever was gestating inside.'},
  brute:{name:'Flail brute',r:22,m:14,hp:200,dmg:16,spd:46,xp:14,desc:'Too heavy to shove. Swings a ball on a real chain.'},
};
const BOSSES={
  myriapod:{name:'The Myriapod',hp:3200,desc:'A colossal centipede that lunges.'},
  titan:{name:'Flail Titan',hp:8000,desc:'Two flails, and a whirlwind phase.'},
  leviathan:{name:'Leviathan Medusa',hp:15000,desc:'Long grasping tentacles and a brood of medusae.'},
};
// spawn weights by minute
function spawnWeights(min){
  const w={mite:10};
  if(min>=.6)w.flea=2+min*.7;
  if(min>=1)w.slime=3+min*.6;
  if(min>=1.5)w.tick=2.5+min*.5;
  if(min>=2)w.roller=2+min*.4,w.jelly=3+min*.4;
  if(min>=4)w.burrower=1.5+min*.3;
  if(min>=3.3)w.eel=2+min*.3,w.drone=1.5+min*.3;
  if(min>=5)w.brute=.8+min*.15;
  if(min>=6)w.mite=6;
  return w;
}
const XPREQ=lv=>Math.floor(4+lv*5.5+lv*lv*.8);

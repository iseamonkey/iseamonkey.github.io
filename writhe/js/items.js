'use strict';
/* ---------- mutations: level L runs 1..5 ---------- */
const TAG={fire:['Fire','#ff8038'],frost:['Frost','#8fdcff'],volt:['Volt','#b9a4ff'],rot:['Rot','#a5e03c'],blood:['Blood','#ff4a55'],force:['Force','#f0d9a8'],brood:['Brood','#f59ad0'],mass:['Mass','#d9a27a']};
const pc=x=>Math.round(x*100)+'%';
const MUT={
 cinder:{n:'Cinder barbs',s:'Lash',t:['fire'],i:'flame',d:L=>`Lashes set targets alight for ${6+4*L} damage a second. Fire spreads through dry grass.`},
 rime:{n:'Rimefang',s:'Lash',t:['frost'],i:'flake',d:L=>`Lashes chill. ${Math.max(2,5-Math.floor(L/2))} hits freeze a target solid; frozen things shatter.`},
 galvanic:{n:'Galvanic cilia',s:'Lash',t:['volt'],i:'bolt',d:L=>`Every ${Math.max(2,5-L)}${Math.max(2,5-L)===2?'nd':Math.max(2,5-L)===3?'rd':'th'} lash hit arcs lightning to ${1+L} enemies for ${10+6*L}. Soaked targets take double.`},
 gastric:{n:'Gastric lash',s:'Lash',t:['rot'],i:'drop',d:L=>`Lashes apply Rot: ${3+2*L} damage a second per stack, up to ${3+L} stacks.`},
 hooks:{n:'Serrated hooks',s:'Lash',t:['blood'],i:'hook',d:L=>`Lashes open wounds for ${10+7*L} bleed. Victims bleed three times faster while they move.`},
 split:{n:'Splitting tips',s:'Lash',t:['force'],i:'split',max:3,d:L=>`${L} extra tendril${L>1?'s':''} per lash, each striking for 40% damage.`},
 fibers:{n:'Long fibres',s:'Lash',t:['force'],i:'reach',d:L=>`+${10*L}% lash reach. Hits at the very tip deal +${20+15*L}% damage.`},
 fault:{n:'Fault line',s:'Lash',t:['force','mass'],i:'crack',d:L=>`The third lash of a combo cracks the ground: ${14+10*L} damage along a shockwave that launches enemies.`},
 sinew:{n:'Titan sinew',s:'Grasp',t:['force','mass'],i:'grip',d:L=>`Lift ${40*L}% heavier things. Everything you hurl flies ${12*L}% faster and hits harder.`},
 twin:{n:'Second grasp',s:'Grasp',t:['force'],i:'two',max:2,d:L=>`Hold ${1+L} things at once.`},
 flail:{n:'Living flail',s:'Grasp',t:['force','blood'],i:'flail',d:L=>`Held things deal +${50*L}% damage when you swing them into others.`},
 cargo:{n:'Volatile cargo',s:'Grasp',t:['fire','force'],i:'bomb',d:L=>`Anything you hurl explodes on impact for ${20+14*L} damage.`},
 constrict:{n:'Constrictor',s:'Grasp',t:['blood'],i:'coil',d:L=>`Held enemies are crushed for ${18+12*L} damage a second and you drink ${8+4*L}% of it as health.`},
 ricochet:{n:'Skipping stone',s:'Grasp',t:['force'],i:'bounce',max:3,d:L=>`Hurled things bounce on to ${L} more enem${L>1?'ies':'y'}.`},
 magma:{n:'Magma wake',s:'Surge',t:['fire'],i:'wake',d:L=>`Surging leaves a burning trail for ${(1.5+.6*L).toFixed(1)} seconds.`},
 glacial:{n:'Glacial wake',s:'Surge',t:['frost'],i:'wake',d:L=>`Surging lays frost that chills, and flash-freezes anything standing in water.`},
 thunder:{n:'Thunderclap',s:'Surge',t:['volt'],i:'clap',d:L=>`Surges end in a thunderclap: ${12+9*L} damage around you.`},
 ram:{n:'Battering mass',s:'Surge',t:['force','mass'],i:'ram',d:L=>`Surging rams everything in your path for ${14+10*L} damage and flings it.`},
 surge2:{n:'Spare muscle',s:'Surge',t:['force'],i:'two',max:2,d:L=>`+${L} surge charge${L>1?'s':''}.`},
 slough:{n:'Sloughed skin',s:'Surge',t:['blood','brood'],i:'husk',d:L=>`Surging leaves a husk that lures enemies, then bursts for ${16+12*L} damage.`},
 growth:{n:'Overgrowth',s:'Body',t:['mass'],i:'grow',d:L=>`+${22*L} maximum health and +${5*L}% damage. You get bigger.`},
 adrenal:{n:'Adrenal glands',s:'Body',t:['blood'],i:'pulse',d:L=>`Kills give +${3+L}% attack speed, stacking 8 times. Stacks fade after 4 seconds.`},
 hide:{n:'Barbed hide',s:'Body',t:['force'],i:'spikes',d:L=>`When struck, spines erupt for ${18+14*L} damage around you.`},
 brood:{n:'Brood sac',s:'Body',t:['brood'],i:'egg',d:L=>`Every ${Math.max(3,9-L)} chunks of flesh you eat hatch a leech that hunts for you.`},
 bloom:{n:'Corpse bloom',s:'Body',t:['rot','brood'],i:'burst',d:L=>`Slain enemies have a ${15+9*L}% chance to burst for ${16+8*L} damage.`},
 static:{n:'Static skin',s:'Body',t:['volt'],i:'charge',d:L=>`Moving builds charge. At full, your next lash discharges ${24+16*L} damage in a chain.`},
 gravity:{n:'Gravity gland',s:'Body',t:['mass','force'],i:'orbit',d:L=>`Loose debris orbits you and batters enemies for ${5+3*L} a hit. Up to ${3+2*L} pieces.`},
 shrapnel:{n:'Shrapnel eater',s:'Body',t:['force'],i:'shards',d:L=>`Anything you break sprays ${3+L} shards for ${7+4*L} damage each.`},
 storm:{n:'Storm caller',s:'Body',t:['volt'],i:'cloud',d:L=>`Lightning strikes a nearby enemy every ${(5-.6*L).toFixed(1)} seconds for ${26+14*L}. Twice as often in rain.`},
 tide:{n:'Blood tide',s:'Body',t:['blood'],i:'pool',d:L=>`Bleeding enemies leave pools when they die. Standing in one gives +${8+6*L}% damage and slow healing.`},
 glass:{n:'Glass organ',s:'Body',t:['blood'],i:'glass',max:1,curse:1,d:()=>`+75% damage. Maximum health is reduced by 40%.`},
 heart:{n:'Second heart',s:'Body',t:['mass'],i:'heart',max:1,d:()=>`Once per run, return from death at half health in a burst of tendrils.`},
 frenzy:{n:'Cornered animal',s:'Body',t:['blood'],i:'pulse',d:L=>`Up to +${15+13*L}% damage the closer you are to death.`},
 ichor:{n:'Thick ichor',s:'Body',t:['mass'],i:'shield',d:L=>`Take ${6*L}% less damage and resist being knocked back.`},
 ocelli:{n:'Keen ocelli',s:'Body',t:['blood'],i:'eye',d:L=>`+${5*L}% chance to strike a weak point for double damage. You grow more eyes.`},
 maw:{n:"Executioner's maw",s:'Body',t:['blood'],i:'teeth',d:L=>`Enemies below ${6+3*L}% health are devoured outright, healing you for ${1+L}.`},
 pyro:{n:'Pyrophage',s:'Body',t:['fire'],i:'flame',max:3,d:L=>`Fire cannot hurt you. Standing in it heals ${2*L} a second, and burning enemies take +${10*L}% damage.`},
 super:{n:'Superconductor',s:'Body',t:['volt','frost'],i:'super',max:3,d:L=>`Lightning deals +${50*L}% to chilled and frozen enemies, and chains further.`},
 fumes:{n:'Caustic fumes',s:'Body',t:['rot','fire'],i:'gas',d:L=>`Rotting enemies leak gas for ${4+3*L} a second. Any flame detonates it for ${20+12*L}.`},
 glut:{n:'Gluttony',s:'Body',t:['mass','blood'],i:'teeth',d:L=>`Eating flesh heals ${60*L}% more and you draw it in from further away.`},
 rage:{n:'Pressure sac',s:'Body',t:['force'],i:'burst',d:L=>`Eruption charges ${18*L}% faster and hits ${15*L}% harder.`},
};
const FUSE={
 plasma:{n:'Plasma maw',of:['cinder','galvanic'],t:['fire','volt'],i:'bolt',d:()=>`Every arc of lightning explodes in fire where it lands.`},
 zero:{n:'Absolute zero',of:['rime','glacial'],t:['frost'],i:'flake',d:()=>`Shattering a frozen enemy freezes everything near it. Chains without limit.`},
 plague:{n:'Walking plague',of:['gastric','fumes'],t:['rot'],i:'gas',d:()=>`Rot has no stack limit, and leaps in full to nearby enemies when its host dies.`},
 meteor:{n:'Meteor grip',of:['sinew','cargo'],t:['fire','force'],i:'bomb',d:()=>`Hurled things become meteors: huge blasts that leave the ground burning.`},
 queen:{n:'Swarm queen',of:['brood','bloom'],t:['brood','rot'],i:'egg',d:()=>`Corpses hatch leeches, and leeches burst when they die.`},
 singular:{n:'Singularity',of:['gravity','ram'],t:['mass','force'],i:'orbit',d:()=>`Each surge opens a singularity that drags enemies together, then crushes them.`},
 living:{n:'Living storm',of:['static','storm'],t:['volt'],i:'cloud',d:()=>`A thunderhead follows you. Lightning strikes constantly while you keep moving.`},
 harvest:{n:'Red harvest',of:['hooks','maw'],t:['blood'],i:'teeth',d:()=>`Each kill sprays razors of blood that open wounds on everything around it.`},
 hydra:{n:'Hydra',of:['split','twin'],t:['force'],i:'split',d:()=>`Every lash strikes twice, front and back.`},
 titan:{n:'World-eater',of:['growth','fault'],t:['mass'],i:'crack',d:()=>`Every lash is a ground-splitting slam. You are enormous.`},
};
for(const k in FUSE)Object.assign(FUSE[k],{s:'Fusion',max:1,fuse:1});
const ALLM=Object.assign({},MUT,FUSE);
/* icon paths, 24x24 strokes */
const IC={flame:'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z',flake:'M12 3v18M4 7.5l16 9M20 7.5l-16 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5',bolt:'M13 2 6 13h5l-2 9 9-12h-6z',drop:'M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12zM9 15a3 3 0 0 0 3 3',hook:'M7 3v9a5 5 0 0 0 10 0V9l-3 3M17 9l3 3M7 6h3M7 10h3',split:'M12 21v-8M12 13C12 8 6 9 5 3M12 13c0-5 6-4 7-10M12 13V4',reach:'M3 20C8 18 6 11 12 10s5-5 9-7M21 3l-4 .5M21 3l-1 4',crack:'M12 2 9 8l5 3-4 5 3 6M9 8 4 9M14 11l5-1M10 16l-5 2',grip:'M5 20c0-6 2-8 2-12M10 20c0-7 0-10 0-14M14 20c0-6 1-9 1-13M19 20c-1-5 0-7 0-10M5 20h14',two:'M8 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM16 12a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',flail:'M4 20 11 12M11 12c2-3 4-1 5-4M17 3a4 4 0 1 0 .1 0M17 1v2M21 7h2M17 11v2',bomb:'M11 8a6.5 6.5 0 1 0 .1 0M14 8l3-4 3 1M20 5l1-2M20 5l2 1',coil:'M12 12c0-2 3-2 3 0s-3 4-5 2-1-7 3-7 7 4 5 8-8 5-11 2',bounce:'M2 18C5 8 8 8 10 18c2-8 5-8 7 0M17 18l5-8M22 10l-3 1M22 10l0 3',wake:'M4 6c4 0 4 4 8 4s4-4 8-4M4 12c4 0 4 4 8 4s4-4 8-4M4 18c4 0 4 3 8 3s4-3 8-3',clap:'M12 8a4 4 0 1 0 .1 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',ram:'M3 12h9M8 7l6 5-6 5M17 4v16M21 6v12',husk:'M7 21c-3-6-3-13 5-18 8 5 8 12 5 18M9 11h2M14 11h2M10 16c1 1 3 1 4 0',grow:'M12 21V8M12 8C8 8 6 5 6 3c4 0 6 2 6 5zM12 12c4 0 6-3 6-5-4 0-6 2-6 5M12 18c-4 0-6-2-6-4 4 0 6 1 6 4',pulse:'M2 12h5l2-6 4 13 3-9 1.5 2H22',spikes:'M12 9a3 3 0 1 0 .1 0M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.500 15.500 19 19M19 5l-3.500 3.500M8.500 15.500 5 19',egg:'M12 3c4 0 7 7 7 11a7 7 0 0 1-14 0c0-4 3-11 7-11zM9 15c2-2 4 2 6 0',burst:'M12 2l2 6 6-3-3 6 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-6 6 3z',charge:'M12 3a9 9 0 1 0 9 9M13 7l-4 6h4l-2 5 5-7h-4z',orbit:'M12 9.500a2.500 2.500 0 1 0 .1 0M3 15C1 9 21 5 21 10S4 20 3 15zM19 6h.1M5 18h.1',shards:'M5 3l5 6-4 3zM14 4l6 1-5 6zM6 15l6 2-3 5zM15 14l5 4-6 3z',cloud:'M7 13a4 4 0 0 1 1-8 5 5 0 0 1 9 1 3.500 3.500 0 0 1 0 7zM12 13l-2 4h3l-2 5',pool:'M12 3c2 3 4 5 4 7a4 4 0 0 1-8 0c0-2 2-4 4-7zM3 18c3-2 5 1 9 0s6-1 9 0M5 21h14',glass:'M7 3h10l-2 9a3 3 0 0 1-6 0zM12 15v5M8 21h8M11 4l-1 5 3 1-1 4',heart:'M12 20C5 15 3 11 3 8a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3-2 7-9 12zM12 7v8M9 11h6',shield:'M12 3l8 3c0 7-2 12-8 15-6-3-8-8-8-15z',eye:'M2 12c4-7 16-7 20 0-4 7-16 7-20 0zM12 8.500a3.500 3.500 0 1 0 .1 0',teeth:'M3 7c6-4 12-4 18 0M5 6l2 6 2-7M10 5l2 7 2-7M15 5l2 7 2-6M4 17c5 4 11 4 16 0M7 18l1.500-4 2 5M13 19l2-5 2 4',super:'M4 12h16M12 4v16M6 6l12 12M18 6 6 18M12 9l-3 3h6l-3 4',gas:'M5 8c0-4 6-4 6 0 3-3 7 0 5 3 4 0 4 5 0 5H7c-5 0-5-6-2-8zM8 20h1M13 20h1M18 20h1',
 vit:'M12 20C5 15 3 11 3 8a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3-2 7-9 12z',gem:'M12 2l6 7-6 13L6 9zM6 9h12',up:'M12 21V5M5 12l7-8 7 8M5 21h14',shop:'M4 9h16l-1.500 11h-13zM8 9a4 4 0 0 1 8 0',skull:'M12 3a8 8 0 0 0-5 14v4h10v-4a8 8 0 0 0-5-14zM9 11v1M15 11v1M10 21v-2M14 21v-2M12 15v1',crown:'M3 19h18M4 16 3 6l5 5 4-7 4 7 5-5-1 10z',rest:'M4 18c4-3 12-3 16 0M12 15c-4 0-5-4-2-6 0-3 2-4 2-6 2 2 5 5 5 8s-2 4-5 4z'};
const icon=(k,c)=>`<svg viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]||IC.gem}"/></svg>`;

/* ---------- strains (starting forms) ---------- */
const STRAIN={
 writhe:{n:'The Writhe',d:'A balanced knot of muscle. Lash, grasp, surge.',cost:0,c1:[.085,.014,.020],c2:[.40,.135,.10],eye:[1,.50,.06],st:{},start:[]},
 leech:{n:'The Leech',d:'Fast and thin. Lashes drink blood, and prey bleeds from the first cut.',cost:120,c1:[.055,.02,.04],c2:[.60,.03,.07],eye:[1,.10,.08],st:{maxHp:-25,speed:1.3,steal:.035,atk:.15},start:['hooks']},
 colossus:{n:'The Colossus',d:'Slow and immense. Hurls statues, and its slams split the floor.',cost:200,c1:[.13,.105,.09],c2:[.48,.38,.28],eye:[.4,1,.7],st:{maxHp:60,speed:-1.1,grip:1.2,dmg:.2,atk:-.15,size:.22},start:['fault']},
 tempest:{n:'The Tempest',d:'A knot of live nerves. Everything it touches conducts.',cost:320,c1:[.035,.05,.15],c2:[.22,.46,.85],eye:[.6,.85,1],em:.25,st:{maxHp:-10,speed:.6},start:['galvanic','static']},
 mother:{n:'The Mother',d:'Weak lashes and endless children.',cost:320,c1:[.17,.05,.12],c2:[.72,.38,.52],eye:[.95,1,.5],st:{dmg:-.12,maxHp:10},start:['brood','brood']},
};
/* ---------- permanent growth ---------- */
const GENE={
 vigor:{n:'Dense tissue',d:l=>`+${8*l} maximum health`,max:6,c:l=>25+20*l,i:'vit'},
 fangs:{n:'Sharper barbs',d:l=>`+${4*l}% damage`,max:6,c:l=>30+25*l,i:'hook'},
 limbs:{n:'Quick limbs',d:l=>`+${3*l}% movement speed`,max:4,c:l=>30+25*l,i:'ram'},
 grip:{n:'Hungry grip',d:l=>`+${10*l}% throw force and lift`,max:4,c:l=>30+25*l,i:'grip'},
 gut:{n:'Deep gut',d:l=>`+${15*l}% healing from flesh`,max:4,c:l=>35+30*l,i:'teeth'},
 pressure:{n:'Pressure',d:l=>`Eruption charges ${8*l}% faster`,max:4,c:l=>35+30*l,i:'burst'},
 instinct:{n:'Instinct',d:l=>`${l} reroll${l>1?'s':''} per run`,max:4,c:l=>40+40*l,i:'eye'},
 memory:{n:'Cell memory',d:l=>l>1?'Begin with 2 random mutations':'Begin with a random mutation',max:2,c:l=>90+140*l,i:'egg'},
 luck:{n:'Unstable genome',d:l=>`+${6*l}% chance of rare and epic mutations`,max:4,c:l=>50+45*l,i:'split'},
 reflex:{n:'Reflex arc',d:l=>`Surge recovers ${7*l}% faster`,max:4,c:l=>35+30*l,i:'charge'},
 defy:{n:'Defiance',d:l=>`Survive a killing blow ${l===1?'once':'twice'} per run`,max:2,c:l=>180+260*l,i:'heart'},
 greed:{n:'Ichor glands',d:l=>`+${12*l}% ichor from every run`,max:5,c:l=>40+45*l,i:'gem'},
};
/* mutations that must be discovered by a deed before they join the pool */
const LOCK={meteoric:0,glass:['Clear a world without dropping below half health','flawless'],super:['Freeze 60 enemies','froze'],fumes:['Detonate 12 drums or gas clouds','boom'],gravity:['Hurl 100 things','hurl'],storm:['Reach the Cinderworks','w2'],slough:['Reach the Drowned Nave','w1'],ricochet:['Kill 3 enemies with one throw','triple'],heart:['Slay any world boss','boss'],tide:['Kill 400 enemies','kills']};
delete LOCK.meteoric;

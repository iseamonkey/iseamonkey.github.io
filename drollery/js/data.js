/* Drollery: every part, errata, gloss, pairing, creature, page and encounter. Small stat functions only; the rules live in sim.js. */
const INK={burn:{n:'Vermilion',w:'burning',c:'#e8371f'},pois:{n:'Verdigris',w:'poison',c:'#3fa34d'},chill:{n:'Lapis',w:'chill',c:'#2f6bd8'},gold:{n:'Gold leaf',w:'holy',c:'#f2b61c'}};
/* k: w weapon, c conduit, r reactive, b body. q: rarity 0-3. cd is not used: the heartbeat is the clock.
   weapons: d damage. conduits: amp (x), add (+), ink, fwd, stop. body: hp, sp, etc. u: quire that unlocks it (0 = from the start) */
const PARTS={
 /* weapons */
 fork:{n:'Pitchfork',k:'w',q:0,d:13,u:0,t:'metal',x:'Stabs the nearest creature. Short reach, hard shove.',f:'Property of a disappointed farmer.'},
 axe:{n:'Hare\'s axe',k:'w',q:0,d:9,u:0,t:'metal',x:'Throws a spinning axe that cuts through and comes back.',f:'The hares started it.'},
 bow:{n:'Ape\'s bow',k:'w',q:0,d:11,u:0,t:'wood',x:'Looses a fast arrow at the nearest creature.',f:'The ape is not sure which end is which.'},
 trump:{n:'Rude trumpet',k:'w',q:0,d:8,u:0,t:'music',x:'Blasts a wide cone that throws creatures back.',f:'You know where it was played from.'},
 frog:{n:'Frog',k:'w',q:0,d:12,u:0,t:'beast',x:'Tongue lashes a distant creature and yanks it close.',f:'Asks for nothing. Takes everything.'},
 goose:{n:'Goose',k:'w',q:1,d:13,u:0,t:'beast',x:'Sends out a goose that hunts creatures down.',f:'There is no peace with the goose.'},
 bees:{n:'Bee skep',k:'w',q:1,d:4,u:0,t:'beast',x:'Releases two bees that sting whatever you touch next.',f:'They voted. You are the hive now.'},
 candle:{n:'Candle',k:'w',q:0,d:4,u:0,t:'holy',ink:'burn',x:'Spits a puddle of flame under the nearest creature. Burns.',f:'Monastery issue. Do not eat.'},
 bomb:{n:'Bombard',k:'w',q:1,d:22,u:0,t:'metal',x:'Lobs a cannonball at the thickest crowd. Explodes.',f:'Drawn by a monk who had only heard of cannons.'},
 harp:{n:'Harp',k:'w',q:1,d:7,u:0,t:'music',x:'Plucks three notes that fan out and pass through everything.',f:'Played by a pig, originally. Quite well.'},
 bell:{n:'Bell',k:'w',q:1,d:8,u:0,t:'music',x:'Rings out a widening circle around itself.',f:'Compline. Forever.'},
 eye:{n:'Staring eye',k:'w',q:2,d:15,u:0,t:'flesh',x:'A beam straight through everything in line with the nearest creature.',f:'It saw what you did in the margin.'},
 adder:{n:'Adder',k:'w',q:0,d:5,u:0,t:'beast',ink:'pois',x:'Spits venom. Poisons.',f:'Good at sums.'},
 cat:{n:'Bad cat',k:'w',q:0,d:8,u:0,t:'beast',x:'Scratches up to three creatures close to it.',f:'The scribe had clearly never seen a cat.'},
 fish:{n:'Fish',k:'w',q:1,d:4,u:0,t:'beast',ink:'chill',x:'Sprays a stream of cold water. Chills and pushes.',f:'Has legs. Won\'t discuss it.'},
 drake:{n:'Little dragon',k:'w',q:2,d:7,u:0,t:'beast',ink:'burn',x:'Breathes a cone of fire. Burns everything in it.',f:'Saint George is running late.'},
 hedge:{n:'Hedgehog',k:'w',q:1,d:7,u:0,t:'beast',x:'Fires eight quills in every direction.',f:'Stole grapes once. Never lived it down.'},
 owl:{n:'Owl',k:'w',q:1,d:6,u:1,t:'beast',x:'Screams at the toughest creature. It takes 50% more damage for 4 seconds.',f:'Judges you by candlelight.'},
 skull:{n:'Skull',k:'w',q:1,d:9,u:0,t:'bone',x:'Adds a skull that circles you and grinds whatever it meets. Up to 5.',f:'Remember you will die. Then remember it again.'},
 psalt:{n:'Psalter',k:'w',q:2,d:20,u:1,t:'holy',ink:'gold',x:'Calls gold from the sky onto two random creatures. Holy.',f:'Opens by itself. Always the same page.'},
 barrel:{n:'Barrel',k:'w',q:0,d:15,u:1,t:'wood',x:'Rolls a barrel forward that flattens a whole row.',f:'Somebody is still in there.'},
 hand:{n:'Pointing hand',k:'w',q:2,d:40,u:1,t:'flesh',x:'Points at the toughest creature. Something unpleasant happens to it.',f:'Nota bene.'},
 inkh:{n:'Inkhorn',k:'w',q:0,d:4,u:1,t:'holy',ink:'chill',x:'Spills a wide pool of cold ink that slows and chills.',f:'Every mistake begins here.'},
 wheel:{n:'Fortune\'s wheel',k:'w',q:2,d:11,u:1,t:'metal',x:'Sends a wheel spiralling outward from you.',f:'You\'re up. You\'re down. You\'re under it.'},
 egg:{n:'Suspicious egg',k:'w',q:1,d:30,u:1,t:'beast',x:'Lays an egg that bursts after two seconds.',f:'Bosch would have understood.'},
 pot:{n:'Cauldron',k:'w',q:2,d:26,u:1,t:'metal',ink:'pois',x:'Simmers for three beats, then boils over on the fourth. Poisons.',f:'Stone soup. Mostly stone.'},
 boar:{n:'Boar',k:'w',q:1,d:17,u:0,t:'beast',x:'Gores everything in front of it at close range.',f:'Not a metaphor.'},
 moth:{n:'Moth',k:'w',q:1,d:6,u:2,t:'beast',ink:'gold',x:'Looses two moths that drift to creatures. Holy.',f:'Ate the second half of Genesis.'},
 bolt:{n:'Thundercloud',k:'w',q:2,d:12,u:2,t:'holy',x:'Lightning that leaps between five creatures.',f:'Somebody up there has been reading.'},
 scythe:{n:'Reaper\'s scythe',k:'w',q:3,d:24,u:2,t:'bone',x:'Sweeps a full circle. Kills anything under 15% health outright.',f:'On loan.'},
 sun:{n:'Sun with a face',k:'w',q:3,d:9,u:2,t:'holy',ink:'burn',x:'Twelve rays of fire in every direction.',f:'He is not smiling. That is just his face.'},
 /* conduits: change the pulse that passes through */
 horn:{n:'Drinking horn',k:'c',q:0,amp:1.4,u:0,t:'bone',x:'The pulse leaves 40% stronger.',f:'Bottomless, like the thirst.'},
 lungs:{n:'Bellows',k:'c',q:0,add:.5,u:0,t:'flesh',x:'The pulse leaves with +0.5 strength.',f:'In. Out. In. In. In.'},
 gburn:{n:'Vermilion pot',k:'c',q:0,ink:'burn',add:.1,u:0,t:'holy',x:'Everything past it also burns.',f:'Cinnabar. Please stop licking it.'},
 gpois:{n:'Verdigris pot',k:'c',q:0,ink:'pois',add:.1,u:0,t:'holy',x:'Everything past it also poisons.',f:'Made of vinegar, copper and spite.'},
 gchill:{n:'Lapis pot',k:'c',q:0,ink:'chill',add:.1,u:0,t:'holy',x:'Everything past it also chills.',f:'Worth more than the monk.'},
 ggold:{n:'Gold leaf',k:'c',q:1,ink:'gold',add:.1,u:0,t:'holy',x:'Everything past it is also holy.',f:'Breathe near it and it is gone.'},
 mirror:{n:'Mermaid\'s mirror',k:'c',q:2,u:0,t:'metal',x:'Sends a second pulse back from here at half strength.',f:'She is a little in love with the back of her own head.'},
 cock:{n:'Weathercock',k:'c',q:1,amp:2,fwd:1,u:0,t:'metal',x:'The pulse leaves twice as strong, but only towards your front.',f:'Points at the weather, insults it.'},
 knot:{n:'Endless knot',k:'c',q:2,u:0,t:'holy',x:'The pulse leaves +0.2 stronger for every part it has already passed.',f:'Three monks went in to draw it. One came out.'},
 ouro:{n:'Ouroboros',k:'c',q:2,u:1,t:'beast',x:'The pulse leaves +1% stronger for each kill this page, up to +150%.',f:'Delicious.'},
 jest:{n:'Jester',k:'c',q:1,u:0,t:'flesh',x:'Each beat, the pulse leaves anywhere from half to triple strength.',f:'Ha ha. Ha. Ha ha ha.'},
 rope:{n:'Bell rope',k:'c',q:2,u:1,t:'music',x:'Every third beat, a whole extra pulse starts here.',f:'Pull for service.'},
 heart2:{n:'Second heart',k:'c',q:3,u:1,t:'flesh',x:'Beats by itself between your own beats, at 60% strength.',f:'It loves someone else.'},
 crown:{n:'Crown',k:'c',q:3,u:1,t:'metal',x:'Neighbouring parts act one level higher.',f:'Heavy. Slightly damp.'},
 drum:{n:'Tabor drum',k:'c',q:1,u:0,t:'music',x:'Your heart beats 10% faster.',f:'The hare plays it. The hare has always played it.'},
 tree:{n:'Wooden tree',k:'c',q:1,add:.15,u:2,t:'wood',x:'The pulse leaves +0.15 stronger for each empty space around the tree.',f:'Grows what you would expect a monk to find funny.'},
 ladder:{n:'Ladder',k:'c',q:1,u:2,t:'wood',x:'The pulse jumps straight on to parts two steps away.',f:'Goes up to heaven. Bit rickety at the top.'},
 /* reactive */
 shield:{n:'Kite shield',k:'r',q:1,u:0,t:'metal',x:'Swallows shots that hit it. Each one sends out a pulse from here.',f:'A snail is painted on it. The snail won.'},
 shell:{n:'Snail shell',k:'r',q:0,u:0,t:'bone',x:'Hits landing on this part do 65% less.',f:'Occupied until recently.'},
 gob:{n:'Screaming mouth',k:'r',q:1,u:0,t:'flesh',x:'When you are hurt, screams a pulse at double strength.',f:'The gate of hell, travel size.'},
 moon:{n:'Moon with a face',k:'r',q:2,u:0,t:'holy',x:'When you leap, sends a pulse from here.',f:'Not angry, just waning.'},
 vult:{n:'Vulture',k:'r',q:2,u:1,t:'beast',x:'Kills have a 15% chance to send a pulse from here at 60% strength.',f:'Patient.'},
 holly:{n:'Thorn bush',k:'r',q:0,d:16,u:0,t:'wood',x:'Creatures that touch this part get hurt, badly.',f:'Decorative until it isn\'t.'},
 mandr:{n:'Mandrake',k:'r',q:1,u:1,t:'wood',x:'While you stand still, every beat is 50% stronger.',f:'Do not pull. Do not water. Do not ask.'},
 leech:{n:'Leech',k:'r',q:1,u:0,t:'beast',x:'Drinks the pulse: heals by its strength. The pulse stops here.',f:'Fully qualified physician.'},
 mimic:{n:'Copycat ape',k:'r',q:2,u:0,t:'beast',x:'Acts as a copy of the best weapon touching it, at 70% damage.',f:'Wrote half of this book. Nobody noticed.'},
 phyl:{n:'Saint\'s finger',k:'r',q:3,u:1,t:'bone',x:'Brings you back from death once, at half health. Then it crumbles.',f:'Authentic. One of fourteen.'},
 /* body */
 wings:{n:'Borrowed wings',k:'b',q:1,u:0,t:'flesh',x:'Move 8% faster. Leap again 25% sooner.',sp:.08,leap:.25,f:'Return by Michaelmas.'},
 legs:{n:'Extra legs',k:'b',q:0,u:0,t:'flesh',x:'Move 12% faster. Looks upsetting.',sp:.12,f:'Left. Right. Left. Left. Other.'},
 belly:{n:'Great belly',k:'b',q:0,u:0,t:'flesh',x:'+30 health.',hp:30,f:'Feast days: all of them.'},
 magpie:{n:'Magpie',k:'b',q:0,u:0,t:'beast',x:'Pulls in gold from much further away. +20% gold.',f:'Yours is nicer.'},
 worm:{n:'Bookworm',k:'b',q:1,u:1,t:'beast',x:'All damage +4% for every page turned since you attached it.',f:'Started at the index.'},
 purse:{n:'Fat purse',k:'b',q:1,u:1,t:'metal',x:'All damage +1% for every 5 gold you hold, up to +60%.',f:'Camel, needle, etc.'},
 mitre:{n:'Cat bishop\'s mitre',k:'b',q:2,u:1,t:'holy',x:'Every holy part deals 35% more. Counts itself among them.',f:'Excommunicates mice.'},
 bladder:{n:'Pig\'s bladder',k:'b',q:0,u:0,t:'beast',x:'+12 health. Your hits push 40% harder.',hp:12,f:'Football, balloon, lunch.'}
};
const RAR=['Common','Curious','Marvellous','Miraculous'],RC=['#f3ead2','#a9d0ff','#ffb3a0','#ffd75a'];
/* errata: mistakes the scribe made while drawing a part */
const ERR={
 gilt:{n:'Gilded',x:'+50% damage or effect.',m:1.5},
 twin:{n:'Twinned',x:'Goes off twice.',tw:1,k:'w'},
 swol:{n:'Swollen',x:'+18 health and +20% damage.',hp:18,m:1.2},
 lit:{n:'Illuminated',x:'The pulse leaves with +0.3 strength.',add:.3},
 rabid:{n:'Rabid',x:'Double damage, but sometimes bites you for 1.',m:2,bite:1,k:'w'},
 red:{n:'Rubricated',x:'Also burns.',ink:'burn'},
 green:{n:'Mouldy',x:'Also poisons.',ink:'pois'},
 blue:{n:'Moonlit',x:'Also chills.',ink:'chill'},
 eager:{n:'Eager',x:'Also goes off when you leap.',leap:1,k:'w'},
 venge:{n:'Vengeful',x:'Also goes off when you are hurt, at triple strength.',venge:1,k:'w'},
 flip:{n:'Upside-down',x:'+90% damage, but the pulse stops here.',m:1.9,stop:1,k:'w'},
 feast:{n:'Feast-day',x:'Every fourth time, four times the damage.',feast:1,k:'w'},
 hung:{n:'Hungry',x:'+1% damage forever for each kill it makes.',hung:1,k:'w'},
 light:{n:'Feathered',x:'Move 5% faster.',sp:.05}
};
/* glosses: notes in the margin. Whole-run rules. */
const GLOSS={
 quick:{n:'Make haste',q:0,x:'Your heart beats 12% faster.'},
 stout:{n:'A stout heart',q:0,x:'+35 health, and heal 35.'},
 bold:{n:'In a bold hand',q:0,x:'All damage +18%.'},
 ring1:{n:'Close to the heart',q:0,x:'Parts touching your heart deal 35% more.'},
 ring2:{n:'At arm\'s length',q:0,x:'Parts not touching your heart deal 28% more.'},
 red:{n:'Underlined in red',q:0,x:'Burning does 70% more and spreads when the creature dies.',ink:1},
 green:{n:'Gone green',q:0,x:'Poison never wears off.',ink:1},
 blue:{n:'A cold reading',q:0,x:'Creatures freeze with half the chill, and shatter harder.',ink:1},
 gold:{n:'Fine gold',q:0,x:'Holy creatures heal you 1 when they die.',ink:1},
 miasma:{n:'Chemistry',q:1,x:'Burning poison explodes over twice the area, for double damage.',ink:1},
 crit:{n:'Nota bene',q:0,x:'15% chance for any hit to do triple damage.'},
 leap2:{n:'Skip a line',q:1,x:'You can leap twice in a row.'},
 leapd:{n:'Heavy landing',q:0,x:'Leaping slams everything where you land for 25 damage.'},
 leapb:{n:'Heart in mouth',q:1,x:'Leaping makes your heart beat at once.'},
 kill7:{n:'Every seventh',q:0,x:'Every seventh kill sends out a full pulse.'},
 big:{n:'Run-on sentence',q:1,x:'All damage +4% for each part you carry.'},
 small:{n:'Brevity',q:1,x:'All damage +60% while you carry six parts or fewer.'},
 beast:{n:'A book of beasts',q:0,x:'Beast parts deal 30% more.'},
 music:{n:'Sung, not spoken',q:0,x:'Music parts deal 45% more and reach further.'},
 metal:{n:'Ironbound',q:0,x:'Metal parts deal 35% more.'},
 pierce:{n:'Runs through the page',q:0,x:'Your shots pass through two more creatures.'},
 multi:{n:'See also',q:2,x:'Weapons that fire shots fire one more.'},
 area:{n:'Wide margins',q:0,x:'Explosions, rings, cones and puddles are 25% larger.'},
 dup:{n:'Ditto',q:2,x:'10% chance for any weapon to go off again.'},
 last:{n:'Last words',q:1,x:'Below 35% health, deal 60% more.'},
 full:{n:'Unblemished',q:0,x:'At full health, deal 35% more.'},
 armor:{n:'Bound in leather',q:0,x:'Every hit on you does 3 less.'},
 regen:{n:'Slow mending',q:0,x:'Heal 12 whenever you finish a page.'},
 greed:{n:'Simony',q:0,x:'+40% gold.'},
 shop:{n:'Friend of the binder',q:0,x:'Everything at market costs 30% less.'},
 reroll:{n:'Second draft',q:0,x:'Two more redraws on every choice.'},
 luck:{n:'Well-thumbed',q:1,x:'Better parts turn up more often.'},
 errm:{n:'A drunk scribe',q:1,x:'Errata are three times as common.'},
 beat4:{n:'The downbeat',q:1,x:'Every fourth heartbeat is twice as strong.'},
 tail:{n:'To be continued',q:2,x:'Your pulse runs back to the heart once it reaches the end, at 40% strength.'},
 thorn:{n:'Barbed wire',q:0,x:'Creatures that touch you take 20 damage.'},
 slow:{n:'Dusty pages',q:0,x:'Enemy shots move 25% slower.'},
 illum:{n:'Overflowing',q:1,x:'Your Illumination fills 50% faster.'},
 exec:{n:'Struck out',q:1,x:'Anything but a boss dies at 10% health.'},
 wide:{n:'Fold-out page',q:3,x:'Your body can grow one ring wider.',once:1}
};
/* pairs that wake something up when they touch. Found by playing. */
const PAIR=[
 ['goose','drake','The Fire Goose','Geese burn and hit twice as hard.'],
 ['harp','bell','Plainsong','Both deal 60% more.'],
 ['trump','lungs','Fortissimo','The trumpet\'s cone doubles in size.'],
 ['bees','holly','Wildflowers','Two extra bees each time.'],
 ['fork','candle','Torch and Pitchfork','The fork burns and reaches twice as far.'],
 ['skull','crown','The King Is Dead','Four more skulls can circle you.'],
 ['eye','mirror','Vanity','The eye fires backwards too.'],
 ['axe','drum','The Hares Are Marching','Throws a second axe.'],
 ['bow','owl','Night Watch','Arrows do double damage to the creature the owl marked.'],
 ['cat','mitre','His Grace','The cat scratches nine lives\' worth: three more creatures.'],
 ['egg','goose','Parental Leave','Eggs hatch a goose as they burst.'],
 ['fish','bolt','A Poor Choice of Weather','Lightning leaps to four more creatures.'],
 ['shield','shell','The Snail Knight','You take 20% less from everything.'],
 ['sun','moon','Eclipse','Your heart beats 20% faster.'],
 ['gob','barrel','Last Orders','The barrel is twice the size.'],
 ['hand','jest','Pull My Finger','The hand\'s victim explodes.'],
 ['frog','crown','The Frog Prince','The frog lashes three creatures at once.'],
 ['adder','tree','The Apple','The adder spits three times.'],
 ['pot','leech','Bad Medicine','The cauldron heals you 6 when it boils.'],
 ['bomb','psalt','Act of God','Cannonballs also call down gold.'],
 ['boar','horn','Feast Day','The boar deals double damage.'],
 ['hedge','wheel','Roll Over','Quills fly in twice as many directions.'],
 ['scythe','skull','Danse Macabre','The scythe also finishes off anything under 30%.'],
 ['worm','psalt','Marginal Reading','The psalter strikes three more creatures.'],
 ['moth','candle','Like a Moth','Two more moths, and they burn.'],
 ['legs','wings','What Even Are You','Move another 12% faster.'],
 ['magpie','purse','Grave Goods','Gold gives 1 health too, now and then.'],
 ['vult','skull','Carrion','The vulture calls twice as often.']
];
/* heroes: the creature you begin as. beat: seconds between heartbeats */
const HERO={
 gry:{n:'Gryllus',full:'Gryllus, a face on legs',hp:100,sp:205,beat:1.15,start:[['lungs',1,0],['fork',2,0],['bow',-1,0]],col:'#f3c9a5',x:'A steady heart. A reliable set of legs. No torso to speak of.',rule:'Parts you attach get +10% damage for each pairing you wake up.'},
 hare:{n:'Hob',full:'Hob, the murderous hare',hp:80,sp:235,beat:0,start:[['axe',1,0],['legs',-1,1]],col:'#f5efe2',x:'His heart only beats when he runs. He has never once stood still.',rule:'Your heart beats by distance run, not by time.',cost:0,feat:'ch1'},
 snail:{n:'Sir Limax',full:'Sir Limax, knight of the snail',hp:140,sp:168,beat:1.9,start:[['shell',1,0],['bow',0,-1],['cat',-1,0]],col:'#d9c27e',x:'Undefeated. Unhurried.',rule:'A slow heart that beats at double strength. Leaping pulls you into your shell instead: nothing can hurt you for a second and a half.',feat:'snail'},
 twin:{n:'The Brothers',full:'The Brothers Ambrose',hp:95,sp:195,beat:.8,start:[['adder',1,0],['harp',-1,0]],col:'#e9b89a',x:'Two heads, one habit, no agreement.',rule:'Your heart beats fast, but to one side at a time: front, then back.',feat:'pairs'},
 bone:{n:'Old Bones',full:'Old Bones, dancing',hp:95,sp:215,beat:2.6,start:[['skull',1,0],['horn',-1,0],['scythe',0,1]],col:'#f6f0dc',x:'No heart at all. Borrows a beat from each thing that dies.',rule:'Your heart barely beats, but every kill is a heartbeat at 70% strength.',feat:'ch3'},
 pig:{n:'Dame Grunnia',full:'Dame Grunnia, who plays the pipes',hp:115,sp:190,beat:1.25,start:[['trump',1,0],['drum',-1,0],['harp',0,-1]],col:'#f2a9a0',x:'A sow with bagpipes and a grievance.',rule:'Each beat without being hurt makes the next 3% stronger, up to +90%. Being hurt halves it.',feat:'win'}
};
/* creatures. b: behaviour in sim.js. drop: the part it is made of */
const MOBS={
 hare:{n:'Murderous hare',hp:16,sp:120,r:17,dmg:8,b:'hop',drop:'axe',g:1},
 fishy:{n:'Fish with legs',hp:11,sp:150,r:15,dmg:6,b:'chase',drop:'fish',g:1},
 snailk:{n:'Snail knight',hp:46,sp:46,r:25,dmg:12,b:'chase',arm:3,drop:'shell',g:2},
 ape:{n:'Ape archer',hp:18,sp:88,r:17,dmg:8,b:'shoot',drop:'bow',g:2},
 trum:{n:'Rude trumpeter',hp:28,sp:70,r:19,dmg:9,b:'cone',drop:'trump',g:2},
 goosey:{n:'Goose',hp:8,sp:165,r:13,dmg:5,b:'flock',drop:'goose',g:1},
 frogg:{n:'Frog',hp:24,sp:300,r:18,dmg:10,b:'leap',drop:'frog',g:2},
 skel:{n:'Dancing skeleton',hp:26,sp:105,r:17,dmg:9,b:'rise',drop:'skull',g:2},
 dogk:{n:'Hound at arms',hp:42,sp:80,r:21,dmg:14,b:'charge',drop:'boar',g:3},
 owly:{n:'Owl',hp:30,sp:60,r:18,dmg:8,b:'blink',drop:'owl',g:3},
 catb:{n:'Cat bishop',hp:40,sp:62,r:20,dmg:8,b:'bless',drop:'mitre',g:4},
 pigp:{n:'Piping pig',hp:52,sp:52,r:22,dmg:9,b:'ring',drop:'harp',g:3},
 hogg:{n:'Hedgehog',hp:30,sp:230,r:17,dmg:10,b:'roll',drop:'hedge',g:2},
 fox:{n:'Fox friar',hp:32,sp:84,r:19,dmg:9,b:'fire',drop:'candle',g:3},
 blem:{n:'Blemmye',hp:110,sp:58,r:30,dmg:16,b:'stomp',drop:'belly',g:5},
 blot:{n:'Ink blot',hp:34,sp:72,r:22,dmg:8,b:'blot',drop:'inkh',g:2},
 blotl:{n:'Droplet',hp:9,sp:130,r:12,dmg:5,b:'chase',drop:'inkh',g:0},
 wyrm:{n:'Wyvern',hp:70,sp:95,r:24,dmg:11,b:'breath',drop:'drake',g:5}
};
const BOSS={
 snail:{n:'The Great Snail',t:'and the knight who lost to it',hp:2300,sp:60,r:62,dmg:16,drop:['shell','shield','bow'],g:25},
 king:{n:'King of the Hares',t:'who hunts the huntsmen',hp:15000,sp:110,r:50,dmg:16,drop:['drum','axe','crown'],g:35},
 worm:{n:'The Bookworm',t:'who has eaten better stories than yours',hp:100000,sp:170,r:34,dmg:17,drop:['worm','knot','ouro'],g:45},
 hand:{n:'The Scribe',t:'who has decided to start again',hp:340000,sp:0,r:58,dmg:20,drop:['hand','psalt'],g:60}
};
const CH=[
 {n:'The Book of Beasts',pages:5,boss:'snail',bg:'lapis',mobs:[['hare',5],['fishy',5],['snailk',2],['ape',2],['goosey',3],['trum',1]]},
 {n:'The Hares\' Revenge',pages:5,boss:'king',bg:'verm',mobs:[['hare',4],['trum',3],['ape',3],['frogg',3],['dogk',2],['goosey',3],['hogg',2],['snailk',2]]},
 {n:'The Office of the Dead',pages:5,boss:'worm',bg:'green',mobs:[['skel',5],['fox',3],['owly',2],['catb',2],['pigp',2],['blot',3],['hogg',2],['dogk',2]]},
 {n:'The Black Hours',pages:4,boss:'hand',bg:'black',mobs:[['skel',3],['wyrm',2],['blem',2],['owly',2],['blot',3],['pigp',2],['catb',2],['fox',2],['frogg',3]]}
];
const GOAL={slay:{n:'Clear the page',x:'Wave after wave.'},light:{n:'Light the initials',x:'Stand on each letter until it glows.'},hunt:{n:'Hunt the named',x:'Kill the creatures with red names.'},last:{n:'Outlast the page',x:'Stay alive until it turns.'}};
const PRIZE={part:{n:'A finer part'},gloss:{n:'A gloss'},gold:{n:'Gold'},err:{n:'An erratum'},mend:{n:'Mending'}};
const STOP={market:{n:'The Binder\'s Stall',x:'Buy parts, glosses and mending.'},odd:{n:'Something odd',x:'An encounter. Hard to say more.'},desk:{n:'The Writing Desk',x:'Raise one part a level.'}};
/* complications */
const TWIST={
 none:{n:'',x:''},
 rain:{n:'Rain of ink',x:'Ink falls where you stand.',c:3},
 quick:{n:'Written in haste',x:'Creatures are 25% faster.',c:2},
 crowd:{n:'Crowded margin',x:'A third more creatures.',c:2},
 dark:{n:'By candlelight',x:'You can only see close by.',c:3},
 big:{n:'Enlarged',x:'Creatures are bigger and tougher.',c:2},
 named:{n:'A named guest',x:'A red-named creature arrives.',c:1}
};
const NAMED={swift:{n:'the Swift',x:1},vast:{n:'the Vast',x:1},many:{n:'the Many',x:1},thorny:{n:'the Thorny',x:1},blessed:{n:'the Blessed',x:1}};
/* odd encounters: o = options [label, hint, action] ; actions read in ui.js */
const ODD=[
 {id:'well',n:'A well with a face',x:'It opens its mouth and waits. It has clearly been fed before.',o:[['Feed it a part','Lose a part of your choice. Get a better one.','feed'],['Feed it 25 gold','Something comes back up.','g25part'],['Whisper a secret','Heal 30.','heal30']]},
 {id:'nun',n:'A nun picking unusual fruit',x:'She doesn\'t look up. "You can have one. Don\'t ask which tree."',o:[['Take one','+25 health, and you grow a Wooden Tree.','tree'],['Ask which tree','She sighs. Gain a gloss, lose 20 health.','gloss20'],['Walk on','Gain 15 gold she dropped.','gold15']]},
 {id:'duel',n:'A knight challenges a snail',x:'Both turn to you. Evidently you are the referee.',o:[['The snail wins','Gain a Snail Shell with an erratum.','shellerr'],['The knight wins','Gain a Kite Shield.','shield'],['Nobody wins','Fight your way out for double gold.','brawl']]},
 {id:'scr',n:'A scribe asleep at his desk',x:'His quill is still moving.',o:[['Nudge his elbow','Every part you have gets a chance at an erratum.','errall'],['Steal his ink','Raise a random part one level.','up1'],['Tuck him in','Heal fully.','healfull']]},
 {id:'cat',n:'Paw prints across the page',x:'A cat has walked through the wet ink and left. There is evidence.',o:[['Follow them','Gain a Bad Cat. It was always going to be a cat.','cat'],['Clean up','Gain a gloss.','gloss'],['Add your own','+20 health, forever.','hp20']]},
 {id:'phys',n:'A physician and his bucket',x:'"Too much blood," he says, without examining you.',o:[['Let him bleed you','Lose 35 health. Raise two random parts.','bleed'],['Ask for something stronger','Gain a Leech.','leech'],['Bleed him','Gain 30 gold.','gold30']]},
 {id:'mouth',n:'The mouth of hell, half-finished',x:'The scribe ran out of red. It can only chew.',o:[['Climb in','Lose half your health. Gain a miraculous part.','hell'],['Throw in a part','Lose a part. Gain two glosses.','feed2'],['Shut it politely','Heal 20.','heal20']]},
 {id:'snake',n:'An adder doing sums',x:'"You have fewer parts than you think," it says.',o:[['Let it check','Copy one of your parts, flaws and all.','copy'],['Correct its working','Gain 20 gold and an Adder.','adder'],['Say nothing','Redraw all errata on your body.','reerr']]},
 {id:'moon',n:'The moon, up close',x:'It is making the face. It wants something from you.',o:[['Make the face back','Gain a Moon With a Face.','moon'],['Look away','Your heart beats 5% faster for the rest of the book.','beat5'],['Ask for its autograph','Gain 25 gold.','gold25']]},
 {id:'hole',n:'A hole in the parchment',x:'The calf had an insect bite. The scribe wrote around it. You can see the next chapter.',o:[['Squeeze through','Skip the next page. Lose 15 health.','skip'],['Widen it','Your body can grow one ring wider. Lose 25 of your maximum health.','wide'],['Reach in','Gain a random part.','part']]}
];
/* things you keep between books */
const UP={
 hp:{n:'Better vellum',x:'+10 starting health',max:5,c:[8,14,22,32,45]},
 dmg:{n:'A sharper quill',x:'+5% damage',max:5,c:[10,16,25,36,50]},
 re:{n:'Scraping knife',x:'+1 redraw on every choice',max:2,c:[14,34]},
 gold:{n:'Patron\'s purse',x:'Start with 20 more gold',max:3,c:[8,16,28]},
 pick:{n:'Opening flourish',x:'Choose a part before the first page',max:1,c:[25]},
 four:{n:'Wider shelf',x:'A fourth part to choose from',max:1,c:[60]},
 skin:{n:'Second skin',x:'Survive one killing blow each book with 1 health',max:1,c:[70]},
 start:{n:'A good first line',x:'Start with a gloss',max:1,c:[55]}
};
const QUIRE=[null,{n:'The second quire',x:'18 more parts can appear.',c:20},{n:'The lost quire',x:'6 more parts, including the rudest ones.',c:45}];
const FEAT={
 ch1:{n:'Escargot',x:'Beat the Great Snail.',p:10},
 ch2:{n:'Hare today',x:'Beat the King of the Hares.',p:15},
 ch3:{n:'Unread',x:'Beat the Bookworm.',p:20},
 win:{n:'Finis',x:'Beat the Scribe.',p:40},
 snail:{n:'Professional courtesy',x:'Kill 25 snail knights, over any number of books.',p:8,n2:25},
 pairs:{n:'Matchmaker',x:'Wake up 3 pairings in one book.',p:10},
 pairs10:{n:'Grotesquerie',x:'Discover 10 different pairings.',p:25},
 parts14:{n:'What a piece of work',x:'Carry 14 parts at once.',p:15},
 lv3:{n:'Fully illuminated',x:'Raise a part to level 3.',p:10},
 pow:{n:'Palpitations',x:'Send a pulse of strength 6 into a part.',p:20},
 hit:{n:'Heavy-handed',x:'Deal 500 damage in one hit.',p:15},
 kill:{n:'Cleaner margins',x:'Kill 1,000 creatures in all.',p:15,n2:1000},
 nohit:{n:'Unsmudged',x:'Beat a boss without being hurt.',p:25},
 small:{n:'Less is more',x:'Beat the King of the Hares with six parts or fewer.',p:25},
 rich:{n:'Usury',x:'Hold 150 gold.',p:10},
 deep:{n:'Apocrypha',x:'Reach five pages past the end.',p:30},
 pen5:{n:'Mortification',x:'Finish the book with five penances.',p:50},
 all6:{n:'Full cast',x:'Finish the book as three different creatures.',p:50}
};
const PEN=['Creatures have 15% more health.','Bosses have 25% more health.','You heal 30% less.','Creatures hit 25% harder.','Pages hold more creatures.','Markets charge 40% more.','Named creatures arrive twice as often.','Creatures are 12% faster.','Start with 25 less health.','The Scribe is wide awake.'];
const TIPS=[
 'Your heart beats on its own. Every beat runs outward through your body and sets off each part it reaches.',
 'Order matters. A horn between your heart and a weapon makes that weapon hit harder.',
 'Put the same part on top of itself to raise its level.',
 'Your front is whichever way you are walking.',
 'A bigger body hits harder, and is easier to hit.',
 'Some parts wake up when they touch each other. The book will remember the ones you find.',
 'A part that gets hit goes quiet for two beats. Hide the good ones behind something.'
];
if(typeof module!=='undefined')module.exports={INK,PARTS,ERR,GLOSS,PAIR,HERO,MOBS,BOSS,CH,GOAL,PRIZE,STOP,TWIST,NAMED,ODD,UP,QUIRE,FEAT,PEN,TIPS,RAR,RC};

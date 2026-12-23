/* Ball & Chain: every inmate, item, enemy and line of dialogue. No logic beyond small stat functions. */
const CAST={
 bru:{n:'Brunhilde',full:'Brunhilde Vom Damm',col:'#ff5f9e',m:2.2,r:.78,acc:.86,crime:'Broke every window in the opera house with a single note. Then did the encore.',
  sw:'Ploughs straight through crowds without slowing.',pl:'Slams hit harder and wider than anyone else\'s.',
  q:['From the top!','I was told there would be an audience.','Nobody claps in here.','That was a B flat.','Mind the costume.','Bring flowers.']},
 fin:{n:'Fingers',full:'Fingers O\'Malley',col:'#ff8a1e',m:1,r:.6,acc:1.08,crime:'Eight counts of pickpocketing. All at the same time.',
  sw:'Picks pockets on every hit. Buttons fall out.',pl:'Grabs nearby guards and holds them still.',
  q:['Nice watch. Was it yours?','I only need six for this.','Finders keepers.','Check your pockets, pal.','Can\'t cuff what you can\'t count.','Every door\'s open if you\'re polite.']},
 wik:{n:'Wick',full:'Wick Tallow',col:'#ff4a2f',m:.85,r:.54,acc:1.1,crime:'Arson. Insists it was somebody\'s birthday.',
  sw:'Leaves a trail of fire.',pl:'Bursts into a ring of flame.',
  q:['Make a wish.','Is it warm, or is it me?','I\'m feeling a bit short today.','Don\'t blow this.','Happy birthday!','I burn bright on Tuesdays.']},
 zap:{n:'Zapf',full:'Professor Ottoline Zapf',col:'#ffd21f',m:1,r:.58,acc:1.05,crime:'Plugged herself into the city to see what would happen. Found out.',
  sw:'Builds up charge as she travels.',pl:'Lets it all go as forked lightning.',
  q:['Hypothesis: ouch.','Currently fine. Currently!','Watts going on?','Note to self: more.','Stand clear of the professor.','Peer review this.']},
 cac:{n:'Prickle',full:'Prickle Jones',col:'#39c45a',m:1.15,r:.6,acc:1,crime:'Aggravated hugging.',
  sw:'Sticks needles in. Every later hit hurts more.',pl:'Fires needles in every direction.',
  q:['Come here, you!','I just want to be held.','Free hugs.','You\'ve got something on your face.','Group hug!','I water myself.']},
 nan:{n:'Nana Boom',full:'Nana Boom',col:'#8f7bff',m:.8,r:.52,acc:1.1,crime:'Knitted forty jumpers. Thirty-nine of them ticked.',
  sw:'Drops yarn bombs as she goes.',pl:'Sets off every bomb at once.',
  q:['Cover your ears, dear.','You look cold. Here.','Knit one, hurl two.','You\'re far too thin.','Back in my day we dug.','Who wants a toffee?']},
 jel:{n:'Wobbleton',full:'Lord Wobbleton',col:'#25d3dc',m:1,r:.64,acc:1.04,crime:'Impersonating a dessert at a state dinner.',
  sw:'Bounces off walls, faster and harder each time.',pl:'Boings everyone nearby across the room.',
  q:['Do excuse the wobble.','One simply bounces back.','I am not a pudding.','Boing, as they say.','Chilled, thank you.','Serve me right.']}
};
const ORDER=['bru','fin','wik','zap','cac','nan','jel'];
const key2=(a,b)=>ORDER.indexOf(a)<ORDER.indexOf(b)?a+b:b+a;
const DUO={
 brufin:['Grand Larceny','Slams shake the buttons out of everyone they hit.'],
 bruwik:['Burnt Soprano','Every slam leaves a ring of fire.'],
 bruzap:['Power Ballad','Slams throw lightning at two guards.'],
 brucac:['Rough Hug','Slams stick three needles in everyone they hit.'],
 brunan:['Dinner Theatre','Bombs have 40% bigger blasts and hit 30% harder.'],
 brujel:['Trampoline Act','Swapping flings your partner 30% faster.'],
 finwik:['Hot Goods','Picking up a button scorches the nearest guard.'],
 finzap:['Live Wires','Held guards get shocked over and over.'],
 fincac:['Pins and Needles','Held guards fill up with needles.'],
 finnan:['Yarn Heist','Held guards get a bomb slipped in a pocket.'],
 finjel:['Slippery Customers','Slack refills twice as fast.'],
 wikzap:['Rolling Blackout','Lightning hits burning guards for double.'],
 wikcac:['Controlled Burn','Needles set guards alight.'],
 wiknan:['Short Fuse','Bombs go off sooner and leave fire behind.'],
 wikjel:['Crème Brûlée','Fire lasts twice as long.'],
 zapcac:['Lightning Rods','Lightning hits guards with needles for double.'],
 zapnan:['Remote Detonator','Bomb blasts throw lightning.'],
 zapjel:['Static Cling','Bouncing off a wall throws lightning.'],
 cacnan:['Shrapnel Knitting','Bombs spray needles.'],
 cacjel:['Bouncy Cactus','Bouncing off a wall fires needles.'],
 nanjel:['Rubber Bombs','Bouncing off a wall drops a bomb.']
};
/* stat block every run starts from */
const BASE=()=>({all:1,swing:1,slam:1,chain:1,bowl:1,wall:1,fire:1,shock:1,bomb:1,needle:1,speed:1,len:1,fling:1,slamR:1,bombR:1,knock:1,crit:.05,hp:6,slackMax:1,slackGain:1,plough:0,magnet:1.6,butt:1,dodge:0,burnT:1,price:1,
 ignite:0,chainShock:0,killBomb:0,hitNeedle:0,hold:3,holdT:1.6,bolts:2,charge:1,f:{}});
/* r: 0 common 1 uncommon 2 rare 3 dirty */
const ITEMS=[
 ['sock','Loaded Sock','Swinging hits do 20% more damage.',0,3,'swing',s=>s.swing+=.2],
 ['toecap','Steel Toecaps','Slams do 30% more damage.',0,3,'slam',s=>s.slam+=.3],
 ['links','Extra Links','The chain is 15% longer.',0,3,'chain',s=>s.len+=.15],
 ['grease','Axle Grease','Swing 10% faster.',0,3,'swing',s=>s.speed+=.1],
 ['barbed','Barbed Links','The chain itself does 60% more damage.',0,3,'chain',s=>s.chain+=.6],
 ['bowling','Bowling League','Guards thrown into guards do 40% more damage.',0,3,'throw',s=>s.bowl+=.4],
 ['brick','Brick Dust','Throwing guards into walls does 50% more damage.',0,3,'throw',s=>s.wall+=.5],
 ['salts','Smelling Salts','You can let loose for 35% longer.',0,2,'loose',s=>s.slackMax+=.35],
 ['soap','Soap on a Rope','You lose far less speed when you hit someone.',0,2,'swing',s=>s.plough+=.3],
 ['pudding','Extra Pudding','One more heart, and it comes filled.',0,3,'body',s=>s.hp+=1],
 ['button','Lucky Button','10% more chance to hit for double.',0,3,'swing',s=>s.crit+=.1],
 ['magnet','Magnet Fillings','Pull in buttons from further away and find 25% more.',0,2,'money',s=>{s.magnet+=1.6;s.butt+=.25}],
 ['elbow','Elbow Pads','18% chance to shrug off a hit completely.',0,2,'body',s=>s.dodge+=.18],
 ['doormat','Wet Floor Sign','Guards fly 35% further.',0,2,'throw',s=>s.knock+=.35],
 ['zippo','Stolen Lighter','Swinging hits have a 30% chance to set guards alight.',1,2,'fire',s=>{s.ignite+=.3;s.fire+=.2}],
 ['cable','Frayed Cable','Chain hits shock whoever they touch.',1,2,'shock',s=>{s.chainShock+=1;s.shock+=.2}],
 ['cherry','Cherry Bombs','25% of guards drop a lit bomb when they go down.',1,2,'bomb',s=>{s.killBomb+=.25;s.bomb+=.15}],
 ['pins','Pincushion','Swinging hits leave a needle in.',1,2,'needle',s=>{s.hitNeedle+=1;s.needle+=.2}],
 ['shiv','Sharpened Spoon','70% more damage to guards who are stunned, held or in the air.',1,1,'throw',s=>s.f.shiv=1],
 ['whirl','Whirligig','Each full turn without swapping adds 12% damage, up to five turns.',1,1,'swing',s=>s.f.whirl=1],
 ['metro','Metronome','Each swap within 1.2 seconds of the last adds 8% damage, up to five.',1,1,'slam',s=>s.f.metro=1],
 ['return','Return to Sender','Shots you bat back do triple damage and go through people.',1,1,'swing',s=>s.f.ret=1],
 ['knot','Double Knot','The chain stops incoming shots.',1,1,'chain',s=>s.f.knot=1],
 ['after','Aftershock','Every slam happens again half a second later, at 60% strength.',1,1,'slam',s=>s.f.after=1],
 ['rebound','Squash Court','Bouncing off a wall speeds you up and adds 50% to your next hit.',1,1,'swing',s=>s.f.rebound=1],
 ['foot','Fancy Footwork','Swapping makes you untouchable for a moment. Ready every 3 seconds.',1,1,'body',s=>s.f.foot=1],
 ['slip','Slipknot','The chain drags on guards it touches, and squeezes them when it\'s tight.',1,1,'chain',s=>s.f.slip=1],
 ['bribe','Bribe Fund','3% more damage for every 10 buttons you carry, up to 60%.',1,1,'money',s=>s.f.bribe=1],
 ['shine','Toilet Moonshine','Getting hit makes you do 60% more damage for 7 seconds.',1,1,'body',s=>s.f.shine=1],
 ['third','Third Wheel','A cannonball hangs from the middle of your chain.',2,1,'chain',s=>s.f.third=1],
 ['fork','Tuning Fork','When the chain snaps tight at speed, it rings out a shockwave.',2,1,'chain',s=>s.f.fork=1],
 ['cooker','Pressure Cooker','The longer someone stays planted, the bigger the next slam. Up to triple.',2,1,'slam',s=>s.f.cooker=1],
 ['react','Chain Reaction','Guards beaten by another guard explode.',2,1,'throw',s=>s.f.react=1],
 ['powder','Black Powder','Guards beaten against a wall explode.',2,1,'throw',s=>s.f.powder=1],
 ['storm','Eye of the Storm','Every full turn drags guards toward your planted partner.',2,1,'swing',s=>s.f.storm=1],
 ['card','Get Out of Jail Card','Once this run, going down gets you back up with 3 hearts.',2,1,'body',s=>s.f.card=1],
 ['twin','Twin Sentence','While you\'re loose, the chain does triple damage.',2,1,'loose',s=>s.f.twin=1],
 ['exec','Last Meal','Guards under 20% health go down to any hit.',2,1,'swing',s=>s.f.exec=1],
 ['domino','Domino Theory','Each guard knocked down by another makes the next one hit 30% harder.',2,1,'throw',s=>s.f.domino=1],
 ['over','Red Hot Shackle','At top speed you set guards alight and shots can\'t touch you.',2,1,'fire',s=>s.f.over=1],
 ['glass','Glass Jaw','60% more damage with everything. Two fewer hearts.',3,1,'swing',s=>{s.all+=.6;s.hp-=2}],
 ['lead','Lead Boots','Slams do double. You swing 15% slower.',3,1,'slam',s=>{s.slam+=1;s.speed-=.15}],
 ['leash','Short Leash','Swinging hits do 70% more. The chain is a third shorter.',3,1,'swing',s=>{s.swing+=.7;s.len-=.33}],
 ['debt','Overdue Debt','90 buttons right now. Everything costs 50% more.',3,1,'money',s=>s.price+=.5],
 ['jitter','Prison Coffee','Slams do 80% more, but you swap by yourself every 2.5 seconds.',3,1,'slam',s=>{s.slam+=.8;s.f.jitter=1}],
 ['rust','Rusty Links','Fire, lightning, bombs and needles do 70% more. No more hearts from lunch.',3,1,'fire',s=>{s.fire+=.7;s.shock+=.7;s.bomb+=.7;s.needle+=.7;s.f.rust=1}]
].map(a=>({id:a[0],n:a[1],d:a[2],r:a[3],max:a[4],tag:a[5],ap:a[6]}));
const TRICKS=[
 ['highc','bru','High C','Slams reach 50% further and shatter shots.',s=>{s.slamR+=.5;s.f.highc=1}],
 ['dive','bru','Stage Dive','Landing after letting loose is a triple-strength slam.',s=>s.f.dive=1],
 ['encore','bru','Encore','Every guard beaten by a slam adds 2% slam damage for the rest of the run.',s=>s.f.encore=1],
 ['hands','fin','Many Hands','Fingers holds three more guards, for twice as long.',s=>{s.hold+=3;s.holdT*=2}],
 ['squeeze','fin','Tight Squeeze','Held guards take steady damage.',s=>s.f.squeeze=1],
 ['sleight','fin','Sleight of Hand','One free item in every shop, and twice the pickpocketing.',s=>s.f.sleight=1],
 ['slow','wik','Slow Burn','Burning lasts twice as long.',s=>s.burnT*=2],
 ['flash','wik','Flashpoint','Burning guards explode when they go down.',s=>s.f.flash=1],
 ['both','wik','Both Ends','Wick\'s partner leaves a fire trail too.',s=>s.f.both=1],
 ['volt','zap','High Voltage','Two more bolts every time lightning strikes from Zapf.',s=>s.bolts+=2],
 ['conduct','zap','Conductor','Charge builds twice as fast.',s=>s.charge*=2],
 ['ground','zap','Badly Earthed','Lightning stuns for a second.',s=>s.f.ground=1],
 ['extra','cac','Extra Prickly','Needles do 70% more.',s=>s.needle+=.7],
 ['photo','cac','Photosynthesis','Every 14 guards beaten with needles in them heals a heart.',s=>s.f.photo=1],
 ['thorn','cac','Thorn Ring','Prickle fires twice as many needles.',s=>s.f.thorn=1],
 ['knit','nan','Knit Two','Bombs come in pairs.',s=>s.f.knit=1],
 ['yarn','nan','Big Ball of Yarn','Blasts are 40% bigger.',s=>s.bombR+=.4],
 ['cosy','nan','Tea Cosy','Every 10 seconds, the next hit on you does nothing.',s=>s.f.cosy=1],
 ['wob','jel','Maximum Wobble','Each bounce adds twice as much damage.',s=>s.f.wob=1],
 ['split','jel','Second Helping','Bounces shake off a little jelly that ricochets around.',s=>s.f.split=1],
 ['absorb','jel','Absorbent','Every 45 hits heals a heart.',s=>s.f.absorb=1]
].map(a=>({id:a[0],who:a[1],n:a[2],d:a[3],ap:a[4],r:1,max:1,trick:1}));
const ITEM=Object.fromEntries([...ITEMS,...TRICKS].map(i=>[i.id,i]));
const RAR=['Common','Choice','Rare','Dirty'];

const FOES={
 screw:{n:'Screw',hp:30,m:1,r:.5,sp:2.7,c:2,ai:'melee',rng:1.5,wind:.62,atk:'lunge'},
 runt:{n:'Turnkey',hp:12,m:.5,r:.36,sp:4.3,c:1,ai:'melee',rng:1.0,wind:.42,atk:'lunge'},
 whis:{n:'Whistler',hp:22,m:.9,r:.46,sp:2.3,c:3,ai:'ranged',rng:8,wind:.8,atk:'shot'},
 riot:{n:'Riot Guard',hp:52,m:1.7,r:.62,sp:1.9,c:4,ai:'melee',rng:1.6,wind:.7,atk:'lunge',shield:1},
 hound:{n:'Hound',hp:20,m:.7,r:.44,sp:3.4,c:3,ai:'hound',rng:5.5,wind:.5,atk:'dash'},
 lob:{n:'Grenadier',hp:28,m:1,r:.5,sp:2,c:4,ai:'ranged',rng:9,wind:.8,atk:'lob'},
 sock:{n:'Sock Monster',hp:34,m:1.1,r:.58,sp:3,c:4,ai:'melee',rng:1.4,wind:.5,atk:'lunge',split:1},
 nurse:{n:'Matron',hp:40,m:1.1,r:.55,sp:2.4,c:4,ai:'nurse',rng:7,wind:1,atk:'heal'},
 brute:{n:'Bruiser',hp:95,m:3,r:.85,sp:1.8,c:7,ai:'melee',rng:2.4,wind:.95,atk:'pound'},
 cook:{n:'Line Cook',hp:34,m:1.1,r:.52,sp:2.3,c:4,ai:'ranged',rng:7,wind:.7,atk:'pan'},
 snipe:{n:'Tower Rifle',hp:26,m:.9,r:.46,sp:1.6,c:5,ai:'ranged',rng:14,wind:1.25,atk:'snipe'},
 crate:{n:'Crate',hp:8,m:.9,r:.55,sp:0,c:0,ai:'none',prop:1},
 drum:{n:'Fuel Drum',hp:10,m:1.2,r:.5,sp:0,c:0,ai:'none',prop:1,boom:1},
 bulk:{n:'Officer Bulkhead',hp:1300,m:9,r:1.15,sp:2,boss:1,ai:'bulk'},
 mangle:{n:'Mother Mangle',hp:2500,m:14,r:1.35,sp:0,boss:1,ai:'mangle'},
 stew:{n:'Chef Grislé',hp:4600,m:14,r:1.3,sp:1.4,boss:1,ai:'stew'},
 warden:{n:'The Warden',hp:7200,m:8,r:1,sp:2.3,boss:1,ai:'warden'}
};
const WINGS=[
 {n:'The Cells',boss:'bulk',tag:'Officer Bulkhead runs this floor. In straight lines, mostly.',tip:'He charges. Stretch the chain across his path and he trips.',
  pool:[['screw',5],['runt',4],['whis',2]],late:[['hound',2],['riot',1]]},
 {n:'The Laundry',boss:'mangle',tag:'Soap on the floor, socks with opinions.',tip:'Bat her laundry straight back at her.',
  pool:[['screw',3],['runt',3],['sock',4],['whis',2],['hound',2]],late:[['riot',2],['nurse',2]]},
 {n:'The Kitchens',boss:'stew',tag:'Nobody has ever sent anything back.',tip:'He leans in to sweep with the ladle. Hit him while he recovers.',
  pool:[['screw',2],['cook',4],['lob',3],['riot',3],['runt',3]],late:[['brute',3],['nurse',2]]},
 {n:'The Yard',boss:'warden',tag:'One wall left. He\'s standing in front of it.',tip:'He has a ball and chain too. When he throws it, hit it home.',
  pool:[['riot',3],['hound',4],['snipe',2],['lob',2],['screw',2]],late:[['brute',3],['nurse',2],['cook',2]]}
];
const RANKS=[['Petty',0],['Rowdy',12],['Disorderly',30],['Grievous',60],['Felonious',105],['Most Wanted',170]];
const REWARD={item:['Contraband','Pick one of three items'],trick:['Trick','A new trick for one of your pair'],cash:['Buttons','A jar of buttons'],heal:['Lunch','Two hearts back'],shop:['Commissary','Spend your buttons'],deal:['Visitor','Someone wants to make a deal'],elite:['Trouble','A tougher fight, and better contraband'],boss:['The way out','The boss of this wing']};
/* meta: the tunnel */
const DIG=[
 ['heart','Thicker Skin','Start with one more heart.',12,2],
 ['cash','Sewn-in Pockets','Start with 25 buttons.',10,3],
 ['roll','Second Opinion','One free reroll when you pick contraband.',15,3],
 ['loose','Filed Links','Let loose for 20% longer.',18,2],
 ['start','Care Package','Start each run with a piece of contraband.',35,1],
 ['luck','Inside Man','Better chance of rare contraband.',25,3],
 ['lunch','Seconds','Lunch heals one more heart.',20,1],
 ['dmg','Yard Workout','5% more damage.',22,4],
 ['shop','Friend at the Commissary','Everything is 15% cheaper.',25,2],
 ['door','Skeleton Key','Always a third door to choose from.',40,1]
].map(a=>({id:a[0],n:a[1],d:a[2],c:a[3],max:a[4]}));
const YEARS=['','Guards have 15% more health.','More guards in every room.','Guards move and attack 12% faster.','Start with one less heart.','Tougher guards turn up more often.','Bosses have 30% more health.','Lunch only heals one heart.','Everyone hits for two hearts in The Yard.'];
/* rap sheet: id, name, how, spoons */
const FEATS=[
 ['first','First Offence','Beat your first guard.',3],['boss1','Officer Down','Beat Officer Bulkhead.',8],['trip','Tripping Hazard','Trip Officer Bulkhead with the chain.',6],['boss2','Spin Cycle','Beat Mother Mangle.',12],['boss3','Compliments to the Chef','Beat Chef Grislé.',16],['win','Over the Wall','Escape.',30],
 ['bowl5','Ten-Pin','Take down five guards with other guards in one room.',6],['pit10','Solitary Confinement','Drop ten guards down holes in one run.',6],['rank','Most Wanted','Reach the top rank.',8],['bat','Return to Sender','Beat a guard with a shot you batted back.',5],['nohit','Good Behaviour','Beat a boss without being hit.',15],['kill5','Five for One','Take down five guards with one swing.',8],
 ['full','Bulk Buyer','Hold 14 pieces of contraband at once.',10],['dirty','Dirty Business','Win with two Dirty items.',20],['year3','Extended Stay','Escape with 3 years added.',20],['year8','Life Sentence','Escape with 8 years added.',60],['rich','Button Baron','Carry 200 buttons.',8],['all','Full House','Free every inmate.',15]
].map(a=>({id:a[0],n:a[1],d:a[2],s:a[3]}));
const DEALS=[
 {who:'The Lawyer',col:'#2d3b52',t:'"I can get you something special. My fee is purely anatomical."',o:[['Give up a heart for a rare item',R=>R.run.max>2,'heart4rare'],['Pay 40 buttons for two choice items',R=>R.run.cash>=40,'cash4two'],['Ask him to leave',()=>1,'none']]},
 {who:'Cousin Morris',col:'#8a4b2a',t:'"I baked you a cake. There\'s a file in it. Or possibly a wasp."',o:[['Eat the cake',()=>1,'cake'],['Sell him a story for 35 buttons',()=>1,'story'],['Pretend you don\'t know him',()=>1,'none']]},
 {who:'The Fortune Teller',col:'#1c8f8a',t:'"I see a long journey. I see a small man, shouting. I see you owe me money."',o:[['Swap one item for a random one a grade better',R=>Object.keys(R.run.items).length>0,'swap'],['Pay 30 buttons to copy an item you own',R=>R.run.cash>=30&&R.copyable().length>0,'copy'],['Cover her crystal ball',()=>1,'none']]},
 {who:'A Man in Two Coats',col:'#b3242f',t:'"Fell off a lorry. Don\'t ask which lorry. Don\'t ask who was driving."',o:[['Take a Dirty item, and a heart to go with it',()=>1,'dirty'],['Take 45 buttons and lose a heart',R=>R.run.hp>1,'blood'],['You saw nothing',()=>1,'none']]}
];
const BANTER={
 brufin:[['bru','Hands where I can see them.'],['fin','How long have you got?']],
 bruwik:[['wik','You sing, I\'ll set the mood.'],['bru','You set the curtains.']],
 bruzap:[['bru','I need more light.'],['zap','I need a bigger fuse.']],
 brucac:[['cac','Duet?'],['bru','From over there, please.']],
 brunan:[['nan','I saw you in Tosca, dear.'],['bru','And the ticking?'],['nan','That was me.']],
 brujel:[['jel','Madam, you are a force of nature.'],['bru','You are a side dish.']],
 finwik:[['fin','Smells like something\'s burning.'],['wik','Thank you!']],
 finzap:[['zap','Don\'t touch that.'],['fin','Which hand?']],
 fincac:[['cac','High five?'],['fin','Absolutely not.']],
 finnan:[['nan','I counted my needles this morning.'],['fin','You should count them again.']],
 finjel:[['jel','Where is my monocle?'],['fin','Where are any of our monocles?']],
 wikzap:[['wik','Nobody needs candles since you lot.'],['zap','I said I was sorry.']],
 wikcac:[['cac','You seem warm.'],['wik','You seem dry.']],
 wiknan:[['nan','Have you got a light, dear?'],['wik','I\'ve been waiting my whole life.']],
 wikjel:[['wik','I do a lovely caramel top.'],['jel','Keep your distance.']],
 zapcac:[['zap','Fascinating. Every spine is an aerial.'],['cac','I get the football scores.']],
 zapnan:[['zap','What\'s the timer set to?'],['nan','What\'s a timer?']],
 zapjel:[['jel','One\'s hair is standing up.'],['zap','You haven\'t got hair.'],['jel','Precisely.']],
 cacnan:[['nan','I\'ll knit you some sleeves.'],['cac','They won\'t last.']],
 cacjel:[['cac','Hug?'],['jel','I would simply burst.']],
 nanjel:[['nan','My Harold loved jelly.'],['jel','Let us change the subject.']]
};
if(typeof module!=='undefined')module.exports={CAST,ORDER,key2,DUO,BASE,ITEMS,TRICKS,ITEM,RAR,FOES,WINGS,RANKS,REWARD,DIG,YEARS,FEATS,DEALS,BANTER};

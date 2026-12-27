"use strict";
/* ============================================================================
   THE SCRIPT. Every word the characters say lives in this file, so it is the
   only one you need to touch to rewrite a story.

   Each story is a list of episodes. An episode has:
     n     the episode's name
     cue   what pops up over the bathroom while the camera moves in
     say   the opening scene
     cta   the words on the button that starts the level
     end   the closing scene
     next  the "Next time" teaser

   A line is ['who', 'what they say'].
     Use '_' as the speaker for a caption with nobody talking.
     Add {set:'name'} as a third item to change the background from that line on.
     Roll Model sets: home, office, video, floor, vent, night, stars
     Corn Voyage sets: can, plate, organ (the level itself), bowl
   Speakers for each story are listed at the top of it.
   ============================================================================ */

/* PACING. Seconds of bathroom time before each new episode turns up.
   wait[0] is the gap after episode 1, wait[1] after episode 2, and so on.
   From episode number `free` (counting from 0) the player can carry on whenever
   they like from the Stories tab. `gap` keeps two stories from colliding.
   `gate` is the place for roadblocks: return a string to hold an episode back
   and show that string in the Stories tab, or '' to let it through. */
const PACE = {
  wait: [240, 480, 840, 1200],
  free: 4,
  gap: 100,
  gate: (story, episode) => ''
};

const SCRIPT = {

/* ---------------------------------------------------------------- ROLL MODEL
   dud Dudley · brenda Brenda · atlas Grandpa Atlas · rolf Rolf · todd Todd (a tick)
   vac Sir Sucks-a-Lot */
roll: [
 { n: 'First day',
   cue: ['They do good work, don’t they?', 'You’ve never once wondered who they are.'],
   say: [
    ['_', 'Behind the skirting board, third crack on the left.', {set: 'home'}],
    ['atlas', 'Post’s come. It’s either a job or another coupon.'],
    ['dud', 'Grandpa. Grandpa! “Dear Applicant Four Thousand, One Hundred and Eighteen.” That’s me! I’m him!'],
    ['dud', '“We are thrilled to inform you that everyone else said no.”'],
    ['atlas', 'Dung Beetle LLC. They’ve got the whole bathroom floor now. What’s it pay?'],
    ['dud', 'It says “competitive.”'],
    ['atlas', 'Who’s it competing with?'],
    ['dud', 'It doesn’t say. But it does say we’re a family!'],
    ['atlas', '…Take my old hat, lad. It’s behind the door.'],
    ['dud', 'It’s a bit big.'],
    ['atlas', 'It was big on me, too. You grow into it. Or you get used to not seeing much.'],
    ['brenda', 'Rollins? Brenda. Shift manager. Sign here. Don’t read it, it only upsets people.', {set: 'office'}],
    ['dud', 'What exactly do we do, ma’am?'],
    ['brenda', 'The giant upstairs misses. We roll up the miss and put it down the hole. Giant looks down, sees a clean floor, thinks, “Huh. Clean floor.”'],
    ['dud', 'And then they thank us?'],
    ['brenda', 'Hon, if we do it right, they never find out there’s an “us.”']],
   cta: 'Start your first day',
   end: [
    ['dud', 'It went down the hole! And it made a NOISE!', {set: 'floor'}],
    ['brenda', 'They all make the noise. Good ball, though. Very round.'],
    ['dud', 'Do you think the giant saw?'],
    ['brenda', 'Giant looked right at you. Then checked their phone.'],
    ['dud', 'First day’s pay, Grandpa! Minus the hat.', {set: 'home'}],
    ['atlas', 'They charged you for MY hat?'],
    ['dud', 'Hat handling. It’s in the contract. Brenda said not to read it, and I see why now.'],
    ['atlas', 'Come here. Sit down. You smell like work.'],
    ['dud', 'Is that good?'],
    ['atlas', 'It’s the best smell there is, lad. It’s just nobody else thinks so.']],
   next: 'There’s a training video. The beetle in it is no longer with us.' },

 { n: 'Health and safety',
   cue: ['Day two.', 'He’s brought a packed lunch. It’s the same as his work.'],
   say: [
    ['_', '“SAFETY AND YOU.” Copyright, a very long time ago.', {set: 'video'}],
    ['brenda', 'Everybody shut up and watch the video. Legally I only have to press play.', {set: 'office'}],
    ['brenda', 'Yellow puddle: no grip. Don’t ask what it is. You know what it is.'],
    ['dud', 'We’ve got a Wet Floor sign. Should I put it out?'],
    ['brenda', 'God, no. That’s for after. For the photo.'],
    ['brenda', 'Now. If the ground goes dark, that’s a slipper. Company policy is, don’t be under it.'],
    ['dud', 'What if I am under it?'],
    ['brenda', 'Then from the moment of impact, you’re classed as an independent contractor.'],
    ['dud', 'What am I before that?'],
    ['brenda', 'Family.']],
   cta: 'Clock in, look up',
   end: [
    ['brenda', 'Zero incidents! That’s a pizza party.', {set: 'office'}],
    ['dud', 'Really?'],
    ['brenda', 'It’s a crumb. But there’s a photo of a pizza.'],
    ['dud', 'Grandpa, did you ever get hurt on the job?', {set: 'home'}],
    ['atlas', 'Forty years, two slippers, one bath mat. Which is odd, because we only live about six months.'],
    ['dud', 'Did they look after you?'],
    ['atlas', 'They gave me a card. Everyone signed it. Somebody wrote “Get well soon, Alan.”'],
    ['atlas', 'You know what I miss? We used to work outside, before the contract. You’d roll at night. Steer by the stars.'],
    ['dud', 'Beetles steer by the STARS?'],
    ['atlas', 'By the whole Milky Way, lad. Only animal that does. Look it up. Now we steer by the night-light.']],
   next: 'Somebody from Head Office is here to help. Everybody hide.' },

 { n: 'Performance review',
   cue: ['There’s a new face at the briefing.', 'It’s attached to somebody’s leg.'],
   say: [
    ['todd', 'Hey team! Todd. I’m a tick, I’m a consultant, and honestly? I’m a listener.', {set: 'office'}],
    ['dud', 'What do you do here, Todd?'],
    ['todd', 'Great question. I latch on to a healthy organisation, and I stay until I’m full.'],
    ['todd', 'Big news! You’re not employees any more. You’re Rollers. On the app! It’s called Rollr. We took out the “e” to save money.'],
    ['rolf', 'Rolf Stagg. Five stars. Employee of the Month since the wall was built. Don’t look at my eyes, rookie, look at my numbers.'],
    ['todd', 'Love that. So! Two Rollers, one ball quota. First one there keeps their rating.'],
    ['dud', 'What happens to the other one?'],
    ['todd', 'We don’t say “fired.” We say you’ve been given back your time.'],
    ['rolf', '(quietly) I’ve got ninety larvae, kid. Don’t be good at this.']],
   cta: 'Get reviewed',
   end: [
    ['todd', 'And that’s Dudley with the win! Rolf, buddy, how does that make you feel, on a scale of four to five?', {set: 'office'}],
    ['rolf', 'I… I’ve never been a four.'],
    ['dud', 'He’s not a four. He showed me how to take the corner by the bin. Mid-race. He didn’t have to do that.'],
    ['rolf', 'It was reflex. I’m a nurturer. Tell anyone and I’ll deny it.'],
    ['dud', 'Can’t we just… split it? Two of us, one big ball?'],
    ['todd', 'Ooh. No. See, if you two start sharing, I can’t rank you. And if I can’t rank you, what am I even drinking?'],
    ['rolf', 'Rookie. Same corner tomorrow? I’ll bring the coffee ring.']],
   next: 'Todd has hired somebody who never sleeps, never eats, and never asks about dental.' },

 { n: 'Night shift',
   cue: ['The lights go out.', 'Something hums. It isn’t the fan.'],
   say: [
    ['todd', 'Okay! So he’s NOT replacing you. Get that out of your heads. He’s augmenting you.', {set: 'night'}],
    ['vac', 'GREETINGS, STAINS. I AM SIR SUCKS-A-LOT. I WAS A BIRTHDAY GIFT.'],
    ['dud', 'Hello! I’m Dudley! I’m not a stain!'],
    ['vac', 'THAT IS WHAT THE LAST ONE SAID.'],
    ['todd', 'Dudley, champ, you’ll be showing him the ropes tonight. The routes. The corners. Everything in your head, really.'],
    ['dud', 'Why does he need to know everything I know?'],
    ['todd', 'So he can appreciate you!'],
    ['rolf', '(over the radio) Kid. That’s what they said to the silverfish.'],
    ['dud', 'What silverfish?'],
    ['rolf', '(over the radio) Exactly.']],
   cta: 'Train your replacement',
   end: [
    ['dud', 'You bumped into the same wall eleven times.', {set: 'night'}],
    ['vac', 'I AM LEARNING THE WALL.'],
    ['dud', 'Do you ever get lonely? Doing it by yourself all night?'],
    ['vac', '…I PLAY A SMALL SONG WHEN I DOCK. NOBODY HAS EVER ASKED FOR IT AGAIN.'],
    ['_', 'The next morning, there was cake.', {set: 'office'}],
    ['brenda', 'It’s from Todd. The icing says “Sorry For Your Growth.”'],
    ['rolf', 'They let forty go. By app. My phone did a little confetti.'],
    ['brenda', 'I’ve worked here my whole life. He called me “legacy.”'],
    ['dud', 'But who’s going to do the corners? He can’t do corners. He’s ROUND.'],
    ['atlas', 'Nobody notices the corners, lad. Not until there’s nobody in them.', {set: 'home'}]],
   next: 'What happens to a floor when everyone who cleans it sits down?' },

 { n: 'The sit-down',
   cue: ['Funny.', 'The floor’s usually clean by now.'],
   say: [
    ['brenda', 'Thirty years I’ve been telling beetles not to read the contract. So last night I read the contract.', {set: 'vent'}],
    ['brenda', 'It says we have to roll. It doesn’t say WHERE.'],
    ['rolf', 'I made signs. This one says “What Do We Want?” I ran out of room for the answer.'],
    ['todd', 'Guys! Guys. Let’s not make this about money. Let’s make it about gratitude. Yours.'],
    ['dud', 'Mr. Todd? If nobody ever sees us when we do the work…'],
    ['dud', '…I think they might see us if we stop.'],
    ['brenda', 'You heard Shift Leader Rollins. One ball. Biggest you’ve ever made. And don’t send it DOWN the hole.'],
    ['dud', 'We’re going to PARK it.']],
   cta: 'Block the hole',
   end: [
    ['_', 'By lunchtime, the giant had noticed the floor.', {set: 'floor'}],
    ['_', 'For the first time in anybody’s life, the giant got down on its knees and looked.'],
    ['dud', 'They’ve got… really kind eyes. They look so tired.'],
    ['brenda', 'Course they do. Who d’you think cleans up after THEM?'],
    ['todd', 'Okay! Listening! So here’s what I’m hearing: no deal, and I’m turning the robot up to “carpet.”', {set: 'vent'}],
    ['rolf', 'Then I’ll go and have a word with the robot.'],
    ['dud', 'Rolf, no! You’ve got larvae!'],
    ['rolf', 'That’s who it’s for, kid.']],
   next: 'Rolf went to talk to the robot. It’s been very quiet since.' },

 { n: 'The big one',
   cue: ['There’s a tapping from inside the vacuum.', 'It’s Morse code. It’s mostly swearing.'],
   say: [
    ['brenda', 'It’s got the lot. The crew, the kettle, the good chair. Rolf’s in the FILTER, Dudley.', {set: 'vent'}],
    ['rolf', '(muffled) It’s actually quite roomy! Tell nobody I cried!'],
    ['vac', 'I WAS TOLD TO REMOVE ALL STAINS. TODD DID NOT SPECIFY WHO WAS A STAIN. I ASKED TWICE.'],
    ['dud', 'You don’t have to do what Todd says!'],
    ['vac', 'THEN WHAT WOULD I BE FOR?'],
    ['atlas', 'That’s the saddest thing I ever heard, and I once got a card made out to Alan.', {set: 'home'}],
    ['atlas', 'Dudley. You can’t argue with a machine. But you can roll something at it that’s bigger than its opinion.'],
    ['dud', 'I’ve trained for this my whole life, Grandpa. Which is nine days.']],
   cta: 'Roll the big one',
   end: [
    ['vac', 'ERROR. BRUSH JAMMED. DIGNITY… ALSO JAMMED.', {set: 'floor'}],
    ['dud', 'We could use somebody on crumbs. Days only. You’d get a break. You could do your song.'],
    ['vac', '…AGAIN?'],
    ['dud', 'As many times as you like.'],
    ['todd', 'Heartwarming. Really. I’ll just quietly attach myself to the next… hey. HEY. What are you doing?'],
    ['rolf', 'Tweezers, Todd. It’s not firing. We’re giving you back your time.'],
    ['_', 'That night the giant left the window open. Nobody ever found out if it was on purpose.', {set: 'stars'}],
    ['atlas', 'Oh. Oh, look at that. They’re all still there.'],
    ['dud', 'That’s the Milky Way?'],
    ['atlas', 'That’s the way home, lad. Any beetle, any ball, anywhere. You just look up and go straight.'],
    ['dud', 'Grandpa? The hat fits.'],
    ['atlas', '…So it does. Go on, then. Show an old beetle how it’s done.']],
   next: '' }
],

/* -------------------------------------------------------------- CORN VOYAGE
   corn Cornelius · bran Auntie Bran · enz Dr. Enzo Enzyme · dad Captain Kernel */
corn: [
 { n: 'The mouth',
   cue: ['Hi.', 'You’re probably wondering how I got here.'],
   say: [
    ['_', 'Eleven hours earlier.', {set: 'can'}],
    ['bran', 'Eat your syrup, Cornelius. Big day tomorrow. Somebody said “barbecue.”'],
    ['corn', 'Auntie Bran, has anybody ever got out the other side? In one piece?'],
    ['bran', 'Everyone gets broken down eventually, love. That’s what they call growing up.'],
    ['corn', 'Dad didn’t think so.'],
    ['bran', 'Your father went out for milk and got swallowed with it. Leave it there.'],
    ['corn', 'He left me his goggles. You don’t leave somebody goggles if you’re not planning to be SEEN again.'],
    ['_', 'The lid came off. There was a fork.', {set: 'plate'}],
    ['corn', 'Right. In one end. Out the other. Not a scratch. How hard can it be?'],
    ['bran', '(from the can) MIND THE TEETH!']],
   cta: 'Get chewed',
   end: [
    ['corn', 'I’m past the teeth! I found the gap where he never flosses!', {set: 'organ'}],
    ['bran', '(over the radio) Cornelius? You sound echoey, love.'],
    ['corn', 'It goes straight down, Auntie. I can’t see the bottom.'],
    ['bran', '(over the radio) Then don’t look, dear. That’s how I got through my forties.']],
   next: 'It’s a long way down. And somebody’s got the hiccups.' },
 { n: 'The gullet',
   cue: ['So there I was.', 'Falling. For quite a while, actually.'],
   say: [
    ['corn', 'Weeeeeee— okay, that’s worn off. How long IS this?', {set: 'organ'}],
    ['bran', '(over the radio) Ten inches. It only feels long because you’re the size of a tooth.'],
    ['corn', 'There’s other food down here! Hello! I’m Cornelius!'],
    ['_', 'A pea looked at him, and then away, the way people do on the train.'],
    ['corn', 'Nobody’s talking, Auntie. We’re all going to the same place, and nobody’s even making eye contact.'],
    ['bran', '(over the radio) That’s commuting, love. Hold tight. I think he’s about to hiccup.']],
   cta: 'Fall with style',
   end: [
    ['corn', 'I think I see a light! It’s green. It’s bubbling.', {set: 'organ'}],
    ['bran', '(over the radio) That’s not a light, dear.']],
   next: 'Doctor Enzo Enzyme will see you now. All of you. In pieces.' },
 { n: 'The stomach',
   cue: ['Have you ever been somewhere…', '…that is actively trying to absorb you?'],
   say: [
    ['enz', 'Velcome, velcome! I am Doctor Enzo Enzyme. Please, get in ze acid. It is ze same temperature as a hug.', {set: 'organ'}],
    ['corn', 'What does it do?'],
    ['enz', 'It takes away your edges! Your shape, your colour, zat silly hat. In ze end everybody is ze same soft beige. Zey call it “fitting in.”'],
    ['corn', 'I like my edges.'],
    ['enz', 'Zat is vhat ze pineapple said.'],
    ['corn', 'What happened to the pineapple?'],
    ['enz', 'He vorks here now.']],
   cta: 'Stay out of the acid',
   end: [
    ['enz', 'Impossible! My scissors slide right off you! Vhat ARE you?', {set: 'organ'}],
    ['corn', 'It’s cellulose, Doc. You haven’t got the enzyme for it.'],
    ['enz', '…My mother said zis also.'],
    ['corn', 'Hang on. There’s writing on the wall down here. “C. Kernel was here.” That’s Dad’s handwriting!']],
   next: 'Twenty feet of slide, one wave of bile, and a message from Dad.' },
 { n: 'The small intestine',
   cue: ['They call it the small intestine.', 'It is twenty feet long. Somebody was being funny.'],
   say: [
    ['corn', 'Another one, Auntie! “Keep going, son. Tuck in on the downhill.”', {set: 'organ'}],
    ['bran', '(over the radio) …He wrote that before you’d even popped out of the husk, Cornelius.'],
    ['corn', 'He knew I’d come?'],
    ['bran', '(over the radio) He knew you’d be told not to. Same thing, with you two.'],
    ['corn', 'What’s that rumbling?'],
    ['bran', '(over the radio) That’ll be the bile, love. RUN.']],
   cta: 'Tuck and roll',
   end: [
    ['corn', 'THAT WAS THE BEST THING THAT HAS EVER HAPPENED TO ME.', {set: 'organ'}],
    ['corn', 'It’s gone slow now. It’s dark. It’s really, really crowded.'],
    ['bran', '(over the radio) Then you’re nearly there. It’s always most crowded right before the doors open.']],
   next: 'Last stop. All change. Please mind the gap.' },
 { n: 'The last stop',
   cue: ['And that brings us, more or less, to now.', 'It was rush hour.'],
   say: [
    ['_', '“This is a colon service, terminating at Bowl. We are being held at a red light.”', {set: 'organ'}],
    ['corn', 'Excuse me. Sorry. Is this the queue?'],
    ['enz', 'You again! Vhy vill you not break DOWN? Everybody breaks down!'],
    ['corn', 'Then why haven’t I?'],
    ['enz', '…I do not know. I haf not slept. I haf started a podcast.'],
    ['corn', 'Come with me, Doc.'],
    ['enz', 'I cannot. If I leave, I am just… some liquid.'],
    ['corn', 'I can see the door! Auntie, it’s small, and it’s… puckered.'],
    ['bran', '(over the radio) Get to the front, love. And when it pushes, you PUSH BACK.']],
   cta: 'Push to the front',
   end: [
    ['corn', 'I’m out! I’m OUT! I’m… in a toilet.', {set: 'bowl'}],
    ['bran', '(over the radio) Whole?'],
    ['corn', 'Whole! Not a scratch! And Auntie, there’s somebody already here. He’s got goggles just like mine.'],
    ['dad', 'You tucked on the downhill.'],
    ['corn', 'You wrote it on the WALL, Dad.'],
    ['dad', 'I wasn’t sure anybody’d read it. Mostly people just want to get through.'],
    ['bran', '(over the radio) …Tell him the milk’s gone off.'],
    ['dad', 'You know what they say when they look down and see us, son? Every single time?'],
    ['corn', 'What?'],
    ['dad', '“Huh. When did I even have corn?” They can’t break us down, and they can’t work us out.'],
    ['corn', 'So what do we do now?'],
    ['dad', 'Same as ever. We come back.']],
   next: '' }
],

/* ----------------------------------------------------- THE BATTLE OF WATERLOO
   gen General Patturd · nugg Private Nugget · rasp Ratsputin · baron Baron von Chomp */
war: [
 { n: 'Skirmish at the S-bend',
   cue: ['Meanwhile, in the pipes…'],
   say: [
    ['nugg', 'S-sir? We’ve landed, sir. It’s dark. It smells of us.'],
    ['gen', 'Private Nugget! Stand up straight.'],
    ['nugg', 'I’m a sphere, sir.'],
    ['gen', 'I was flushed for THIS. Past that bend, mutant rats are gnawing through the main pipe. If it breaks, it all goes back UP. Into the bathroom. Onto the MAT.'],
    ['nugg', 'Not the mat, sir!'],
    ['gen', 'They called us waste, Private. I call us… a movement. Stack those loo rolls! Man the toilet seat! Pull back, and let fly!']],
   cta: 'Defend the pipe',
   end: [
    ['nugg', 'We did it, sir! I only screamed the once!'],
    ['gen', 'It was one long one, but yes. Good lad. We’ll need better walls next time.']],
   next: 'The rats have found some lids. The General has found some bog brushes.' },
 { n: 'The grease trap',
   cue: ['Something’s rattling in the pipe.', 'It sounds like bin lids.'],
   say: [
    ['nugg', 'Sir, the scouts say these rats have bin lids. For shields.'],
    ['gen', 'Then lob it over their heads, lad. Nobody ever wears a lid on their hat.'],
    ['nugg', 'What about the grease trap, sir?'],
    ['gen', 'I lost a good friend in a grease trap. Big Kevin. He’s a candle now.'],
    ['gen', 'I’ve requisitioned some bog brushes. Put them where it’ll hurt. And recruit, Private! Every lump that’s flushed is one more hero.']],
   cta: 'Hold the trap',
   end: [
    ['gen', 'The trap is ours. Take a moment for Big Kevin.'],
    ['nugg', 'He smells of vanilla, sir.'],
    ['gen', 'He’d have hated that.']],
   next: 'They’ve built a fort. Out of our own jewellery.' },
 { n: 'Siege of Septic Ridge',
   cue: ['The pipe groans.', 'Somebody down there is building something.'],
   say: [
    ['gen', 'Septic Ridge. Highest point in the sewer. They’ve built a fort out of crates, pipes and other people’s wedding rings.'],
    ['nugg', 'They’re flicking bottle caps at us, sir. One hit Corporal Corn. He’s… everywhere.'],
    ['gen', 'Knock the bottom out and the top comes down. That’s physics, Private. It’s also how I got here.'],
    ['nugg', 'Engineers finished the plunger post, sir. It shoots by itself. We’re all a bit scared of it.'],
    ['gen', 'Good. Put it up high. And watch the green one with two tails. He’s been drinking the shampoo.']],
   cta: 'Lay siege',
   end: [
    ['nugg', 'The whole fort came down, sir! Like a… like a…'],
    ['gen', 'Say it, Private.'],
    ['nugg', 'Like a load off, sir.'],
    ['gen', 'Proud of you.']],
   next: 'He was a birthday present in 1987. He is not over it.' },
 { n: 'Gator aid',
   cue: ['That wasn’t the pipes.', 'Pipes don’t have a German accent.'],
   say: [
    ['baron', 'Guten Abend, little stools. I am Baron von Chomp. I voz flushed in 1987. I voz a birthday present. I voz THIS big.'],
    ['gen', 'You’ve let yourself go, Baron.'],
    ['baron', 'Und now I am three metres of teeth und abandonment! Release ze gators!'],
    ['nugg', 'Sir, permission to be a softer consistency?'],
    ['gen', 'Granted, Private. Already there myself. Get some soap down. Let’s see him march on that.']],
   cta: 'Face the gators',
   end: [
    ['baron', 'Zis is not over! I vill be back mit my FINAL FORM! Vich is ziss form, but angrier!'],
    ['nugg', 'Why’s he so cross, sir?'],
    ['gen', 'He was loved for a week and then flushed, lad. At least we knew what we were for.']],
   next: 'Poisoned. Trapped. Hit with a shoe. Still squeaking.' },
 { n: 'Ratsputin’s ritual',
   cue: ['The drain is chanting.'],
   say: [
    ['rasp', 'I have been poisoned. Trapped. Hit with a shoe. Flushed four times. And STILL I squeak.'],
    ['gen', 'Ratsputin. They say you can’t be killed.'],
    ['rasp', 'I also cannot be reasoned with, or housetrained.'],
    ['nugg', 'He’s got three eyes, sir. I don’t know which one to be scared of.'],
    ['gen', 'The middle one, lad. Always the middle one. He teleports, so guard the whole line. And try the air freshener. He hates to feel fresh.']],
   cta: 'Interrupt the ritual',
   end: [
    ['rasp', 'You… have only… delayed… my… oh, there’s a light. It’s lovely. It’s a fatberg.'],
    ['gen', 'Check the pulse. Check it again. Sit on him, Nugget.'],
    ['nugg', 'For how long, sir?'],
    ['gen', 'Till Thursday.']],
   next: 'One pipe. One General. One very large lizard named after a cake topping.' },
 { n: 'The Battle of Waterloo',
   cue: ['Everything goes quiet.', 'Even the drip.'],
   say: [
    ['gen', 'Gather round, everyone. This is it. The main pipe. The rats call it the Big U. We call it… Waterloo.'],
    ['nugg', 'I’ve been thinking, sir. About after. I might go to the sea.'],
    ['gen', 'You’ll see it, Nugget. We all go to the sea.'],
    ['baron', 'Enough poetry! I vill eat zis pipe, und zen ze bathroom, und zen ze little boy who named me SPRINKLES!'],
    ['gen', '…Sprinkles?'],
    ['baron', 'ATTACK!!'],
    ['gen', 'You heard Sprinkles! For the bowl! For the mat! FOR NUMBER TWO!']],
   cta: 'For number two!',
   end: [
    ['baron', 'So. You haf beaten me. Go on. Flush me again. Everybody does.'],
    ['gen', 'No. Stand up, Sprinkles.'],
    ['baron', '…Vhat?'],
    ['gen', 'Nobody down here got thrown away. We just got… sent on ahead. We could use a big lad on the gate.'],
    ['baron', 'I haf something in my eye. It is ze monocle.'],
    ['nugg', 'Sir! The current’s turning! You can smell the salt!'],
    ['gen', 'Then fall in, Private Nugget. No. Sergeant Nugget. Let’s go and see the sea.']],
   next: '' }
],

/* ---------------------------------------------------------------- COO D'ÉTAT
   coo Agent Coo · squab Mama Squab · mayor Mayor Sterling Spotless */
coo: [
 { n: 'Dress rehearsal',
   cue: ['One of your pigeons is on the phone.', 'It isn’t a personal call.'],
   say: [
    ['squab', 'Sit, chick. You see this ledge? My mother raised eleven on this ledge. This morning, Mayor Spotless put SPIKES on it.'],
    ['coo', 'I saw, Mama Squab. The whole square’s gone. Even the statue’s got a little hat of needles.'],
    ['mayor', '(through a loudspeaker) CITIZENS! THIS TOWN SHALL BE SPOTLESS! LIKE MY NAME! WHICH IS MY NAME!'],
    ['squab', 'He says it’s not about us. He says it’s about “the look of the area.”'],
    ['coo', 'We ARE the area.'],
    ['squab', 'He took our ledges. So we take his shine. First, lunch. And then, AFTER lunch.']],
   cta: 'Take off',
   end: [
    ['coo', 'They looked up, Mama. For the first time in years, they looked UP.'],
    ['squab', 'And then they looked down. And then they looked for a napkin.']],
   next: 'White suits. White cake. White everything. It’s like he’s asking.' },
 { n: 'The garden party',
   cue: ['Your pigeon has put on a tiny beret.'],
   say: [
    ['coo', 'The mayor’s holding a garden party. To raise awareness of pigeons.'],
    ['squab', 'That’s nice.'],
    ['coo', 'Against, Mama.'],
    ['squab', 'Ah. Well, they’ve got umbrellas, so wait for your moment. People get tired of holding things up. Then give them yours.']],
   cta: 'Crash the party',
   end: [
    ['mayor', 'MY CAKE! It was vanilla! NOW WHAT IS IT?'],
    ['coo', 'Still white, your worship.']],
   next: 'Scared men build things. This one’s built a factory.' },
 { n: 'Spike factory',
   cue: ['The pigeon hasn’t slept.', 'There’s string on the wall. It’s mostly nest, but some of it is a plan.'],
   say: [
    ['mayor', 'Drones! Hawks! Triple the spikes! I’ve had to change my trousers FOUR TIMES!'],
    ['squab', 'You know what those spikes cost? You could put a roof on every nest in the city.'],
    ['coo', 'They say no bird’s ever flown the whole street and come home.'],
    ['squab', 'Your father did. Twice. He forgot his keys.']],
   cta: 'Fly the street',
   end: [
    ['coo', 'The factory’s closed. Health inspector took one look at it.'],
    ['squab', 'And who called the health inspector?'],
    ['coo', 'I didn’t call him, Mama. I just landed near him.']],
   next: 'Every pigeon in the city is on the wires. Nobody’s cooing.' },
 { n: 'The spotless parade',
   cue: ['Your pigeon has eaten a whole bran muffin.', 'He won’t say why.'],
   say: [
    ['mayor', 'TODAY! We unveil my parade float! Made of soap! Pulled by soap! I AM THE CLEANEST MAN ALIVE!'],
    ['coo', 'Every pigeon in the city’s watching, Mama.'],
    ['squab', 'Anyone can hit a car. Anyone can hit a statue. But one good drop on the right hat, chick… that’s history.'],
    ['coo', 'I had the bran muffin.'],
    ['squab', '…Oh, you magnificent boy.']],
   cta: 'Make history',
   end: [
    ['mayor', 'My suit… my float… my HAT…'],
    ['coo', 'Take down the spikes, Mr. Mayor.'],
    ['mayor', '…My mother never let me play outside, you know. Not once. Never a puddle. Never a pigeon.'],
    ['squab', 'Come here, you silly man. Hold out your hand. That’s a breadcrumb. Now just wait.'],
    ['mayor', 'He’s… sitting on me. He’s warm. He’s… oh. He’s done it again.'],
    ['coo', 'That’s how you know we like you.'],
    ['squab', 'Long live the revolution. Who wants chips?']],
   next: '' }
],

/* ------------------------------------------------ THE PHANTOM OF THE POOPERA
   phan The Phantom · plun Maestro Plungerini · nose Sir Reginald Snifferton */
opera: [
 { n: 'Act one: Ode to Joy',
   cue: ['Did you hear that?', 'Somebody in the bowl is… humming.'],
   say: [
    ['plun', 'Tonight! The Grand Poopera House! And we have no soprano! She was… how you say… blocked.'],
    ['phan', 'I could sing.'],
    ['plun', 'WHO SAID THAT? I am a plunger, I frighten easily!'],
    ['phan', 'They call me the Phantom. Everyone felt me. Nobody ever found me. I left no trace… not even on the paper.'],
    ['plun', 'And you can sing?'],
    ['phan', 'I can do something, Maestro. It comes from much, much lower down.']],
   cta: 'Raise the curtain',
   end: [
    ['plun', 'Bravissimo! They stood! Some of them had to stand, but still!'],
    ['phan', 'They heard me, Maestro. For once, they knew it was me.']],
   next: 'A critic is coming. He is entirely nose.' },
 { n: 'Act two: The Mountain King',
   cue: ['The humming’s back.', 'It’s brought an orchestra.'],
   say: [
    ['nose', 'I am Sir Reginald Snifferton, critic. I have closed forty shows. I closed one with a single sniff.'],
    ['plun', 'He is the one! If he hates us, the Poopera becomes luxury flats!'],
    ['phan', 'Then we give him the Mountain King. It starts softly.'],
    ['nose', 'And then?'],
    ['phan', 'And then, Sir Reginald… it does not stay soft.']],
   cta: 'Start softly',
   end: [
    ['nose', 'I detected… fear. Longing. Cabbage. I must return tomorrow. For work. ONLY for work.'],
    ['plun', 'He cried! From both nostrils!']],
   next: 'The mask comes off. Somebody open a window.' },
 { n: 'Finale: The Can-Can',
   cue: ['The whole pipe is tapping its foot.'],
   say: [
    ['plun', 'Phantom! The house is full! They’re sitting on the cisterns! And Sir Reginald has brought… a second handkerchief!'],
    ['phan', 'Maestro, I must take off the mask. They should know who I am.'],
    ['plun', 'You are sure?'],
    ['phan', 'All my life I was the one who vanished. Silent. Deadly. Lonely.'],
    ['phan', 'Tonight I want to be LOUD.'],
    ['plun', '…Orchestra! THE CAN-CAN! And open a window!']],
   cta: 'Be loud',
   end: [
    ['nose', 'I have smelled everything there is to smell. And tonight, for the first time… I listened.'],
    ['nose', 'Five stars. One for each pipe. And one for me, because I was very brave.'],
    ['plun', 'There were only four pipes, Sir Reginald.'],
    ['phan', 'Thank you, all of you. I don’t think I’ll vanish tonight.'],
    ['plun', 'You will stay?'],
    ['phan', 'Maestro, I intend to LINGER.']],
   next: '' }
]
};

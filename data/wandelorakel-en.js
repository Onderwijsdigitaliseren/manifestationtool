/* ============================================================
   The Walking Oracle — Engelse teksten van Het Wandelorakel
   Laad dit bestand NA data/wandelorakel.js. De tekeningen, kleuren en
   opbouw komen uit het Nederlandse bestand; hier staan alleen de teksten.
   K          per kaart: naam, kernwoord, boodschap, raad, kijkopdracht
   UI         vertaling van de vaste teksten van de motor
   De motor kiest Engels als de pagina <html lang="en"> heeft.
   Bij tekstwijzigingen beide bestanden bijwerken.
   ============================================================ */
"use strict";
window.ORAKEL_EN = (function(){
  const NL = window.ORAKEL, T = {
 "KEY": "oracle-walk",
 "TAAL": "en-GB",
 "UI": {
  "Lees voor": "Read aloud",
  "Een pad in de schemering onder een sterrenhemel. Op de voorgrond liggen drie orakelkaarten; de middelste is omgedraaid.": "A path at dusk under a starry sky. Three oracle cards lie in the foreground; the middle one has been turned over.",
  "Verder met je legging": "Continue your spread",
  "Stel je vraag": "Ask your question",
  "Het Wandelorakel": "The Walking Oracle",
  "Je vertrekt met één vraag. Onderweg draai je kaarten om, en elke kaart stuurt je blik: wat je buiten vindt, hoort bij je antwoord. Thuis ligt je hele legging voor je.": "You set off with one question. Along the way you turn cards over, and each card directs your gaze: what you find outside is part of your answer. Back home, your whole spread lies in front of you.",
  "Opnieuw beginnen": "Start again",
  "Tik nog eens om te stoppen met deze legging": "Tap again to stop this spread",
  "Vraag": "Ask",
  "Neem één vraag mee. Over liefde, werk, geld of de kant die je op wilt. Alles mag gevraagd worden.": "Bring one question. About love, work, money or the way you want to go. Anything may be asked.",
  "Trek": "Draw",
  "Je schudt het deck en draait onderweg drie, vijf of zeven kaarten om. Elke kaart heeft een eigen plek in je legging.": "You shuffle the deck and turn over three, five or seven cards along the way. Each card has its own place in your spread.",
  "Vind": "Find",
  "Bij elke kaart hoort een kijkopdracht. Je legt een foto of een woord bij de kaart, en samen vormen ze je antwoord.": "Each card comes with something to look for. You place a photo or a word with the card, and together they form your answer.",
  "Kaart van de dag": "Card of the day",
  "Vandaag: ": "Today: ",
  "Eén kaart voor vandaag, ook zonder te wandelen.": "One card for today, even without a walk.",
  "Mijn deck": "My deck",
  " van de 44 kaarten gevonden.": " of the 44 cards found.",
  "44 kaarten om te verzamelen. Elke kaart die je trekt, is van jou.": "44 cards to collect. Every card you draw is yours.",
  "Mijn leggingen": "My spreads",
  "Eén legging bewaard.": "One spread saved.",
  " leggingen bewaard.": " spreads saved.",
  "Een kaart voorspelt niets en beslist niets. Hij laat je anders naar je vraag kijken; het antwoord blijft van jou. Wat je invult en fotografeert, blijft op je telefoon. Bij zorgen over je gezondheid, veiligheid of geld is een arts of adviseur de juiste hulp.": "A card predicts nothing and decides nothing. It lets you look at your question differently; the answer stays yours. What you write and photograph stays on your phone. If you are worried about your health, safety or money, a doctor or adviser is the right help.",
  "Proefversie: wandelstukken van 5 seconden ": "Trial version: 5-second walking stretches ",
  "uitzetten": "off",
  "aanzetten": "on",
  "← Terug": "← Back",
  "Bijvoorbeeld: wat helpt mij aan werk dat bij me past?": "For example: what helps me find work that suits me?",
  "Wat wil je weten?": "What do you want to know?",
  "Eén vraag is genoeg. Die neem je de hele wandeling mee.": "One question is enough. You carry it with you for the whole walk.",
  "Waar gaat het over?": "What is it about?",
  "Thema": "Theme",
  "Je vraag, in je eigen woorden": "Your question, in your own words",
  "Een orakel antwoordt het best op ‘wat’ en ‘hoe’. Op ‘wanneer’ en op ‘ja of nee’ blijft het stil. Laat je het veld leeg, dan loop je met de vraag van je thema.": "An oracle answers ‘what’ and ‘how’ best. To ‘when’ and to ‘yes or no’ it stays silent. Leave the field empty and you walk with the question of your theme.",
  "Hoeveel kaarten trek je?": "How many cards will you draw?",
  "Aantal kaarten": "Number of cards",
  "Mag er een stem meepraten?": "Would you like a voice to join in?",
  "Stem": "Voice",
  "Ja, in mijn oortjes": "Yes, in my earphones",
  "Nee, alleen tekst": "No, text only",
  "Fijn. Ik lees je kijkopdrachten voor.": "Lovely. I will read out what to look for.",
  "Loop waar je wilt: buiten, een vast rondje of in en om het huis. Houd je ogen open en let op het verkeer.": "Walk wherever you like: outside, a familiar loop or in and around the house. Keep your eyes open and mind the traffic.",
  "Schud het deck": "Shuffle the deck",
  "Houd vast en denk aan je vraag": "Hold and think of your question",
  "Kies eerst een thema of schrijf je vraag op. ‘Ik loop open mee’ mag ook.": "Choose a theme first or write down your question. ‘I'll walk with an open mind’ is fine too.",
  "Kaart ": "Card ",
  " van ": " of ",
  "← Overzicht": "← Overview",
  "Draai de kaart om": "Turn the card over",
  "Nieuw in je deck: ": "New in your deck: ",
  "Denk aan je vraag en tik op de kaart.": "Think of your question and tap the card.",
  "Je kijkopdracht.": "What to look for.",
  "Raad": "Advice",
  "Kijkopdracht": "Look for",
  "Loop en kijk": "Walk and look",
  "Sta even stil. Wat heb je gevonden?": "Stand still for a moment. What have you found?",
  "Pauze": "Pause",
  "Ik heb het gevonden": "I've found it",
  "Dit vind ik hier niet": "I can't find this here",
  "De tijd is om. Verder zoeken mag ook.": "Time is up. You can keep looking too.",
  "Gepauzeerd": "Paused",
  "Nog ongeveer ": "About ",
  " minuut": " minute left",
  " minuten": " minutes left",
  "Loop verder": "Walk on",
  " Kom maar kijken als je zover bent.": " Come and look when you are ready.",
  "Kaart teruglezen": "Read card again",
  "Je loopt met ": "You are walking with ",
  "Telefoon in mijn zak": "Phone in my pocket",
  "Stem: ": "Voice: ",
  "aan": "on",
  "uit": "off",
  "Je mag je telefoon vergrendelen. De tijd loopt door, en met de stem aan hoor je een seintje als hij om is. Zet daarvoor het geluid van je telefoon aan en laat deze pagina open.": "You can lock your phone. The time keeps running, and with the voice on you will hear a chime when it is up. Turn your phone’s sound on for this and leave this page open.",
  "Ik vond niets": "I found nothing",
  "Dat mag. Soms is dat het antwoord.": "That's fine. Sometimes that is the answer.",
  "Je foto bij deze kaart": "Your photo with this card",
  "Die foto lukte niet. Een woord is ook genoeg.": "That photo didn't work. A word is enough too.",
  "Andere foto": "Different photo",
  "Maak of kies een foto": "Take or choose a photo",
  "Verwijder foto": "Remove photo",
  "Nog even zoeken": "Keep looking",
  "Wat vond je?": "What did you find?",
  "Leg het bij de kaart": "Place it with the card",
  "Wat is het, in een paar woorden?": "What is it, in a few words?",
  "Bijvoorbeeld: een hek dat openstond": "For example: a gate that stood open",
  "Wat zegt het je over je vraag? Als je het weet.": "What does it tell you about your question? If you know.",
  "Het eerste wat in je opkomt": "The first thing that comes to mind",
  "Leg de laatste kaart neer": "Lay down the last card",
  "Leg neer en trek de volgende": "Lay it down and draw the next",
  "Schrijf op wat je vond, of maak een foto. ‘Ik vond niets’ mag ook.": "Write down what you found, or take a photo. ‘I found nothing’ is fine too.",
  "Raad van ": "Advice from ",
  "De kaarten zeggen niet wat er gaat gebeuren. Ze laten zien waar je naar kunt kijken. Het antwoord dat nu bij je opkomt, is het jouwe.": "The cards don't say what is going to happen. They show you where to look. The answer that comes to you now is yours.",
  "Je vraag was: ": "Your question was: ",
  "Jij vond: ": "You found: ",
  "Raad: ": "Advice: ",
  "Jij zag erin: ": "You saw in it: ",
  "Je foto: ": "Your photo: ",
  "Je foto bij ": "Your photo with ",
  "← Mijn leggingen": "← My spreads",
  "Je legging ligt er": "Your spread is laid out",
  "Je legging": "Your spread",
  "Alles naast elkaar": "Everything side by side",
  "Wat is je antwoord, in één zin?": "What is your answer, in one sentence?",
  "In je eigen woorden": "In your own words",
  "Bewaar als afbeelding": "Save as image",
  "Naar het begin": "Back to the start",
  "Verwijder deze legging": "Delete this spread",
  "Tik nog eens om te verwijderen": "Tap again to delete",
  " kaarten": " cards",
  "Ik vond: ": "I found: ",
  "Hier vond ik niets. Ook dat is een antwoord.": "I found nothing here. That is an answer too.",
  "HET WANDELORAKEL": "THE WALKING ORACLE",
  "MIJN ANTWOORD": "MY ANSWER",
  "De afbeelding lukte niet. Maak een schermafbeelding van je legging.": "The image didn't work. Take a screenshot of your spread.",
  "Je legging als afbeelding": "Your spread as an image",
  "Houd de afbeelding ingedrukt om hem in je foto’s te bewaren.": "Press and hold the image to save it to your photos.",
  "Deel": "Share",
  "Eén keer getrokken.": "Drawn once.",
  " keer getrokken.": " times drawn.",
  " van de 44 kaarten gevonden. Tik op een kaart om hem terug te lezen.": " of the 44 cards found. Tap a card to read it again.",
  "Nog leeg. Elke kaart die je onderweg of als kaart van de dag omdraait, komt hier te liggen.": "Still empty. Every card you turn over on a walk or as card of the day ends up here.",
  "Nog niet getrokken": "Not drawn yet",
  "Ga wandelen met een vraag": "Go for a walk with a question",
  "Draai de kaart van vandaag om": "Turn over today's card",
  "Eén kaart voor vandaag. Je hoeft er geen vraag bij te hebben.": "One card for today. You don't need a question for it.",
  "Tik op de kaart.": "Tap the card.",
  "Kaart van de dag · ": "Card of the day · ",
  "Voor vandaag": "For today",
  "Kijk er vandaag naar uit": "Look out for it today",
  "Morgen ligt er een nieuwe kaart.": "Tomorrow there will be a new card.",
  "Kaart: ": "Card: ",
  "Een kaart met de rug naar boven": "A card lying face down",
  "legging-": "spread-",
  "Kijk maar om je heen.": "Just look around you."
 },
 "K": {
  "drempel": [
   "The Threshold",
   "beginning",
   "You are closer to the start than you think. One step and you are in.",
   "Take the first step before you feel ready.",
   "Find a door, a gate or a passage. Is it open or closed?"
  ],
  "wortel": [
   "The Root",
   "nourishment",
   "What feeds you lies deeper than others can see. That is where your strength begins.",
   "Go back to what you have always known.",
   "Find something that stands firmly in the ground. How long do you think it has been there?"
  ],
  "zaadje": [
   "The Seed",
   "patience",
   "Something small wants to grow. It needs time and little else.",
   "Start small and leave it alone while it grows.",
   "Find the smallest bit of green you can. What is it growing through?"
  ],
  "steen": [
   "The Stone",
   "steadiness",
   "Not everything has to move. Some things may stay where they lie.",
   "Leave what isn't yours where it is.",
   "Pick up a pebble or lay your hand on a wall. What do you feel: cold, rough, smooth?"
  ],
  "berg": [
   "The Mountain",
   "step by step",
   "What looks big is made of steps. You don't need to see the top today.",
   "Look at the next few feet, no further.",
   "Find the highest point you can see from here. What would you see from up there?"
  ],
  "nest": [
   "The Nest",
   "safety",
   "You need a place where nothing is asked of you. Those who feel safe dare more.",
   "Make it safe first, and only then make it big.",
   "Find a place where something or someone shelters or lives. What makes it safe there?"
  ],
  "boom": [
   "The Tree",
   "growth",
   "You are allowed to take up space. Growing asks for no hurry, only a direction.",
   "Choose one direction and stay with it for a season.",
   "Choose a tree and look up along the trunk. Which branch would you be?"
  ],
  "tuin": [
   "The Garden",
   "attention",
   "What you give attention to grows. That goes for your worries too.",
   "Today, water what you want to keep.",
   "Find something in bloom or something someone looks after. Where can you see the care?"
  ],
  "pad": [
   "The Path",
   "trust",
   "The way is already there. You recognise it because it feels light.",
   "Follow what feels light, even if it is the long way round.",
   "At the next corner, take the side that pulls you. What is the first thing you come across?"
  ],
  "bank": [
   "The Bench",
   "rest",
   "Sitting down for a while is part of the way. In the quiet you hear what you missed while walking.",
   "Give yourself a pause before you decide.",
   "Find a place to sit or lean. Stay for ten breaths. What do you notice?"
  ],
  "oogst": [
   "The Harvest",
   "gratitude",
   "More has worked out already than you are counting. Look at what is ripe.",
   "Pick what is ripe and don't wait.",
   "Find something that is finished, full or ripe. What in your life is already done?"
  ],
  "bron": [
   "The Spring",
   "from within",
   "What you are looking for comes from within. And it hasn't run out.",
   "Ask yourself first.",
   "Find water: a ditch, a puddle, a tap, a drop. Where does it come from?"
  ],
  "rivier": [
   "The River",
   "going with it",
   "It is already flowing. You don't have to push, only move with it.",
   "Stop pushing and watch where it goes by itself.",
   "Find something that moves without effort. Which way is it going?"
  ],
  "regen": [
   "The Rain",
   "clearing",
   "What comes at a bad moment washes something clean. Afterwards everything smells new.",
   "Let it rain for a bit. You don't have to fix it straight away.",
   "Find a trace of the weather: a puddle, wet leaves, dried mud. What did it leave behind?"
  ],
  "golf": [
   "The Wave",
   "feeling",
   "Feelings come and go. You are the shore, not the wave.",
   "Let one wave pass before you answer.",
   "Find something that sways back and forth: a branch, a flag, a swing. Count three movements along with it."
  ],
  "schelp": [
   "The Shell",
   "openness",
   "There is something beautiful in what you keep closed. It may open at your own pace.",
   "Tell it to one person you trust.",
   "Find something that is closed but could open. What might be inside?"
  ],
  "spiegel": [
   "The Mirror",
   "self-knowledge",
   "What you see in someone else, you know from the inside. Look kindly.",
   "Say to yourself what you would say to a friend.",
   "Find a reflection: a window, a puddle, the paint of a car. What do you see beside yourself?"
  ],
  "brug": [
   "The Bridge",
   "connection",
   "There is another side, and there is a way to get there. It begins with asking.",
   "Ask someone for help or for an explanation.",
   "Find something that joins two sides: a bridge, a staircase, a crossing. Cross over if you can."
  ],
  "beker": [
   "The Cup",
   "receiving",
   "Something is being offered to you. Accepting is an art too.",
   "Once today, simply say: yes, please.",
   "Find something that is filled or could be filled: a tub, a bowl, a rain barrel. How full is it?"
  ],
  "maan": [
   "The Moon",
   "ripening",
   "Not everything has to be clear right now. Things grow in the half-dark too.",
   "Sleep on it. The answer is ripening.",
   "Find something round, or something only half visible. What stays hidden?"
  ],
  "dauw": [
   "The Dew",
   "gentleness",
   "Gentleness is the answer here. Be mild with what is still new.",
   "Today, be gentler with yourself than you are used to.",
   "Find something soft or something that glistens. Touch it if you can."
  ],
  "anker": [
   "The Anchor",
   "something to hold",
   "You can be attached to something without being stuck. Choose what you hold on to.",
   "Choose one thing that stays, whatever changes.",
   "Find something that is fixed or holds something: a chain, a knot, a post. What keeps you in place?"
  ],
  "veer": [
   "The Feather",
   "lightness",
   "It may be lighter. Not everything that matters is heavy.",
   "Do it in the easiest way you can think of.",
   "Find something that weighs almost nothing: a feather, a bit of fluff, a leaf. Let it fall and watch."
  ],
  "vogel": [
   "The Bird",
   "overview",
   "You see more when you hover above it for a moment. From the air it is a small field.",
   "Look at it as if it were about someone else.",
   "Listen until you hear or see a bird. Where is it going?"
  ],
  "wind": [
   "The Wind",
   "movement",
   "Things are starting to move. All you have to do is set your sail.",
   "Say out loud what you want, to someone who may hear it.",
   "Feel where the wind is coming from. Walk into it for a bit, then turn around."
  ],
  "wolk": [
   "The Cloud",
   "letting go",
   "Thoughts drift past. You are the sky they pass through.",
   "Write the worry down and put the paper away.",
   "Look up. What do you see in the clouds or the sky? The first thing that comes to mind counts."
  ],
  "venster": [
   "The Window",
   "a different view",
   "There is another side to look from. From there your question looks different.",
   "Ask how someone else would see this.",
   "Find a window or a gap between two things. What do you see behind it?"
  ],
  "sleutel": [
   "The Key",
   "ability",
   "You already have it. It is in something you have long known how to do.",
   "Use what you can already do, and don't wait for what you still have to learn.",
   "Find a lock, a letterbox or a door handle. What would you like to open?"
  ],
  "ster": [
   "The Star",
   "longing",
   "Your wish is a good compass. You don't have to defend it.",
   "Write your wish down as if no one is reading along.",
   "Find a point of light: a lamp, a glint, the sun through the branches. What is it pointing to?"
  ],
  "vlinder": [
   "The Butterfly",
   "change",
   "You are changing, and that feels messy. It is part of it.",
   "Leave one old habit out today.",
   "Find something that is changing: a bud, a building site, peeling paint. What is it becoming?"
  ],
  "kompas": [
   "The Compass",
   "direction",
   "You know the direction better than the route. That is enough to start walking.",
   "Choose the direction and let the route show itself.",
   "Find an arrow, a sign or a signpost. What does it say, and what does that tell you about your question?"
  ],
  "bel": [
   "The Bell",
   "listening",
   "Something is being said. Notice what you hear twice today.",
   "Call or write to the person you are thinking of now.",
   "Listen. Which sound rises above the rest first? Where does it come from?"
  ],
  "horizon": [
   "The Horizon",
   "thinking bigger",
   "There is more room than your question suggests. Think one size bigger.",
   "Make your wish one size bigger and see what happens.",
   "Find the furthest place you can see from here. What lies beyond it?"
  ],
  "vonk": [
   "The Spark",
   "curiosity",
   "Something lights you up. Follow it, even if it seems to make no sense.",
   "Give fifteen minutes to what makes you curious.",
   "Find the brightest colour nearby. What is it on?"
  ],
  "vlam": [
   "The Flame",
   "energy",
   "Your fire is burning and wants to be fed. Taking care of yourself is part of that.",
   "First do what gives you energy, then the rest.",
   "Find something warm: sun on a wall, a lamp, a lit window. Stand near it for a moment."
  ],
  "zon": [
   "The Sun",
   "being seen",
   "It is good the way it is going. You are allowed to be seen.",
   "Today, show one person what you have made or thought up.",
   "Find where the light is falling now. What is standing in the sun?"
  ],
  "lantaarn": [
   "The Lantern",
   "close by",
   "You only need to see the next step. The rest lights up when you get there.",
   "Decide only about today.",
   "Find a street lamp or a light. How far would its light reach? Walk that far."
  ],
  "hart": [
   "The Heart",
   "warmth",
   "The right answer is the one that feels warm. Your head can join in afterwards.",
   "Choose what feels warm and sort out the rest later.",
   "Find something that makes you smile. Stay with it for a moment."
  ],
  "sprong": [
   "The Leap",
   "daring",
   "You are further than your preparation. It is time to do it.",
   "Do it today. Half finished is fine.",
   "Find a kerb, a puddle or a line. Jump over it, or take one big step."
  ],
  "kruising": [
   "The Crossroads",
   "choosing",
   "Choosing makes the road. Neither way is wrong; standing still takes longest.",
   "Choose before tonight, and give your choice a month.",
   "Walk to the next crossing or fork. Stand still for a moment. Which way does your body choose?"
  ],
  "poort": [
   "The Gate",
   "closing",
   "Something old closes so that something new can open. You may walk on.",
   "Close one thing, out loud or on paper.",
   "Find a gateway, a small tunnel or two trees side by side. Walk through and don't look back."
  ],
  "ladder": [
   "The Ladder",
   "building",
   "You get there rung by rung. The next rung is closer than you think.",
   "Write down the next three rungs.",
   "Find stairs, a ladder or something with steps. Count them. Which one are you on?"
  ],
  "kroon": [
   "The Crown",
   "self-worth",
   "You are worth it, even without proving it first.",
   "Ask for what you are entitled to, without explaining.",
   "Find something that stands on top of something else: a weathervane, a chimney, a treetop. Walk with your head just as high."
  ],
  "dageraad": [
   "The Dawn",
   "starting again",
   "Something is beginning. The old has done its work.",
   "Start again, without tidying everything up first.",
   "Find something new: fresh paint, a young tree, a newly laid paving stone. What is beginning here?"
  ]
 },
 "ELEMENTEN": {
  "aarde": [
   "Earth",
   "A lot of earth in your spread. Your answer lies in starting small and steady, with your hands and your feet."
  ],
  "water": [
   "Water",
   "A lot of water in your spread. Your answer lies in feeling and letting things flow, not in working harder."
  ],
  "lucht": [
   "Air",
   "A lot of air in your spread. Your answer lies in looking differently and in saying out loud what you want."
  ],
  "vuur": [
   "Fire",
   "A lot of fire in your spread. Your answer lies in choosing and doing, today rather than next week."
  ]
 },
 "EVENWICHT": "Your spread is in balance: a little of every element. Read the cards one by one and notice which speaks loudest.",
 "POSITIES": {
  "staat": [
   "Where you stand",
   "This card shows where you are now with your question.",
   "In this place it means: this is where you are now."
  ],
  "onder": [
   "What lies beneath",
   "This card is about what you really want, underneath your question.",
   "In this place it means: this is what you really want."
  ],
  "tegen": [
   "What holds you back",
   "Read this card as something you have too little of right now, or too much.",
   "In this place it asks: where do you have too little of this, or too much?"
  ],
  "los": [
   "What you may let go",
   "Read this card as something you no longer have to hold on to or force.",
   "In this place it says: you no longer have to force this."
  ],
  "helpt": [
   "What helps you",
   "This card is your help. You can lean on this.",
   "In this place it is your help."
  ],
  "hoofd": [
   "What you overlook",
   "This card points to something that is already there, but that you weren't counting yet.",
   "In this place it says: this is already there. You just weren't counting it yet."
  ],
  "stap": [
   "The next step",
   "This card is your advice. Small enough to do this week.",
   "In this place it is your advice for this week."
  ]
 },
 "LENGTES": {
  "kort": [
   "Three cards",
   "± 20 minutes"
  ],
  "midden": [
   "Five cards",
   "± 35 minutes"
  ],
  "lang": [
   "Seven cards",
   "± 50 minutes"
  ]
 },
 "THEMAS": {
  "liefde": [
   "Love",
   "What may I know about love in my life?"
  ],
  "werk": [
   "Work",
   "What helps me find work that suits me?"
  ],
  "geld": [
   "Money",
   "What stands between me and more abundance?"
  ],
  "richting": [
   "Direction",
   "Which way may I go now?"
  ],
  "loslaten": [
   "Letting go",
   "What may I let go of now?"
  ],
  "thuis": [
   "Home",
   "What does my home need now?"
  ],
  "mezelf": [
   "Myself",
   "What do I need now?"
  ],
  "open": [
   "I'll walk with an open mind",
   "What may I know today?"
  ]
 },
 "ANDERS": [
  "Then look at the first thing that moves. That belongs with this card.",
  "Then look for the first word you see: on a sign, a car or a door.",
  "Then look for something that doesn't seem to belong here. Why did you notice it?",
  "Then look at the first thing that has a different colour from the rest.",
  "Then listen for the first sound you notice. What does it tell you?"
 ],
 "DUWTJES": [
  "Look up as well.",
  "The first thing you notice counts.",
  "You don't have to search. Let it find you.",
  "Walk a little slower. What do you see now?",
  "Listen too. Sometimes the answer is a sound.",
  "Think of your question once more, then look around again.",
  "Look at what is small. That is often where it is."
 ],
 "NIETS": "You found nothing here. That is an answer too: in this place, nothing is needed now."
};
  const E = {}, P = {};
  Object.keys(NL.ELEMENTEN).forEach(k => { E[k] = Object.assign({}, NL.ELEMENTEN[k], {n:T.ELEMENTEN[k][0], veel:T.ELEMENTEN[k][1]}); });
  Object.keys(NL.POSITIES).forEach(k => { P[k] = Object.assign({}, NL.POSITIES[k], {t:T.POSITIES[k][0], lens:T.POSITIES[k][1], lees:T.POSITIES[k][2]}); });
  return Object.assign({}, NL, {
    KEY:T.KEY, TAAL:T.TAAL, UI:T.UI, ELEMENTEN:E, POSITIES:P, EVENWICHT:T.EVENWICHT, ANDERS:T.ANDERS, DUWTJES:T.DUWTJES, NIETS:T.NIETS,
    KAARTEN:NL.KAARTEN.map(c => { const k = T.K[c.id]; return Object.assign({}, c, {n:k[0], w:k[1], b:k[2], r:k[3], k:k[4]}); }),
    LENGTES:NL.LENGTES.map(l => Object.assign({}, l, {label:T.LENGTES[l.id][0], sub:T.LENGTES[l.id][1]})),
    THEMAS:NL.THEMAS.map(x => Object.assign({}, x, {label:T.THEMAS[x.id][0], vraag:T.THEMAS[x.id][1]}))
  });
})();

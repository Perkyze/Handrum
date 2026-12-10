/* Backbeat — the French text. Keys are the English text exactly as the app writes it (lesson cards keep their
   <b> tags and {drum} keys). Patterns at the end cover text with numbers or names in it. Drummers' words: grosse
   caisse (kick), caisse claire (snare), hi-hat, ride, toms, tom basse (floor tom), fill. "Tu" throughout. */
(function () {
  'use strict';
  // drum names inside sentences, with their article
  const THE = {
    'tom 1': 'le tom 1', 'tom 2': 'le tom 2', 'floor tom': 'le tom basse', 'snare': 'la caisse claire', 'kick': 'la grosse caisse',
    'open hi-hat': 'le hi-hat ouvert', 'closed hi-hat': 'le hi-hat fermé', 'ride': 'la ride',
  };
  const the = (name) => THE[String(name).toLowerCase()] || name;

  const exact = {
    // ---------- page ----------
    'Backbeat — learn drums with your Handpad': 'Backbeat — apprends la batterie avec ton Handpad',

    // ---------- drums ----------
    'Tom 1': 'Tom 1', 'Tom 2': 'Tom 2', 'Floor tom': 'Tom basse', 'Floor': 'Basse', 'Snare': 'Caisse claire', 'Kick': 'Grosse caisse',
    'Open hi-hat': 'Hi-hat ouvert', 'Open hat': 'Hi-hat ouv.', 'Closed hi-hat': 'Hi-hat fermé', 'Hi-hat': 'Hi-hat', 'Ride': 'Ride',
    'Handpad: tap a pad to play it': 'Handpad : touche un pad pour le jouer',
    'LEFT HAND': 'MAIN GAUCHE', 'RIGHT HAND': 'MAIN DROITE', 'LISTEN': 'ÉCOUTE', 'YOUR TURN': 'À TOI',

    // ---------- navigation and header ----------
    'Learn': 'Apprendre', 'Quick play': 'Partie rapide', 'Jam': 'Jam', 'Settings': 'Réglages', 'Main': 'Principal',
    'Input and DAW settings': 'Réglages d’entrée et du DAW', 'Pad': 'Pad', 'Keys': 'Clavier', 'Days in a row': 'Jours de suite',
    'Language': 'Langue', 'English or French, for every screen and lesson.': 'Anglais ou français, pour tous les écrans et toutes les leçons.',
    'Ride (top-right round button)': 'Ride (bouton rond en haut à droite)',
    '· Tom 1 (top-left round button)': '· Tom 1 (bouton rond en haut à gauche)',
    '(top-right round button) presses the blue button.': '(bouton rond en haut à droite) appuie sur le bouton bleu.',
    'goes back.': 'revient en arrière.',

    // ---------- onboarding ----------
    'Never': 'Jamais', 'Start from the very first drum': 'Commencer par le tout premier tambour',
    'A little': 'Un peu', 'Opens the first three chapters': 'Ouvre les trois premiers chapitres',
    'Yes, I play': 'Oui, je joue', 'Opens every chapter': 'Ouvre tous les chapitres',
    'Learn drums a few minutes at a time.': 'Apprends la batterie, quelques minutes à la fois.',
    'Start from zero.': 'Pars de zéro.', 'Your first real beat by lesson 3.': 'Ton premier vrai beat dès la leçon 3.',
    'Every lesson is a game.': 'Chaque leçon est un jeu.',
    'Three quick steps: hit the notes as they slide in, chase combos and stars.': 'Trois étapes rapides : frappe les notes quand elles arrivent, enchaîne les combos et les étoiles.',
    'Practice when you need it.': 'Pratique quand tu en as besoin.',
    'Any groove loops at your speed and climbs as you get it.': 'Chaque groove tourne en boucle à ton rythme et accélère à mesure que tu le maîtrises.',
    'Play your way.': 'Joue à ta façon.',
    'Your Handpad, any MIDI pad, the keyboard or a tap on screen.': 'Ton Handpad, n’importe quel pad MIDI, le clavier ou un toucher à l’écran.',
    'Have you played drums before?': 'As-tu déjà joué de la batterie?',
    'No pad yet? The keys sit where the pads are': 'Pas encore de pad? Les touches sont placées comme les pads',
    'Which DAW do you use with your pad?': 'Quel DAW utilises-tu avec ton pad?',
    'Let’s play': 'C’est parti', '⚡ Just try it: pick a groove and play': '⚡ Essaie tout de suite : choisis un groove et joue',
    'You can change your DAW and every key in Settings. Progress is saved on this device.': 'Tu peux changer de DAW et chaque touche dans les Réglages. Ta progression est enregistrée sur cet appareil.',

    // ---------- the trail ----------
    'no timer': 'sans chrono', 'listen': 'à l’oreille', 'Trophy won!': 'Trophée gagné!', 'Chapter trophy': 'Trophée du chapitre',
    'Finish the three lessons to win it, plus 60 XP.': 'Termine les trois leçons pour le gagner, plus 60 XP.',
    'Replay the chapter': 'Rejouer le chapitre', '🔒 Locked': '🔒 Verrouillé', 'Locked': 'Verrouillé',
    'Practice the groove': 'Pratiquer le groove', 'Hear it': 'Écouter', 'Start': 'Commencer', 'Trophy won': 'Trophée gagné',
    'More tour dates coming soon 🤘': 'D’autres dates de tournée bientôt 🤘', 'The tour': 'La tournée', 'Your pad': 'Ton pad',
    'Handpad connected (serial)': 'Handpad connecté (série)', 'Keyboard for now': 'Le clavier pour l’instant',
    'Pad settings': 'Réglages du pad', 'Connect your pad': 'Connecter ton pad', 'What you’ll do': 'Au programme',
    'More info': 'Plus d’infos', 'Up next': 'À suivre', 'Start lesson': 'Commencer la leçon', 'Tour complete': 'Tournée terminée',
    'Every lesson done. Replay any stop for 3 stars.': 'Toutes les leçons sont faites. Rejoue n’importe quelle étape pour 3 étoiles.',
    'Your progress': 'Ta progression', 'Streak': 'Série', 'Today’s goal': 'Objectif du jour',
    'Done for today. Nice drumming!': 'C’est fait pour aujourd’hui. Beau travail!',
    'One more lesson to hit your goal': 'Encore une leçon pour atteindre ton objectif',
    'Jump to your next lesson': 'Aller à ta prochaine leçon', 'Next stop': 'Prochain arrêt',

    // ---------- lesson cards and exercises ----------
    'Previous card': 'Carte précédente', 'Back to the trail': 'Retour au parcours', 'Close lesson': 'Fermer la leçon',
    '← Back': '← Retour', 'Next': 'Suivant', 'Back': 'Retour',
    '🎯 Find it': '🎯 Trouve-le', '👂 Ear': '👂 Oreille', '🎮 Play along': '🎮 Joue avec',
    'Perfect groove!': 'Groove parfait!', 'Spot on!': 'En plein dans le mille!', 'Great timing!': 'Super timing!',
    'Great job!': 'Bravo!', 'Nice, keep going': 'Bien, continue', 'Tough one!': 'Pas facile!',
    'You’re rushing a little: wait for the click.': 'Tu te précipites un peu : attends le clic.',
    'You’re a bit late. If it keeps happening with your pad, try Calibrate in Settings.': 'Tu es un peu en retard. Si ça continue avec ton pad, essaie Calibrer dans les Réglages.',
    'A few extra hits: only play when a gem reaches the line.': 'Quelques coups en trop : joue seulement quand une note atteint la ligne.',
    'Not dialed in yet? Practice loops it slower and speeds up as you get it.': 'Pas encore maîtrisé? Pratiquer le fait tourner plus lentement, puis accélère à mesure que tu y arrives.',
    'Use “Play it again” as many times as you like.': 'Utilise « Réécouter » autant de fois que tu veux.',
    'Look at the key on each chip before you hit.': 'Regarde la touche sur chaque étiquette avant de frapper.',
    'Perfect': 'Parfait', 'Good': 'Bien', 'Miss': 'Raté', 'Points': 'Points', 'Perfect!': 'Parfait!', 'Early': 'Tôt', 'Late': 'Tard', 'Extra': 'En trop',
    '↻ Again': '↻ Encore', 'Finish': 'Terminer', '■ Stop': '■ Arrêter', '↻ Try again': '↻ Réessayer',
    '🔁 Practice slower': '🔁 Pratiquer plus lentement', '🔁 Practice': '🔁 Pratiquer', 'Hear it first': 'Écouter d’abord', '▶ Start': '▶ Commencer',
    'Hit the drums in order. No rush.': 'Frappe les tambours dans l’ordre. Prends ton temps.',
    'Listen, then hit the drum you heard.': 'Écoute, puis frappe le tambour que tu as entendu.',
    'Previous step': 'Étape précédente', 'Back to the lesson': 'Retour à la leçon',
    'Nice!': 'Bien!', '🔊 Play it again': '🔊 Réécouter', 'Listen… which drum is it? Hit it.': 'Écoute… c’est quel tambour? Frappe-le.',
    'Highway direction': 'Direction des notes', 'Vertical lanes': 'Couloirs verticaux', 'Horizontal lanes': 'Couloirs horizontaux',
    'Vertical: gems fall, lanes laid out like your hands': 'Vertical : les notes tombent, couloirs placés comme tes mains',
    'Horizontal: gems slide right to left': 'Horizontal : les notes glissent de droite à gauche',
    'pts': 'pts', 'NEXT GIG →': 'PROCHAIN SHOW →', 'TOUR': 'TOURNÉE',

    // ---------- results ----------
    'Accuracy': 'Précision', 'Stars': 'Étoiles', 'You finished the tour!': 'Tu as terminé la tournée!',
    'Score 90% or more for 3 stars. Practice loops the groove until it’s dialed in.': 'Obtiens 90 % ou plus pour 3 étoiles. Pratiquer fait tourner le groove jusqu’à ce que tu le maîtrises.',
    'Score 70% for 2 stars, 90% for 3. Practice the groove at your own pace, then replay.': '70 % pour 2 étoiles, 90 % pour 3. Pratique le groove à ton rythme, puis rejoue.',
    '↻ Replay lesson': '↻ Rejouer la leçon', '🔁 Practice the groove': '🔁 Pratiquer le groove',

    // ---------- practice ----------
    '✓ Dialed in': '✓ Maîtrisé', 'Rounds so far': 'Tours joués',
    'Starting a bit slower. Nail a round and it speeds up.': 'On commence un peu plus lentement. Réussis un tour et ça accélère.',
    'Hit Start, then play along. It keeps looping.': 'Appuie sur Commencer, puis joue. Ça tourne en boucle.',
    'Auto tempo: on': 'Tempo auto : oui', 'Auto tempo: off': 'Tempo auto : non',
    'Paused. Start again when you’re ready.': 'En pause. Recommence quand tu es prêt.',
    'Clean!': 'Propre!', 'Close. Same tempo again.': 'Presque. Même tempo encore une fois.', 'Keep at it.': 'Continue.',
    '■ Pause': '■ Pause', 'Done': 'Terminé', 'Close practice': 'Fermer la pratique', 'Practice': 'Pratique',
    'It loops, with a count-in each round. Score 90% and the next round is 5 BPM faster; under 60% it slows down.': 'Ça tourne en boucle, avec un décompte à chaque tour. Fais 90 % et le tour suivant va 5 BPM plus vite; sous 60 %, ça ralentit.',
    'Slower': 'Plus lent', 'Slower (↓)': 'Plus lent (↓)', 'Faster': 'Plus vite', 'Faster (↑)': 'Plus vite (↑)', 'BPM': 'BPM',

    // ---------- jam ----------
    'Hit something! Every hit shows up here, so it’s handy for checking your binds.': 'Frappe quelque chose! Chaque coup s’affiche ici, pratique pour vérifier tes touches.',
    'Tempo in BPM': 'Tempo en BPM', '■ Stop click': '■ Arrêter le clic', '▶ Start click': '▶ Lancer le clic',
    'Groove to practice': 'Groove à pratiquer', 'Practice a groove': 'Pratiquer un groove', 'loops until it’s dialed in': 'en boucle jusqu’à ce que tu le maîtrises',
    'Play anything you like. The keys sit where the pads are.': 'Joue ce que tu veux. Les touches sont placées comme les pads.',
    'Metronome': 'Métronome', 'keyboard': 'clavier', 'screen tap': 'toucher à l’écran', 'Handpad (serial)': 'Handpad (série)', 'demo': 'démo',

    // ---------- quick play ----------
    'Easy': 'Facile', 'Kick, snare and hi-hat': 'Grosse caisse, caisse claire et hi-hat', 'Medium': 'Moyen', 'Toms, fills and funk': 'Toms, fills et funk',
    'Hard': 'Difficile', 'Shuffle, reggae and full songs': 'Shuffle, reggae et chansons complètes',
    'Pick a groove and play along on the Handpad, no lessons needed. A 4-click count-in, then hit each note as it reaches the line. Nail a round and it speeds up.': 'Choisis un groove et joue-le sur le Handpad, sans leçon. Un décompte de 4 clics, puis frappe chaque note quand elle atteint la ligne. Réussis un tour et ça accélère.',
    '🎸 Start with the rock beat': '🎸 Commencer avec le beat rock', '🎲 Surprise me': '🎲 Surprends-moi',
    'Warm up: tap the pads or use the keys': 'Réchauffement : touche les pads ou utilise le clavier',

    // ---------- settings ----------
    'Your DAW': 'Ton DAW', 'Drum binds': 'Touches des tambours', 'Key': 'Touche', 'MIDI note': 'Note MIDI', 'Cancel': 'Annuler',
    'Custom binds reset to the Handpad defaults': 'Touches personnalisées remises aux valeurs du Handpad', 'Reset custom binds': 'Réinitialiser les touches',
    'Handpad connected over serial.': 'Handpad connecté en série.',
    'No pad connected. You can still play with the keyboard or by tapping the kit.': 'Aucun pad connecté. Tu peux quand même jouer au clavier ou en touchant la batterie à l’écran.',
    '🎹 Connect MIDI': '🎹 Connecter en MIDI', '🔌 Connect serial': '🔌 Connecter en série', 'Timing offset in milliseconds': 'Décalage en millisecondes',
    '🎯 Calibrate': '🎯 Calibrer', 'Listen to 4 clicks, then hit any drum on every click…': 'Écoute 4 clics, puis frappe n’importe quel tambour à chaque clic…',
    'Not enough hits. Try again and hit along with every click.': 'Pas assez de coups. Réessaie en frappant à chaque clic.',
    'Horizontal': 'Horizontal', 'Gems slide right to left. Lanes top to bottom: 2 3 4 V N 8 9 0.': 'Les notes glissent de droite à gauche. Couloirs de haut en bas : 2 3 4 V N 8 9 0.',
    'Vertical': 'Vertical', 'Gems fall. Lanes left to right like your hands on the keys: 2 3 4 V, then N 8 9 0.': 'Les notes tombent. Couloirs de gauche à droite comme tes mains sur le clavier : 2 3 4 V, puis N 8 9 0.',
    'Play view': 'Vue de jeu', 'Tap again to erase all progress': 'Touche encore pour tout effacer', 'Reset progress': 'Réinitialiser la progression',
    'Progress erased': 'Progression effacée',
    'The Handpad sends General MIDI notes, which is what most DAW drum kits expect. Pick your DAW to see the notes the way it names them.': 'Le Handpad envoie des notes General MIDI, ce qu’attendent la plupart des batteries de DAW. Choisis ton DAW pour voir les notes comme il les nomme.',
    'Press Learn, then a key or a pad.': 'Appuie sur Apprendre, puis sur une touche ou un pad.',
    'Defaults are a starting point. Press Learn on any drum to make your own (switches to Custom).': 'Les valeurs par défaut sont un point de départ. Appuie sur Apprendre sur un tambour pour créer les tiennes (passe en Personnalisé).',
    'Which way the notes travel in play-along steps. You can also switch with the buttons above the lanes while you play.': 'Le sens des notes dans les étapes de jeu. Tu peux aussi changer avec les boutons au-dessus des couloirs pendant que tu joues.',
    'Our ESP32 DevKit boards send MIDI over serial. A pad with USB or Bluetooth MIDI shows up under MIDI. Chrome or Edge.': 'Nos cartes ESP32 DevKit envoient le MIDI en série. Un pad MIDI USB ou Bluetooth apparaît sous MIDI. Chrome ou Edge.',
    'Timing': 'Synchronisation', 'If the game says “Late” when you feel on time (common over Bluetooth), calibrate once.': 'Si le jeu dit « Tard » alors que tu te sens à temps (fréquent en Bluetooth), calibre une fois.',
    'Offset': 'Décalage', 'Sound': 'Son', 'Drums volume': 'Volume de la batterie', 'Click volume': 'Volume du clic', 'Progress': 'Progression',
    'Saved in this browser only.': 'Enregistrée dans ce navigateur seulement.', 'Learn ': 'Apprendre',
    'No DAW — Handpad on its own': 'Pas de DAW — le Handpad seul', 'Custom binds': 'Touches personnalisées', 'Custom': 'Personnalisé',
    'The pad’s own map: General MIDI notes on channel 10. The keys sit where the pads are: 2 3 4 for the toms, 8 9 0 for the cymbals, V and N for snare and kick.': 'La carte du pad : notes General MIDI sur le canal 10. Les touches sont placées comme les pads : 2 3 4 pour les toms, 8 9 0 pour les cymbales, V et N pour la caisse claire et la grosse caisse.',
    'A Drum Rack starts at C1 on the bottom-left pad and its kits follow General MIDI, so every Handpad pad lands on the matching drum.': 'Un Drum Rack commence à C1 sur le pad en bas à gauche et ses kits suivent le General MIDI : chaque pad du Handpad tombe sur le bon tambour.',
    'FPC’s default layout uses General MIDI notes. FL calls note 36 “C3”, so its note names read two octaves higher than most DAWs.': 'La disposition par défaut de FPC utilise les notes General MIDI. FL appelle la note 36 « C3 » : ses noms de notes sont deux octaves plus haut que la plupart des DAW.',
    'Drum Kit Designer and Drum Machine Designer follow General MIDI: kick on C1, ride on D♯2.': 'Drum Kit Designer et Drum Machine Designer suivent le General MIDI : grosse caisse sur C1, ride sur D♯2.',
    'Drummer and the drum kits follow General MIDI: kick on C1, ride on D♯2.': 'Drummer et les kits de batterie suivent le General MIDI : grosse caisse sur C1, ride sur D♯2.',
    'Most drum instruments follow General MIDI (kick on C1). Check the tom notes if your kit has more than three toms.': 'La plupart des instruments de batterie suivent le General MIDI (grosse caisse sur C1). Vérifie les notes des toms si ton kit en a plus de trois.',
    'Groove Agent kits follow General MIDI: kick on C1, ride on D♯2.': 'Les kits Groove Agent suivent le General MIDI : grosse caisse sur C1, ride sur D♯2.',
    'Impact XT starts at C1 and its kits follow General MIDI.': 'Impact XT commence à C1 et ses kits suivent le General MIDI.',
    'Drum Machine starts at C1 and its kits follow General MIDI.': 'Drum Machine commence à C1 et ses kits suivent le General MIDI.',
    'Most drum plugins follow General MIDI. REAPER calls note 36 “C2”.': 'La plupart des plugiciels de batterie suivent le General MIDI. REAPER appelle la note 36 « C2 ».',
    'Your own map. Press Learn next to a drum, then hit a key or a pad.': 'Ta propre carte. Appuie sur Apprendre à côté d’un tambour, puis frappe une touche ou un pad.',
    'MIDI needs Chrome or Edge.': 'Le MIDI demande Chrome ou Edge.', 'MIDI permission was refused.': 'La permission MIDI a été refusée.',
    'No MIDI device found. Plug in the pad, or use serial for an ESP32 DevKit.': 'Aucun appareil MIDI trouvé. Branche le pad, ou utilise la connexion série pour un ESP32 DevKit.',
    'Serial needs Chrome or Edge.': 'La connexion série demande Chrome ou Edge.', 'Serial not connected.': 'Connexion série non établie.',

    // ---------- levels ----------
    'Garage newbie': 'Recrue du garage', 'Beat keeper': 'Gardien du tempo', 'Groove rookie': 'Apprenti du groove', 'Pocket player': 'Bien calé',
    'Fill master': 'Maître des fills', 'Session drummer': 'Batteur de studio', 'Tour drummer': 'Batteur de tournée', 'Headliner': 'Tête d’affiche',

    // ---------- chapters ----------
    'Meet the Handpad': 'Découvre le Handpad', 'The Garage': 'Le garage', 'Groove basics': 'Les bases du groove', 'Backyard Party': 'Party dans la cour',
    'Cymbals': 'Les cymbales', 'Street Corner': 'Coin de rue', 'Toms & fills': 'Toms et fills', 'Beach Bonfire': 'Feu de plage',
    'Grooves & tiny fills': 'Grooves et petits fills', 'Jungle Camp': 'Camp dans la jungle', 'Sixteenths & funk': 'Doubles croches et funk',
    'Desert Highway': 'Route du désert', 'Feel & flavour': 'Feeling et saveur', 'Mountain Lodge': 'Chalet en montagne',
    'Headline show': 'Le grand show', 'Festival Stage': 'Scène du festival',

    // ---------- lessons ----------
    'Kick & snare': 'Grosse caisse et caisse claire', 'The two big pads: boom and bap': 'Les deux gros pads : boum et pap', 'The two big pads': 'Les deux gros pads',
    'The bottom pads are the <b>snare</b> ({snare}) and the <b>kick</b> ({kick}). The kick is the low <b>boom</b> you feel in your chest; the snare is the sharp <b>bap</b>. Try them on the pad below.':
      'Les pads du bas sont la <b>caisse claire</b> ({snare}) et la <b>grosse caisse</b> ({kick}). La grosse caisse, c’est le <b>boum</b> grave que tu sens dans ta poitrine; la caisse claire, c’est le <b>pap</b> sec. Essaie-les sur le pad ci-dessous.',
    'Hear boom, bap': 'Écouter boum, pap', 'They take turns': 'Chacun son tour',
    'Kick on beats <b>1 and 3</b>, snare on <b>2 and 4</b>. It’s in almost every pop and rock song. Timed steps start with <b>four clicks</b>: count 1, 2, 3, 4, then come in on the next 1.':
      'Grosse caisse sur les temps <b>1 et 3</b>, caisse claire sur <b>2 et 4</b>. C’est dans presque toutes les chansons pop et rock. Les étapes chronométrées commencent par <b>quatre clics</b> : compte 1, 2, 3, 4, puis entre sur le 1 suivant.',
    'Find them': 'Trouve-les', 'Kick or snare? Hit what you hear': 'Grosse caisse ou caisse claire? Frappe ce que tu entends', 'Boom… bap… boom… bap': 'Boum… pap… boum… pap',
    'The hi-hat': 'Le hi-hat', 'Keep time like a clock: 1 & 2 &': 'Garde le temps comme une horloge : 1 et 2 et', 'Meet the hi-hat': 'Découvre le hi-hat',
    'The <b>closed hi-hat</b> ({hat}) is two small cymbals clamped shut: a short <b>tss</b>. It sits top right, in the middle of the three cymbal pads. Drummers tick it to keep time.':
      'Le <b>hi-hat fermé</b> ({hat}), ce sont deux petites cymbales serrées l’une contre l’autre : un <b>tss</b> court. Il est en haut à droite, au milieu des trois pads de cymbales. Les batteurs le tapent pour garder le temps.',
    'Hear the hi-hat': 'Écouter le hi-hat', 'Twice per beat': 'Deux fois par temps',
    'Split each beat in two and count <b>1 & 2 & 3 & 4 &</b>. Those are <b>eighth notes</b>. Speed doesn’t matter yet: <b>even spacing</b> does.':
      'Coupe chaque temps en deux et compte <b>1 et 2 et 3 et 4 et</b>. Ce sont des <b>croches</b>. La vitesse ne compte pas encore : <b>l’espacement régulier</b>, oui.',
    'Hi-hat on every beat': 'Hi-hat sur chaque temps', 'Twice per beat: 1 & 2 &': 'Deux fois par temps : 1 et 2 et', 'Hi-hat + snare on 2 and 4': 'Hi-hat + caisse claire sur 2 et 4',
    'Your first beat': 'Ton premier beat', 'Hi-hat, snare and kick: the rock beat': 'Hi-hat, caisse claire et grosse caisse : le beat rock', 'Put it together': 'Tout ensemble',
    'Hi-hat eighths, snare on 2 and 4, kick on 1 and 3: the <b>rock beat</b>, in thousands of songs. On the Handpad, one hand ticks the hi-hat ({hat}) and the other rocks between kick ({kick}) and snare ({snare}).':
      'Hi-hat en croches, caisse claire sur 2 et 4, grosse caisse sur 1 et 3 : le <b>beat rock</b>, dans des milliers de chansons. Sur le Handpad, une main tape le hi-hat ({hat}) et l’autre alterne entre la grosse caisse ({kick}) et la caisse claire ({snare}).',
    'Layer 1: hi-hat + kick': 'Couche 1 : hi-hat + grosse caisse', 'All three, slow': 'Les trois, lentement', 'Echo: listen, then copy': 'Écho : écoute, puis copie',
    'The rock beat': 'Le beat rock', 'Move the kick': 'Déplace la grosse caisse', 'Same beat, new kick spots': 'Même beat, la grosse caisse ailleurs',
    'Grooves repeat, details change': 'Le groove se répète, les détails changent',
    'Drummers keep one bar going and move a <b>kick</b> now and then. Count “1 & 2 & 3 & 4 &” and drop the extra kick on an “&”. Lost the beat? Don’t stop: jump back in on the next 1.':
      'Les batteurs gardent une mesure qui tourne et déplacent une <b>grosse caisse</b> de temps en temps. Compte « 1 et 2 et 3 et 4 et » et place la grosse caisse en plus sur un « et ». Perdu le temps? N’arrête pas : reviens sur le 1 suivant.',
    'Extra kick on “3 &”': 'Grosse caisse en plus sur « 3 et »', 'Extra kick on “2 &”': 'Grosse caisse en plus sur « 2 et »', 'Four bars, two kick spots': 'Quatre mesures, deux places de grosse caisse',
    'The open hi-hat': 'Le hi-hat ouvert', 'Let it ring, then close it': 'Laisse-le sonner, puis ferme-le', 'Open up': 'Ouvre',
    'The <b>open hi-hat</b> ({open}) rings: <b>tssshh</b>. Hit the closed hi-hat ({hat}) right next to it and the ringing stops.':
      'Le <b>hi-hat ouvert</b> ({open}) résonne : <b>tssshh</b>. Frappe le hi-hat fermé ({hat}) juste à côté et le son s’arrête.',
    'Hear open, closed': 'Écouter ouvert, fermé', 'Open on the last “&”': 'Ouvert sur le dernier « et »',
    'A classic trick: open the hat on the <b>“&” of 4</b>, right before the bar starts again. It pulls you into the next bar.':
      'Un truc classique : ouvre le hi-hat sur le <b>« et » du 4</b>, juste avant que la mesure recommence. Ça t’entraîne dans la mesure suivante.',
    'Open or closed?': 'Ouvert ou fermé?', 'Add kick and snare': 'Ajoute grosse caisse et caisse claire',
    'Rests & stops': 'Silences et arrêts', 'The space between notes is music too': 'L’espace entre les notes, c’est aussi de la musique', 'Silence counts': 'Le silence compte',
    'A <b>rest</b> is a beat where you don’t play, but you still count it. Bands love to <b>stop</b>: everyone hits together, holds the silence, and the groove comes back harder. Your big hit is <b>kick + open hi-hat</b> together.':
      'Un <b>silence</b>, c’est un temps où tu ne joues pas, mais que tu comptes quand même. Les groupes adorent les <b>arrêts</b> : tout le monde frappe ensemble, tient le silence, et le groove revient encore plus fort. Ton gros coup, c’est <b>grosse caisse + hi-hat ouvert</b> ensemble.',
    'Kick, snare, kick… rest on 4': 'Grosse caisse, caisse claire, grosse caisse… silence sur 4', 'Groove, then stop': 'Groove, puis arrêt', 'Three bars and a stop': 'Trois mesures et un arrêt',
    'The ride': 'La ride', 'The big cymbal that goes ping': 'La grosse cymbale qui fait ping', 'Meet the ride': 'Découvre la ride',
    'The <b>ride</b> ({ride}) is the cymbal pad on the far right. It goes <b>ping</b>, with a shimmer behind it. Drummers move to the ride when a song gets bigger.':
      'La <b>ride</b> ({ride}), c’est le pad de cymbale tout à droite. Elle fait <b>ping</b>, avec un scintillement derrière. Les batteurs passent à la ride quand la chanson prend de l’ampleur.',
    'Hear the ride': 'Écouter la ride', 'Hat or ride': 'Hi-hat ou ride',
    'Same beat, different colour: play the eighths on the ride instead of the hi-hat. Verse on the hat, chorus on the ride.':
      'Même beat, autre couleur : joue les croches sur la ride au lieu du hi-hat. Couplet sur le hi-hat, refrain sur la ride.',
    'The three cymbals': 'Les trois cymbales', 'The rock beat on the ride': 'Le beat rock sur la ride', 'A bar on the hat, a bar on the ride': 'Une mesure au hi-hat, une mesure à la ride',
    'Four on the floor': 'Four on the floor', 'Disco and house: a kick on every beat': 'Disco et house : une grosse caisse sur chaque temps', 'Dance music’s engine': 'Le moteur de la musique dance',
    'Disco, house and techno put the <b>kick on every beat</b> and the <b>open hi-hat</b> on every “&”: that’s the “ts” in <b>boom-ts boom-ts</b>.':
      'Le disco, la house et la techno mettent la <b>grosse caisse sur chaque temps</b> et le <b>hi-hat ouvert</b> sur chaque « et » : c’est le « ts » de <b>boum-ts boum-ts</b>.',
    'Boom-ts, boom-ts': 'Boum-ts, boum-ts', 'Echo the house beat': 'Écho du beat house', 'Club speed': 'Vitesse de club',
    'Half-time': 'Half-time', 'Snare only on 3: big and heavy': 'Caisse claire seulement sur 3 : gros et lourd', 'Twice as slow, feels twice as big': 'Deux fois plus lent, deux fois plus gros',
    'Move the snare to <b>beat 3 only</b> and the same tempo suddenly feels huge. Put it on the ride and it sounds like a stadium.':
      'Place la caisse claire <b>seulement sur le temps 3</b> et le même tempo paraît soudain énorme. Mets-le sur la ride et ça sonne comme un stade.',
    'Half-time on the hi-hat': 'Half-time au hi-hat', 'Now on the ride': 'Maintenant à la ride', 'Normal, then half-time': 'Normal, puis half-time',
    'Meet the toms': 'Découvre les toms', 'Three singing drums, high to low': 'Trois tambours qui chantent, de l’aigu au grave', 'Three toms': 'Trois toms',
    'Top left are the toms: <b>tom 1</b> ({tom1}) is the highest, <b>tom 2</b> ({tom2}) a bit lower, and the <b>floor tom</b> ({floor}) is deep and round. Toms are what make fills roll.':
      'En haut à gauche, ce sont les toms : le <b>tom 1</b> ({tom1}) est le plus aigu, le <b>tom 2</b> ({tom2}) un peu plus grave, et le <b>tom basse</b> ({floor}) est profond et rond. Ce sont les toms qui font rouler les fills.',
    'Hear the toms': 'Écouter les toms', 'High to low': 'De l’aigu au grave', 'Which tom?': 'Quel tom?', 'Down the toms': 'On descend les toms',
    'Your first fill': 'Ton premier fill', 'Snare, tom 1, tom 2, floor: around the kit': 'Caisse claire, tom 1, tom 2, tom basse : le tour de la batterie', 'What’s a fill?': 'C’est quoi, un fill?',
    'A <b>fill</b> is a short break from the groove at the end of a section. This one moves one drum per beat, high to low: snare, tom 1, tom 2, floor tom. It tells everyone something new is coming.':
      'Un <b>fill</b>, c’est une courte pause dans le groove à la fin d’une section. Celui-ci change de tambour à chaque temps, de l’aigu au grave : caisse claire, tom 1, tom 2, tom basse. Il annonce à tout le monde que quelque chose de nouveau arrive.',
    'The fill on its own': 'Le fill tout seul', 'Rock beat, then fill': 'Beat rock, puis fill', 'Rock, rock, rock, fill': 'Rock, rock, rock, fill',
    'Land it': 'Atterris', 'End the fill with a splash on 1': 'Termine le fill par un splash sur le 1', 'Stick the landing': 'Réussis l’atterrissage',
    'After a fill, hit <b>kick + open hi-hat</b> together on the next 1. It splashes like a crash, and it feels great when it’s right on time.':
      'Après un fill, frappe <b>grosse caisse + hi-hat ouvert</b> ensemble sur le 1 suivant. Ça éclate comme une crash, et c’est génial quand c’est pile à temps.',
    'Fill, then splash': 'Fill, puis splash', 'Fill into the groove': 'Du fill au groove', 'Groove, fill, land': 'Groove, fill, atterrissage',
    'Jungle toms': 'Toms de la jungle', 'Let the toms carry the beat': 'Laisse les toms porter le beat', 'A drum circle': 'Un cercle de tambours',
    'Toms can carry the beat too. <b>Floor tom</b> eighths with tom 1 on 2 and tom 2 on 4 sounds like a drum circle around a fire. Add the kick and it starts to stomp.':
      'Les toms peuvent aussi porter le beat. Des croches au <b>tom basse</b> avec le tom 1 sur 2 et le tom 2 sur 4, ça sonne comme un cercle de tambours autour d’un feu. Ajoute la grosse caisse et ça se met à taper du pied.',
    'Floor eighths, toms on 2 and 4': 'Croches au tom basse, toms sur 2 et 4', 'Add the kick': 'Ajoute la grosse caisse', 'Echo the stomp': 'Écho du stomp',
    'Boom bap': 'Boom bap', 'The hip-hop head-nod': 'Le hochement de tête du hip-hop', 'Nod your head': 'Hoche la tête',
    'Classic hip-hop beats are slow and heavy. The kick moves around (“boom… b-boom”), the snare stays on 2 and 4 (“bap”).':
      'Les beats hip-hop classiques sont lents et lourds. La grosse caisse se promène (« boum… b-boum »), la caisse claire reste sur 2 et 4 (« pap »).',
    'Kick and snare first': 'Grosse caisse et caisse claire d’abord', 'Add the hi-hat': 'Ajoute le hi-hat', 'Another kick, head-nod speed': 'Une autre grosse caisse, à la vitesse du hochement',
    'Tiny fills': 'Petits fills', 'One beat of toms to end a phrase': 'Un temps de toms pour finir une phrase', 'Small is enough': 'Petit, c’est assez',
    'A fill doesn’t need a whole bar. Swap the <b>last beat</b> for tom 1 and floor tom and you’ve marked the end of the phrase without losing the groove.':
      'Un fill n’a pas besoin d’une mesure entière. Remplace le <b>dernier temps</b> par le tom 1 et le tom basse et tu as marqué la fin de la phrase sans perdre le groove.',
    'The last beat: tom, floor': 'Le dernier temps : tom, tom basse', 'Three bars, then the tiny fill': 'Trois mesures, puis le petit fill', 'Tiny fill, then splash': 'Petit fill, puis splash',
    'Sixteenth notes': 'Doubles croches', 'Count “1 e & a”: four hits per beat': 'Compte « 1 e et a » : quatre coups par temps', 'Split the beat in four': 'Coupe le temps en quatre',
    'Count <b>1 e & a, 2 e & a…</b> Each syllable is a <b>sixteenth note</b>. Keep your hand loose: tense hands get tired and rush.':
      'Compte <b>1 e et a, 2 e et a…</b> Chaque syllabe est une <b>double croche</b>. Garde la main détendue : une main tendue se fatigue et se précipite.',
    'Sixteenths on the hi-hat': 'Doubles croches au hi-hat', 'Sixteenth beat at 70': 'Beat en doubles croches à 70',
    'Syncopation': 'Syncope', 'Kicks that land between the beats': 'Des grosses caisses entre les temps', 'Off the beat': 'À contretemps',
    '<b>Syncopation</b> means putting hits where you don’t expect them, on the “e”, “&” or “a”. It makes a groove bounce.':
      'La <b>syncope</b>, c’est placer des coups là où on ne les attend pas, sur le « e », le « et » ou le « a ». Ça fait rebondir le groove.',
    'Kick on 1 and “1 a”': 'Grosse caisse sur 1 et « 1 a »', 'The bouncy kick': 'La grosse caisse qui rebondit', 'Echo the bounce': 'Écho du rebond',
    'Funk groove': 'Groove funk', 'Syncopated snare, swagger and all': 'Caisse claire syncopée, avec du swag', 'Get funky': 'Sois funky',
    'Funk moves the snare off the beat too: one sneaks in on the “e” of 3. Add a busy kick and the groove starts to strut.':
      'Le funk déplace aussi la caisse claire à contretemps : une se glisse sur le « e » du 3. Ajoute une grosse caisse chargée et le groove se met à se pavaner.',
    'Snare: 2, “3 e”, 4': 'Caisse claire : 2, « 3 e », 4', 'All together, slow': 'Tout ensemble, lentement', 'Funk at 85': 'Funk à 85',
    'The shuffle': 'Le shuffle', 'Swing: long-short, long-short': 'Swing : long-court, long-court', 'Count in threes': 'Compte en trois',
    'Split each beat in <b>three</b> (“1 trip let”) and play only the first and last: <b>long-short, long-short</b>. That’s the shuffle, the bounce of blues and swing.':
      'Coupe chaque temps en <b>trois</b> (« 1 tri o-let ») et joue seulement le premier et le dernier : <b>long-court, long-court</b>. C’est le shuffle, le rebond du blues et du swing.',
    'Swing the hi-hat': 'Swingue le hi-hat', 'The shuffle beat': 'Le beat shuffle', 'Shuffle on the ride': 'Shuffle à la ride',
    'Reggae one drop': 'Reggae one drop', 'Kick and snare together, only on 3': 'Grosse caisse et caisse claire ensemble, seulement sur 3', 'Drop on three': 'Tout tombe sur trois',
    'In the reggae <b>one drop</b>, beat 1 is empty and the kick and snare land <b>together on 3</b>. It feels laid-back and floaty.':
      'Dans le <b>one drop</b> reggae, le temps 1 est vide et la grosse caisse et la caisse claire tombent <b>ensemble sur 3</b>. Ça donne un feeling relax et flottant.',
    'Kick + snare on 3': 'Grosse caisse + caisse claire sur 3', 'With an open hat': 'Avec un hi-hat ouvert',
    'Sixteenth rolls': 'Roulements en doubles croches', 'Fast fills around the toms': 'Des fills rapides sur les toms', 'Roll around the kit': 'Roule autour de la batterie',
    'Same trip as your first fill, twice as fast: <b>four hits per drum</b>, snare, tom 1, tom 2, floor. Stay loose and let the hand bounce.':
      'Le même trajet que ton premier fill, deux fois plus vite : <b>quatre coups par tambour</b>, caisse claire, tom 1, tom 2, tom basse. Reste détendu et laisse la main rebondir.',
    'Snare, then tom 1': 'Caisse claire, puis tom 1', 'All the way around': 'Le tour complet', 'Groove, then roll': 'Groove, puis roulement',
    'Verse and chorus': 'Couplet et refrain', 'Hi-hat for the verse, ride for the chorus': 'Hi-hat pour le couplet, ride pour le refrain', 'Songs have parts': 'Les chansons ont des parties',
    'The drums tell everyone where they are in a song: <b>hi-hat</b> for the verse, a <b>fill</b>, then a splash and the <b>ride</b> for the chorus.':
      'La batterie dit à tout le monde où on en est dans la chanson : le <b>hi-hat</b> pour le couplet, un <b>fill</b>, puis un splash et la <b>ride</b> pour le refrain.',
    'Verse, then fill': 'Couplet, puis fill', 'Fill into the chorus': 'Du fill au refrain', 'Verse, fill, chorus': 'Couplet, fill, refrain',
    'The breakdown': 'Le breakdown', 'Half-time on the floor tom, then back in': 'Half-time au tom basse, puis on repart', 'Bring it down': 'On redescend',
    'In a <b>breakdown</b> the band drops to half-time and the floor tom takes over from the cymbals. Then a fill and a splash bring everyone back.':
      'Dans un <b>breakdown</b>, le groupe passe en half-time et le tom basse remplace les cymbales. Puis un fill et un splash ramènent tout le monde.',
    'Half-time on the floor tom': 'Half-time au tom basse', 'Breakdown into a fill': 'Du breakdown au fill', 'Breakdown, fill, land': 'Breakdown, fill, atterrissage',
    'Everything you learned, on the big stage': 'Tout ce que tu as appris, sur la grande scène', 'Your big moment': 'Ton grand moment',
    'Verse, fill, chorus on the ride, fill, stop: a real song from start to finish. Breathe, count the 4 clicks, and play.':
      'Couplet, fill, refrain à la ride, fill, arrêt : une vraie chanson du début à la fin. Respire, compte les 4 clics, et joue.',
    'Warm-up: rock with a tiny fill': 'Réchauffement : rock avec un petit fill', 'Four on the floor, then stop': 'Four on the floor, puis arrêt', 'Encore: the whole song': 'Rappel : toute la chanson',
  };

  // text with numbers or names in it: [pattern, (match, t) => French]
  const rules = [
    [/^(.+), completed, (\d) of 3 stars$/, (m, t) => `${t(m[1])}, terminée, ${m[2]} étoiles sur 3`],
    [/^(\d+) BPM$/, (m) => `${m[1]} BPM`],
    [/^(.+) \((Backspace|Enter|Escape|↵)\)$/, (m, t) => `${t(m[1])} (${m[2] === 'Backspace' ? 'Retour arrière' : m[2] === 'Escape' ? 'Échap' : m[2]})`],
    [/^(.+) · (Tom 1|Ride) \((top-left|top-right) round button\)$/, (m, t) => `${t(m[1])} · ${m[2]} (bouton rond en haut à ${m[3] === 'top-left' ? 'gauche' : 'droite'})`],
    [/^Pad (\d+), (.+), key (.+)$/, (m, t) => `Pad ${m[1]}, ${t(m[2])}, touche ${m[3]}`],
    [/^Chapter (\d+) · (.+)$/, (m, t) => `Chapitre ${m[1]} · ${t(m[2])}`],
    [/^(🔒 )?Chapter (\d+) of (\d+) · (.+)$/, (m, t) => `${m[1] || ''}Chapitre ${m[2]} sur ${m[3]} · ${t(m[4])}`],
    [/^Chapter (\d+) trophy(, won)?$/, (m) => `Trophée du chapitre ${m[1]}${m[2] ? ', gagné' : ''}`],
    [/^Chapter (\d+): (.+?)\. (.+)$/, (m, t) => `Chapitre ${m[1]} : ${t(m[2])}. ${t(m[3])}`],
    [/^(.+) Chapter (\d+) · (.+) is open!$/, (m, t) => `${m[1]} Le chapitre ${m[2]} · ${t(m[3])} est ouvert!`],
    [/^Trophy won\. Travel to chapter (\d+), (.+)$/, (m, t) => `Trophée gagné. En route vers le chapitre ${m[1]}, ${t(m[2])}`],
    [/^Lesson (\d+) · (.+)$/, (m, t) => `Leçon ${m[1]} · ${t(m[2])}`],
    [/^Lesson (\d+): (.+?)(, up next|, locked)?$/, (m, t) => `Leçon ${m[1]} : ${t(m[2])}${m[3] === ', up next' ? ', à suivre' : m[3] ? ', verrouillée' : ''}`],
    [/^Lesson (\d+) complete$/, (m) => `Leçon ${m[1]} terminée`],
    [/^You finished “(.+)”\.$/, (m, t) => `Tu as terminé « ${t(m[1])} ».`],
    [/^Next: (.+)$/, (m, t) => `Suivant : ${t(m[1])}`],
    [/^(\d+) steps · up to (\d+) BPM$/, (m) => `${m[1]} étapes · jusqu’à ${m[2]} BPM`],
    [/^(\d+) steps · no timer$/, (m) => `${m[1]} étapes · sans chrono`],
    [/^(\d+) steps$/, (m) => `${m[1]} étapes`],
    [/^Play (\d+) steps$/, (m) => `Jouer les ${m[1]} étapes`],
    [/^(\d+) BPM · echo$/, (m) => `${m[1]} BPM · écho`],
    [/^Best (\d+)%$/, (m) => `Meilleur score : ${m[1]} %`],
    [/^🔒 Finish chapter (\d+) first$/, (m) => `🔒 Termine d’abord le chapitre ${m[1]}`],
    [/^Play again \+(\d+) XP$/, (m) => `Rejouer +${m[1]} XP`],
    [/^Start \+(\d+) XP$/, (m) => `Commencer +${m[1]} XP`],
    [/^(\d+) · (.+)$/, (m, t) => `${m[1]} · ${t(m[2])}`],
    [/^(\d+) of (\d+) lessons done$/, (m) => `${m[1]} leçons sur ${m[2]} terminées`],
    [/^(\d+) of (\d+) stars$/, (m) => `${m[1]} étoiles sur ${m[2]}`],
    [/^(\d+) of (\d+) trophies$/, (m) => `${m[1]} trophées sur ${m[2]}`],
    [/^(\d+) of 3 stars$/, (m) => `${m[1]} étoiles sur 3`],
    [/^Binds follow (.+)$/, (m) => `Touches selon ${m[1]}`],
    [/^🔥 (\d+) days?$/, (m) => `🔥 ${m[1]} jour${m[1] === '1' ? '' : 's'}`],
    [/^(\d+) days?$/, (m) => `${m[1]} jour${m[1] === '1' ? '' : 's'}`],
    [/^(\d+) lessons a day\. One keeps the streak\.$/, (m) => `${m[1]} leçons par jour. Une seule garde ta série.`],
    [/^Lv (\d+)$/, (m) => `Niv. ${m[1]}`],
    [/^Level (\d+), (.+)$/, (m, t) => `Niveau ${m[1]}, ${t(m[2])}`],
    [/^⬆️ Level (\d+): (.+)$/, (m, t) => `⬆️ Niveau ${m[1]} : ${t(m[2])}`],
    [/^(🎯 Find it|👂 Ear|🎮 Play along) · (.+)$/, (m, t) => `${t(m[1])} · ${t(m[2])}`],
    [/^(\d+) BPM · after 4 clicks, listen to one bar, then copy it$/, (m) => `${m[1]} BPM · après 4 clics, écoute une mesure, puis copie-la`],
    [/^(\d+) BPM · wait for 4 clicks, then hit each gem as it reaches the line$/, (m) => `${m[1]} BPM · attends 4 clics, puis frappe chaque note quand elle atteint la ligne`],
    [/^\+60 XP\. Next stop: (.+)\.$/, (m, t) => `+60 XP. Prochain arrêt : ${t(m[1])}.`],
    [/^\+60 XP\. You finished the tour!$/, () => '+60 XP. Tu as terminé la tournée!'],
    [/^Goal: 90% at (\d+) BPM$/, (m) => `Objectif : 90 % à ${m[1]} BPM`],
    [/^Best: (\d+) BPM$/, (m) => `Record : ${m[1]} BPM`],
    [/^✓ Dialed in · \+15 XP$/, () => '✓ Maîtrisé · +15 XP'],
    [/^Dialed in at (\d+) BPM! Keep going for speed, or head back\.$/, (m) => `Maîtrisé à ${m[1]} BPM! Continue pour la vitesse, ou reviens en arrière.`],
    [/^Clean! Next round: (\d+) BPM\.$/, (m) => `Propre! Prochain tour : ${m[1]} BPM.`],
    [/^Slowing down to (\d+) BPM\.$/, (m) => `On ralentit à ${m[1]} BPM.`],
    [/^🔁 Practice · (.+)$/, (m, t) => `🔁 Pratique · ${t(m[1])}`],
    [/^Target (\d+) BPM$/, (m) => `Cible : ${m[1]} BPM`],
    [/^Play “(.+)” at (\d+) BPM$/, (m, t) => `Jouer « ${t(m[1])} » à ${m[2]} BPM`],
    [/^(\S+) (.+) · (.+) \((\d+) BPM\)( ✓)?$/, (m, t) => `${m[1]} ${t(m[2])} · ${t(m[3])} (${m[4]} BPM)${m[5] || ''}`],
    [/^Done: your hits land (\d+) ms (late|early) on average, so the game now allows for that\.$/, (m) => `C’est fait : tes coups arrivent en moyenne ${m[1]} ms ${m[2] === 'late' ? 'en retard' : 'en avance'}, le jeu en tient compte maintenant.`],
    [/^(.+) → key (.+)$/, (m, t) => `${t(m[1])} → touche ${m[2]}`],
    [/^(.+) → note (\d+)$/, (m, t) => `${t(m[1])} → note ${m[2]}`],
    [/^MIDI note$/, () => 'Note MIDI'],
    [/^isn’t bound to a drum\. Set it in Settings → Learn\.$/, () => 'n’est liée à aucun tambour. Règle-la dans Réglages → Apprendre.'],
    [/^· key (.+) · note (\d+) \((.+)\) · from (.+?)( · velocity (\d+))?$/, (m, t) => `· touche ${m[1]} · note ${m[2]} (${m[3]}) · depuis ${t(m[4])}${m[5] ? ' · vélocité ' + m[6] : ''}`],
    [/^🔥 (\d+) combo( · ×(\d+))?$/, (m) => `🔥 ${m[1]} combo${m[2] ? ' · ×' + m[3] : ''}`],
    [/^Finished: (\d+) percent\.$/, (m) => `Terminé : ${m[1]} pour cent.`],
    [/^Hit the (.+) \((.+)\)$/, (m) => `Frappe ${the(m[1])} (${m[2]})`],
    [/^That was the (.+)\. Look for (.+) \((.+)\)\.$/, (m) => `Ça, c’était ${the(m[1])}. Cherche ${the(m[2])} (${m[3]}).`],
    [/^Yes! That was the (.+)\.$/, (m) => `Oui! C’était ${the(m[1])}.`],
    [/^Not quite, that’s the (.+)\. Listen again…$/, (m) => `Pas tout à fait, ça, c’est ${the(m[1])}. Écoute encore…`],
  ];

  window.I18n.add('fr', exact, rules);
})();

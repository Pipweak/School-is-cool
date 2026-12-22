import type { Level, Biome, Room, Pos } from '../contracts'
import { lessons as classic } from './classicLessons'

export type Lesson = {
  focusRoute?: boolean
  target: string
  title: [string, string]
  text: [string, string]
}

const tip = (target: string, fr: string, en: string, textFr: string, textEn: string): Lesson => ({
  target,
  title: [fr, en],
  text: [textFr, textEn],
})

const routeTip = (fr: string, en: string, textFr: string, textEn: string): Lesson => ({
  ...tip('S', fr, en, textFr, textEn),
  focusRoute: true,
})

// Each lesson waits until the relevant board is visible. Multiple stops never
// introduce a rule on a map that cannot demonstrate it.
export const firstMorning = (level: Level) => level.id === 1 && level.stage === 1 && level.biome === 'village'

const days: Record<number, Partial<Record<Biome | Room, Lesson[]>>> = {
  1: {
    village: [
      tip(
        'S',
        'Voici Mika !',
        'Meet Mika!',
        'Mika adore aller à l’école ! Mais cette nuit, il a tellement gelé que les rues de son village se sont transformées en patinoire !',
        'Mika loves going to school! But it was so cold last night that the streets of her village turned into an ice rink!',
      ),
      tip(
        'G',
        'Vite, la cloche va sonner !',
        'Hurry, the bell’s about to ring!',
        'Mika a promis à Mamie d’être à l’heure. Tu l’aides à rejoindre l’école ?',
        'Mika promised Grandma she’d be on time. Will you help her get to school?',
      ),
      tip(
        '#',
        'Heureusement, il y a ce rocher !',
        'Good thing there’s a rock!',
        'Sur la glace, Mika file sans pouvoir freiner ! Elle s’arrête juste avant un obstacle ou au bord de la patinoire.',
        'Mika can’t brake on the ice! She stops just before an obstacle or at the edge of the rink.',
      ),
      tip(
        'S',
        'À toi de jouer !',
        'Your turn!',
        'Une petite poussée et c’est parti ! Fais glisser Mika vers la droite jusqu’au rocher. Elle pourra ensuite changer de direction.',
        'One little push and off she goes! Slide Mika to the right, towards the rock. Once she stops, she can change direction.',
      ),
    ],
  },
  6: {
    village: [
      tip(
        '*',
        'La première neige',
        'First snow',
        'Mika reconnaît les traces de Mamie dans la neige. Glisse sur ce tas pour t’arrêter et choisir une autre direction.',
        'Mika spots Grandma’s footprints in the snow. Slide onto this snowdrift to stop and pick a new direction.',
      ),
    ],
  },
  11: {
    village: [
      tip(
        'A',
        'Le chemin est fermé !',
        'The way is blocked!',
        'Mika aperçoit l’école derrière la grille. Comment l’ouvrir ? Cherche sur la glace le même symbole.',
        'Mika can see the school behind the gate. How can she open it? Look for the same symbol on the ice.',
      ),
      tip(
        'a',
        'Le bouton de Mika',
        'Mika’s button',
        'Le voilà ! Glisse sur ce bouton pour ouvrir la grille. Si Mika repasse dessus, la grille se referme.',
        'There it is! Slide over this button to open the gate. If Mika crosses it again, the gate closes.',
      ),
    ],
  },
  17: {
    village: [
      tip(
        'b',
        'Le jeu des paires',
        'A matching game',
        '« À chaque bouton sa grille », dit Mamie. Aide Mika à retrouver les paires. La croix va avec la croix, le cercle avec le cercle.',
        '“Every button has its own gate,” says Grandma. Help Mika match the crosses and the circles.',
      ),
    ],
  },
  24: {
    village: [
      tip(
        '!',
        'Un nez de travers',
        'A crooked nose',
        'Oups ! Au premier choc, le bonhomme s’écroule et Mika s’arrête. Donne-lui un nouvel élan pour passer.',
        'Oops! One bump knocks the snowman down and Mika stops. Give her another push to get through.',
      ),
    ],
  },
  30: {
    village: [
      tip(
        'c',
        'Un oubli à la maison',
        'Something’s missing!',
        '« Ton cartable, Mika ! » Mamie a raison, son dos est bien léger. Entre dans la maison pour le récupérer.',
        '“Your schoolbag, Mika!” Grandma’s right. No wonder Mika’s back feels so light! Go inside to get it.',
      ),
    ],
    home: [
      tip(
        'G',
        'Le voilà !',
        'There it is!',
        'Glisse jusqu’au cartable de Mika. Une fois sur son dos, reviens à la porte verte.',
        'Slide over to Mika’s schoolbag. Once it’s on her back, return to the green door.',
      ),
    ],
  },
  36: {
    village: [
      tip(
        'X',
        'Une caisse sur la route',
        'A crate in the way',
        'Mika a une idée ! Pousse la caisse d’une case libre pour lui créer un arrêt. Coincée ? Touche Annuler.',
        'Mika has an idea! Push the crate one space onto clear ice to give her a place to stop. Stuck? Tap Undo.',
      ),
    ],
  },
  46: {
    village: [
      tip(
        'G',
        'Le premier bus',
        'The first bus',
        'La forêt est loin à pied ! Guide Mika jusqu’à l’arrêt jaune. Quand elle monte dans le bus, ton trajet est sauvegardé.',
        'It’s a long walk to the forest! Guide Mika to the yellow bus stop. Getting on the bus saves your progress.',
      ),
    ],
    forest: [
      routeTip(
        'Bienvenue en forêt !',
        'Welcome to the forest!',
        'Le bus repart. Tu vois Mika entre les sapins ? Ses glissades au village et en forêt comptent pour le même record.',
        'There goes the bus. See Mika among the pines? Her slides in the village and the forest count towards one record.',
      ),
      tip(
        'o',
        'Sous les sapins',
        'Under the pines',
        'Où mène ce tunnel ? Mika ressort de l’autre côté sans changer de direction. La neige peut l’arrêter.',
        'Where does this tunnel go? Mika slides out the other end in the same direction. Snow can stop her.',
      ),
    ],
  },
  55: {
    village: [
      tip(
        '=',
        'Une idée de Mamie',
        'Grandma’s idea',
        '« Essaie avec la caisse ! » Pousse-la sur la plaque. Elle reste là et fait monter le plancher qui couvre le puits.',
        '“Try the crate!” Push it onto the plate. It stays there and raises a wooden floor over the pit.',
      ),
    ],
  },
  60: {
    forest: [
      tip(
        '/%',
        'Un tronc sur la piste',
        'A log on the ice',
        'Un arbre est tombé ! Le rondin fait tourner Mika d’un quart de tour. Si la sortie est bloquée, elle s’arrête dessus.',
        'A tree fell over! The log turns Mika a quarter turn. If the way out is blocked, she stops on the log.',
      ),
    ],
  },
  65: {
    village: [
      tip(
        'k',
        'Ça sent bon !',
        'That smells good!',
        'Mika reconnaît l’odeur des croissants. Entre dans la boulangerie pour lui en chercher un.',
        'Mika knows that smell. Fresh croissants! Go into the bakery to get one for her.',
      ),
    ],
    bakery: [
      tip(
        'G',
        'Tout chaud !',
        'Fresh from the oven!',
        'La boulangère a gardé un croissant pour Mika. Prends-le, puis reviens à la porte verte.',
        'The baker saved a croissant for Mika. Pick it up, then return to the green door.',
      ),
    ],
  },
  70: {
    forest: [
      tip(
        'h',
        'Boïng !',
        'Boing!',
        'Mika a touché le chapeau d’un champignon ! Elle rebondit et recule de deux cases au maximum, puis s’arrête.',
        'Mika touched the mushroom’s cap! She bounces back up to two squares, then stops.',
      ),
    ],
  },
  75: {
    village: [
      tip(
        '|',
        'Un tour de manège',
        'Round and round',
        'Mika passe dans le sens des flèches. À chaque passage, le portillon pivote d’un quart de tour. Regarde avant de revenir !',
        'Mika follows the arrows through the gate. It turns a quarter turn each time. Look before you go back!',
      ),
    ],
  },
  80: {
    village: [
      tip(
        'c',
        'Chocolat ou croissant ?',
        'Cocoa or a croissant?',
        'Mika découvre le café ! Pour son petit déjeuner, passe au café et à la boulangerie. À toi de choisir l’ordre.',
        'Mika found a café! Visit the café and the bakery for breakfast. You choose where to go first.',
      ),
    ],
    cafe: [
      tip(
        'G',
        'Un chocolat chaud',
        'Hot chocolate',
        'La tasse de Mika l’attend au comptoir. Récupère-la, puis reviens à la porte verte.',
        'Mika’s cup is waiting at the counter. Pick it up, then return to the green door.',
      ),
    ],
  },
  86: {
    river: [
      routeTip(
        'Bienvenue à la rivière !',
        'Welcome to the river!',
        'Le bus dépose Mika au bord de l’eau. Son école est sur l’autre rive. Tu vois de quoi traverser ?',
        'The bus drops Mika off by the water. Her school is on the other side. Can you spot a way across?',
      ),
      tip(
        'F',
        'Un radeau pour Mika',
        'A raft for Mika',
        'Mika a repéré un radeau au ponton de droite ! Guide-la jusque-là. Elle s’arrêtera en montant à bord.',
        'Mika spotted a raft at the dock on the right! Guide her there. She’ll stop as soon as she gets on.',
      ),
    ],
  },
  94: {
    forest: [
      tip(
        'w',
        'Des fils aux patins',
        'Tangled skates',
        'Zut, la toile a pris les patins de Mika ! Elle s’arrête. À sa prochaine glissade, elle avancera de deux cases au maximum.',
        'Oh no, Mika’s skates are caught in a web! She stops. Her next slide will take her at most two squares.',
      ),
    ],
  },
  102: {
    village: [
      routeTip(
        'Deux bus ce matin !',
        'Two buses this morning!',
        'Suis le portrait de Mika du village à la forêt, puis à la rivière. À chaque arrêt de bus, ton trajet est sauvegardé.',
        'Follow Mika’s picture from the village to the forest, then to the river. Each bus stop saves your progress.',
      ),
    ],
  },
  106: {
    river: [
      tip(
        'I',
        'Une île qui bouge',
        'A moving island',
        'La banquise arrête Mika. Dès qu’elle repart, la glace dérive d’une case si la voie est libre. La flèche garde le même sens.',
        'The ice floe stops Mika. When she leaves, it drifts one square if there’s room. The arrow always points the same way.',
      ),
    ],
  },
  110: {
    village: [
      tip(
        'm',
        'Une surprise pour Mamie',
        'A surprise for Grandma',
        'C’est l’anniversaire de Mamie ! Passe au café, puis à la boulangerie. Apporte-lui son petit déjeuner dans cette maison.',
        'It’s Grandma’s birthday! Stop at the café, then the bakery. Bring her breakfast to this house.',
      ),
    ],
    grandma: [
      tip(
        'G',
        'Joyeux anniversaire !',
        'Happy birthday!',
        'Mamie attend dans son fauteuil. Glisse jusqu’à elle pour lui offrir le petit déjeuner, puis reviens à la porte verte.',
        'Grandma’s waiting in her armchair. Slide over to give her breakfast, then return to the green door.',
      ),
    ],
  },
  114: {
    forest: [
      tip(
        'K',
        'Le passage est ouvert !',
        'The gate is open!',
        'La clé de Mika a ouvert le portail entre les arbres. Elle peut maintenant passer entre les deux poteaux.',
        'Mika’s key unlocked the forest gate. She can now slide between the two posts.',
      ),
    ],
    village: [
      tip(
        'c',
        'La clé des bois',
        'Woodland key',
        'Le portail de la forêt est fermé. Aide Mika à trouver la clé dorée avant de prendre le bus.',
        'The forest gate is locked. Help Mika find the golden key before catching the bus.',
      ),
    ],
  },
  118: {
    forest: [
      tip(
        'f',
        'Des pas dans la neige',
        'Snowy footprints',
        'Un renard suit Mika ! Après chaque glissade, il rejoint la case qu’elle vient de quitter. Mika peut s’arrêter juste devant lui.',
        'A fox is following Mika! After each slide, it moves to the square she left. She can stop right in front of it.',
      ),
    ],
  },
  122: {
    river: [
      tip(
        'z',
        'Le secret de Mamie',
        'Grandma’s secret',
        '« Regarde les vagues, Mika ! » Toutes les trois glissades, l’eau monte ou descend. Traverse quand la glace apparaît.',
        '“Watch the waves, Mika!” Every three slides, the water rises or falls. Cross when the ice appears.',
      ),
    ],
  },
  126: {
    city: [
      routeTip(
        'Bienvenue en ville !',
        'Welcome to the city!',
        'Que de lumières ! Le bus dépose Mika entre les immeubles. Pour trouver l’école, elle va devoir lire les panneaux.',
        'So many lights! The bus drops Mika off among the tall buildings. She’ll need the signs to find her school.',
      ),
      tip(
        '1234',
        'Dans le bon sens',
        'One way only',
        'Mika a repéré les flèches sur la chaussée. On ne peut entrer ici que dans le sens indiqué.',
        'Mika spotted arrows on the road. You can only enter this street in the direction they point.',
      ),
    ],
  },
  137: {
    city: [
      tip(
        'L',
        'Au feu rouge',
        'Red light!',
        '« Sur les bandes blanches, Mika ! » Au rouge, elle s’arrête au bord de la rue. Au vert, relance-la pour traverser.',
        '“Use the crosswalk, Mika!” At a red light, she stops at the curb. When it turns green, slide again to cross.',
      ),
    ],
  },
  141: {
    river: [
      tip(
        'q',
        'Les deux bassins',
        'The two pools',
        'La rivière coupe le chemin ! En glissant sur la roue rouge, Mika déplace l’eau d’un côté à l’autre et libère la glace.',
        'The river is in the way! Slide onto the red wheel to send the water to the other side and uncover the ice.',
      ),
    ],
  },
  146: {
    forest: [
      tip(
        'c',
        'Le levier des bois',
        'The forest lever',
        'Mamie a reconnu le levier de l’écluse ! Glisse dessus avant de prendre le bus pour déverrouiller la roue.',
        'Grandma knows this lever! Slide over it before catching the bus to unlock the wheel at the dam.',
      ),
    ],
    river: [
      tip(
        'q',
        'La roue est libre !',
        'The wheel is free!',
        'Ça a marché ! Grâce au levier de la forêt, Mika peut tourner la roue rouge. Glisse dessus pour déplacer l’eau.',
        'It worked! The lever in the forest unlocked the red wheel. Slide onto it to move the water.',
      ),
    ],
  },
  150: {
    city: [
      tip(
        'k',
        'Le livre d’exercices',
        'The workbook',
        'Mika a besoin d’un livre d’exercices pour la classe. Entre à la bibliothèque pour l’emprunter.',
        'Mika needs a workbook for class. Go into the library to borrow it.',
      ),
    ],
    library: [
      tip(
        'G',
        'Au comptoir',
        'At the counter',
        'Le livre de Mika est prêt ! Glisse jusqu’au comptoir pour l’emprunter, puis reviens à la porte verte.',
        'Mika’s book is ready! Slide up to the counter to borrow it, then return to the green door.',
      ),
    ],
  },
  154: {
    village: [
      routeTip(
        'Quatre étapes !',
        'Four stops!',
        'Quelle matinée ! Suis le portrait de Mika. Dans Pause, tu peux rejouer l’étape en cours ou tout le trajet.',
        'What a morning! Follow Mika’s picture. Open Pause to replay this stage or the whole trip.',
      ),
    ],
  },
  157: {
    city: [
      tip(
        'd',
        'Les bornes jaunes',
        'Yellow bollards',
        'Mika a trouvé le bouton jaune ! Glisse dessus pour baisser les bornes d’un côté et lever les autres. Repasse pour inverser.',
        'Mika found the yellow button! Slide over it to lower the posts on one side and raise the others. Cross it again to swap sides.',
      ),
    ],
  },
  162: {
    village: [
      tip(
        'G',
        'Deux lignes',
        'Two routes',
        'À l’arrêt, choisis la forêt ou la rivière. Les deux bus mènent à l’école.',
        'At the stop, choose the forest or the river. Both buses lead to school.',
      ),
    ],
  },
  166: {
    city: [
      tip(
        'k',
        'Le casier de Mika',
        'Mika’s locker',
        'Mika arrive à l’école avec son cartable. Glisse sur le casier pour le ranger, puis rejoins l’entrée de l’école.',
        'Mika’s at school with her schoolbag. Slide over the locker to put it away, then head to the school entrance.',
      ),
    ],
    school: [
      tip(
        'G',
        'La cloche va sonner !',
        'The bell’s about to ring!',
        'Le cartable est rangé ! Guide Mika jusqu’à sa classe. Cette fois, elle reste à l’école.',
        'Her bag is put away! Guide Mika to her classroom. This time she’s staying at school.',
      ),
    ],
  },
  169: {
    city: [
      tip(
        'T',
        'Salut, Miko !',
        'Hi, Miko!',
        'Voici Miko, l’ami de Mika ! Une seule direction fait glisser les deux amis. Amène-les à l’école. Le premier arrivé attend l’autre.',
        'Meet Mika’s friend Miko! One swipe moves both friends in the same direction. Get them to school. The first to arrive waits for the other.',
      ),
    ],
  },
  174: {
    bakery: [
      tip(
        'E',
        'Une sortie secrète',
        'A secret exit',
        'La boulangère montre une porte bleue à Mika. Après le croissant, sors par là. Tu déboucheras dans une autre rue !',
        'The baker shows Mika a blue door. After you get the croissant, leave through it to reach a different street!',
      ),
    ],
  },
}

const aboard = [
  tip(
    'F',
    'Tous à bord !',
    'All aboard!',
    'Mika est à bord ! Glisse à gauche pour traverser. Le radeau reste là où tu le laisses. À droite pour revenir !',
    'Mika’s on board! Slide left to cross. The raft stays where you leave it. Slide right to come back!',
  ),
]

export function atRaft(level: Level, pos?: Pos) {
  return level.id === 86 && !!level.ferry && pos?.x === level.ferry.right && pos.y === level.ferry.row
}

// Older saves mark the whole day by number. New multi-board lessons are
// remembered separately so the first bus never hides the forest introduction.
export function lessonKey(level: Level, pos?: Pos) {
  if (level.id === 86 && level.ferry) return atRaft(level, pos) ? level.key + '-aboard' : level.key!
  return level.key && Object.keys(days[level.id] ?? {}).length > 1 ? level.key : level.id
}

export function lessonFor(level: Level, pos?: Pos): Lesson[] | undefined {
  if (atRaft(level, pos)) return aboard
  if (!level.stage) return classic[level.id]
  const place = level.room ?? level.biome
  if (!place) return
  return days[level.id]?.[place]?.map((step) => ({
    ...step,
    target: [...step.target].find((t) => level.rows.some((row) => row.includes(t))) ?? step.target,
  }))
}

import type { Level, Biome, Room, Pos } from '../contracts'
import { lessons as classic } from './classicLessons'

export type Lesson = {
  introducesBiome?: boolean
  target: string
  title: [string, string]
  text: [string, string]
}

const tip = (target: string, fr: string, en: string, textFr: string, textEn: string): Lesson => ({
  target,
  title: [fr, en],
  text: [textFr, textEn],
})

const welcome = (fr: string, en: string, textFr: string, textEn: string): Lesson => ({
  ...tip('S', fr, en, textFr, textEn),
  introducesBiome: true,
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
        'Il a neigé cette nuit ! Ce petit tas de neige arrête Mika. Elle peut en profiter pour changer de direction.',
        'It snowed overnight! This snowdrift stops Mika so she can change direction.',
      ),
    ],
  },
  11: {
    village: [
      tip(
        'a',
        'Le chemin est fermé !',
        'The path is closed!',
        'Mika a repéré un interrupteur sur la glace. Glisse dessus pour ouvrir la grille. Un autre passage la referme.',
        'Mika spotted a switch on the ice. Slide over it to open the gate. Cross it again to close it.',
      ),
      classic[55]![1],
    ],
  },
  17: {
    village: [
      tip(
        'b',
        'Deux circuits',
        'Two circuits',
        'La croix et le cercle commandent chacun leur grille. Suis les symboles.',
        'Cross and circle each operate their own gate. Match the symbols.',
      ),
    ],
  },
  24: {
    village: [
      tip(
        '!',
        'Un drôle de bonhomme',
        'A wobbly snowman',
        'Un choc suffit à faire tomber le bonhomme de neige. Mika doit reprendre son élan pour continuer.',
        'One bump knocks the snowman down. Mika stops, then needs another push to keep going.',
      ),
    ],
  },
  30: {
    village: [
      tip(
        'c',
        'Retour à la maison',
        'Back home',
        'À mi-chemin, Mika sent que son dos est bien léger… Son cartable est resté près du lit !',
        'Halfway to school, Mika feels lighter than usual… Her schoolbag is still by her bed!',
      ),
    ],
  },
  36: {
    village: [
      tip(
        'X',
        'Un coup de pouce',
        'Give it a push',
        'Pousse la caisse d’une case libre pour créer un nouvel arrêt. Annule si tu la coinces.',
        'Push the crate one free tile to make a new stop. Undo if it gets stuck.',
      ),
    ],
  },
  46: {
    village: [
      tip(
        'G',
        'Le premier bus de Mika',
        'Mika’s first bus',
        'Aujourd’hui, Mika prend le bus pour la forêt. Rejoins l’arrêt jaune. Le bus sauvegarde le trajet.',
        'Today Mika is taking the bus to the forest. Reach the yellow bus stop to save your progress.',
      ),
    ],
    forest: [
      welcome(
        'Bienvenue en forêt !',
        'Welcome to the forest!',
        'Les sapins cachent l’école ! Mika doit encore traverser la forêt. Les deux étapes comptent pour son record.',
        'The pines hide the school! Mika still has to cross the forest. Both stages count towards her record.',
      ),
      tip(
        'o',
        'Sous les pins',
        'Under the pines',
        'Le tunnel te fait ressortir de l’autre côté sans changer ta direction. Vise la neige pour t’arrêter.',
        'Slide through the tunnel without changing direction. Aim for snow to stop.',
      ),
    ],
  },
  55: {
    village: [
      tip(
        '=',
        'Le monte-charge',
        'The lift',
        'Pousse la caisse sur la plaque. Son poids fait remonter un plancher au-dessus du puits. La caisse reste en place.',
        'Push the crate onto the plate. Its weight raises a wooden floor over the pit. The crate stays in place.',
      ),
    ],
  },
  60: {
    forest: [
      tip(
        '/%',
        'Un arbre est tombé !',
        'A fallen tree!',
        'Le tronc fait tourner Mika à angle droit. Si la sortie est bloquée, elle s’arrête sur le tronc.',
        'The log turns Mika 90°. If the way out is blocked, she stops on the log.',
      ),
    ],
  },
  65: {
    village: [
      tip(
        'k',
        'La boulangerie',
        'The bakery',
        'Mika est partie sans déjeuner ! Entre à la boulangerie, prends un croissant et reviens à la porte verte.',
        'Mika missed breakfast! Go into the bakery, grab a croissant and return to the green door.',
      ),
    ],
  },
  70: {
    forest: [
      tip(
        'h',
        'Boïng !',
        'Bounce!',
        'Drôle de champignon ! Mika rebondit sur son chapeau et recule de deux cases au maximum avant de s’arrêter.',
        'What a springy mushroom! Mika bounces off its cap and slides back up to two squares before stopping.',
      ),
    ],
  },
  75: {
    village: [
      tip(
        '|',
        'Le portillon',
        'Turnstile',
        'Mika passe le portillon dans le sens des flèches. Attention au retour ! Il pivote d’un quart de tour à chaque passage.',
        'Mika can go through the gate along the arrows. Watch out on the way back! It turns a quarter turn each time.',
      ),
    ],
  },
  80: {
    village: [
      tip(
        'c',
        'Le petit déjeuner',
        'Breakfast to go',
        'Mika a le ventre vide ! Entre au café pour la boisson et à la boulangerie pour le croissant. Commence où tu veux.',
        'Mika is hungry! Visit the café for a drink and the bakery for a croissant. Start with either one.',
      ),
    ],
  },
  86: {
    river: [
      welcome(
        'Bienvenue à la rivière !',
        'Welcome to the river!',
        'Le bus a déposé Mika sur la rive. Son école est de l’autre côté de l’eau. Comment traverser ?',
        'The bus dropped Mika off by the river. Her school is on the other bank. How can she get across?',
      ),
      tip(
        'F',
        'Le radeau',
        'The raft',
        'Un radeau attend Mika au ponton de droite. Aide-la à le rejoindre. Elle s’arrêtera en montant à bord.',
        'A raft is waiting at the dock on the right. Help Mika reach it. She’ll stop when she steps aboard.',
      ),
    ],
  },
  94: {
    forest: [
      tip(
        'w',
        'Un fil à la patte',
        'Caught in a web',
        'Les patins de Mika se prennent dans la toile ! Elle s’arrête et sa prochaine glissade ne dépassera pas deux cases.',
        'Mika’s skates get tangled in the web! She stops and can only slide up to two squares on her next move.',
      ),
    ],
  },
  98: {
    village: [
      tip(
        'k',
        'Au café',
        'At the café',
        'Mika grelotte ! Entre au café pour une boisson chaude. Prends sa tasse, puis reviens à la porte verte.',
        'Mika is shivering! Stop at the café for a hot drink. Get her cup, then return to the green door.',
      ),
    ],
  },
  102: {
    village: [
      tip(
        'G',
        'Trois étapes',
        'Three stops',
        'Deux bus ce matin ! Le premier dépose Mika en forêt et le second au bord de la rivière. Chaque bus enregistre ton trajet.',
        'Two buses this morning! The first takes Mika to the forest and the next to the river. Each bus saves your progress.',
      ),
    ],
  },
  106: {
    river: [
      tip(
        'I',
        'La banquise',
        'Drifting ice',
        'La banquise arrête Mika. Quand Mika repart, la glace avance d’une case si la voie est libre. La flèche garde le même sens sur cette grille.',
        'The ice stops Mika. When she leaves, it drifts one square if there’s space. The arrow stays the same on this board.',
      ),
    ],
  },
  110: {
    village: [
      tip(
        'c',
        'Une surprise pour mamie',
        'A surprise for Grandma',
        'C’est l’anniversaire de mamie ! Passe au café, puis à la boulangerie. Apporte-lui son petit déjeuner chez elle.',
        'It’s Grandma’s birthday! Visit the café, then the bakery. Bring breakfast to her house.',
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
        'Sur tes pas',
        'A little follower',
        'Un renard suit Mika ! Il rejoint la case d’où elle est partie. Elle peut s’appuyer sur lui pour s’arrêter.',
        'A fox is following Mika! It moves to the square she just left. She can use it to stop.',
      ),
    ],
  },
  122: {
    river: [
      tip(
        'z',
        'La marée',
        'Changing tide',
        '« Observe bien les vagues, Mika », lui disait Mamie. « Quand la marée se retire, la rivière dévoile un passage secret. »',
        '“Watch the waves closely, Mika,” Grandma used to say. “When the tide goes out, the river reveals a secret passage.”',
      ),
    ],
  },
  126: {
    city: [
      welcome(
        'Bienvenue en ville !',
        'Welcome to the city!',
        'Enfin les lumières de la ville ! Entre les immeubles, Mika doit suivre les panneaux pour rejoindre l’école.',
        'City lights at last! Mika needs to follow the street signs between the buildings to reach school.',
      ),
      tip(
        '1234',
        'Sens unique',
        'One way',
        'Entre dans cette rue en suivant les chevrons. Les autres directions te bloquent.',
        'Follow the chevrons to enter this street. Other directions are blocked.',
      ),
    ],
  },
  134: {
    forest: [
      tip(
        'k',
        'Un bisou pour mamie',
        'A kiss for Grandma',
        'Mika a promis un bisou à mamie avant l’école. Retrouve-la près du fauteuil, puis reviens à la porte verte.',
        'Mika promised Grandma a kiss before school. Find her by the armchair, then return to the green door.',
      ),
    ],
  },
  137: {
    city: [
      tip(
        'L',
        'Regarde le feu',
        'Watch the light',
        'Les voitures défilent devant l’école. Glisse vers les bandes blanches. Au rouge, Mika s’arrête. Au vert, glisse à nouveau pour traverser.',
        'Cars stream past the school. Slide toward the white stripes. Mika stops at red. Slide again when the light turns green.',
      ),
    ],
  },
  141: {
    river: [
      tip(
        'q',
        'L’écluse',
        'The lock',
        'La rivière barre la route de Mika. Glisse sur la roue rouge pour envoyer l’eau de l’autre côté et découvrir un passage de glace.',
        'The river blocks Mika’s way. Slide onto the red wheel to send the water to the other side and reveal an icy path.',
      ),
    ],
  },
  146: {
    river: [
      tip(
        'q',
        'L’écluse',
        'The lock',
        'Mika reconnaît la roue rouge du barrage. Glisse dessus pour envoyer l’eau de l’autre côté.',
        'Mika recognizes the red wheel at the dam. Slide onto it to send the water to the other side.',
      ),
    ],
    forest: [
      tip(
        'c',
        'Le levier de l’écluse',
        'The lock lever',
        'Avant de prendre le bus, passe sur le levier pour débloquer la roue de l’écluse.',
        'Slide over the lever before boarding the bus to unlock the wheel at the dam.',
      ),
    ],
  },
  150: {
    city: [
      tip(
        'k',
        'Un livre à rendre',
        'A book due today',
        'Mika a fini son livre hier soir. Entre à la bibliothèque, rends-le au comptoir et reviens à la porte verte.',
        'Mika finished her book last night. Go into the library, return it at the desk and head back to the green door.',
      ),
    ],
  },
  154: {
    village: [
      tip(
        'G',
        'La grande traversée',
        'The long way',
        'Mika a quatre étapes devant elle ! Dans le menu Pause, tu peux rejouer une étape ou tout le trajet.',
        'Mika has four stops ahead! Pause to replay a stage or the whole trip.',
      ),
    ],
  },
  157: {
    city: [
      tip(
        'd',
        'Les bornes escamotables',
        'Retractable bollards',
        'Glisse sur le bouton jaune ! Les bornes s’abaissent d’un côté et remontent de l’autre. Repasse dessus pour inverser les passages.',
        'Slide over the yellow button! The bollards go down to let you through and the ones on the other street rise. Slide over it again to swap them back.',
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
    school: [
      tip(
        'G',
        'La cloche va sonner !',
        'The bell is about to ring!',
        'Le cartable est rangé. Guide Mika entre les casiers jusqu’à sa classe. Pas besoin de revenir à la porte !',
        'Her bag is put away. Guide Mika past the lockers to class. No need to go back to the door!',
      ),
    ],
    city: [
      tip(
        'k',
        'Un casier pour Mika',
        'Mika’s locker',
        'Mika doit ranger son cartable avant le cours. Passe au casier, puis rejoins l’école pour trouver sa classe.',
        'Mika needs to put her bag away before class. Visit the locker, then head to the school to find her classroom.',
      ),
    ],
  },
  169: {
    city: [
      tip(
        'T',
        'Salut, Miko !',
        'Hi, Miko!',
        'Mika a retrouvé son ami Miko ! Une même direction fait glisser les deux enfants. Guide-les jusqu’à l’école. Le premier arrivé attend l’autre.',
        'Mika has found her friend Miko! One direction moves both children. Guide them to school. Whoever arrives first waits for the other.',
      ),
    ],
  },
  174: {
    bakery: [
      tip(
        'E',
        'La porte de côté',
        'The side door',
        'Après le croissant, sors par cette porte bleue. Dans l’autre rue, choisis où repartir !',
        'After collecting the croissant, leave through this blue door. Choose your next direction on the other street!',
      ),
    ],
  },
}

const aboard = [
  tip(
    'F',
    'Tous à bord !',
    'All aboard!',
    'Va à gauche pour traverser. Le radeau reste à l’autre ponton. De là, va à droite pour revenir.',
    'Go left to cross. The raft stays at the other dock. From there, go right to return.',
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

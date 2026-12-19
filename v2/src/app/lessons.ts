import type { Level, Biome, Room, Pos } from '../contracts'
import { tidePhase } from '../core'
import { lessons as classic } from './classicLessons'

export type Lesson = {
  target: string
  title: [string, string]
  text: [string, string]
}

const tip = (target: string, fr: string, en: string, textFr: string, textEn: string): Lesson => ({
  target,
  title: [fr, en],
  text: [textFr, textEn],
})

// Each lesson waits until the relevant board is visible. Multiple stops never
// introduce a rule on a map that cannot demonstrate it.
const days: Record<number, Partial<Record<Biome | Room, Lesson[]>>> = {
  1: {
    village: [
      tip(
        'S',
        'Mika au village',
        'Mika in the village',
        'Mika adore l’école ! Mais ce matin, les rues du village sont couvertes de glace. Aide-la à faire le trajet.',
        'Mika loves school! But this morning the village streets are covered in ice. Help her get there.',
      ),
      ...classic[1]!.slice(1),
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
        'Une barrière fragile',
        'A fragile fence',
        'Avec le gel, la barrière se fendille. Elle arrête Mika au premier choc, puis se brise.',
        'The frost has cracked the fence. It stops Mika once, then breaks apart.',
      ),
    ],
  },
  30: {
    village: [
      tip(
        'c',
        'Retour à la maison',
        'Back home',
        'Mika a oublié son cartable dans l’entrée ! Retourne le chercher chez elle avant de filer à l’école.',
        'Mika left her schoolbag by the front door! Stop by her house to pick it up on the way to school.',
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
      tip(
        'S',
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
        'Garde la porte ouverte',
        'Hold the door',
        'Mika ne peut pas rester sur la plaque et franchir la porte en même temps ! Pousse la caisse dessus pour garder la porte ouverte.',
        'Mika can’t stand on the plate and go through the gate at the same time! Push the crate onto the plate to keep the gate open.',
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
      tip(
        'S',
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
        'Un morceau de glace flotte sur la rivière ! Il arrête Mika, puis dérive vers la droite à son départ si la voie est libre.',
        'A piece of ice is floating on the river! It stops Mika, then drifts right when she leaves if there’s space.',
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
        'La marée change tous les trois coups. Les points indiquent les coups restants. Au dernier point vert, traverse sans t’arrêter !',
        'The tide turns every three moves. The dots show how many are left. On the last green dot, cross without stopping!',
      ),
    ],
  },
  126: {
    city: [
      tip(
        'S',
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
        'Au rouge, Mika s’arrête devant le feu et repart au vert en une seule glissade. Déjà devant le feu ? Attends le vert.',
        'On red, Mika stops before the crossing and continues on green in one move. Already at the light? Wait for green.',
      ),
    ],
  },
  141: {
    river: [
      tip(
        'q',
        'Les bassins',
        'Water levels',
        'Mika ne peut traverser qu’un bassin vide. Glisse sur la roue rouge pour déplacer l’eau. Trois passages rétablissent le niveau de départ.',
        'Mika can only cross an empty pool. Slide over the red wheel to shift the water. Three passes restore the starting levels.',
      ),
    ],
  },
  146: {
    river: [
      tip(
        'q',
        'Les bassins sont à niveau',
        'The pools are level',
        'Le levier a mis les deux bassins au même niveau. Passe sur la roue rouge pour vider un côté et ouvrir le passage.',
        'The lever levelled the pools. Slide over the red wheel to drain one side and open a path.',
      ),
    ],
    forest: [
      tip(
        'c',
        'Le levier de l’écluse',
        'The lock lever',
        'L’eau est trop haute sur une rive. Avant le bus, passe sur ce levier pour équilibrer les deux bassins.',
        'The water is too high on one bank. Slide over this lever before boarding to balance the two pools.',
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
        'Déviation',
        'Diversion',
        'Des travaux sur le chemin de l’école ! Glisse sur la commande pour ouvrir la rue barrée et fermer l’autre.',
        'Roadworks on the way to school! Slide over the switch to open the blocked street and close the other one.',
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
        'Les jumeaux',
        'Twins',
        'Deux enfants, une glissade ! Le premier arrivé attend l’autre à l’école. Seule Mika peut faire les courses.',
        'Two children, one slide! The first to arrive waits at school. Only Mika can run the errands.',
      ),
    ],
  },
  174: {
    bakery: [
      tip(
        'E',
        'La porte de côté',
        'The side door',
        'Après le croissant, sors par cette porte bleue. Tu reprendras ta glissade dans une autre rue !',
        'After collecting the croissant, leave through this blue door. Your slide continues on another street!',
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

type LessonPosition = Pos & { bits?: number }
const bankTips: Partial<Record<number, Lesson>> = {
  3: tip(
    'z',
    'La marée',
    'Changing tide',
    'Tous les trois coups, l’eau change de niveau. Observe les vagues et le compteur. Le radeau reste disponible.',
    'The tide turns every three moves. Watch the waves and the counter. The raft stays afloat.',
  ),
  0: tip(
    'z',
    'Un chemin apparaît !',
    'A path appears!',
    'L’eau se retire. Mika peut glisser sur la glace verte jusqu’à la prochaine remontée.',
    'The water recedes. Mika can slide on the mint ice until the tide comes back in.',
  ),
  2: tip(
    'z',
    'Dernier coup !',
    'Last move!',
    'L’eau va remonter. Tu peux encore traverser la glace verte, mais termine ta glissade sur la glace bleue ou un ponton.',
    'The water is about to rise. You can still cross the mint ice, but finish on blue ice or a dock.',
  ),
}

// Older saves mark the whole day by number. New multi-board lessons are
// remembered separately so the first bus never hides the forest introduction.
export function lessonKey(level: Level, pos?: LessonPosition) {
  if (level.tidalBank) return level.key + '-phase-' + tidePhase(pos?.bits ?? level.startBits ?? 0)
  if (level.id === 86 && level.ferry) return atRaft(level, pos) ? level.key + '-aboard' : level.key!
  return level.key && Object.keys(days[level.id] ?? {}).length > 1 ? level.key : level.id
}

export function lessonFor(level: Level, pos?: LessonPosition): Lesson[] | undefined {
  if (level.tidalBank) {
    const lesson = bankTips[tidePhase(pos?.bits ?? level.startBits ?? 0)]
    return lesson ? [lesson] : undefined
  }
  if (atRaft(level, pos)) return aboard
  if (!level.stage) return classic[level.id]
  const place = level.room ?? level.biome
  if (!place) return
  return days[level.id]?.[place]?.map((step) => ({
    ...step,
    target: [...step.target].find((t) => level.rows.some((row) => row.includes(t))) ?? step.target,
  }))
}

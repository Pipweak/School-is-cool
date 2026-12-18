import type { Level, Biome } from '../contracts'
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
const days: Record<number, [Biome, Lesson[]]> = {
  1: ['village', classic[1]!],
  6: ['village', classic[17]!],
  11: ['village', classic[55]!],
  17: [
    'village',
    [
      tip(
        'b',
        'Deux circuits',
        'Two circuits',
        'La croix et le cercle commandent chacun leur grille. Suis les symboles.',
        'Cross and circle each operate their own gate. Match the symbols.',
      ),
    ],
  ],
  24: [
    'village',
    [
      tip(
        '!',
        'Une seule fois',
        'Just once',
        'La barrière te retient au premier choc puis se brise. Choisis ton angle !',
        'The fence stops you once, then breaks. Choose your approach!',
      ),
    ],
  ],
  30: [
    'village',
    [
      tip(
        'c',
        'Mon cartable !',
        'My schoolbag!',
        'Récupère ton cartable en passant dessus avant de rejoindre l’école.',
        'Slide over your bag before going to school.',
      ),
    ],
  ],
  36: [
    'village',
    [
      tip(
        'X',
        'Un coup de pouce',
        'Give it a push',
        'Pousse la caisse d’une case libre pour créer un nouvel arrêt. Annule si tu la coinces.',
        'Push the crate one free tile to make a new stop. Undo if it gets stuck.',
      ),
    ],
  ],
  46: [
    'forest',
    [
      tip(
        'S',
        'Bienvenue en forêt !',
        'Welcome to the forest!',
        'Le bus a enregistré ton trajet. Les glissades des deux étapes comptent pour ton record.',
        'The bus saved your progress. Both stages count towards your record.',
      ),
      tip(
        'o',
        'Sous les pins',
        'Under the pines',
        'Le tunnel te fait ressortir de l’autre côté sans changer ta direction. Vise la neige pour t’arrêter.',
        'Slide through the tunnel without changing direction. Aim for snow to stop.',
      ),
    ],
  ],
  55: [
    'village',
    [
      tip(
        '=',
        'Garde la porte ouverte',
        'Hold the door',
        'Pousse la caisse sur la plaque. La porte reste ouverte tant que la caisse y reste.',
        'Push the crate onto the plate. The gate stays open while the crate is there.',
      ),
    ],
  ],
  60: [
    'forest',
    [
      tip(
        '/%',
        'Le tronc incliné',
        'Angled log',
        'Le tronc dévie ta glissade à angle droit. Essaie de l’aborder par un autre côté.',
        'This log turns your slide by 90°. Try approaching from another side.',
      ),
    ],
  ],
  65: [
    'village',
    [
      tip(
        'k',
        'La boulangerie',
        'The bakery',
        'Entre dans la boulangerie, attrape le croissant et reviens à la porte d’entrée. Elle s’allumera en vert.',
        'Go inside, grab the croissant and slide back to the front door. It will light up green.',
      ),
    ],
  ],
  70: [
    'forest',
    [
      tip(
        'h',
        'Boïng !',
        'Bounce!',
        'Le champignon te renvoie de deux cases au maximum, puis tu t’arrêtes.',
        'The mushroom bounces you back up to two squares, then you stop.',
      ),
    ],
  ],
  75: [
    'village',
    [
      tip(
        '|',
        'Le portillon',
        'Turnstile',
        'Traverse dans le sens de l’ouverture. Chaque passage fait pivoter le portillon d’un quart de tour.',
        'Slide along the opening. The gate turns a quarter turn each time you cross.',
      ),
    ],
  ],
  80: [
    'village',
    [
      tip(
        'c',
        'La liste du matin',
        'Morning errands',
        'Récupère les deux commandes avant de prendre le bus. À toi de choisir l’ordre !',
        'Collect both orders before boarding. Choose the order yourself!',
      ),
    ],
  ],
  86: [
    'river',
    [
      tip(
        'F',
        'Sur le radeau',
        'All aboard',
        'Monte sur le radeau pour traverser. Il reste sur la rive où tu débarques.',
        'Board the raft to cross. It stays on the shore where you land.',
      ),
    ],
  ],
  94: [
    'forest',
    [
      tip(
        'w',
        'Un fil à la patte',
        'Caught in a web',
        'La toile te retient. Ta prochaine glissade sera limitée à deux cases.',
        'The web stops you. Your next slide can only go two squares.',
      ),
    ],
  ],
  98: [
    'village',
    [
      tip(
        'k',
        'Au café',
        'At the café',
        'Entre au café et trouve la tasse entre les tables.',
        'Go inside and find the cup among the tables.',
      ),
    ],
  ],
  102: [
    'village',
    [
      tip(
        'G',
        'Trois étapes',
        'Three stops',
        'Du village à la rivière en passant par la forêt. Chaque bus enregistre ton trajet.',
        'Travel through the forest to the river. Each bus saves your progress.',
      ),
    ],
  ],
  106: [
    'river',
    [
      tip(
        'I',
        'La banquise',
        'Drifting ice',
        'La plaque te retient. Quand tu repars, elle dérive vers la droite si la place est libre.',
        'The floe stops you. It drifts right when you leave if there’s space.',
      ),
    ],
  ],
  110: [
    'village',
    [
      tip(
        'c',
        'Dans l’ordre',
        'In order',
        'Commence par la tasse, puis le croissant et enfin mamie. Suis les objectifs allumés.',
        'First the cup, then the croissant, then Grandma. Follow the highlighted goals.',
      ),
    ],
  ],
  114: [
    'village',
    [
      tip(
        'c',
        'La clé des bois',
        'Woodland key',
        'Prends la clé avant le bus. Elle ouvrira le portail à ton arrivée en forêt.',
        'Find the key before the bus. It unlocks the gate when you reach the forest.',
      ),
    ],
  ],
  118: [
    'forest',
    [
      tip(
        'f',
        'Sur tes pas',
        'A little follower',
        'Le renard rejoint la case que tu viens de quitter. Utilise-le pour t’arrêter.',
        'The fox moves to the square you just left. Use it to stop.',
      ),
    ],
  ],
  122: [
    'river',
    [
      tip(
        'z',
        'La marée',
        'Changing tide',
        'Le passage s’ouvre ou se ferme toutes les trois glissades. Ne reste pas dessus à la montée des eaux.',
        'The crossing opens or closes every three moves. Stay clear as the tide rises.',
      ),
    ],
  ],
  126: [
    'city',
    [
      tip(
        '1234',
        'Sens unique',
        'One way',
        'Entre dans cette rue en suivant les chevrons. Les autres directions te bloquent.',
        'Follow the chevrons to enter this street. Other directions are blocked.',
      ),
    ],
  ],
  134: [
    'forest',
    [
      tip(
        'k',
        'Un bisou pour mamie',
        'A kiss for Grandma',
        'Entre et retrouve mamie près de son fauteuil.',
        'Go inside and find Grandma by her chair.',
      ),
    ],
  ],
  137: [
    'city',
    [
      tip(
        'L',
        'Regarde le feu',
        'Watch the light',
        'Attends le vert pour traverser sans t’arrêter. Au rouge, tu restes en sécurité et ne perds aucun coup.',
        'Wait for green to slide all the way across. Red keeps you safe and costs no move.',
      ),
    ],
  ],
  141: [
    'river',
    [
      tip(
        'q',
        'Les bassins',
        'Water levels',
        'Chaque passage transfère de l’eau. Après trois passages les bassins reviennent à leur niveau initial.',
        'Each pass shifts water between pools. Three passes restore the original levels.',
      ),
    ],
  ],
  146: [
    'forest',
    [
      tip(
        'c',
        'La commande du quai',
        'The lock control',
        'Active cette commande pour équilibrer les deux bassins de la prochaine grille.',
        'Use this control to balance both pools on the next board.',
      ),
    ],
  ],
  150: [
    'city',
    [
      tip(
        'k',
        'La bibliothèque',
        'The library',
        'Glisse entre les rayons pour rendre ton livre.',
        'Slide between the shelves to return your book.',
      ),
    ],
  ],
  154: [
    'village',
    [
      tip(
        'G',
        'Le grand trajet',
        'The long way',
        'Quatre étapes aujourd’hui ! Dans Pause, tu peux rejouer une étape ou tout le trajet.',
        'Four stops today! Pause to retry a stage or the entire trip.',
      ),
    ],
  ],
  157: [
    'city',
    [
      tip(
        'd',
        'Déviation',
        'Diversion',
        'Traverse la commande pour échanger la voie libre et la voie bloquée.',
        'Cross this switch to swap the open lane with the blocked one.',
      ),
    ],
  ],
  162: [
    'village',
    [
      tip(
        'G',
        'Deux lignes',
        'Two routes',
        'À l’arrêt, choisis la forêt ou la rivière. Les deux bus mènent à l’école.',
        'At the stop, choose the forest or the river. Both buses lead to school.',
      ),
    ],
  ],
  166: [
    'city',
    [
      tip(
        'k',
        'Dans l’école',
        'Inside school',
        'Ramasse ton cartable, entre à l’école et trouve ta classe parmi les casiers.',
        'Grab your bag, enter school and find your class among the lockers.',
      ),
    ],
  ],
  169: [
    'city',
    [
      tip(
        'T',
        'Les jumeaux',
        'Twins',
        'Une glissade pour deux ! Le premier arrivé attend à l’école. Guide ensuite le second. Mika s’occupe des courses.',
        'One swipe moves both! The first waits at school. Guide the other one in. Mika handles errands.',
      ),
    ],
  ],
  174: [
    'village',
    [
      tip(
        'E',
        'La porte de côté',
        'The side door',
        'Après le croissant, rejoins la porte bleue sur le côté. Elle donne sur cette rue !',
        'After collecting the croissant, head for the blue side door. It opens onto this street!',
      ),
    ],
  ],
}

export function lessonFor(level: Level): Lesson[] | undefined {
  if (!level.stage) return classic[level.id]
  const entry = days[level.id]
  if (!entry || entry[0] !== level.biome || level.room) return
  return entry[1].map((step) => ({
    ...step,
    target: [...step.target].find((t) => level.rows.some((row) => row.includes(t))) ?? step.target,
  }))
}

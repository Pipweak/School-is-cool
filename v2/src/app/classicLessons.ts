import { levels } from '../levels/classic'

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

const byKey: Record<string, Lesson[]> = {
  'trip-77': [
    tip(
      'G',
      'Ton premier bus !',
      'Your first bus!',
      'Rejoins le bus jaune. Il te déposera sur une autre patinoire, à deux pas de l’école.',
      'Reach the yellow bus. It’ll take you to a second rink near the school.',
    ),
    tip(
      'S',
      'Deux étapes, un trajet',
      'Two stops, one trip',
      'Les coups des deux étapes s’additionnent. Après le bus, tu peux rejouer la seconde étape ou tout le trajet depuis la pause.',
      'Both stages count towards your score. After the bus, replay this stage or restart the whole trip from Pause.',
    ),
  ],
  'trip-83': [
    tip(
      '#',
      'La forêt des sapins',
      'Into the woods',
      'Ici, utilise les obstacles pour tourner entre les sapins. Le bus t’attend de l’autre côté.',
      'Use the obstacles to turn among the firs. The bus is waiting on the other side.',
    ),
  ],
  'trip-86': [
    tip(
      'o',
      'Sous la colline',
      'Under the hill',
      'Entre dans le tunnel. Mika ressort par l’autre entrée et continue dans la même direction.',
      'Slip into the tunnel. Mika comes out at the other end and keeps sliding in the same direction.',
    ),
  ],
  'trip-89': [
    tip(
      'o',
      'Un courant d’air',
      'A sudden draft',
      'Le tunnel garde ta direction. Seule la rafale te fait tourner. Repère les deux sorties avant de partir.',
      'The tunnel keeps your direction. Only the gust turns you. Find both openings before you go.',
    ),
  ],
  'trip-93': [
    tip(
      '~',
      'Au bord de l’eau',
      'By the river',
      'La rivière n’est pas gelée ici. Mika s’arrête juste avant l’eau. Sers-toi de la rive pour tourner.',
      'The river hasn’t frozen here. Mika stops just before the water. Turn at the bank.',
    ),
  ],
  'trip-95': [
    tip(
      'p',
      'Un pont à lever',
      'The drawbridge',
      'Glisse sur la goutte pour abaisser le pont. Repasse dessus pour le relever.',
      'Slide over the drop to lower the bridge. Cross it again to raise it.',
    ),
    tip(
      'P',
      'La traversée',
      'The crossing',
      'Quand le pont est baissé, tu peux le traverser dans les deux axes.',
      'Once the bridge is down, you can cross it in either direction.',
    ),
  ],
  'trip-100': [
    tip(
      'P',
      'Les ponts jumeaux',
      'Twin bridges',
      'Une seule goutte commande les deux ponts ensemble. Prépare la deuxième traversée.',
      'One drop moves both bridges together. Plan your second crossing.',
    ),
  ],
  'trip-103': [
    tip(
      'r',
      'Un quart de tour',
      'A quarter turn',
      'Survole le losange pour faire pivoter le pont entre les deux axes.',
      'Slide over the diamond to rotate the bridge by a quarter turn.',
    ),
    tip(
      'R',
      'Suis les planches',
      'Along the bridge',
      'Mika ne peut entrer sur le pont et le quitter que dans le sens du passage.',
      'Mika can only enter and leave along the length of the bridge.',
    ),
  ],
  'trip-111': [
    tip(
      'c',
      'Un café à emporter',
      'Coffee to go',
      'Passe sur le café pour le prendre sans t’arrêter. Le bus attend que ta liste soit terminée.',
      'Slide over the coffee to pick it up. The bus waits until your list is complete.',
    ),
  ],
  'trip-115': [
    tip(
      'k',
      'Tout chaud !',
      'Freshly baked!',
      'Glisse sur le croissant avant de rejoindre le bus. Garde un œil sur ta liste.',
      'Pick up the croissant before catching the bus. Keep an eye on your list.',
    ),
  ],
  'trip-119': [
    tip(
      'c',
      'Le petit déjeuner',
      'Breakfast time',
      'Prends le café et le croissant dans l’ordre de ton choix. Le signe + te laisse choisir.',
      'Get the coffee and croissant in either order. A plus sign means you choose.',
    ),
  ],
  'trip-123': [
    tip(
      'k',
      'Dans l’ordre',
      'In order',
      'Suis les flèches de la liste. Prends le café en premier, sinon le croissant restera sur place.',
      'Follow the arrows on the list. Get the coffee first or the croissant will stay put.',
    ),
  ],
  'trip-126': [
    tip(
      'm',
      'Un bisou pour mamie',
      'A kiss for Grandma',
      'Prends son café, puis le croissant. Passe ensuite chez mamie pour lui faire un bisou avant le bus !',
      'Get her coffee, then the croissant. Stop by to give Grandma a kiss before the bus!',
    ),
  ],
  'trip-131': [
    tip(
      '#',
      'Bienvenue en ville',
      'Welcome downtown',
      'Les immeubles arrêtent Mika comme les rochers du village. Cherche un passage entre les maisons.',
      'Buildings stop Mika just like rocks back home. Find a way between the houses.',
    ),
  ],
  'trip-133': [
    tip(
      't',
      'Le premier feu',
      'Traffic lights',
      'Le vert te laisse passer. Le rouge t’arrête devant le feu. La couleur change après chaque glissade.',
      'Green lets you through. Red stops you just before the light. It changes after each slide.',
    ),
  ],
  'trip-137': [
    tip(
      'u',
      'Chacun son tour',
      'Taking turns',
      'Quand ce feu passe au vert, l’autre devient rouge. Pense à la couleur du prochain tour.',
      'When this one turns green, the other turns red. Think one slide ahead.',
    ),
  ],
  'trip-141': [
    tip(
      'C',
      'La voiture du voisin',
      'The neighbour’s car',
      'La voiture change de case après ta glissade. Tu ne peux pas t’arrêter à sa prochaine place.',
      'The car changes squares after each slide. You can’t stop where it’s moving next.',
    ),
  ],
  'trip-146': [
    tip(
      '2',
      'Sens unique',
      'One way',
      'Entre dans cette case dans le sens des chevrons bleus. Dans les autres sens, elle te bloque.',
      'Enter this square in the direction of the blue chevrons. Other directions are blocked.',
    ),
  ],
  'classic-1': [
    {
      target: 'S',
      title: ['Voici Mika !', 'Meet Mika!'],
      text: [
        'Elle adore l’école ! Ce matin, toute la rue est gelée…',
        'She loves school! This morning, the whole street is frozen…',
      ],
    },
    {
      target: 'G',
      title: ['Voici son école !', 'That’s her school!'],
      text: [
        'Aide Mika à arriver avant la sonnerie. Si elle sonne, tu peux continuer !',
        'Help Mika get there before the bell. If it rings, you can keep going!',
      ],
    },
    {
      target: '#',
      title: ['À toi de jouer !', 'Your turn!'],
      text: [
        'Glisse vers la droite pour t’arrêter ici, puis vers le haut jusqu’à l’école. Sur ordinateur, utilise les flèches du clavier.',
        'Swipe right to stop here, then swipe up to reach school. On a computer, use the arrow keys.',
      ],
    },
  ],
  'snow-powder': [
    {
      target: '*',
      title: ['Un tas de neige !', 'A snowdrift!'],
      text: [
        'La neige arrête Mika sur cette case. Profite de cet arrêt pour changer de direction.',
        'Snow stops Mika right on this square. Use the stop to change direction.',
      ],
    },
  ],
  'wind-breeze': [
    {
      target: '^',
      title: ['Un coup de vent !', 'A gust of wind!'],
      text: [
        'Le vent dévie Mika dans le sens de la flèche. Elle continue de glisser sans s’arrêter.',
        'Wind turns Mika in the direction of the arrow. She keeps sliding without stopping.',
      ],
    },
  ],
  'wind-gusts': [
    {
      target: '<',
      title: ['Double rafale !', 'Two gusts!'],
      text: [
        'Deux flèches peuvent faire tourner Mika deux fois pendant la même glissade. Suis les deux virages du regard.',
        'Two arrows can turn Mika twice in one slide. Trace both turns before you go.',
      ],
    },
  ],
  'wind-drift': [
    {
      target: '^',
      title: ['Dans la poudreuse', 'Soft landing'],
      text: [
        'Le vent envoie Mika dans la neige. Cherche où elle va s’arrêter pour préparer le virage suivant.',
        'The wind sends Mika into snow. Look for where she’ll stop to plan the next turn.',
      ],
    },
  ],
  'gates-latch': [
    {
      target: 'a',
      title: ['Un interrupteur !', 'A switch!'],
      text: [
        'Glisse sur cette plaque pour ouvrir la grille. Repasse dessus pour la refermer.',
        'Slide over this switch to open the gate. Cross it again to close it.',
      ],
    },
    {
      target: 'A',
      title: ['La grille', 'The gate'],
      text: [
        'La grille bloque le passage tant qu’elle est fermée. Une fois ouverte, tu peux la traverser.',
        'A closed gate stops Mika. Open it and she can slide right through.',
      ],
    },
  ],
  'gates-close': [
    {
      target: 'A',
      title: ['Une grille bien utile', 'A useful gate'],
      text: [
        'Une fois la grille franchie, referme-la. Mika pourra s’arrêter juste devant au retour.',
        'Close the gate after crossing it. Mika can stop against it on the way back.',
      ],
    },
  ],
  'gates-symbols': [
    {
      target: 'b',
      title: ['Deux symboles', 'Two symbols'],
      text: [
        'Observe le symbole sur chaque plaque. Cette croix commande une seule grille.',
        'Look at the symbol on each switch. This cross controls just one gate.',
      ],
    },
    {
      target: 'B',
      title: ['Trouve la paire !', 'Find the match!'],
      text: [
        'Voici la grille marquée d’une croix. L’autre paire porte un cercle et fonctionne séparément.',
        'Here’s the matching gate with a cross. The circles form a separate pair.',
      ],
    },
  ],
}
export const lessons: Partial<Record<number, Lesson[]>> = {}
for (const level of levels) {
  if (level.key && byKey[level.key]) lessons[level.id] = byKey[level.key]
}

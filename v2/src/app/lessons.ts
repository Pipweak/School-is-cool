import { levels } from '../levels'

export type Lesson = {
  target: string
  title: [string, string]
  text: [string, string]
}

const byKey: Record<string, Lesson[]> = {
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
        'Glisse à droite → jusqu’à cet obstacle, puis monte ↑ vers l’école. Tu peux aussi utiliser les flèches.',
        'Swipe right → to stop at this obstacle, then go up ↑ to school. Arrow keys work too.',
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
  if (byKey[level.key]) lessons[level.id] = byKey[level.key]
}

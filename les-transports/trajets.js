export const series = [
  {
    title: 'Les déplacements',
    items: [
      ['velo', 'le vélo', 'à', 'vélo'],
      ['voiture', 'la voiture', 'en', 'voiture'],
      ['train', 'le train', 'en', 'train'],
      ['avion', 'l’avion', 'en', 'avion'],
      ['bateau', 'le bateau', 'en', 'bateau'],
      ['pied', 'à pied', 'à', 'pied'],
    ],
  },
  {
    title: 'D’autres moyens de transport',
    items: [
      ['fusee', 'une fusée', 'en', 'fusée'],
      ['moto', 'une moto', 'à', 'moto'],
      ['bus', 'un bus', 'en', 'bus'],
      ['camion', 'un camion', 'en', 'camion'],
      ['sous-marin', 'un sous-marin', 'en', 'sous-marin'],
      ['montgolfiere', 'une montgolfière', 'en', 'montgolfière'],
      ['trottinette', 'une trottinette', 'à', 'trottinette'],
      ['ski', 'des skis', 'à', 'ski'],
    ],
  },
].map(({ title, items }) => ({
  title,
  items: items.map(([id, label, preposition, noun]) => ({ id, label, preposition, noun })),
}));

export const transports = series.flatMap(set => set.items);
const transportsById = new Map(transports.map(item => [item.id, item]));
const destinations = [
  ['ecole', 'à l’école', [
    ['pied', 'Elle'], ['velo', 'Il'], ['voiture', 'Il'], ['train', 'Il'], ['bus', 'Elle'], ['trottinette', 'Il'],
  ]],
  ['montagne', 'à la montagne', [
    ['ski', 'Elle'], ['montgolfiere', 'Elle'], ['train', 'Il'],
  ]],
  ['mer', 'à la mer', [
    ['bateau', 'Elle'], ['sous-marin', 'Il'], ['voiture', 'Elle'], ['train', 'Elle'],
  ]],
  ['campagne', 'à la campagne', [
    ['velo', 'Elle'], ['moto', 'Elle'], ['camion', 'Il'],
  ]],
  ['ville', 'en ville', [
    ['train', 'Elle'], ['bus', 'Il'], ['trottinette', 'Elle'], ['pied', 'Il'],
  ]],
  ['lune', 'sur la Lune', [
    ['fusee', 'Il'], ['fusee', 'Elle'],
  ]],
  ['france', 'en France', [
    ['avion', 'Elle'], ['train', 'Il'], ['voiture', 'Elle'],
  ]],
  ['malaisie', 'en Malaisie', [
    ['avion', 'Il'], ['train', 'Elle'], ['voiture', 'Il'],
  ]],
];

const scenesByPlace = new Map();
export const places = destinations.map(([id, label, entries]) => {
  const place = { id, label };
  scenesByPlace.set(place, entries.map(([transportId, pronoun]) => ({
    place, transport: transportsById.get(transportId), pronoun,
    artwork: id + '-' + transportId + '-' + pronoun.toLowerCase(),
  })));
  return place;
});

export function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function makeTrajets() {
  const extraPlaces = shuffle(places.filter(place => place.id !== 'lune')).slice(0, 2);
  const rounds = shuffle([...places, ...extraPlaces]);

  function pick(index, boysLeft, chosen) {
    if (boysLeft < 0 || boysLeft > rounds.length - index) return null;
    if (index === rounds.length) return chosen;

    const usedTransports = new Set(chosen.map(scene => scene.transport));
    const usedRank = scene => Number(usedTransports.has(scene.transport));
    const options = shuffle(scenesByPlace.get(rounds[index]))
      .filter(scene => !chosen.includes(scene))
      .sort((a, b) => usedRank(a) - usedRank(b));

    for (const scene of options) {
      const remaining = boysLeft - Number(scene.pronoun === 'Il');
      const result = pick(index + 1, remaining, [...chosen, scene]);
      if (result) return result;
    }
    return null;
  }

  return pick(0, 5, []);
}

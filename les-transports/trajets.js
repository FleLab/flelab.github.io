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
export const places = [
  ['ecole', 'à l’école', ['pied', 'velo', 'voiture', 'train', 'bus', 'trottinette']],
  ['montagne', 'à la montagne', ['ski', 'montgolfiere', 'train', 'voiture', 'pied', 'bus']],
  ['mer', 'à la mer', ['bateau', 'sous-marin', 'train', 'voiture', 'velo', 'bus']],
  ['campagne', 'à la campagne', ['velo', 'pied', 'moto', 'camion', 'montgolfiere', 'voiture']],
  ['ville', 'en ville', ['train', 'voiture', 'bus', 'velo', 'moto', 'trottinette', 'camion', 'pied']],
  ['lune', 'sur la Lune', ['fusee']],
  ['france', 'en France', ['avion', 'train', 'voiture', 'bus', 'bateau']],
  ['malaisie', 'en Malaisie', ['avion', 'train', 'voiture', 'bus', 'bateau']],
].map(([id, label, allowed]) => ({ id, label, allowed }));

export function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function makeTrajets() {
  const destinations = shuffle(places);
  const queues = new Map(destinations.map(place => [place, shuffle(place.allowed)]));
  const cast = shuffle(Array.from({ length: 10 }, (_, index) => index % 2 ? 'Elle' : 'Il'));
  const rounds = [...destinations, ...shuffle(destinations.filter(place => place.allowed.length > 1)).slice(0, 2)];
  const used = new Set();
  return shuffle(rounds.map((place, index) => {
    const choices = queues.get(place);
    const id = choices.find(option => !used.has(option)) ?? choices[0];
    choices.splice(choices.indexOf(id), 1);
    used.add(id);
    return { place, transport: transportsById.get(id), pronoun: cast[index] };
  }));
}

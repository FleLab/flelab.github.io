const food = (name, file) => ({ name, image: file || '' });

const foods = {
  tartines: food('des tartines à la confiture', 'assets/tartines.png'),
  croissant: food('un croissant', 'assets/croissant.png'),
  cereales: food('des céréales', 'assets/cereales.png'),
  biscuits: food('des biscuits', 'assets/biscuits.png'),
  oeufs: food('des œufs', '../atelier-repas/assets/oeufs.webp'),
  chocolat: food('un chocolat chaud', '../cafe-boissons/assets/chocolat.webp'),
  lait: food('un verre de lait'),
  eau: food('un verre d’eau'),
  'jus-pomme': food('un verre de jus de pomme'),
  'jus-orange': food('un verre de jus d’orange'),
  orange: food('une orange'),
  pomme: food('une pomme'),
  banane: food('une banane'),
  kiwi: food('un kiwi'),
  yaourt: food('un yaourt'),
  salade: food('de la salade'),
  tomates: food('des tomates'),
  carottes: food('des carottes'),
  poulet: food('du poulet'),
  poisson: food('du poisson'),
  steak: food('du steak'),
  pates: food('des pâtes'),
  riz: food('du riz', '../atelier-repas/assets/riz.webp'),
  frites: food('des frites'),
  brocoli: food('des brocolis'),
  'pommes-de-terre': food('des pommes de terre'),
  gateau: food('du gâteau au chocolat'),
  glace: food('une glace')
};

const drinks = ['chocolat', 'lait', 'eau', 'jus-pomme', 'jus-orange'];
const vegetables = ['brocoli', 'carottes', 'tomates'];
const meals = [
  {
    name: 'Le petit déjeuner',
    moment: 'Le matin',
    timePhrase: 'Le matin, je prends le petit déjeuner.',
    scene: 'cuisine',
    room: 'dans la cuisine',
    groups: [
      ['Dans l’assiette', ['tartines', 'croissant', 'cereales', 'pomme', 'banane', 'oeufs', 'yaourt']],
      ['Boisson', drinks]
    ],
    orders: [
      [['tartines', 'banane'], ['chocolat']],
      [['cereales', 'yaourt'], ['lait']],
      [['croissant', 'oeufs'], ['jus-orange']],
      [['tartines', 'pomme'], ['jus-pomme']]
    ]
  },
  {
    name: 'Le déjeuner',
    moment: 'À midi',
    timePhrase: 'À midi, je déjeune.',
    scene: 'cantine',
    room: 'à la cantine',
    groups: [
      ['Entrée', ['salade', 'tomates', 'carottes']],
      ['Plat', [
        ['Protéine', ['poisson', 'poulet', 'steak']],
        ['Féculent', ['pates', 'riz', 'frites']],
        ['Légume', vegetables]
      ]],
      ['Dessert', ['glace', 'yaourt', 'pomme', 'gateau']],
      ['Boisson', ['eau', 'jus-pomme', 'jus-orange']]
    ],
    orders: [
      [['salade'], ['poisson', 'riz', 'brocoli'], ['yaourt'], ['eau']],
      [['tomates'], ['poulet', 'frites', 'carottes'], ['pomme'], ['jus-pomme']],
      [['carottes'], ['steak', 'pates', 'brocoli'], ['glace'], ['eau']],
      [['salade'], ['poulet', 'pates', 'tomates'], ['gateau'], ['jus-orange']]
    ]
  },
  {
    name: 'Le goûter',
    moment: 'L’après-midi',
    timePhrase: 'L’après-midi, je prends le goûter.',
    scene: 'salon',
    room: 'dans le salon',
    groups: [
      ['Dans l’assiette', ['biscuits', 'pomme', 'banane', 'orange', 'cereales', 'yaourt', 'gateau']],
      ['Boisson', drinks]
    ],
    orders: [
      [['biscuits', 'pomme'], ['lait']],
      [['cereales', 'banane'], ['jus-pomme']],
      [['biscuits', 'orange'], ['eau']],
      [['gateau', 'yaourt'], ['jus-orange']]
    ]
  },
  {
    name: 'Le dîner',
    moment: 'Le soir',
    timePhrase: 'Le soir, je dîne.',
    scene: 'salle-a-manger',
    room: 'dans la salle à manger, avec les parents',
    groups: [
      ['Entrée', ['salade', 'tomates', 'carottes']],
      ['Plat', [
        ['Protéine', ['poulet', 'poisson', 'oeufs']],
        ['Féculent', ['pommes-de-terre', 'riz', 'pates']],
        ['Légume', vegetables]
      ]],
      ['Dessert', ['yaourt', 'kiwi', 'orange', 'glace']],
      ['Boisson', ['eau', 'lait', 'jus-orange']]
    ],
    orders: [
      [['tomates'], ['poulet', 'pommes-de-terre', 'carottes'], ['kiwi'], ['eau']],
      [['salade'], ['poisson', 'riz', 'brocoli'], ['yaourt'], ['eau']],
      [['carottes'], ['oeufs', 'riz', 'tomates'], ['orange'], ['lait']],
      [['salade'], ['poisson', 'pates', 'carottes'], ['glace'], ['jus-orange']]
    ]
  }
];

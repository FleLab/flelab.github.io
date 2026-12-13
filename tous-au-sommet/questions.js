const themes = ['Les nombres', 'Les jours de la semaine', 'Le corps', 'La trousse', 'La maison',
  'La nourriture et les quantités', 'Le mobilier', 'Les positions'];

const units = ['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf'];
const teens = ['dix','onze','douze','treize','quatorze','quinze','seize'];
const tens = ['','dix','vingt','trente','quarante','cinquante','soixante'];

function numberWord(value) {
  if (value < 10) return units[value];
  if (value < 17) return teens[value - 10];
  if (value < 20) return 'dix-' + units[value - 10];
  const unit = value % 10;
  const ten = tens[Math.floor(value / 10)];
  if (unit === 0) return ten;
  if (unit === 1) return ten + ' et un';
  return ten + '-' + units[unit];
}

const days = ['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
const body = {
  tete:'la tête', yeux:'les yeux', oreilles:'les oreilles', nez:'le nez', bouche:'la bouche',
  epaules:'les épaules', bras:'le bras', ventre:'le ventre', mains:'les mains', doigts:'les doigts',
  genoux:'les genoux', jambes:'les jambes', pieds:'les pieds'
};
const kit = {
  trousse:'une trousse', crayon:'un crayon', stylo:'un stylo', gomme:'une gomme',
  ciseaux:'des ciseaux', colle:'de la colle', regle:'une règle', 'taille-crayon':'un taille-crayon', livre:'un livre'
};
const house = {
  parents:'la chambre des parents', enfant1:'la chambre', enfant2:'la chambre',
  bains:'la salle de bains', salon:'le salon', manger:'la salle à manger',
  cuisine:'la cuisine', toilettes:'les toilettes', garage:'le garage'
};
const furniture = {
  table:'la table', chaise:'la chaise', bibliotheque:'la bibliothèque', coffre:'le coffre',
  'table-classe':'la table', 'chaise-classe':'la chaise'
};
const food = {
  tomates:['des tomates','de tomates'], carottes:['des carottes','de carottes'],
  concombre:['du concombre','de concombre'], oeufs:['des œufs','d’œufs'],
  fromage:['du fromage','de fromage'], brocoli:['du brocoli','de brocoli']
};
const positions = [
  ['sur-table','sur la table'], ['sous-table','sous la table'], ['sous-chaise','sous la chaise'], ['dans-coffre','dans le coffre'],
  ['devant-chaise','devant la chaise'], ['devant-coffre','devant le coffre'],
  ['derriere-chaise','derrière la chaise'], ['derriere-coffre','derrière le coffre'],
  ['entre-chaise-lit','entre la chaise et le lit'], ['entre-chaise-table','entre la chaise et la table'],
  ['gauche-coffre','à gauche du coffre'], ['gauche-lit','à gauche du lit'],
  ['droite-chaise','à droite de la chaise'], ['droite-bibliotheque','à droite de la bibliothèque'],
  ['sur-lit','sur le lit'], ['sur-chaise','sur la chaise']
];
const pictures = (items, prompt) => Object.entries(items).map(([picture, answer]) => ({ picture, answer, prompt }));

const numbers = Array.from({ length:70 }, (_,value) => ({
  prompt:'Quel nombre vois-tu ?', symbol:String(value), answer:numberWord(value)
}));
const dayQuestions = days.flatMap((day, index) => [
  { prompt:`Quel jour vient après ${day} ?`, answer:days[(index + 1) % 7] },
  { prompt:`Quel jour vient avant ${day} ?`, answer:days[(index + 6) % 7] }
]);
const bodyQuestions = ['garcon','fille'].flatMap(model =>
  Object.entries(body).map(([key,answer]) => ({
    picture:`${model}-${key}`, answer, prompt:'Quelle partie du corps est indiquée ?'
  }))
);
const foodQuestions = Object.entries(food).flatMap(([key, [name, part]]) => [
  { picture:key, prompt:'Qu’est-ce que c’est ?', answer:name },
  { picture:key + '-1', prompt:'Qu’est-ce qu’il y a dans l’assiette ? Dis la quantité et l’aliment.', answer:`Un peu ${part}.` },
  { picture:key + '-5', prompt:'Qu’est-ce qu’il y a dans l’assiette ? Dis la quantité et l’aliment.', answer:`Beaucoup ${part}.` }
]);
const locationQuestions = positions.map(([key,answer]) => ({
  picture:'pos-' + key, prompt:'Où est la souris ?', answer:`La souris est ${answer}.`
}));

const questions = [
  numbers, dayQuestions, bodyQuestions, pictures(kit,'Qu’est-ce que c’est ?'),
  pictures(house,'Quelle pièce de la maison vois-tu ?'),
  foodQuestions, pictures(furniture,'Comment s’appelle ce meuble ?'), locationQuestions
].map((group, theme) => group.map((question, index) => ({ ...question, theme, id:`${theme}-${index}` })));

const discovery = questions.map((group, theme) => {
  switch (theme) {
    case 1:
      return days.map(answer => ({ answer }));
    case 2:
      return group.slice(0, Object.keys(body).length);
    default:
      return group;
  }
});

function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makeDeck(random = Math.random) {
  const groups = questions.map(group => shuffle(group, random));
  const deck = [];
  let previous = -1;
  while (groups.some(group => group.length)) {
    const order = shuffle(groups.keys(), random).filter(theme => groups[theme].length);
    if (order.length > 1 && order[0] === previous) order.push(order.shift());
    for (const theme of order) {
      deck.push(groups[theme].pop());
      previous = theme;
    }
  }
  return deck;
}

export { discovery, makeDeck, themes };

const rep = id => '../atelier-repas/assets/' + id + '.webp';
const cafe = id => '../cafe-boissons/assets/' + id + '.webp';
const standard = (id, name, phrase, image = rep(id)) => ({id, name, phrase, image});
const drawing = (id, name, phrase, tile) => ({id, name, phrase, tile});

export const groups = {
 entree: [
  drawing('soupe-tomates','Soupe de tomates','de la soupe de tomates',0),
  drawing('soupe-carottes','Soupe de carottes','de la soupe de carottes',1),
  drawing('salade-tomates','Salade de tomates','de la salade de tomates',2),
  drawing('escargots','Escargots','des escargots',3)
 ],
 principal: [
  standard('poulet','Poulet','du poulet'), standard('steak','Steak','du steak'),
  standard('poisson','Poisson','du poisson'), standard('oeufs','Œufs','des œufs'),
  drawing('omelette','Omelette','une omelette',5), drawing('lentilles','Lentilles','des lentilles',6)
 ],
 feculent: [
  standard('riz','Riz','du riz'), standard('pates','Pâtes','des pâtes'),
  standard('pommes-de-terre','Pommes de terre','des pommes de terre'), standard('frites','Frites','des frites')
 ],
 legume: [
  standard('carottes','Carottes','des carottes'), standard('tomates','Tomates','des tomates'),
  standard('salade','Salade verte','de la salade verte')
 ],
 dessert: [
  standard('gateau','Gâteau au chocolat','du gâteau au chocolat'),
  drawing('tarte','Tarte aux pommes','de la tarte aux pommes',4),
  drawing('glace','Glace','une glace',14)
 ],
 parfum: [
  drawing('vanille','Vanille','à la vanille',7), drawing('fraise','Fraise','à la fraise',8),
  drawing('chocolat','Chocolat','au chocolat',9), drawing('cafe-glace','Café','au café',10)
 ],
 boisson: [
  standard('eau','Eau','de l’eau',cafe('eau')),
  standard('jus-orange','Jus d’orange','du jus d’orange',cafe('jus-orange')),
  standard('jus-pomme','Jus de pomme','du jus de pomme',cafe('jus-pomme')),
  drawing('jus-fraise','Jus de fraise','du jus de fraise',11),
  drawing('jus-mangue','Jus de mangue','du jus de mangue',12),
  drawing('jus-raisin','Jus de raisin','du jus de raisin',13),
  standard('lait','Lait','du lait',cafe('lait')),
  standard('cola','Cola','du cola',cafe('cola')),
  standard('chocolat-chaud','Chocolat chaud','du chocolat chaud',cafe('chocolat')),
  standard('cafe','Café','du café',cafe('cafe')),
  standard('the','Thé','du thé',cafe('the'))
 ]
};

export const courses = [
 {id:'entree', label:'Entrées', icon:'🥣', parts:['entree']},
 {id:'plat', label:'Plats', icon:'🍽️', parts:['principal','feculent','legume']},
 {id:'dessert', label:'Desserts', icon:'🍰', parts:['dessert']},
 {id:'boisson', label:'Boissons', icon:'🥤', parts:['boisson']}
];
export const partLabels = {
 principal:['Viandes, poisson et choix végétariens','🍳'],
 feculent:['Féculents','🍚'], legume:['Légumes','🥕'], parfum:['Parfums','🍨']
};
export const guests = [
 {name:'La maman', x:12, y:39, adult:true},
 {name:'La grande sœur', x:27, y:45},
 {name:'Le papa', x:42, y:33, adult:true},
 {name:'Le frère', x:58, y:45},
 {name:'La petite sœur', x:74, y:47}
];
const vegetarian = ['oeufs','omelette','lentilles'];
const childrenDrinks = ['eau','jus-orange','jus-pomme','jus-fraise','jus-mangue','jus-raisin'];
export const byId = Object.fromEntries(Object.values(groups).flat().map(item => [item.id,item]));

function shuffled(items) {
 const copy = [...items];
 for (let i=copy.length-1; i>0; i--) {
  const j = Math.floor(Math.random()*(i+1));
  [copy[i],copy[j]] = [copy[j],copy[i]];
 }
 return copy;
}

export function makeOrders() {
 const starters = shuffled([...groups.entree, ...shuffled(groups.entree).slice(0,1)]);
 const mains = shuffled(['omelette','lentilles',...shuffled(['poulet','steak','poisson','oeufs']).slice(0,3)]);
 const desserts = shuffled(['gateau','tarte','glace','glace',shuffled(['gateau','tarte','glace'])[0]]);
 const flavors = shuffled(groups.parfum);
 const pick = items => shuffled(items)[0].id;
 return shuffled(guests).map((guest,i) => {
  const main = mains[i];
  const dessert = desserts[i];
  const drink = pick(guest.adult ? groups.boisson : groups.boisson.filter(item => childrenDrinks.includes(item.id)));
  return {
   guest, vegetarian:vegetarian.includes(main),
   entree:{entree:starters[i].id},
   plat:{principal:main,feculent:pick(groups.feculent),legume:pick(groups.legume)},
   dessert:dessert==='glace' ? {dessert,parfum:flavors.pop().id} : {dessert},
   boisson:{boisson:drink}
  };
 });
}

export function speechFor(order, course) {
 const answer = order[course];
 const ids = Object.values(answer);
 if (course==='plat') return [
  ...(order.vegetarian ? ['vegetarien'] : []),
  'voudrais', ids[0], 'avec', ids[1], 'et', ids[2]
 ];
 return ['voudrais', ...ids];
}

export function checkAnswer(target, picks) {
 const kept = Object.fromEntries(Object.entries(target).filter(([part,id]) => picks[part]===id));
 return {correct:Object.keys(kept).length===Object.keys(target).length, kept};
}

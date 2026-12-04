// Les aliments déjà travaillés dans les jeux La nourriture de FLE Lab.
// Une seule famille par image afin que le tri soit sans ambiguïté.
export const FAMILIES = [
 {id:'fruits',label:'Les fruits',short:'Fruits',icon:'🍎',color:'#ffe6e3',hint:'Les fruits du marché : pomme, poire, banane…'},
 {id:'legumes',label:'Les légumes',short:'Légumes',icon:'🥕',color:'#e4f2df',hint:'Les légumes de la salade et de la cantine.'},
 {id:'feculents',label:'Les féculents',short:'Féculents',icon:'🍞',color:'#fff0d0',hint:'Pain, riz, pâtes, frites et pommes de terre.'},
 {id:'proteines',label:'Viandes, poissons et œufs',short:'Viandes et œufs',icon:'🐟',color:'#ffe4d9',hint:'Poulet, viande, poisson et œufs.'},
 {id:'laitages',label:'Les produits laitiers',short:'Produits laitiers',icon:'🥛',color:'#e5edff',hint:'Lait, yaourt et fromage.'},
 {id:'boissons',label:'Les boissons',short:'Boissons',icon:'🥤',color:'#def3f5',hint:'Eau, jus de fruits, thé, café et chocolat chaud.'},
 {id:'sucres',label:'Les produits sucrés',short:'Produits sucrés',icon:'🍰',color:'#f4e4f5',hint:'Gâteau au chocolat, glace et bonbons.'}
];
export const FOODS = [
 {id:'pomme',label:'une pomme',family:'fruits',image:'../marche-fruits/assets/pomme.webp'},
 {id:'poire',label:'une poire',family:'fruits',image:'../marche-fruits/assets/poire.webp'},
 {id:'orange',label:'une orange',family:'fruits',image:'../marche-fruits/assets/orange.webp'},
 {id:'banane',label:'une banane',family:'fruits',image:'../marche-fruits/assets/banane.webp'},
 {id:'kiwi',label:'un kiwi',family:'fruits',image:'../marche-fruits/assets/kiwi.webp'},
 {id:'abricot',label:'un abricot',family:'fruits',image:'../marche-fruits/assets/abricot.webp'},
 {id:'cerises',label:'des cerises',family:'fruits',image:'../marche-fruits/assets/cerises.webp'},
 {id:'fraises',label:'des fraises',family:'fruits',image:'../marche-fruits/assets/fraise.webp'},
 {id:'peche',label:'une pêche',family:'fruits',image:'../marche-fruits/assets/peche.webp'},
 {id:'raisin',label:'du raisin',family:'fruits',image:'../marche-fruits/assets/raisin.webp'},
 {id:'carottes',label:'des carottes',family:'legumes',image:'../cantine-menus/assets/carottes.webp'},
 {id:'brocolis',label:'des brocolis',family:'legumes',image:'../cantine-menus/assets/brocoli.webp'},
 {id:'tomates',label:'des tomates',family:'legumes',image:'../cantine-menus/assets/tomates.webp'},
 {id:'salade',label:'de la salade',family:'legumes',image:'../cantine-menus/assets/salade.webp'},
 {id:'concombre',label:'du concombre',family:'legumes',image:'../compose-salade/assets/concombre.webp'},
 {id:'pain',label:'du pain',family:'feculents',image:'pain-flelab.png'},
 {id:'pates',label:'des pâtes',family:'feculents',image:'../cantine-menus/assets/pates.webp'},
 {id:'riz',label:'du riz',family:'feculents',image:'../atelier-repas/assets/riz.webp'},
 {id:'frites',label:'des frites',family:'feculents',image:'../cantine-menus/assets/frites.webp'},
 {id:'pommes-de-terre',label:'des pommes de terre',family:'feculents',image:'../cantine-menus/assets/pommes-de-terre.webp'},
 {id:'poulet',label:'du poulet',family:'proteines',image:'../cantine-menus/assets/poulet.webp'},
 {id:'viande',label:'de la viande',family:'proteines',image:'../cantine-menus/assets/steak.webp'},
 {id:'poisson',label:'du poisson',family:'proteines',image:'../cantine-menus/assets/poisson.webp'},
 {id:'oeufs',label:'des œufs',family:'proteines',image:'../atelier-repas/assets/oeufs.webp'},
 {id:'lait',label:'du lait',family:'laitages',image:'../cafe-boissons/assets/lait.webp'},
 {id:'yaourt',label:'un yaourt',family:'laitages',image:'../cantine-menus/assets/yaourt.webp'},
 {id:'fromage',label:'du fromage',family:'laitages',image:'../atelier-repas/assets/fromage.webp'},
 {id:'eau',label:'de l’eau',family:'boissons',image:'../cafe-boissons/assets/eau.webp'},
 {id:'jus-orange',label:'du jus d’orange',family:'boissons',image:'../cafe-boissons/assets/jus-orange.webp'},
 {id:'jus-pomme',label:'du jus de pomme',family:'boissons',image:'../cafe-boissons/assets/jus-pomme.webp'},
 {id:'cafe',label:'un café',family:'boissons',image:'../cafe-boissons/assets/cafe.webp'},
 {id:'the',label:'un thé',family:'boissons',image:'../cafe-boissons/assets/the.webp'},
 {id:'chocolat',label:'un chocolat chaud',family:'boissons',image:'../cafe-boissons/assets/chocolat.webp'},
 {id:'coca',label:'un coca',family:'boissons',image:'../cafe-boissons/assets/cola.webp'},
 {id:'gateau',label:'du gâteau au chocolat',family:'sucres',image:'../cantine-menus/assets/gateau.webp'},
 {id:'glace',label:'une glace',family:'sucres',image:'../cantine-menus/assets/glace.webp'},
 {id:'bonbons',label:'des bonbons',family:'sucres',image:'assets/bonbons.svg'}
];
export const familyById = id => FAMILIES.find(f => f.id === id);
export const itemsInFamily = id => FOODS.filter(food => food.family === id);
export function shuffle(list, random=Math.random) {
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
export function categoryRounds(count=10,random=Math.random) {
 // Au moins un aliment de chaque famille, puis compléter sans répétition.
 const chosen=FAMILIES.map(f=>shuffle(itemsInFamily(f.id),random)[0]);
 const other=shuffle(FOODS.filter(food=>!chosen.some(c=>c.id===food.id)),random);
 const picked=shuffle([...chosen,...other.slice(0,Math.max(0,count-chosen.length))],random).slice(0,count);
 return picked.map(food=>({food,options:shuffle([familyById(food.family),...shuffle(FAMILIES.filter(f=>f.id!==food.family),random).slice(0,3)],random)}));
}
export function basketRounds(count=10,random=Math.random) {
 // Toujours trois bonnes images et trois intrus, tous différents.
 const eligible=FAMILIES.filter(f=>itemsInFamily(f.id).length>=3);
 const order=shuffle(eligible,random),rounds=[];
 for(let i=0;i<count;i++){
  const family=order[i%order.length];
  const good=shuffle(itemsInFamily(family.id),random).slice(0,3);
  const wrong=shuffle(FOODS.filter(x=>x.family!==family.id),random).slice(0,3);
  rounds.push({family,good:good.map(x=>x.id),options:shuffle([...good,...wrong],random)});
 }
 return rounds;
}

export function intruderRounds(count=10,random=Math.random) {
 const eligible=FAMILIES.filter(family=>itemsInFamily(family.id).length>=3);
 let familyOrder=[];
 const usedIntruders=new Set();
 return Array.from({length:count},()=>{
  if(!familyOrder.length)familyOrder=shuffle(eligible,random);
  const family=familyOrder.pop();
  const trio=shuffle(itemsInFamily(family.id),random).slice(0,3);
  const intruder=shuffle(FOODS.filter(food=>food.family!==family.id&&!usedIntruders.has(food.id)),random)[0];
  usedIntruders.add(intruder.id);
  return {family,intruder,options:shuffle([...trio,intruder],random)};
 });
}

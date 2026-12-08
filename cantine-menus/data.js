export const FOODS=[
 {id:'poulet',group:'proteine',phrase:'du poulet'},
 {id:'steak',group:'proteine',phrase:'de la viande'},
 {id:'poisson',group:'proteine',phrase:'du poisson grillé'},
 {id:'pommes-de-terre',group:'feculent',phrase:'des pommes de terre'},
 {id:'pates',group:'feculent',phrase:'des pâtes'},
 {id:'frites',group:'feculent',phrase:'des frites'},
 {id:'riz',group:'feculent',phrase:'du riz'},
 {id:'salade',group:'legume',phrase:'de la salade'},
 {id:'tomates',group:'legume',phrase:'des tomates'},
 {id:'carottes',group:'legume',phrase:'des carottes'},
 {id:'brocoli',group:'legume',phrase:'du brocoli'},
 {id:'yaourt',group:'dessert',phrase:'un yaourt'},
 {id:'glace',group:'dessert',phrase:'une glace à la fraise'},
 {id:'gateau',group:'dessert',phrase:'un morceau de gâteau au chocolat'},
 {id:'kiwi',group:'dessert',phrase:'un kiwi'},
 {id:'pomme',group:'dessert',phrase:'une pomme'},
 {id:'banane',group:'dessert',phrase:'une banane'},
 {id:'orange',group:'dessert',phrase:'une orange'},
 {id:'poire',group:'dessert',phrase:'une poire'},
 {id:'abricot',group:'dessert',phrase:'un abricot'},
 {id:'cerises',group:'dessert',phrase:'des cerises'},
 {id:'fraise',group:'dessert',phrase:'une fraise'},
 {id:'peche',group:'dessert',phrase:'une pêche'},
 {id:'raisin',group:'dessert',phrase:'du raisin'},
 {id:'eau',group:'boisson',phrase:'de l’eau'},
 {id:'lait',group:'boisson',phrase:'du lait'},
 {id:'jus-orange',group:'boisson',phrase:'un jus d’orange'},
 {id:'jus-pomme',group:'boisson',phrase:'un jus de pomme'}
];
// Les œufs sont proposés dans « Et toi ? » uniquement : les commandes enregistrées
// de « Je prépare les plateaux » restent identiques.
export const ORAL_FOODS=[{id:'oeufs',group:'proteine',phrase:'des œufs'}];
export const GROUPS=['proteine','feculent','legume','dessert','boisson'];
export const foodById=id=>FOODS.find(f=>f.id===id)||ORAL_FOODS.find(f=>f.id===id);

// Reuse the existing, validated illustrations from FLE Lab.
export const foodImage=id=>id==='oeufs'?'../atelier-repas/assets/oeufs.webp':id==='riz'?'../atelier-repas/assets/riz.webp':(['poire','abricot','cerises','fraise','peche','raisin'].includes(id)?'../marche-fruits/assets/'+id+'.webp':'assets/'+id+'.webp');

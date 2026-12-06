import {mountOralOrder} from '../oral-order.js?v=5';
import {FOODS} from './data.js';

const setup=()=>mountOralOrder({
 question:'Qu’est-ce que tu veux mettre dans ta salade ?',
 orderTitle:'Ma salade',
 pickerTitle:'Les ingrédients',
 customers:['assets/garcon.webp','assets/fille.webp'],
 items:[
  ...FOODS.map(food=>({id:food.id,label:food.name,of:food.of,image:`assets/${food.image}`})),
  {id:'poulet',label:'le poulet',of:'de poulet',image:'../pique-nique-famille/assets/garniture-poulet-v3.webp'}
 ],
 menu:'.step-cards',
 portions:true
});

if(document.readyState==='complete')setup();else window.addEventListener('DOMContentLoaded',setup,{once:true});

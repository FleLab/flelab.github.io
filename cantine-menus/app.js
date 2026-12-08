import {FOODS,ORAL_FOODS,GROUPS,foodById,foodImage} from './data.js?v=3';
import {emptyTray,choose,describe,audioKeys,matches,newMenus} from './logic.js?v=2';
import {SpeechPlayer} from './audio.js?v=1';
const $=id=>document.getElementById(id);
const speech=new SpeechPlayer(text=>message(text,false));
const buttons=new Map();let menus=[],round=0,selection=emptyTray(),locked=false,playing=false,activityMode="prepared";
const avatar=()=>round%2?'fille':'garcon';
function message(text,success){$('feedback').textContent=text;$('feedback').className=success===true?'success':success===false?'error':'';}

const stages={
 plats1:['steak','poisson','pommes-de-terre','pates'],
 plats2:['frites','riz','brocoli','carottes'],
 desserts:['yaourt','glace','gateau','fruits']
};
const fruitIds=['pomme','poire','orange','banane','kiwi','abricot','cerises','fraise','peche','raisin'];
const vocabNames={steak:'de la viande (un steak)',poisson:'du poisson',brocoli:'des brocolis',glace:'une glace',gateau:'du gâteau au chocolat',fruits:'des fruits'};
const fruitSpeech={pomme:'une pomme',poire:'une poire',orange:'une orange',banane:'une banane',kiwi:'un kiwi',abricot:'un abricot',cerises:'des cerises',fraise:'une fraise',peche:'une pêche',raisin:'du raisin'};
const synthFoods=new Set(['riz','poire','abricot','cerises','fraise','peche','raisin']);
let vocabStage='plats1',vocabSelected=null,vocabSolved=new Set();
function stopAudio(){speech.stop();if('speechSynthesis' in window)window.speechSynthesis.cancel();}
function sayFrench(text,button){
 if(!('speechSynthesis' in window)){if(button)button.title=text;return false;}
 stopAudio();
 const utterance=new SpeechSynthesisUtterance(text.replace(' (un steak)',''));utterance.lang='fr-FR';utterance.rate=.9;
 const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('fr'));
 if(voices.length)utterance.voice=voices[0];
 if(button)button.classList.add('playing');
 utterance.onend=()=>button?.classList.remove('playing');utterance.onerror=()=>button?.classList.remove('playing');
 window.speechSynthesis.speak(utterance);return true;
}
function vocabularyName(id){return vocabNames[id]||foodById(id)?.phrase||id;}
function picture(id){
 if(id!=='fruits'){const img=document.createElement('img');img.src=foodImage(id);img.alt='';img.draggable=false;return img;}
 const group=document.createElement('span');group.className='fruit-mosaic';
 for(const fruit of ['pomme','poire','banane','fraise']){const img=document.createElement('img');img.src=foodImage(fruit);img.alt='';group.append(img);}return group;
}
function shuffled(items){const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
function openDiscovery(stage='plats1'){
 stopAudio();playing=false;$('home').hidden=true;$('play').hidden=true;$('discovery').hidden=false;vocabStage=stage;renderVocabulary();
}
function renderVocabulary(){
 stopAudio();vocabSelected=null;vocabSolved=new Set();
 $('fruit-gallery').hidden=true;document.querySelector('.vocab-layout').hidden=false;$('discover-instruction').hidden=false;$('vocab-feedback').hidden=false;$('vocab-fruits').textContent='🍎 Revoir les fruits';$('vocab-fruits').hidden=vocabStage!=='desserts';$('vocab-next').hidden=true;
 const ids=stages[vocabStage],isDessert=vocabStage==='desserts';
 $('discover-progress').textContent=isDessert?'Les desserts · 1 / 1':'Les plats · '+(vocabStage==='plats1'?'1 / 2':'2 / 2');
 $('tab-plats').setAttribute('aria-pressed',String(!isDessert));$('tab-desserts').setAttribute('aria-pressed',String(isDessert));
 $('discover-instruction').textContent='1. Clique sur un mot pour l’écouter. 2. Retrouve son image.';
 $('vocab-feedback').textContent='0 / 4 mots retrouvés';
 $('vocab-words').replaceChildren();$('vocab-images').replaceChildren();
 for(const id of ids){
  const button=document.createElement('button');button.type='button';button.className='vocab-word';button.dataset.id=id;button.innerHTML='<span aria-hidden="true">🔊</span><strong></strong><span class="vocab-check"></span>';
  button.querySelector('strong').textContent=vocabularyName(id);
  button.onclick=()=>{vocabSelected=id;document.querySelectorAll('.vocab-word').forEach(b=>b.classList.toggle('selected',b===button));sayFrench(vocabularyName(id),button);};
  $('vocab-words').append(button);
 }
 for(const id of shuffled(ids)){
  const button=document.createElement('button');button.type='button';button.className='vocab-picture';button.dataset.id=id;button.setAttribute('aria-label','Choisir cette illustration');button.append(picture(id));
  const label=document.createElement('span');label.className='vocab-picture-label';button.append(label);
  button.onclick=()=>{
   if(!vocabSelected){$('vocab-feedback').textContent='Choisis d’abord un mot à écouter.';return;}
   if(id!==vocabSelected){$('vocab-feedback').textContent='Essaie encore : regarde bien les images.';return;}
   vocabSolved.add(id);label.textContent=vocabularyName(id);button.classList.add('solved');
   const word=$('vocab-words').querySelector('[data-id="'+id+'"]');word.classList.remove('selected');word.classList.add('solved');word.querySelector('.vocab-check').textContent='✓';
   vocabSelected=null;$('vocab-feedback').textContent='Bravo ! '+vocabSolved.size+' / 4 mots retrouvés.';
   if(vocabSolved.size===4){$('vocab-next').hidden=false;$('vocab-next').textContent=vocabStage==='plats1'?'Les autres plats →':vocabStage==='plats2'?'Découvrir les desserts →':'Je prépare les plateaux →';}
  };
  $('vocab-images').append(button);
 }
}
function showFruitGallery(){
 const gallery=$('fruit-gallery'),opening=gallery.hidden;gallery.hidden=!opening;
 document.querySelector('.vocab-layout').hidden=opening;$('discover-instruction').hidden=opening;$('vocab-feedback').hidden=opening;
 $('vocab-next').hidden=opening||vocabSolved.size!==4;$('vocab-fruits').textContent=opening?'← Retour aux desserts':'🍎 Revoir les fruits';
 if(!opening)return;
 $('fruit-choices').replaceChildren();
 for(const id of fruitIds){const button=document.createElement('button');button.type='button';button.className='fruit-choice';button.append(picture(id));const label=document.createElement('span');label.textContent=fruitSpeech[id];button.append(label);button.onclick=()=>sayFrench(fruitSpeech[id],button);$('fruit-choices').append(button);}
}

function addFoodChoices(grid,foods){
 for(const f of foods){
  const b=document.createElement('button');b.className='food-choice';b.type='button';b.dataset.id=f.id;b.dataset.group=f.group;
  b.setAttribute('aria-label',f.phrase);b.setAttribute('aria-pressed','false');
  const img=document.createElement('img');img.src=foodImage(f.id);img.alt='';img.draggable=false;b.append(img);
  b.onclick=()=>pick(f.id);grid.append(b);buttons.set(f.id,b);
 }
}
function buildMenu(){
 buttons.clear();$('menu').replaceChildren();
 for(const [group,title] of [['plat','Le plat'],['dessert','Le dessert'],['boisson','Pour boire']]){
  const section=document.createElement('section');section.className='food-group';section.dataset.group=group;
  const h=document.createElement('h3');h.textContent=title;section.append(h);
  if(group==='plat'&&activityMode==='oral'){
   section.classList.add('oral-main-course');
   for(const [key,label] of [
    ['proteine','Viande, poisson ou œufs (facultatif)'],
    ['feculent','Un féculent'],
    ['legume','Un ou deux légumes']
   ]){
    const subgroup=document.createElement('div');subgroup.className='food-subgroup';subgroup.dataset.group=key;
    const heading=document.createElement('h4');heading.textContent=label;subgroup.append(heading);
    const row=document.createElement('div');row.className='food-grid food-row';
    addFoodChoices(row,[...FOODS,...ORAL_FOODS].filter(f=>f.group===key));
    subgroup.append(row);section.append(subgroup);
   }
  }else{
   if(group==='plat'){
    const legend=document.createElement('div');legend.className='plate-legend';
    for(const [key,text] of [['proteine','1 viande ou poisson'],['feculent','1 féculent'],['legume','1 légume']]){
     const chip=document.createElement('span');chip.className='legend-'+key;chip.textContent=text;legend.append(chip);
    }
    section.append(legend);
   }
   const grid=document.createElement('div');grid.className='food-grid';
   addFoodChoices(grid,FOODS.filter(f=>group==='plat'?['proteine','feculent','legume'].includes(f.group):f.group===group));
   section.append(grid);
  }
  $('menu').append(section);
 }
}
function renderCommand(sentences){
 $('commandText').replaceChildren(...sentences.map(text=>{const span=document.createElement('span');span.textContent=text;return span;}));
 $('command').setAttribute('aria-label','Écouter : '+sentences.join(' '));
}
function selectionComplete(){
 if(activityMode==='oral')return ['feculent','legume','dessert','boisson'].every(group=>Boolean(selection[group]));
 return GROUPS.every(group=>Boolean(selection[group]));
}
function oralDescription(){
 const word=group=>selection[group]?foodById(selection[group]).phrase:'…';
 // Protéine facultative et possibilité de choisir deux légumes.
 const ingredients=[selection.proteine?word('proteine'):null,word('feculent'),word('legume'),selection.legume2?word('legume2'):null].filter(Boolean);
 const plat=ingredients.length>1?ingredients.slice(0,-1).join(', ')+' et '+ingredients.at(-1):ingredients[0];
 return [
  'Bonjour, je voudrais '+plat+'.',
  'Pour le dessert, je voudrais '+word('dessert')+'.',
  'Et pour boire, je voudrais '+word('boisson')+'.'
 ];
}
function renderOralRound(){
 stopAudio();selection={...emptyTray(),legume2:null};locked=false;playing=true;
 $('next').hidden=true;$('verify').hidden=false;$('verify').textContent='Ma commande est prête ✓';
 $('progress').textContent='Et toi ? · Ma commande '+(round+1);
 $('character-title').textContent=round%2?'La fille commande':'Le garçon commande';
 const child=avatar();$('character').src='assets/'+child+'-plateau.webp';
 $('character').alt=child==='garcon'?'Le garçon présente son plateau.':'La fille présente son plateau.';
 $('scene').dataset.avatar=child;
 $('listen-child').setAttribute('aria-label','Écouter ma commande');
 $('stage-hint').textContent='Compose ton plat : un féculent, un ou deux légumes, et des produits animaux si tu veux.';
 renderSelection();message('Choisis un féculent, un ou deux légumes, un dessert et une boisson. La viande, le poisson et les œufs sont facultatifs.');
}
function startOral(){
 activityMode='oral';stopAudio();playing=true;round=0;
 $('discovery').hidden=true;$('home').hidden=true;$('play').hidden=false;
 buildMenu();renderOralRound();
}
function startGame(){activityMode="prepared";stopAudio();$('discovery').hidden=true;menus=newMenus();round=0;playing=true;$('home').hidden=true;$('play').hidden=false;buildMenu();renderRound();}
function renderRound(){
 stopAudio();selection=emptyTray();locked=false;$('next').hidden=true;$('verify').hidden=false;$('verify').disabled=false;$('verify').textContent='Vérifier mon plateau';$('progress').textContent=`Plateau ${round+1} / 10`;$('stage-hint').textContent='🔊 Clique sur l’enfant pour l’écouter.';
 const child=avatar();$('character-title').textContent=child==='garcon'?'Le garçon commande':'La fille commande';$('character').src=`assets/${child}-plateau.webp`;$('character').alt=child==='garcon'?'Le garçon tient son plateau.':'La fille tient son plateau.';$('scene').dataset.avatar=child;
 const sentences=describe(menus[round]);renderCommand(sentences);$('listen-child').setAttribute('aria-label',child==='garcon'?'Écouter la commande du garçon':'Écouter la commande de la fille');
 renderSelection();message('Écoute la commande, puis choisis les cinq éléments du plateau.');
}
function pick(id,fromTray=false){
 if(!playing||locked)return;
 if(activityMode==='oral'&&foodById(id)?.group==='legume'){
  const vegetables=[selection.legume,selection.legume2].filter(Boolean);
  if(vegetables.includes(id))vegetables.splice(vegetables.indexOf(id),1);
  else if(vegetables.length<2)vegetables.push(id);
  else {message('Tu peux choisir deux légumes maximum. Retire un légume pour en changer.');return;}
  selection={...selection,legume:vegetables[0]||null,legume2:vegetables[1]||null};
 }else selection=choose(selection,id);
 renderSelection();
 message(activityMode==='oral'?
  (selectionComplete()?'Ta commande est prête ! Tu peux aussi ajouter un produit animal ou un deuxième légume.':'Continue : choisis un féculent, au moins un légume, un dessert et une boisson.') :
  'Tu peux réécouter la commande avant de vérifier.');
 if(fromTray)buttons.get(id)?.focus({preventScroll:true});
}
function renderSelection(){
 for(const zone of ['plate-foods','dessert-zone','drink-zone'])$(zone).replaceChildren();
 const oral=activityMode==='oral';
 $('plate-foods').classList.toggle('oral-plate',oral);
 $('plate-foods').classList.toggle('without-protein',oral&&!selection.proteine);
 $('plate-foods').classList.toggle('one-vegetable',oral&&!selection.legume2);
 const selected=oral?[...GROUPS,'legume2']:GROUPS;
 for(const group of selected){
  const id=selection[group];if(!id)continue;
  const food=foodById(id),button=document.createElement('button');button.type='button';
  button.className='tray-item';button.dataset.id=id;button.dataset.group=group;
  button.setAttribute('aria-label','Retirer '+food.phrase);button.disabled=locked;
  const img=document.createElement('img');img.src=foodImage(id);img.alt='';button.append(img);
  button.onclick=()=>pick(id,true);
  $(group==='dessert'?'dessert-zone':group==='boisson'?'drink-zone':'plate-foods').append(button);
 }
 const count=Object.values(selection).filter(Boolean).length;
 $('tray-count').textContent=oral?(count+' éléments choisis · 6 maximum'):(count+' / 5 éléments');
 $('clear').disabled=locked||count===0;
 for(const [id,b]of buttons){
  const food=foodById(id);
  const active=oral&&food.group==='legume'?(selection.legume===id||selection.legume2===id):selection[food.group]===id;
  b.setAttribute('aria-pressed',String(active));b.disabled=locked;
 }
 if(oral){renderCommand(oralDescription());$('verify').disabled=locked||!selectionComplete();}
}
function listen(){if(!playing)return;if(activityMode==='oral'){if(!selectionComplete()){message('Complète d’abord ton plateau avant de réécouter ta commande.');return;}sayFrench(oralDescription().join(' '),$('command'));return;}const menu=menus[round];if(menu.feculent==='riz'||synthFoods.has(menu.dessert))sayFrench(describe(menu).join(' '),$('command'));else speech.play(audioKeys(menu,avatar()),$('command'));}
$('discover').onclick=()=>openDiscovery();
$('discover-back').onclick=()=>{stopAudio();$('discovery').hidden=true;$('home').hidden=false;};
$('tab-plats').onclick=()=>{vocabStage='plats1';renderVocabulary();};
$('tab-desserts').onclick=()=>{vocabStage='desserts';renderVocabulary();};
$('vocab-fruits').onclick=showFruitGallery;
$('vocab-next').onclick=()=>{if(vocabStage==='plats1'){vocabStage='plats2';renderVocabulary();}else if(vocabStage==='plats2'){vocabStage='desserts';renderVocabulary();}else startGame();};
$('start').onclick=startGame;$('start-oral').onclick=startOral;$('command').onclick=listen;$('listen-child').onclick=listen;
$('back').onclick=()=>{stopAudio();playing=false;$('play').hidden=true;$('home').hidden=false;};
$('clear').onclick=()=>{if(!locked){selection=activityMode==='oral'?{...emptyTray(),legume2:null}:emptyTray();renderSelection();message('Le plateau est vide. Tu peux recommencer.');}};
$('verify').onclick=()=>{
 if(activityMode==='oral'){
  if(!selectionComplete()){message('Choisis un féculent, au moins un légume, un dessert et une boisson.');return;}
  locked=true;stopAudio();renderSelection();$('verify').hidden=true;$('next').hidden=false;
  $('next').textContent='Nouvelle commande ↻';
  message('Commande prête ! Présente ton plat, ton dessert et ta boisson à ton camarade.',true);
  return;
 }
 if(matches(selection,menus[round])){
  locked=true;stopAudio();renderSelection();$('verify').hidden=true;$('next').hidden=false;
  $('next').textContent=round===9?'Rejouer avec d’autres menus ↻':'Le plateau suivant →';
  message(round===9?'Bravo ! Les dix plateaux sont prêts.':'Bravo ! Le plateau correspond à la commande.',true);
 }else message(Object.values(selection).some(x=>!x)?'Le plateau n’est pas encore complet. Réécoute et ajoute les éléments manquants.':'Pas encore. Réécoute la commande et corrige les aliments du plateau.',false);
};
$('next').onclick=()=>{if(activityMode==='oral'){round++;renderOralRound();return;}if(round===9)startGame();else{round++;renderRound();}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio();});

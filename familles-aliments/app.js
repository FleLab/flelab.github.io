import {FAMILIES,FOODS,itemsInFamily,categoryRounds,basketRounds,intruderRounds} from './data.js?v=4';
const $=id=>document.getElementById(id);
const SCREENS=['home','discovery','play','results'];
const TOTAL=10,START_HEARTS=5,NEEDED=8;
let level='cp',familyIndex=0,examplePage=0,mode='classify';
let rounds=[],currentIndex=0,hearts=START_HEARTS,score=0,roundMistakes=0,roundDone=false,chosen=new Set();
function stopSpeaking(){if('speechSynthesis' in window)window.speechSynthesis.cancel();}
function speak(text){
 if(!('speechSynthesis' in window))return false;
 stopSpeaking();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='fr-FR';utterance.rate=.88;utterance.pitch=1;
 const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('fr'));
 if(voices.length)utterance.voice=voices[0];
 window.speechSynthesis.speak(utterance);return true;
}
function showScreen(id){
 stopSpeaking();for(const screen of SCREENS)$(screen).hidden=screen!==id;
}
function element(tag,className,text){
 const el=document.createElement(tag);if(className)el.className=className;if(text!=null)el.textContent=text;return el;
}
function setLevel(next){
 level=next;for(const button of document.querySelectorAll('[data-level]'))button.setAttribute('aria-pressed',String(button.dataset.level===next));
}
function goHome(){showScreen('home');}
function drawNavigation(){
 const nav=$('family-nav');nav.replaceChildren();
 FAMILIES.forEach((family,index)=>{
  const button=element('button',null);
  button.type='button';button.setAttribute('aria-pressed',String(index===familyIndex));
  button.setAttribute('aria-label',family.label);
  button.append(element('span',null,family.icon),element('small',null,family.short));
  button.onclick=()=>{familyIndex=index;examplePage=0;drawDiscovery();speak(family.label);};
  nav.append(button);
 });
}
function drawDiscovery(){
 const family=FAMILIES[familyIndex],all=itemsInFamily(family.id),start=examplePage*4;
 $('discover-count').textContent=(familyIndex+1)+' / '+FAMILIES.length;
 $('family-title').textContent=family.label;
 $('family-hint').textContent=family.hint;
 $('family-icon').textContent=family.icon;
 $('family-icon').style.background=family.color;
 drawNavigation();
 const grid=$('example-grid');grid.replaceChildren();
 const page=all.slice(start,start+4);
 page.forEach(food=>{
  const button=element('button','example-card');button.type='button';button.setAttribute('aria-label','Écouter : '+food.label);
  const img=element('img');img.src=food.image;img.alt='';
  button.append(img,element('span',null,food.label));
  button.onclick=()=>speak(food.label);
  grid.append(button);
 });
 $('examples-more').hidden=all.length<=4;
 $('examples-more').textContent='Voir d’autres aliments ↻ ('+(examplePage+1)+' / '+Math.ceil(all.length/4)+')';
}
function openDiscover(){
 familyIndex=0;examplePage=0;showScreen('discovery');drawDiscovery();
}
function speakPrompt(){
 if(mode==='intruder')return speak($('question-help').textContent);
 if(mode==='classify'){const food=rounds[currentIndex].food;return speak('Regarde '+food.label+'. Dans quelle famille ranges-tu cet aliment ?');}
 return speak('Trouve les trois aliments de cette famille : '+rounds[currentIndex].family.label+'.');
}
function setFeedback(text,positive=false){$('feedback').textContent=text;$('feedback').style.color=positive?'#47723f':'#796b83';}
function showHearts(){
 $('hearts').textContent='♥'.repeat(hearts)+'♡'.repeat(START_HEARTS-hearts);
 $('hearts').setAttribute('aria-label',hearts+' cœurs restants sur '+START_HEARTS);
}
function startGame(game){
 mode=game;
 const buildRounds={classify:categoryRounds,basket:basketRounds,intruder:intruderRounds}[game];
 rounds=buildRounds(TOTAL);
 currentIndex=0;hearts=START_HEARTS;score=0;showScreen('play');drawRound();
}
function drawRound(){
 if(currentIndex>=TOTAL){finishGame(false);return;}
 roundMistakes=0;roundDone=false;chosen=new Set();showHearts();
 $('game-count').textContent=(currentIndex+1)+' / '+TOTAL;
 $('next-question').hidden=true;
 const isClassify=mode==='classify';
 const isIntruder=mode==='intruder';
 $('intruder-grid').hidden=!isIntruder;
 $('classify').hidden=!isClassify;$('basket').hidden=mode!=='basket';
 if(isIntruder){
  $('game-title').textContent='Trouve l’intrus';
  $('question').textContent='Trouve l’intrus !';
  $('question-help').textContent='Trois aliments sont de la même famille. Clique sur celui d’une autre famille.';
  setFeedback('Observe les quatre images.');
  drawIntruder();
  return;
 }
 $('game-title').textContent=isClassify?'Je trouve la famille':'Je remplis le panier';
 $('question').textContent=isClassify?'À quelle famille appartient cet aliment ?':'Retrouve les 3 aliments de la famille !';
 $('question-help').textContent=isClassify?'Choisis une seule famille.':'Attention : il y a aussi des intrus !';
 setFeedback('Observe bien les images, puis fais ton choix.');
 if(isClassify)drawClassify();else drawBasket();
}
function drawClassify(){
 const round=rounds[currentIndex];
 $('food-image').src=round.food.image;
 $('food-image').alt='Illustration : '+round.food.label;
 $('food-name').textContent=level==='cp'?'':round.food.label;
 const answers=$('answer-grid');answers.replaceChildren();
 round.options.forEach(family=>{
  const wrapper=element('div','answer-cell');
  const b=element('button','answer-option');b.type='button';b.dataset.family=family.id;
  b.style.setProperty('--family-tint',family.color);
  b.append(element('span','emoji',family.icon),element('strong',null,family.label));
  b.onclick=()=>answerFamily(family.id,b);
  const hear=element('button','hear-family','🔊');hear.type='button';hear.setAttribute('aria-label','Écouter : '+family.label);
  hear.onclick=()=>speak(family.label);
  wrapper.append(b,hear);answers.append(wrapper);
 });
}
function answerFamily(id,button){
 if(roundDone)return;
 const round=rounds[currentIndex];
 if(id===round.food.family){
  roundDone=true;if(roundMistakes===0)score++;
  button.classList.add('correct');
  for(const b of $('answer-grid').querySelectorAll('button'))b.disabled=true;
  setFeedback('Bravo ! '+round.food.label+' : '+FAMILIES.find(f=>f.id===id).label+'.',true);
  revealNext();
 }else{
  roundMistakes++;hearts--;button.classList.add('wrong');button.disabled=true;showHearts();
  if(hearts===0){finishGame(true);return;}
  setFeedback('Pas encore. Cherche une autre famille.');
 }
}
function drawBasket(){
 const round=rounds[currentIndex];
 $('basket-icon').textContent=round.family.icon;
 $('basket-title').textContent=round.family.label;
 $('basket-count').textContent='0 / 3 trouvés';
 const grid=$('basket-grid');grid.replaceChildren();
 round.options.forEach(food=>{
  const b=element('button','basket-option');b.type='button';b.dataset.food=food.id;
  b.setAttribute('aria-label',level==='cp'?'Choisir cet aliment':food.label);
  const img=element('img');img.src=food.image;img.alt=level==='cp'?'':food.label;
  b.append(img);b.onclick=()=>answerBasket(food,b);
  grid.append(b);
 });
}
function answerBasket(food,button){
 if(roundDone||chosen.has(food.id))return;
 const round=rounds[currentIndex];
 if(round.good.includes(food.id)){
  chosen.add(food.id);button.classList.add('selected');button.disabled=true;
  $('basket-count').textContent=chosen.size+' / 3 trouvés';
  if(chosen.size===3){
   roundDone=true;if(roundMistakes===0)score++;
   for(const b of $('basket-grid').querySelectorAll('button'))b.disabled=true;
   setFeedback('Bravo ! Tu as trouvé les trois bons aliments.',true);revealNext();
  }else setFeedback('Bien trouvé ! Continue : '+chosen.size+' sur 3.',true);
 }else{
  roundMistakes++;hearts--;button.disabled=true;button.classList.add('wrong');showHearts();
  if(hearts===0){finishGame(true);return;}
  setFeedback('Cet aliment appartient à une autre famille. Cherche encore.');
 }
}
function drawIntruder(){
 const round=rounds[currentIndex],grid=$('intruder-grid');
 grid.replaceChildren();
 round.options.forEach(food=>{
  const button=element('button','basket-option intruder-option');
  button.type='button';
  button.setAttribute('aria-label',food.label);
  const img=element('img');img.src=food.image;img.alt='';
  button.append(img);
  if(level!=='cp')button.append(element('span',null,food.label));
  button.onclick=()=>{
   if(roundDone||button.disabled)return;
   if(food.id===round.intruder.id){
    roundDone=true;if(roundMistakes===0)score++;
    button.classList.add('selected');
    for(const choice of grid.querySelectorAll('button'))choice.disabled=true;
    setFeedback('Bravo ! L’intrus : '+food.label+'. La famille des trois autres : '+round.family.short+'.',true);
    revealNext();
   }else{
    roundMistakes++;hearts--;button.classList.add('wrong');button.disabled=true;showHearts();
    if(hearts===0){roundDone=true;finishGame(true);return;}
    setFeedback('Un cœur en moins. Cet aliment fait partie du groupe de trois. Essaie encore.');
   }
  };
  grid.append(button);
 });
}
function revealNext(){
 $('next-question').hidden=false;
 $('next-question').textContent=currentIndex===TOTAL-1?'Voir mon résultat →':'Question suivante →';
}
function finishGame(noHearts){
 showScreen('results');
 const passed=!noHearts&&score>=NEEDED;
 $('result-emoji').textContent=passed?'🌟':noHearts?'💛':'🌱';
 $('result-title').textContent=passed?'Bravo, défi réussi !':'Tu progresses !';
 $('result-score').textContent=score+' bonne'+(score>1?'s':'')+' réponse'+(score>1?'s':'')+' sur '+TOTAL+'.';
 $('result-comment').textContent=noHearts?'Tu as utilisé tes cinq cœurs. Revois les familles puis réessaie.':passed?'Tu as atteint au moins 80 % de réussite. Félicitations !':'L’objectif est 8 bonnes réponses sur 10. Réessaie ou revois les familles.';
}
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',goHome));
document.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>setLevel(b.dataset.level)));
$('start-discover').onclick=openDiscover;
$('start-classify').onclick=()=>startGame('classify');
$('start-basket').onclick=()=>startGame('basket');
$('start-intruder').onclick=()=>startGame('intruder');
$('discover-next').onclick=()=>{familyIndex=(familyIndex+1)%FAMILIES.length;examplePage=0;drawDiscovery();};
$('examples-more').onclick=()=>{const all=itemsInFamily(FAMILIES[familyIndex].id);examplePage=(examplePage+1)%Math.ceil(all.length/4);drawDiscovery();};
$('discover-play').onclick=()=>startGame('classify');
$('next-question').onclick=()=>{currentIndex++;drawRound();};
$('listen').onclick=()=>{if(!speakPrompt())setFeedback('L’audio n’est pas disponible sur cet appareil. Regarde les images et les mots.');};
$('replay').onclick=()=>startGame(mode);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeaking();});
setLevel('cp');showScreen('home');

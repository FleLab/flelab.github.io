'use strict';

const title = 'La clé de l’atelier du Père Noël';
const content = document.getElementById('content');
const heading = document.getElementById('page-title');
const menuButton = document.getElementById('missions');
const back = document.querySelector('.back');
const completed = new Set();
let closeScreen = () => {};

const missions = [
  ['Les colis numérotés','colis.jpg','3'],
  ['La trousse des lutins','fournitures.jpg','8'],
  ['Le goûter des lutins','gouter.jpg','1'],
  ['La maison des lutins','../la-maison-des-lutins/maison.jpg','6'],
  ['Les animaux cachés','animaux.jpg','4'],
  ['Les mots de Noël','noel.jpg','2']
];
const code = missions.map(mission => mission[2]).join('');

function missionAvailable(index) {
  return index === 0 || completed.has(index - 1);
}

function element(tag, className, label) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (label) node.textContent = label;
  return node;
}

function button(label, className, action) {
  const node = element('button', className, label);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function image(src, alt = '') {
  const img = element('img');
  img.src = src;
  img.alt = alt;
  img.draggable = false;
  return img;
}

function setScreen(label, panel, canReturn = true) {
  closeScreen();
  closeScreen = () => {};
  menuButton.hidden = !canReturn;
  back.hidden = canReturn;
  heading.textContent = label;
  content.replaceChildren(panel);
}

function showHome() {
  const panel = element('div','cover');
  const copy = element('div','cover-copy');
  copy.append(element('p',null,'L’atelier est fermé et le Père Noël a perdu la clé. Aide les lutins à résoudre les épreuves pour ouvrir la porte et préparer les cadeaux !'));
  copy.append(button('Commencer','action',showMenu));
  panel.append(image('accueil.jpg','Le Père Noël et trois lutins s’interrogent devant la porte fermée de l’atelier.'),copy);
  setScreen(title,panel,false);
}

function showMenu(focusNext = false) {
  const panel = element('div','menu');
  const cards = element('div','cards');
  missions.forEach(([name,src,digit],index) => {
    const done = completed.has(index);
    const available = missionAvailable(index);
    const status = done ? 'done' : available ? 'next' : 'locked';
    const card = button(null,'card ' + status,() => openMission(index));
    card.disabled = !available;
    const caption = element('div','card-caption');
    const label = element('span',null,(index+1) + '. ' + name);
    const detail = done ? '✓ Accomplie · Chiffre ' + digit : available ? '▶ À jouer' : 'Verrouillée';
    caption.append(label,element('strong','card-status',detail));
    card.append(image(src),caption);
    cards.append(card);
  });
  const footer = element('div','menu-footer');
  footer.append(element('p',null,completed.size + ' / ' + missions.length + ' missions accomplies'));
  const lock = button('Ouvrir l’atelier','action',showLock);
  lock.disabled = completed.size < missions.length;
  footer.append(lock);
  panel.append(cards,footer);
  setScreen('Les missions',panel,false);
  if (focusNext === true) (cards.querySelector('.next') || lock).focus();
}

function complete(index) {
  const firstCompletion = !completed.has(index);
  completed.add(index);
  const panel = element('div','result');
  panel.append(element('h2',null,'Mission accomplie !'),element('p',null,'Le chiffre de cette mission'),element('p','digit',missions[index][2]));
  if (firstCompletion) {
    const next = missions[index + 1];
    panel.append(element('p','unlock-note',next ? 'Mission débloquée · ' + next[0] : 'Tu peux maintenant ouvrir l’atelier.'));
  }
  panel.append(button('Voir les missions','action',() => showMenu(true)));
  setScreen(missions[index][0],panel);
}

function showLock() {
  const panel = element('div','result');
  const form = element('form','code-form');
  const label = element('label',null,'Entre les six chiffres dans l’ordre des épreuves.');
  label.htmlFor = 'key-code';
  const input = element('input');
  input.id = 'key-code';
  input.inputMode = 'numeric';
  input.maxLength = code.length;
  input.autocomplete = 'off';
  const check = element('button','action','Ouvrir la porte');
  check.type = 'submit';
  const msg = element('p','feedback');
  msg.setAttribute('role','status');
  form.append(label,input,check,msg);
  form.addEventListener('submit',event => {
    event.preventDefault();
    if (input.value.trim() === code) {
      embedGame('L’atelier est ouvert !','../les-boites-cadeaux/?v=paquets-ouverts');
    } else msg.textContent = 'Vérifie les chiffres dans l’ordre des épreuves.';
  });
  panel.append(form);
  setScreen('La porte de l’atelier',panel);
}

function instructionPanel() {
  const box = element('div','instructions');
  const prompt = element('p','prompt');
  const progress = element('p','progress');
  const feedback = element('p','feedback');
  prompt.setAttribute('aria-live','polite');
  feedback.setAttribute('role','status');
  box.append(prompt,progress,feedback);
  return {box,prompt,progress,feedback};
}

function hotspot(hit, width, height, activate) {
  const target = button(null,'hotspot',activate);
  const [x1,y1,x2,y2] = hit.rect;
  target.style.setProperty('--x',((x1+x2)/2/width*100) + '%');
  target.style.setProperty('--y',((y1+y2)/2/height*100) + '%');
  target.style.setProperty('--w',((x2-x1)/width*100) + '%');
  target.style.setProperty('--h',((y2-y1)/height*100) + '%');
  target.setAttribute('aria-label',hit.name);
  if (hit.number) {
    target.style.setProperty('--label',((hit.labelY-y1)/(y2-y1)*100) + '%');
    target.append(element('span',null,String(hit.number)));
  }
  return target;
}

function seek(index, scenes) {
  const panel = element('div','scene-screen');
  const stage = element('div','plateau');
  const board = element('div','image-board');
  const instruction = instructionPanel();
  stage.append(board);
  panel.append(stage,instruction.box);
  setScreen(missions[index][0],panel);
  const total = scenes.reduce((sum,scene) => sum + scene.steps.length,0);
  let sceneIndex = 0;
  let step = 0;
  let answered = 0;

  for (const scene of scenes.slice(1)) {
    const preload = new Image();
    preload.src = scene.src;
  }

  function update() {
    instruction.prompt.textContent = scenes[sceneIndex].steps[step][1];
    instruction.progress.textContent = (answered + 1) + ' / ' + total;
    instruction.feedback.textContent = '';
  }

  function draw() {
    const {src,width,height,targets,steps} = scenes[sceneIndex];
    board.style.setProperty('--ratio',width/height);
    board.replaceChildren(image(src));
    for (const hit of targets) {
      const target = hotspot(hit,width,height,() => {
        for (const other of board.querySelectorAll('.wrong')) other.classList.remove('wrong');
        if (hit.id !== steps[step][0]) {
          target.classList.add('wrong');
          instruction.feedback.textContent = 'Essaie encore. Observe bien l’image.';
          return;
        }
        answered += 1;
        step += 1;
        if (answered === total) complete(index);
        else if (step === steps.length) {
          sceneIndex += 1;
          step = 0;
          draw();
        } else update();
      });
      board.append(target);
    }
    update();
  }

  draw();
}

const parcelRects = [
  [148,105,366,196,170],[410,10,522,195,136],[570,22,906,196,153],[942,19,1102,195,141],[1140,102,1359,195,170],[1387,25,1550,195,139],
  [155,220,273,383,331],[315,251,603,382,344],[643,221,829,383,333],[863,293,1060,383,357],[1094,239,1350,383,346],[1394,230,1549,383,330],
  [133,437,405,569,530],[449,407,603,568,514],[641,474,858,569,544],[892,404,1007,569,511],[1050,434,1334,569,530],[1372,406,1548,567,514],
  [161,586,325,741,685],[365,645,561,739,713],[592,603,863,741,698],[909,597,1079,741,689],[1135,585,1253,740,684],[1294,611,1547,741,702],
  [145,819,356,918,888],[398,759,567,917,862],[637,757,748,917,857],[798,775,1088,919,872],[1131,770,1317,918,870],[1349,815,1547,917,887]
];
const parcelNumbers = [9,67,24,17,31,60,11,54,43,70,27,38,50,22,69,49,34,15,58,35,20,63,47,13,45,57,73,26,52,18];
const parcelTargets = parcelRects.map((coords,i) => ({
  id:parcelNumbers[i],name:'Colis numéro ' + parcelNumbers[i],number:parcelNumbers[i],rect:coords.slice(0,4),labelY:coords[4]
}));
const parcelSteps = [
  [17,'dix-sept'],[31,'trente et un'],[9,'neuf'],[54,'cinquante-quatre'],[22,'vingt-deux'],
  [60,'soixante'],[47,'quarante-sept'],[57,'cinquante-sept'],[69,'soixante-neuf'],[73,'soixante-treize']
].map(([number,name]) => [number,'Trouve le colis numéro ' + name + '.']);

const schoolNames = [
  'un crayon à papier','une gomme','une règle','des ciseaux',
  'une colle','un stylo','un taille-crayon','un crayon bleu'
];
const schoolOrders = [[0,1,2,3,4],[5,1,6,7,2],[0,5,3,4,7]];
const foodNames = [
  'une pomme','une banane','des biscuits','un croissant','un yaourt','du jus d’orange',
  'du pain','du fromage','du poisson','des pâtes','des brocolis','de l’eau',
  'du poulet','du riz','des carottes','une poire','du gâteau au chocolat','du lait'
];
const foodOrders = Array.from({length:3},(_,row) => Array.from({length:6},(_,col) => row*6+col));
const colors = ['bleu','vert','rouge'];

function sprite(item, food, className = '') {
  const art = element('span','art ' + className);
  const columns = food ? 6 : 4;
  const rows = 3;
  art.style.setProperty('--sheet','url(' + (food ? 'gouter.jpg' : 'fournitures-detourees.png') + ')');
  art.style.setProperty('--size',(columns*100) + '% ' + (rows*100) + '%');
  art.style.setProperty('--pos',((item%columns)/(columns-1)*100) + '% ' + (Math.floor(item/columns)/(rows-1)*100) + '%');
  art.style.setProperty('--art-ratio',food ? '.75' : '1');
  art.setAttribute('aria-hidden','true');
  return art;
}

function shuffled(values) {
  const copy = values.slice();
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

function sorting(index, food) {
  const names = food ? foodNames : schoolNames;
  const orders = food ? foodOrders : schoolOrders;
  const used = orders.map(() => new Set());
  const expected = food ? 18 : 15;
  const panel = element('div','sort-screen');
  const scene = element('div','sort-scene');
  const containers = element('div','containers');
  const bank = element('div',food ? 'reserve food' : 'reserve');
  const pool = shuffled(orders.flat());
  const instruction = instructionPanel();
  scene.append(element('div','elf-picture'),containers);
  panel.append(scene,instruction.box,bank);
  setScreen(missions[index][0],panel);
  let round = 0;
  let selected = null;
  let dragging = null;
  const advice = food ? 'Lis la commande du lutin. Sélectionne un aliment et touche son plateau, ou fais-le glisser.' :
    'Lis les listes. Sélectionne une fourniture et touche la bonne trousse, ou fais-la glisser.';
  instruction.prompt.textContent = advice;

  function update() {
    instruction.progress.textContent = used.reduce((sum,items) => sum + items.size,0) + ' / ' + expected;
  }

  function choose(card) {
    selected?.classList.remove('selected');
    selected?.setAttribute('aria-pressed','false');
    selected = card;
    selected?.classList.add('selected');
    selected?.setAttribute('aria-pressed','true');
    instruction.feedback.textContent = selected ? (food ? 'Touche le plateau.' : 'Touche la bonne trousse.') : '';
  }

  function place(target) {
    if (!selected) {
      instruction.feedback.textContent = 'Sélectionne d’abord une image en bas.';
      return;
    }
    const item = Number(selected.dataset.item);
    const order = Number(target.dataset.order);
    for (const dropZone of containers.children) dropZone.classList.remove('wrong');
    if (!orders[order].includes(item) || used[order].has(item)) {
      choose(null);
      target.classList.add('wrong');
      instruction.feedback.textContent = 'Essaie encore. Relis la liste du lutin.';
      return;
    }
    used[order].add(item);
    selected.classList.add('used');
    selected.disabled = true;
    choose(null);
    target.querySelector('[data-word="' + item + '"]').classList.add('ok');
    target.querySelector('.tray').append(sprite(item,food));
    update();
    instruction.feedback.textContent = 'Bien joué !';

    if (food && used[round].size === 6 && round<2) {
      const next = button('Servir le lutin suivant','action',() => {
        round++;
        draw();
      });
      next.style.gridColumn = '1 / -1';
      bank.replaceChildren(next);
      instruction.feedback.textContent = 'Le plateau est prêt !';
      return;
    }
    if (used.every((items,i) => items.size === orders[i].length)) complete(index);
  }

  function hitAt(event) {
    return document.elementFromPoint(event.clientX,event.clientY)?.closest('.container') ?? null;
  }

  function clearDrag(event, cancelled) {
    if (dragging?.pointer !== event.pointerId) return;
    const {card,ghost,over,pointer} = dragging;
    const target = !cancelled && ghost ? hitAt(event) : null;
    dragging = null;
    ghost?.remove();
    over?.classList.remove('over');
    card.classList.remove('drag-source');
    if (card.hasPointerCapture(pointer)) card.releasePointerCapture(pointer);
    if (target) place(target);
    else if (ghost) choose(null);
  }

  function bindDrag(card,item) {
    card.addEventListener('pointerdown',event => {
      if (!event.isPrimary || event.button !== 0 || dragging) return;
      delete card.dataset.dragged;
      dragging = {card,pointer:event.pointerId,x:event.clientX,y:event.clientY,ghost:null,over:null};
      card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('pointermove',event => {
      if (dragging?.pointer !== event.pointerId) return;
      if (!dragging.ghost) {
        if (Math.hypot(event.clientX-dragging.x,event.clientY-dragging.y)<8) return;
        card.dataset.dragged = 'true';
        choose(card);
        const ghost = sprite(item,food,'ghost');
        ghost.style.height = card.getBoundingClientRect().height + 'px';
        dragging.ghost = ghost;
        document.body.append(ghost);
        card.classList.add('drag-source');
      }
      dragging.ghost.style.left = event.clientX + 'px';
      dragging.ghost.style.top = event.clientY + 'px';
      const target = hitAt(event);
      if (target !== dragging.over) {
        dragging.over?.classList.remove('over');
        target?.classList.add('over');
        dragging.over = target;
      }
    });
    card.addEventListener('pointerup',event => clearDrag(event,false));
    card.addEventListener('pointercancel',event => clearDrag(event,true));
    card.addEventListener('lostpointercapture',event => clearDrag(event,true));
  }

  function draw() {
    containers.replaceChildren();
    bank.replaceChildren();
    instruction.feedback.textContent = '';
    const current = food ? [round] : [0,1,2];
    for (const i of current) {
      let destination;
      destination = button(null,'container' + (food ? ' single' : ''),() => place(destination));
      destination.dataset.order = i;
      const title = element('strong',null,(food ? 'Le plateau du lutin ' : 'La trousse du lutin ') + colors[i]);
      if (food) destination.style.gridColumn = String(i + 1);
      const list = element('span','list');
      for (const item of orders[i]) {
        const word = element('span',null,names[item]);
        word.dataset.word = item;
        list.append(word);
      }
      const packet = element('span',food ? 'packet meal' : 'packet pencil-case');
      const design = food ? 11 : i + 8;
      packet.append(sprite(design,false,'case'),element('span','tray'));
      if (!food) packet.append(sprite(design,false,'case front'));
      destination.append(title,list,packet);
      containers.append(destination);
    }

    const available = food ? pool.filter(item => !used.some(items => items.has(item))) : pool;
    for (const item of available) {
      let card;
      card = button(null,'token',event => {
        if (!card.dataset.dragged || event.detail === 0) choose(selected === card ? null : card);
      });
      card.setAttribute('aria-label',names[item]);
      card.setAttribute('aria-pressed','false');
      card.dataset.item = item;
      card.append(sprite(item,food));
      bindDrag(card,item);
      bank.append(card);
    }
    update();
  }

  draw();
}

function embedGame(label, src, mission = null) {
  const panel = element('div','embedded-game');
  const frame = element('iframe');
  frame.title = label;
  frame.src = src;
  frame.allow = 'fullscreen';
  frame.allowFullscreen = true;
  panel.append(frame);
  setScreen(label,panel);
  if (mission === null) return;
  let observer = null;
  closeScreen = () => observer?.disconnect();
  frame.addEventListener('load',() => {
    const progress = frame.contentDocument?.getElementById('progress');
    if (!progress) return;
    observer = new MutationObserver(() => {
      if (progress.textContent.startsWith('6 / 6')) {
        observer.disconnect();
        panel.append(button('Voir le chiffre','action',() => complete(mission)));
      }
    });
    observer.observe(progress,{childList:true,characterData:true,subtree:true});
  });
}

const animalNames = ['Le chat','Le chien','Le lapin','L’oiseau'];
const animalScenes = [
  {
    src:'animaux.jpg',width:1200,height:675,
    positions:[[12,203,246,351],[309,381,583,533],[818,242,928,394],[1018,199,1134,305]],
    steps:[[1,'sous la table'],[2,'derrière la chaise']]
  },
  {
    src:'animaux-chambre.jpg',width:1672,height:941,
    positions:[[169,310,474,489],[1236,565,1520,752],[810,310,1008,507],[53,711,268,886]],
    steps:[[0,'sur le lit'],[2,'dans le coffre'],[1,'sous la chaise'],[3,'devant le lit']]
  },
  {
    src:'animaux-salon.jpg',width:1672,height:941,
    positions:[[211,444,424,741],[871,490,1172,864],[1405,326,1575,507],[807,304,964,464]],
    steps:[[0,'entre les deux chaises'],[3,'sur la table'],[2,'derrière le coffre'],[1,'devant la table']]
  }
].map(({positions,steps,...scene}) => ({
  ...scene,
  targets:positions.map((rect,id) => ({id,name:animalNames[id],rect})),
  steps:steps.map(([id,location]) => [id,'Quel animal est ' + location + ' ?'])
}));

const christmas = [
  {id:'hotte',name:'La hotte',rect:[8,228,119,366]},
  {id:'traineau',name:'Le traîneau',rect:[132,239,338,362]},
  {id:'rennes',name:'Les rennes',rect:[364,214,538,353]},
  {id:'sapin',name:'Le sapin',rect:[551,132,720,361]},
  {id:'etoile',name:'L’étoile',rect:[611,93,672,137]}
];

function openMission(index) {
  if (!missionAvailable(index)) return;
  switch (index) {
    case 0: seek(0,[{src:'colis.jpg',width:1672,height:941,targets:parcelTargets,steps:parcelSteps}]); break;
    case 1: sorting(1,false); break;
    case 2: sorting(2,true); break;
    case 3: embedGame(missions[3][0],'../la-maison-des-lutins/?v=maison',3); break;
    case 4: seek(4,animalScenes); break;
    case 5: seek(5,[{src:'noel.jpg',width:720,height:405,targets:christmas,steps:[
      ['hotte','Dans quoi le Père Noël met-il les cadeaux ?'],
      ['rennes','Quels animaux tirent le traîneau ?'],
      ['traineau','Trouve le traîneau du Père Noël.'],
      ['etoile','Trouve l’étoile en haut du sapin.']
    ]}]); break;
  }
}

menuButton.addEventListener('click',showMenu);
showHome();

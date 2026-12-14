import { columns, rows, illustrations } from './illustrations.js';
import { descriptionArt } from './descriptions.js?v=oral';
import { discovery, makeDeck, themes } from './questions.js?v=oral';

const route = [
  [7,91], [13,92], [20,91], [25,84], [21,75], [17,67], [23,60],
  [29,63], [35,69], [41,66], [46,59], [51,53], [56,54], [59,61], [57,70],
  [54,80], [59,87], [65,90], [72,91], [78,90], [84,86], [88,75],
  [93,68], [87,62], [89,54], [94,48], [92,40], [86,41], [81,36], [85,27], [89,17]
];
const summit = route.length - 1;
const colors = ['#bb2939','#743c9b','#26834a','#be3c7a','#836000','#2069b3','#a84921','#18747b'];
const $ = id => document.getElementById(id);
const panel = $('turn-panel');
const boardTokens = $('pawns');
const roster = $('players');
let game = null;
let reviewing = 0;
let discoveryIndex = 0;
let utterance;
let drag = null;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function placeAt(element, [x,y]) {
  element.style.left = x + '%';
  element.style.top = y + '%';
}

function pawn(index) {
  const icon = node('span','pawn');
  icon.style.setProperty('--tint',colors[index]);
  icon.style.setProperty('--face',(index * 100 / 7) + '%');
  icon.setAttribute('aria-hidden','true');
  return icon;
}

function prepareBoard() {
  for (const kind of ['edge','inner']) {
    const line = document.createElementNS('http://www.w3.org/2000/svg','polyline');
    line.setAttribute('class','trail-' + kind);
    line.setAttribute('points',route.map(([x,y]) => `${x*10},${y*5}`).join(' '));
    $('trail').append(line);
  }
  route.forEach((point,index) => {
    const className = 'marker' + (index === 0 ? ' start' : index === summit ? ' end' : '');
    const marker = node(index ? 'button' : 'span',className,index ? String(index) : 'Départ');
    if (index) {
      marker.type = 'button';
      marker.disabled = true;
      marker.dataset.case = index;
      marker.setAttribute('aria-label',index === summit ? 'Case 30, sommet' : 'Case ' + index);
      marker.addEventListener('click',() => movePawn(index));
    }
    placeAt(marker,point);
    $('board-markers').append(marker);
  });
}

function playerLabel(index) {
  return 'Joueur ' + (index + 1);
}

function updatePawns() {
  const positions = game?.positions ?? [];
  const occupied = new Map();
  positions.forEach((position,index) => {
    if (!occupied.has(position)) occupied.set(position,[]);
    occupied.get(position).push(index);
  });
  positions.forEach((position,index) => {
    const group = occupied.get(position);
    const member = group.indexOf(index);
    const columns = Math.min(group.length,4);
    const row = Math.floor(member / columns);
    const rowCount = Math.min(columns,group.length - row * columns);
    const token = boardTokens.children[index];
    token.style.setProperty('--dx',(member % columns - (rowCount - 1) / 2) * 1.05);
    token.style.setProperty('--dy',position === 0 ? -1.55 - row * 1.05 : -.92 - row * 1.05);
    placeAt(token,route[position]);
    token.classList.toggle('current',index === game.turn);
    token.dataset.position = position;
    const chip = roster.children[index];
    chip.classList.toggle('active',index === game.turn);
    chip.lastChild.textContent = `${index + 1} · ${position || 'Départ'}`;
    chip.setAttribute('aria-label',`${playerLabel(index)}, ${position ? 'case ' + position : 'départ'}`);
  });
}

function fitBoard() {
  if ($('play').hidden) return;
  const board = $('board');
  const content = $('play').getBoundingClientRect();
  const otherHeight = content.bottom + window.scrollY - board.getBoundingClientRect().height;
  const availableHeight = document.documentElement.clientHeight - otherHeight - 6;
  board.style.setProperty('--fit-board-width', Math.max(190,Math.floor(availableHeight * 2)) + 'px');
}

function updateMoveChoices() {
  const position = game?.positions[game.turn];
  const moving = game?.phase === 'move';
  boardTokens.querySelector('.draggable')?.classList.remove('draggable');
  if (moving) boardTokens.children[game.turn].classList.add('draggable');
  for (const marker of $('board-markers').querySelectorAll('button')) {
    const distance = Number(marker.dataset.case) - position;
    marker.disabled = !moving || distance < 1 || distance > 6;
  }
}

function caseUnderPointer(event) {
  return document.elementFromPoint(event.clientX,event.clientY)?.closest('#board-markers button:enabled');
}

function startDrag(event) {
  const token = event.target.closest('.pawn.draggable');
  if (!token || drag || !event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  drag = { token, pointer:event.pointerId, target:null };
  token.setPointerCapture(event.pointerId);
  token.classList.add('dragging');
  continueDrag(event);
}

function continueDrag(event) {
  if (drag?.pointer !== event.pointerId) return;
  const board = $('board').getBoundingClientRect();
  const bounded = (value, length) => Math.max(0,Math.min(100,100 * value / length));
  placeAt(drag.token,[bounded(event.clientX - board.left,board.width),bounded(event.clientY - board.top,board.height)]);
  const target = caseUnderPointer(event);
  if (target !== drag.target) {
    drag.target?.classList.remove('drop-target');
    target?.classList.add('drop-target');
    drag.target = target;
  }
}

function endDrag(event) {
  if (drag?.pointer !== event.pointerId) return;
  const target = event.type === 'pointerup' ? caseUnderPointer(event) : null;
  drag.target?.classList.remove('drop-target');
  drag.token.classList.remove('dragging');
  drag = null;
  if (target) movePawn(Number(target.dataset.case));
  updatePawns();
}

function visualFor(card) {
  if (card.symbol) return node('div','symbol',card.symbol);
  if (!card.picture) return null;
  const description = descriptionArt.illustrations[card.picture];
  const index = description ?? illustrations[card.picture];
  const cols = description === undefined ? columns : descriptionArt.columns;
  const lines = description === undefined ? rows : descriptionArt.rows;
  const image = node('div',description === undefined ? 'art-card' : 'art-card description-art');
  image.style.backgroundSize = `${cols * 100}% ${lines * 100}%`;
  image.style.backgroundPosition = `${(index % cols) * 100 / (cols - 1)}% ${Math.floor(index / cols) * 100 / (lines - 1)}%`;
  image.setAttribute('aria-hidden','true');
  return image;
}

function stopSpeech() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

function say(text) {
  if (!('speechSynthesis' in window)) return;
  stopSpeech();
  utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'fr-FR';
  utterance.rate = .9;
  const voices = speechSynthesis.getVoices();
  utterance.voice = voices.find(voice => voice.lang.toLowerCase() === 'fr-fr')
    ?? voices.find(voice => voice.lang.startsWith('fr')) ?? null;
  speechSynthesis.speak(utterance);
}

function displayDiscovery() {
  const cards = discovery[reviewing];
  const card = cards[discoveryIndex];
  const visual = visualFor(card);
  const listen = node('button','subtle','🔊 Écouter');
  listen.type = 'button';
  listen.addEventListener('click',() => say(card.answer));
  const contents = [node('strong','',card.answer),listen];
  if (visual) contents.unshift(visual);
  $('discovery-card').replaceChildren(...contents);
  $('card-counter').textContent = `${discoveryIndex + 1} / ${cards.length}`;
}

function changeCard(step) {
  stopSpeech();
  const total = discovery[reviewing].length;
  discoveryIndex = (discoveryIndex + step + total) % total;
  displayDiscovery();
}

function setTab(showDiscovery) {
  stopSpeech();
  $('discover-tab').setAttribute('aria-pressed',String(showDiscovery));
  $('play-tab').setAttribute('aria-pressed',String(!showDiscovery));
  $('play').hidden = showDiscovery;
  $('discover').hidden = !showDiscovery;
  if (showDiscovery) displayDiscovery();
}

function start(count) {
  game = { deck:makeDeck(), positions:Array(count).fill(0), turn:0, phase:'roll', question:null };
  boardTokens.replaceChildren();
  roster.replaceChildren();
  game.positions.forEach((_,index) => {
    boardTokens.append(pawn(index));
    const item = node('li');
    item.append(pawn(index),node('span'));
    roster.append(item);
  });
  $('setup').hidden = true;
  roster.hidden = false;
  panel.hidden = false;
  beginTurn();
}

function beginTurn() {
  game.phase = 'roll';
  game.question = null;
  game.rollValue = null;
  $('dice').disabled = false;
  $('dice').setAttribute('aria-label','Lancer le dé');
  $('dice-face').dataset.value = '5';
  $('dice-label').textContent = 'Lancer le dé';
  $('dice-result').textContent = '';
  const number = game.positions[game.turn];
  $('who').replaceChildren(pawn(game.turn),node('span','',`Au tour du joueur ${game.turn + 1}`));
  $('who').lastChild.title = number ? 'Case ' + number : 'Départ';
  $('finish').hidden = true;
  $('question-area').hidden = true;
  updatePawns();
  $('dice').focus({preventScroll:true});
}

function revealAnswer() {
  $('answer').hidden = false;
  $('show-answer').setAttribute('aria-expanded','true');
}

function finish(message) {
  game.phase = 'finished';
  updateMoveChoices();
  $('question-area').hidden = true;
  $('finish').textContent = message;
  $('finish').hidden = false;
  $('reset').focus({preventScroll:true});
}

async function rollDice() {
  if (game?.phase !== 'roll') return;
  const turn = game;
  const question = game.deck.shift();
  if (!question) {
    finish('Toutes les questions ont été jouées. Lance une nouvelle partie pour rejouer.');
    return;
  }
  game.phase = 'rolling';
  $('dice').disabled = true;
  const face = $('dice-face');
  const value = 1 + Math.floor(Math.random() * 6);
  $('dice-label').textContent = 'Dé en cours…';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let side = Number(face.dataset.value);
    const cycle = window.setInterval(() => {
      if (game !== turn) return;
      side = side % 6 + 1;
      face.dataset.value = side;
    },85);
    try {
      await face.animate([
        { transform:'perspective(120px) rotateX(0turn) rotateZ(0turn)' },
        { transform:'perspective(120px) rotateX(1.5turn) rotateZ(1turn) translateY(-4px)' },
        { transform:'perspective(120px) rotateX(3turn) rotateZ(2turn)' }
      ],{ duration:880,easing:'cubic-bezier(.22,.55,.32,1)' }).finished;
    } finally {
      window.clearInterval(cycle);
    }
  }
  if (game !== turn) return;
  game.rollValue = value;
  const label = 'Dé : ' + value;
  face.dataset.value = value;
  $('dice-label').textContent = label;
  $('dice').setAttribute('aria-label',label);
  $('dice-result').textContent = label;
  game.question = question;
  game.phase = 'answer';
  $('question-area').hidden = false;
  $('question').textContent = question.prompt;
  $('question-theme').textContent = themes[question.theme];
  const visual = visualFor(question);
  $('visual').replaceChildren(...(visual ? [visual] : []));
  $('answer').textContent = `Exemple de réponse · ${question.answer}`;
  $('answer').hidden = true;
  $('show-answer').hidden = false;
  $('show-answer').setAttribute('aria-expanded','false');
  $('judge').hidden = false;
  $('move-instruction').hidden = true;
  $('next-turn').hidden = true;
  $('question').focus({preventScroll:true});
}

function judge(correct) {
  if (game?.phase !== 'answer') return;
  revealAnswer();
  $('judge').hidden = true;
  $('show-answer').hidden = true;
  if (correct) {
    game.phase = 'move';
    updateMoveChoices();
    $('move-instruction').textContent = game.positions[game.turn] + 6 >= summit
      ? 'Compte les cases. Si tu atteins ou dépasses le sommet, fais glisser ton pion sur la case 30.'
      : 'Compte les cases, puis fais glisser ton pion jusqu’à sa case d’arrivée.';
    $('move-instruction').hidden = false;
    $('board-markers').querySelector('button:not(:disabled)').focus({preventScroll:true});
    return;
  }
  const { turn, positions } = game;
  $('who').lastChild.textContent = `Le joueur ${turn + 1} reste ${positions[turn] ? 'case ' + positions[turn] : 'au départ'}.`;
  showNextTurn();
}

function movePawn(destination) {
  if (game?.phase !== 'move') return;
  const { turn, positions } = game;
  const distance = destination - positions[turn];
  if (distance < 1 || distance > 6) return;
  if (game.rollValue && destination !== Math.min(summit,positions[turn] + game.rollValue)) {
    $('move-instruction').textContent = `Le dé indique ${game.rollValue}. Recompte les cases à partir de ton pion.`;
    return;
  }
  positions[turn] = destination;
  updatePawns();
  if (destination === summit) {
    finish(`🏁 Le joueur ${turn + 1} est arrivé au sommet !`);
    return;
  }
  $('who').lastChild.textContent = `Le joueur ${turn + 1} avance à la case ${destination}.`;
  $('who').lastChild.title = 'Case ' + destination;
  showNextTurn();
}

function showNextTurn() {
  game.phase = 'feedback';
  updateMoveChoices();
  $('move-instruction').hidden = true;
  $('next-turn').hidden = false;
  $('next-turn').focus({preventScroll:true});
}

function reset() {
  if (game.phase !== 'finished' && !window.confirm('Recommencer la partie ?')) return;
  stopSpeech();
  game = null;
  drag?.target?.classList.remove('drop-target');
  drag = null;
  $('dice').disabled = true;
  $('dice').setAttribute('aria-label','Lancer le dé');
  $('dice-label').textContent = 'Lancer le dé';
  $('dice-face').dataset.value = '5';
  $('dice-result').textContent = '';
  updateMoveChoices();
  boardTokens.replaceChildren();
  roster.hidden = true;
  panel.hidden = true;
  $('setup').hidden = false;
  $('count').focus({preventScroll:true});
}

prepareBoard();
const layout = new ResizeObserver(fitBoard);
for (const element of [document.querySelector('header'),document.querySelector('.tabs'),$('setup'),panel,roster]) {
  layout.observe(element);
}
window.addEventListener('resize',fitBoard);
themes.forEach((name,index) => {
  const option = node('option','',name);
  option.value = index;
  $('theme').append(option);
});
$('discover-tab').addEventListener('click',() => setTab(true));
$('play-tab').addEventListener('click',() => setTab(false));
$('theme').addEventListener('change',event => {
  stopSpeech();
  reviewing = Number(event.target.value);
  discoveryIndex = 0;
  displayDiscovery();
});
$('prev-card').addEventListener('click',() => changeCard(-1));
$('next-card').addEventListener('click',() => changeCard(1));
$('setup').addEventListener('submit',event => {
  event.preventDefault();
  start(Number($('count').value));
});
$('dice').addEventListener('click',rollDice);
boardTokens.addEventListener('pointerdown',startDrag);
boardTokens.addEventListener('pointermove',continueDrag);
for (const event of ['pointerup','pointercancel','lostpointercapture']) {
  boardTokens.addEventListener(event,endDrag);
}
$('read-question').addEventListener('click',() => say(game.question.prompt));
$('show-answer').addEventListener('click',() => {
  if ($('answer').hidden) revealAnswer();
  else {
    $('answer').hidden = true;
    $('show-answer').setAttribute('aria-expanded','false');
  }
});
$('wrong').addEventListener('click',() => judge(false));
$('right').addEventListener('click',() => judge(true));
$('next-turn').addEventListener('click',() => {
  if (game.phase !== 'feedback') return;
  stopSpeech();
  game.turn = (game.turn + 1) % game.positions.length;
  beginTurn();
});
$('reset').addEventListener('click',reset);

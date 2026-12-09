const byId = id => document.getElementById(id);
const characters = [
  { name: 'Léo', id: 'leo' },
  { name: 'Lina', id: 'lina' }
];
const cantineAssets = '../cantine-menus/assets/';
const imagePath = id => foods[id].image || cantineAssets + id + '.webp';
const scenePath = (meal, character) => 'assets/' + meal.scene + '-' + character.id + '.jpg';

function element(tag, className, label) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (label) node.textContent = label;
  if (tag === 'button') node.type = 'button';
  return node;
}

function picture(src, alt = '') {
  const img = element('img');
  img.src = src;
  img.alt = alt;
  return img;
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'fr-FR';
  speech.rate = 0.87;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
}

function shuffled(values) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function foodList(ids) {
  const labels = ids.map(id => foods[id].name);
  return labels.length === 1 ? labels[0] : labels.join(' et ');
}

function buildDiscovery() {
  for (const meal of meals) {
    const button = element('button', 'moment');
    const meta = element('span', 'moment-caption');
    meta.append(element('strong', '', meal.moment), element('span', '', meal.name + ' 🔊'));
    button.append(picture('assets/' + meal.scene + '.jpg'), meta);
    button.addEventListener('click', () => speak(meal.timePhrase));
    byId('moments').append(button);
  }

  for (const [id, label] of [
    ['cereales', 'Les céréales'],
    ['tartines', 'Les tartines à la confiture'],
    ['biscuits', 'Les biscuits'],
    ['croissant', 'Le croissant']
  ]) {
    const button = element('button', 'vocab');
    button.append(picture(imagePath(id)), element('span', '', label + ' 🔊'));
    button.addEventListener('click', () => speak(label));
    byId('vocabulary').append(button);
  }
}

let rounds = [];
let turn = 0;
let firstTry = 0;
let missed = false;
let locked = false;
let selected = [];
let command = [];
let optionButtons = [];

function newGame() {
  const orderPairs = meals.map(meal => shuffled(meal.orders).slice(0, 2));
  rounds = [0, 1].flatMap(cycle => {
    const indices = cycle === 0 ? [0, 1, 2, 3] : [1, 2, 3, 0];
    return indices.map(index => ({ meal: meals[index], wanted: orderPairs[index][cycle] }));
  });
  turn = 0;
  firstTry = 0;
  byId('round').hidden = false;
  byId('results').hidden = true;
  showRound();
}

function showPanel(panel) {
  const playing = panel === 'play';
  byId('discover').hidden = playing;
  byId('play').hidden = !playing;
  byId('start-play').setAttribute('aria-pressed', playing);
  byId('start-discover').setAttribute('aria-pressed', !playing);
  if (playing && rounds.length === 0) newGame();
}

function showRound() {
  const { meal, wanted } = rounds[turn];
  const character = characters[turn % characters.length];
  missed = false;
  locked = false;
  selected = wanted.map(() => []);
  optionButtons = [];
  byId('meal-title').textContent = meal.moment + ' · ' + meal.name;
  byId('progress').textContent = (turn + 1) + ' / ' + rounds.length;
  const scene = byId('scene');
  const illustration = byId('table-scene');
  illustration.src = scenePath(meal, character);
  illustration.alt = character.name + ' à table ' + meal.room;
  const hasTray = meal.scene === 'cantine';
  scene.dataset.room = meal.scene;
  scene.dataset.child = character.id;
  scene.classList.toggle('with-tray', hasTray);
  const nextRound = rounds[turn + 1];
  if (nextRound) new Image().src = scenePath(nextRound.meal, characters[(turn + 1) % characters.length]);
  const setting = byId('setting');
  setting.classList.toggle('complete-menu', wanted.length === 4);
  setting.setAttribute('aria-label', hasTray ? 'Plateau de ' + character.name : 'Couvert de ' + character.name);
  byId('speaker').textContent = character.name + ' dit…';
  byId('feedback').textContent = '';
  byId('check').hidden = false;
  byId('next').hidden = true;
  byId('next').textContent = turn === rounds.length - 1 ? 'Voir mon résultat →' : 'Repas suivant →';

  const starts = wanted.length === 4
    ? ['En entrée, je voudrais ', 'Comme plat, je voudrais ', 'En dessert, je voudrais ', 'À boire, je voudrais ']
    : ['Je voudrais ', 'À boire, je voudrais '];
  command = wanted.map((ids, index) => starts[index] + foodList(ids) + '.');

  byId('lines').replaceChildren(...command.map(line => {
    const item = element('li');
    const button = element('button', 'line', line);
    button.addEventListener('click', () => speak(line));
    item.append(button);
    return item;
  }));

  byId('choices').replaceChildren(...meal.groups.map(([name, ids], index) => {
    const section = element('section', 'category');
    const choices = element('div', 'options');
    const label = element('h3', '', name);
    label.id = 'category-' + index;
    section.setAttribute('aria-labelledby', label.id);
    choices.style.setProperty('--columns', ids.length);
    choices.append(...shuffled(ids).map(id => {
      const button = element('button', 'food');
      button.setAttribute('aria-label', foods[id].name);
      button.append(picture(imagePath(id)));
      button.addEventListener('click', () => choose(index, id));
      optionButtons.push({ button, id, index });
      return button;
    }));
    section.append(label, choices);
    return section;
  }));
  updateSelection();
}

function choose(index, id) {
  if (locked) return;
  const list = selected[index];
  const found = list.indexOf(id);
  if (found !== -1) {
    list.splice(found, 1);
  } else {
    const capacity = rounds[turn].wanted[index].length;
    if (list.length === capacity) list.shift();
    list.push(id);
  }
  byId('feedback').textContent = '';
  updateSelection();
}

function updateSelection() {
  const { meal, wanted } = rounds[turn];
  for (const { button, id, index } of optionButtons) {
    button.setAttribute('aria-pressed', selected[index].includes(id));
  }
  const setting = byId('setting');
  setting.replaceChildren(...selected.map((ids, index) => {
    const dish = element('div', index === selected.length - 1 ? 'cup' : 'plate');
    dish.dataset.position = index;
    dish.setAttribute('role', 'group');
    dish.setAttribute('aria-label', meal.groups[index][0]);
    dish.append(...ids.map(id => picture(imagePath(id), foods[id].name)));
    return dish;
  }));

  byId('check').disabled = selected.some((ids, index) => ids.length !== wanted[index].length);
}

function check() {
  if (locked || byId('check').disabled) return;
  const { wanted } = rounds[turn];
  const correct = selected.every((ids, index) => ids.every(id => wanted[index].includes(id)));
  if (!correct) {
    missed = true;
    selected = selected.map((ids, index) => ids.filter(id => wanted[index].includes(id)));
    updateSelection();
    byId('feedback').textContent = 'Écoute ou relis la commande, puis complète le repas.';
    byId('choices').querySelector('[aria-pressed="false"]')?.focus();
    return;
  }
  if (!missed) firstTry++;
  locked = true;
  for (const { button } of optionButtons) button.disabled = true;
  byId('feedback').textContent = 'Bravo, le repas est prêt !';
  byId('check').hidden = true;
  byId('next').hidden = false;
  byId('next').focus();
}

function next() {
  if (!locked) return;
  if (turn + 1 < rounds.length) {
    turn++;
    showRound();
    byId('meal-title').tabIndex = -1;
    byId('meal-title').focus();
    return;
  }
  byId('round').hidden = true;
  byId('results').hidden = false;
  const result = firstTry + ' / ' + rounds.length + ' repas réussis du premier coup.';
  byId('score').textContent = result;
  byId('final-title').focus();
}

buildDiscovery();
byId('start-discover').addEventListener('click', () => showPanel('discover'));
byId('start-play').addEventListener('click', () => showPanel('play'));
byId('listen').addEventListener('click', () => speak(command.join(' ')));
byId('check').addEventListener('click', check);
byId('next').addEventListener('click', next);
byId('replay').addEventListener('click', () => {
  newGame();
  byId('start-play').focus();
});
showPanel(location.hash === '#jouer' ? 'play' : 'discover');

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
  if (labels.length === 1) return labels[0];
  return labels.slice(0, -1).join(', ') + ' et ' + labels.at(-1);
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

const tabs = { discover: 'start-discover', play: 'start-play', free: 'start-free' };
const games = {};
let mode;
let game;
let command = [];
let optionButtons = [];

function newGame() {
  let rounds;
  if (mode === 'free') {
    rounds = meals.map(meal => ({ meal }));
  } else {
    const orderPairs = meals.map(meal => shuffled(meal.orders).slice(0, 2));
    rounds = [0, 1].flatMap(cycle => {
      const indices = cycle === 0 ? [0, 1, 2, 3] : [1, 2, 3, 0];
      return indices.map(index => ({ meal: meals[index], wanted: orderPairs[index][cycle] }));
    });
  }
  game = games[mode] = { rounds, turn: 0, firstTry: 0 };
  beginRound();
  showGame();
}

function beginRound() {
  const { meal } = game.rounds[game.turn];
  game.selected = meal.groups.map(() => []);
  game.missed = false;
  game.locked = false;
  game.feedback = '';
}

function showPanel(panel) {
  mode = panel;
  byId('discover').hidden = panel !== 'discover';
  byId('play').hidden = panel === 'discover';
  for (const [name, id] of Object.entries(tabs)) byId(id).setAttribute('aria-pressed', name === panel);
  if (panel === 'discover') return;
  game = games[panel];
  if (game) showGame();
  else newGame();
}

function showGame() {
  byId('round').hidden = Boolean(game.finished);
  byId('results').hidden = !game.finished;
  if (game.finished) showResults();
  else showRound();
}

function showRound() {
  const { meal, wanted } = game.rounds[game.turn];
  const character = characters[game.turn % characters.length];
  const free = !wanted;
  optionButtons = [];
  byId('meal-title').textContent = meal.moment + ' · ' + meal.name;
  byId('progress').textContent = (game.turn + 1) + ' / ' + game.rounds.length;
  const scene = byId('scene');
  const illustration = byId('table-scene');
  illustration.src = scenePath(meal, character);
  illustration.alt = character.name + ' à table ' + meal.room;
  const hasTray = meal.scene === 'cantine';
  scene.dataset.room = meal.scene;
  scene.dataset.child = character.id;
  scene.classList.toggle('with-tray', hasTray);
  const nextRound = game.rounds[game.turn + 1];
  if (nextRound) new Image().src = scenePath(nextRound.meal, characters[(game.turn + 1) % characters.length]);
  const setting = byId('setting');
  setting.classList.toggle('complete-menu', meal.groups.length === 4);
  setting.setAttribute('aria-label', free ? 'Mon couvert' : (hasTray ? 'Plateau de ' : 'Couvert de ') + character.name);
  byId('speaker').textContent = free ? 'Et toi, que veux-tu manger ?' : character.name + ' dit…';
  byId('listen').setAttribute('aria-label', free ? 'Écouter mon menu' : 'Écouter toute la commande');
  byId('check').textContent = free ? 'Mon menu est prêt' : 'Vérifier le repas';
  byId('next').textContent = game.turn < game.rounds.length - 1
    ? 'Repas suivant →'
    : free ? 'Terminer →' : 'Voir mon résultat →';

  byId('choices').replaceChildren(...meal.groups.map(([name, items], index) => {
    const section = element('section', 'category');
    const label = element('h3', '', name);
    label.id = 'category-' + index;
    section.setAttribute('aria-labelledby', label.id);
    section.append(label);
    if (name === 'Plat') {
      const parts = element('div', 'main-options');
      for (const [part, ids] of items) {
        const subgroup = element('div', 'main-part');
        subgroup.setAttribute('role', 'group');
        subgroup.setAttribute('aria-label', part);
        subgroup.append(element('h4', '', part), optionRow(ids, index, ids));
        parts.append(subgroup);
      }
      section.append(parts);
    } else {
      section.append(optionRow(items, index));
    }
    return section;
  }));
  updateSelection();
}

function optionRow(ids, index, slot) {
  const row = element('div', 'options');
  row.style.setProperty('--columns', ids.length);
  row.append(...shuffled(ids).map(id => {
    const button = element('button', 'food');
    button.setAttribute('aria-label', foods[id].name);
    button.append(picture(imagePath(id)));
    button.addEventListener('click', () => choose(index, id, slot));
    optionButtons.push({ button, id, index });
    return button;
  }));
  return row;
}

function choose(index, id, slot) {
  if (game.locked) return;
  const { wanted } = game.rounds[game.turn];
  const list = game.selected[index];
  const found = list.indexOf(id);
  if (found !== -1) {
    list.splice(found, 1);
  } else {
    const capacity = wanted?.[index].length ?? (index === 0 && game.selected.length === 2 ? 2 : 1);
    const replaced = slot ? list.findIndex(food => slot.includes(food)) : list.length === capacity ? 0 : -1;
    if (replaced >= 0) list.splice(replaced, 1);
    list.push(id);
  }
  game.feedback = '';
  updateSelection();
}

function updateCommand(menu, free) {
  const starts = menu.length === 4
    ? ['En entrée, je voudrais ', 'Comme plat, je voudrais ', 'En dessert, je voudrais ', 'À boire, je voudrais ']
    : ['Je voudrais ', 'À boire, je voudrais '];
  command = menu.flatMap((ids, index) => ids.length ? [starts[index] + foodList(ids) + '.'] : []);
  if (free && command.length === 0) {
    command = [menu.length === 4
      ? 'Choisis une entrée, une protéine, un féculent, un légume, un dessert et une boisson.'
      : 'Choisis un ou deux aliments et une boisson.'];
  }
  byId('lines').replaceChildren(...command.map(line => {
    const item = element('li');
    const button = element('button', 'line', line);
    button.addEventListener('click', () => speak(line));
    item.append(button);
    return item;
  }));
}

function updateSelection() {
  const { meal, wanted } = game.rounds[game.turn];
  for (const { button, id, index } of optionButtons) {
    button.setAttribute('aria-pressed', game.selected[index].includes(id));
    button.disabled = game.locked;
  }

  const menu = game.selected.map((ids, index) => {
    const [label, options] = meal.groups[index];
    if (label !== 'Plat') return ids;
    return options.flatMap(([, choices]) => ids.filter(id => choices.includes(id)));
  });

  byId('setting').replaceChildren(...menu.map((ids, index) => {
    const dish = element('div', index === menu.length - 1 ? 'cup' : 'plate');
    dish.dataset.position = index;
    dish.setAttribute('role', 'group');
    dish.setAttribute('aria-label', meal.groups[index][0]);
    dish.append(...ids.map(id => picture(imagePath(id), foods[id].name)));
    return dish;
  }));
  updateCommand(wanted || menu, !wanted);
  byId('feedback').textContent = game.feedback;
  byId('check').hidden = game.locked;
  byId('next').hidden = !game.locked;
  byId('check').disabled = menu.some((ids, index) => {
    const needed = wanted?.[index].length ?? (meal.groups[index][0] === 'Plat' ? meal.groups[index][1].length : 1);
    return ids.length < needed;
  });
}

function check() {
  if (game.locked || byId('check').disabled) return;
  const { wanted } = game.rounds[game.turn];
  if (wanted) {
    const correct = game.selected.every((ids, index) => ids.every(id => wanted[index].includes(id)));
    if (!correct) {
      game.missed = true;
      game.selected = game.selected.map((ids, index) => ids.filter(id => wanted[index].includes(id)));
      game.feedback = 'Écoute ou relis la commande, puis complète le repas.';
      updateSelection();
      byId('choices').querySelector('[aria-pressed="false"]')?.focus();
      return;
    }
    if (!game.missed) game.firstTry++;
  }
  game.locked = true;
  game.feedback = wanted ? 'Bravo, le repas est prêt !' : 'À toi de dire ce que tu veux manger !';
  updateSelection();
  byId('next').focus();
}

function next() {
  if (!game.locked) return;
  if (game.turn + 1 < game.rounds.length) {
    game.turn++;
    beginRound();
    showRound();
    byId('meal-title').tabIndex = -1;
    byId('meal-title').focus();
    return;
  }
  game.finished = true;
  showGame();
  byId('final-title').focus();
}

function showResults() {
  const free = mode === 'free';
  byId('final-title').textContent = free ? 'Tes quatre menus sont prêts !' : 'Les huit repas sont prêts !';
  byId('score').hidden = free;
  byId('score').textContent = free ? '' : game.firstTry + ' / ' + game.rounds.length + ' repas réussis du premier coup.';
}

buildDiscovery();
for (const [name, id] of Object.entries(tabs)) byId(id).addEventListener('click', () => showPanel(name));
byId('listen').addEventListener('click', () => speak(command.join(' ')));
byId('check').addEventListener('click', check);
byId('next').addEventListener('click', next);
byId('replay').addEventListener('click', () => {
  newGame();
  byId(tabs[mode]).focus();
});
const initialTab = { '#jouer': 'play', '#et-toi': 'free' };
showPanel(initialTab[location.hash] || 'discover');

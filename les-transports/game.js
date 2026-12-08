import { shuffleVocabulary } from '../word-order.js';
import { makeTrajets, places, series, shuffle, transports } from './trajets.js?v=2';

const app = document.querySelector('#app');
const navigation = [
  ['discover-1', 'Découvrir · Série 1', 0],
  ['discover-2', 'Découvrir · Série 2', 1],
  ['quiz-1', '1 · Trouve le transport', 0],
  ['quiz-2', '1 · Trouve le transport', 1],
  ['pairs-1', '2 · Associe le mot et l’image', 0],
  ['pairs-2', '2 · Associe le mot et l’image', 1],
  ['phrase-1', '3 · Construis la phrase', null],
  ['phrase-2', '4 · Choisis aussi à ou en', null],
];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function button(text, action, className = 'button') {
  const node = element('button', className, text);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}
function picture(id, alt = '') {
  const img = element('img');
  img.src = 'assets/' + id + '.png';
  img.alt = alt;
  img.draggable = false;
  return img;
}
function speak(text) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  const phrase = new SpeechSynthesisUtterance(text);
  phrase.lang = 'fr-FR';
  phrase.rate = 0.84;
  const voices = speechSynthesis.getVoices();
  phrase.voice = voices.find(voice => voice.lang === 'fr-FR') ?? null;
  speechSynthesis.cancel();
  speechSynthesis.speak(phrase);
}
function link(view, label, className = 'button') {
  const node = element('a', className, label);
  node.href = '#' + view;
  return node;
}
function feedback() {
  const message = element('p', 'feedback');
  message.setAttribute('role', 'status');
  return message;
}
function changeMessage(message, text, correct) {
  message.textContent = text;
  message.className = 'feedback ' + (correct ? 'correct' : 'retry');
}
function expression(item) {
  return item.preposition + ' ' + item.noun;
}

function home() {
  const menu = element('div', 'menu');
  series.forEach((set, index) => {
    const section = element('section', 'menu-card');
    const art = element('div', 'menu-art');
    art.append(picture(set.items[0].id), picture(set.items[2].id));
    section.append(art, element('h2', '', 'Série ' + (index + 1)), element('p', '', set.title));
    for (const [view, title] of navigation.filter(entry => entry[2] === index)) {
      section.append(link(view, view.startsWith('discover') ? 'Découvrir' : title));
    }
    menu.append(section);
  });
  const sentences = element('section', 'menu-card sentences');
  const art = element('div', 'menu-art');
  art.append(picture('montgolfiere'), picture('montagne'));
  sentences.append(art, element('h2', '', 'Les deux séries'), element('p', '', 'Décris le trajet que tu vois.'));
  for (const [view, title] of navigation.filter(entry => entry[2] === null)) sentences.append(link(view, title));
  menu.append(sentences);
  app.replaceChildren(menu);
}
function activity(title, seriesIndex, category, progress) {
  const top = element('div', 'activity-head');
  const heading = element('h2', '', title);
  heading.tabIndex = -1;
  top.append(link('menu', '← Activités', 'button back'), heading);
  if (progress) top.append(progress);
  const section = element('section', 'activity ' + category);
  section.append(top);
  if (seriesIndex !== null) {
    section.append(element('p', 'series-label', 'Série ' + (seriesIndex + 1) + ' · ' + series[seriesIndex].title));
  }
  app.replaceChildren(section);
  return section;
}
function finish(title, seriesIndex, key, description) {
  const panel = activity(title, seriesIndex, 'finish');
  panel.append(element('p', 'result', description), button('Rejouer', () => show(key)), link('menu', 'Toutes les activités'));
}

function discover(title, seriesIndex) {
  const panel = activity(title, seriesIndex, 'discover');
  const grid = element('div', 'discover-grid');
  for (const item of series[seriesIndex].items) {
    const form = expression(item);
    const card = button('', () => speak(item.label === form ? form : item.label + '. ' + form + '.'), 'card');
    card.append(picture(item.id), element('strong', '', item.label));
    if (form !== item.label) card.append(element('span', '', form));
    grid.append(card);
  }
  panel.append(grid);
}
function quiz(title, seriesIndex, key) {
  const pool = series[seriesIndex].items;
  const first = shuffle(pool);
  const rest = shuffle(pool.filter(item => item !== first.at(-1)));
  const questions = first.concat(rest).slice(0, 10);
  let index = 0;
  let lives = 5;
  let score = 0;
  function round(playAudio = false) {
    if (index === questions.length || lives === 0) {
      finish(title, seriesIndex, key, score + ' / 10 · ' + (score >= 8 ? 'Bravo !' : 'Tu peux rejouer.'));
      return;
    }
    const target = questions[index];
    const options = shuffle([target, ...shuffle(pool.filter(item => item !== target)).slice(0, 2)]);
    const hearts = element('span', 'hearts', '♥'.repeat(lives) + '♡'.repeat(5 - lives));
    hearts.setAttribute('aria-label', lives + ' vies sur 5');
    const panel = activity(title, seriesIndex, 'quiz', element('span', 'progress', (index + 1) + ' / 10'));
    const grid = element('div', 'choices');
    const message = feedback();
    const next = button('Question suivante', () => { index++; round(true); }, 'button primary');
    next.hidden = true;
    options.forEach(item => {
      const choice = button('', () => {
        const correct = item === target;
        if (correct) score++;
        else lives--;
        hearts.textContent = '♥'.repeat(lives) + '♡'.repeat(5 - lives);
        hearts.setAttribute('aria-label', lives + ' vies sur 5');
        Array.from(grid.children).forEach((child, i) => {
          child.disabled = true;
          if (options[i] === target) child.classList.add('correct');
        });
        if (!correct) choice.classList.add('retry');
        changeMessage(message, correct ? 'Bravo !' : 'Voici la bonne image.', correct);
        next.textContent = lives === 0 || index === 9 ? 'Voir le résultat' : 'Question suivante';
        next.hidden = false;
        next.focus();
      }, 'card');
      choice.setAttribute('aria-label', item.label);
      choice.append(picture(item.id));
      grid.append(choice);
    });
    panel.append(hearts, button('🔊 ' + target.label, () => speak(target.label), 'button prompt'), grid, message, next);
    if (playAudio) speak(target.label);
  }
  round();
}

function pairs(title, seriesIndex, key) {
  const pool = shuffle(series[seriesIndex].items);
  const groups = [pool.slice(0, 4), pool.slice(4)];
  function round(page) {
    const items = groups[page];
    const words = shuffleVocabulary(items);
    const panel = activity(title, seriesIndex, 'pairs', element('span', 'progress', (page + 1) + ' / 2'));
    const grid = element('div', 'pair-grid');
    const images = element('div', 'pair-column');
    const labels = element('div', 'pair-column');
    const message = feedback();
    const next = button(page === 0 ? 'Paires suivantes' : 'Terminer', () => {
      if (page === 0) round(1);
      else finish(title, seriesIndex, key, 'Bravo, tu as associé toutes les images !');
    }, 'button primary');
    next.hidden = true;
    const imageButtons = new Map();
    let selected = null;
    let matched = 0;
    function setSelection(id) {
      selected = id;
      imageButtons.forEach((node, imageId) => node.setAttribute('aria-pressed', String(imageId === id)));
    }
    items.forEach(item => {
      const card = button('', () => {
        setSelection(item.id);
        message.textContent = '';
      }, 'card pair-image');
      card.setAttribute('aria-label', item.label);
      card.setAttribute('aria-pressed', 'false');
      card.append(picture(item.id));
      imageButtons.set(item.id, card);
      images.append(card);
    });
    words.forEach(item => {
      const word = button(item.label, () => {
        speak(item.label);
        if (!selected) {
          changeMessage(message, 'Choisis d’abord une image.', false);
          return;
        }
        if (selected !== item.id) {
          changeMessage(message, 'Essaie une autre étiquette.', false);
          return;
        }
        const card = imageButtons.get(selected);
        card.classList.add('correct');
        card.append(element('span', '', item.label));
        card.disabled = true;
        word.disabled = true;
        word.classList.add('correct');
        setSelection(null);
        changeMessage(message, 'Bonne paire !', true);
        matched++;
        next.hidden = matched !== items.length;
        if (!next.hidden) next.focus();
      }, 'card pair-word');
      labels.append(word);
    });
    grid.append(images, labels);
    panel.append(element('p', 'instruction', 'Choisis une image, puis touche le mot qui va avec.'), grid, message, next);
  }
  round(0);
}

function menuField(label, options) {
  const select = element('select');
  select.setAttribute('aria-label', label);
  const blank = element('option', '', label);
  blank.value = '';
  blank.disabled = true;
  blank.selected = true;
  select.append(blank);
  for (const value of options) {
    const option = element('option', '', value);
    option.value = value;
    select.append(option);
  }
  select.addEventListener('change', () => select.removeAttribute('aria-invalid'));
  return select;
}
function phrases(title, key) {
  const hard = key === 'phrase-2';
  const scenes = makeTrajets();
  let index = 0;
  function round() {
    if (index === scenes.length) {
      finish(title, null, key, 'Bravo, tu as construit les 10 phrases !');
      return;
    }
    const { place, transport, pronoun, artwork } = scenes[index];
    const panel = activity(title, null, 'phrases', element('span', 'progress', (index + 1) + ' / 10'));
    const form = element('form', 'phrase-form');
    const row = element('div', 'sentence-row');
    const subject = menuField('Il / Elle', ['Il', 'Elle']);
    const destination = menuField('Destination', places.map(item => item.label));
    const prep = menuField('à / en', ['à', 'en']);
    const transportLabel = item => hard ? item.noun : expression(item);
    const vehicle = menuField('Transport', transports.map(transportLabel));
    const fields = [[subject, pronoun], [destination, place.label], [vehicle, transportLabel(transport)]];
    if (hard) fields.splice(2, 0, [prep, transport.preposition]);
    row.append(subject, element('span', 'fixed-word', 'va'), destination);
    if (hard) row.append(prep);
    row.append(vehicle);
    const message = feedback();
    const actions = element('div', 'actions');
    const verify = element('button', 'button primary', 'Vérifier');
    const listen = button('🔊 Écouter', () => speak(pronoun + ' va ' + place.label + ' ' + expression(transport) + '.'));
    const next = button(index === 9 ? 'Terminer' : 'Trajet suivant', () => { index++; round(); }, 'button primary');
    listen.hidden = true;
    next.hidden = true;
    actions.append(verify, listen, next);
    form.append(element('p', 'instruction', 'Observe le trajet et complète la phrase.'), row, message, actions);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const errors = fields.filter(([field, value]) => field.value !== value);
      for (const [field] of fields) {
        if (errors.some(([wrong]) => wrong === field)) field.setAttribute('aria-invalid', 'true');
        else field.removeAttribute('aria-invalid');
      }
      if (errors.length) {
        changeMessage(message, 'Regarde les menus encadrés et réessaie.', false);
        errors[0][0].focus();
        return;
      }
      changeMessage(message, 'Bravo, ta phrase correspond à l’image !', true);
      fields.forEach(([field]) => { field.disabled = true; });
      verify.hidden = true;
      listen.hidden = false;
      next.hidden = false;
      next.focus();
    });
    const scene = element('img', 'scene');
    scene.src = 'assets/trajets/' + artwork + '.webp';
    scene.alt = 'Scène du trajet à décrire';
    scene.draggable = false;
    panel.append(scene, form);
  }
  round();
}

function show(key = location.hash.slice(1)) {
  window.speechSynthesis?.cancel();
  const entry = navigation.find(([view]) => view === key);
  if (!entry) home();
  else {
    const [, title, seriesIndex] = entry;
    const mode = key.split('-')[0];
    ({ discover, quiz, pairs, phrase: phrases })[mode](title, seriesIndex === null ? key : seriesIndex, key);
  }
  app.querySelector('h2[tabindex]')?.focus({ preventScroll: true });
}
window.addEventListener('hashchange', () => show());
show();

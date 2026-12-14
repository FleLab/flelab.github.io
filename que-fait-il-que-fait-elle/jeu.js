'use strict';

const actions = {
  ecole: [
    ['dessine', 'dessine'], ['ecrit', 'écrit'], ['colle', 'colle'], ['decoupe', 'découpe'],
    ['lit', 'lit'], ['peint', 'peint'], ['chante', 'chante']
  ],
  maison: [
    ['dort', 'dort'], ['joue', 'joue au ballon'], ['mange', 'mange'], ['saute', 'saute'],
    ['regarde', 'regarde la télévision'], ['court', 'court'], ['telephone', 'téléphone']
  ]
};
const pronouns = ['Il', 'Elle'];
const game = document.querySelector('#game');
document.querySelector('[data-fle-portal-back]').hidden = window.self !== window.top;
const speakerTemplate = document.querySelector('#speaker');
const seriesButtons = [...document.querySelectorAll('[data-series]')];
const modeButtons = [...document.querySelectorAll('[data-mode]')];
let series = 'ecole';
let mode = 'discover';
let position = 0;
let memoryTimer;

function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function button(text, onClick, className = '') {
  const node = element('button', className, text);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function stopAudio() {
  window.speechSynthesis?.cancel();
}

function say(action, person) {
  const speech = window.speechSynthesis;
  if (!speech) return;
  stopAudio();
  const utterance = new SpeechSynthesisUtterance(phrase(action, person));
  utterance.lang = 'fr-FR';
  utterance.rate = .86;
  const frenchVoice = speech.getVoices().find(voice => voice.lang.replace('_', '-').toLowerCase() === 'fr-fr');
  if (frenchVoice) utterance.voice = frenchVoice;
  speech.speak(utterance);
}

function speaker(action, person) {
  const control = speakerTemplate.content.firstElementChild.cloneNode(true);
  control.setAttribute('aria-label', 'Écouter. ' + phrase(action, person));
  control.addEventListener('click', () => say(action, person));
  return control;
}

function phrase(action, person) {
  return pronouns[person] + ' ' + action[1] + '.';
}

function illustration(action, person) {
  const image = new Image();
  image.alt = '';
  image.draggable = false;
  image.src = 'assets/' + pronouns[person].toLowerCase() + '-' + action[0] + '.webp';
  return image;
}

function counter(current, total) {
  const count = element('span', 'count', current + ' / ' + total);
  count.setAttribute('aria-label', current + ' sur ' + total);
  return count;
}

function markMode() {
  seriesButtons.forEach(control => control.setAttribute('aria-pressed', String(control.dataset.series === series)));
  modeButtons.forEach(control => control.setAttribute('aria-pressed', String(control.dataset.mode === mode)));
}

function launch(nextMode) {
  clearTimeout(memoryTimer);
  stopAudio();
  mode = nextMode;
  position = 0;
  markMode();
  if (mode === 'discover') showDiscovery();
  if (mode === 'quiz') startQuiz();
  if (mode === 'memory') showMemory();
}

function showDiscovery() {
  const list = actions[series];
  const action = list[position];
  const board = element('div', 'stage discover');
  pronouns.forEach((pronoun, person) => {
    const card = button('', () => say(action, person), 'scene');
    card.setAttribute('aria-label', 'Écouter. ' + phrase(action, person));
    const caption = element('span', 'scene-caption');
    caption.append(element('small', '', person === 0 ? 'Que fait-il ?' : 'Que fait-elle ?'), phrase(action, person));
    card.append(illustration(action, person), caption);
    board.append(card);
  });
  const previous = button('← Précédent', () => {
    stopAudio();
    position--;
    showDiscovery();
    (game.querySelector('.previous:not(:disabled)') || game.querySelector('.next')).focus();
  }, 'previous');
  previous.disabled = position === 0;
  const last = position === list.length - 1;
  const next = button(last ? 'Trouve l’action →' : 'Suivant →', () => {
    if (last) {
      launch('quiz');
      game.querySelector('.speaker').focus();
      return;
    }
    stopAudio();
    position++;
    showDiscovery();
    game.querySelector('.next').focus();
  }, 'next primary');
  const controls = element('div', 'controls');
  controls.append(previous, counter(position + 1, list.length), next);
  game.replaceChildren(board, controls);
}

function startQuiz() {
  const list = actions[series];
  const firstPerson = Math.floor(Math.random() * pronouns.length);
  const questions = shuffled(list).map((action, index) => ({
    action,
    person: (firstPerson + index) % pronouns.length,
    choices: shuffled([action, ...shuffled(list.filter(item => item !== action)).slice(0, 2)])
  }));
  let firstTryScore = 0;

  function showQuestion() {
    const { action, person, choices } = questions[position];
    const board = element('div', 'stage quiz');
    const controls = element('div', 'controls');
    const prompt = element('p', 'prompt', phrase(action, person));
    const status = element('span', 'status', 'Choisis l’image.');
    status.setAttribute('aria-live', 'polite');
    prompt.append(status);
    let wrongAttempts = 0;
    let answered = false;
    const next = button(position === questions.length - 1 ? 'Résultat →' : 'Suivant →', () => {
      stopAudio();
      position++;
      if (position === questions.length) showEnd('quiz', firstTryScore, questions.length);
      else {
        showQuestion();
        game.querySelector('.speaker').focus();
      }
    }, 'primary');
    next.disabled = true;
    choices.forEach((choice, index) => {
      const option = button('', () => {
        if (answered) return;
        if (choice !== action) {
          wrongAttempts++;
          option.classList.add('wrong');
          option.disabled = true;
          status.textContent = 'Essaie encore.';
          board.querySelector('button:not(:disabled)').focus();
          return;
        }
        answered = true;
        if (wrongAttempts === 0) firstTryScore++;
        option.classList.add('correct');
        board.querySelectorAll('button').forEach(item => { item.disabled = true; });
        status.textContent = 'Bravo, c’est la bonne image !';
        next.disabled = false;
        say(action, person);
        next.focus();
      }, 'scene');
      option.setAttribute('aria-label', 'Image ' + (index + 1));
      option.append(illustration(choice, person));
      board.append(option);
    });
    controls.append(counter(position + 1, questions.length), speaker(action, person), prompt, next);
    game.replaceChildren(board, controls);
  }
  showQuestion();
}

function showMemory() {
  const list = actions[series];
  const board = element('div', 'stage memory');
  const controls = element('div', 'controls');
  const status = element('p', 'prompt', 'Retourne deux cartes et nomme les actions.');
  status.setAttribute('aria-live', 'polite');
  const progress = counter(0, list.length);
  controls.append(progress, status, button('Rejouer', () => launch('memory')));
  const deck = shuffled(list.flatMap(action => pronouns.map((_, person) => ({ action, person }))));
  let first = null;
  let locked = false;
  let pairs = 0;

  function close(card) {
    card.node.classList.remove('open');
    card.node.setAttribute('aria-label', 'Retourner la carte ' + card.number);
    card.node.replaceChildren(element('span', 'card-mark', '?'));
  }

  function reveal(card) {
    card.node.classList.add('open');
    card.node.setAttribute('aria-label', 'Carte retournée ' + card.number);
    card.node.replaceChildren(card.image);
  }

  deck.forEach((card, index) => {
    card.number = index + 1;
    card.image = illustration(card.action, card.person);
    card.node = button('', async () => {
      if (locked || first === card || card.node.classList.contains('matched')) return;
      reveal(card);
      if (!first) {
        first = card;
        return;
      }
      const other = first;
      first = null;
      locked = true;
      status.textContent = 'Nomme les deux actions.';
      await Promise.all([other.image, card.image].map(image => image.decode().catch(() => {})));
      if (!board.isConnected) return;

      memoryTimer = setTimeout(() => {
        if (other.action === card.action) {
          other.node.classList.add('matched');
          card.node.classList.add('matched');
          other.node.setAttribute('aria-label', 'Carte associée ' + other.number);
          card.node.setAttribute('aria-label', 'Carte associée ' + card.number);
          pairs++;
          if (pairs === list.length) {
            showEnd('memory', pairs, list.length);
            return;
          }
          progress.textContent = pairs + ' / ' + list.length;
          progress.setAttribute('aria-label', pairs + ' paires sur ' + list.length);
          status.textContent = 'Une paire ! À toi de continuer.';
        } else {
          close(other);
          close(card);
          status.textContent = 'Essaie une autre paire.';
        }
        locked = false;
      }, 5000);
    }, 'scene card');
    close(card);
    board.append(card.node);
  });
  game.replaceChildren(board, controls);
}

function showEnd(activity, score, total) {
  const quiz = activity === 'quiz';
  const end = element('section', 'end');
  const title = element('h2', '', quiz && score < Math.ceil(total * .8) ? 'Tu as trouvé les ' + total + ' actions !' : 'Bravo !');
  title.tabIndex = -1;
  const result = quiz ? score + ' / ' + total + ' au premier essai.' : score + ' paires retrouvées !';
  const choices = element('div');
  choices.append(
    button('Rejouer', () => launch(activity), 'primary'),
    button(quiz ? 'Jouer au memory' : 'Trouver l’action', () => launch(quiz ? 'memory' : 'quiz')),
    button('Découvrir', () => launch('discover'))
  );
  end.append(title, element('p', '', result), choices);
  game.replaceChildren(end);
  title.focus();
}

seriesButtons.forEach(control => control.addEventListener('click', () => {
  if (series === control.dataset.series) return;
  series = control.dataset.series;
  launch('discover');
}));
modeButtons.forEach(control => control.addEventListener('click', () => launch(control.dataset.mode)));
launch('discover');

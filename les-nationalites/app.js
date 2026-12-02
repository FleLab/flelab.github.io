(() => {
  'use strict';

  const {
    defaultSeries, countries, labelFor, flagPath, speaker, shuffled, drawCountries,
    activityLink, createQuizLives, locateCountry, speak,
  } = window.FLECountries;
  const forms = {
    fr: ['français', 'française'], it: ['italien', 'italienne'], es: ['espagnol', 'espagnole'],
    'gb-eng': ['anglais', 'anglaise'], pt: ['portugais', 'portugaise'], be: ['belge', 'belge'],
    de: ['allemand', 'allemande'],
    my: ['malaisien', 'malaisienne', 2], th: ['thaïlandais', 'thaïlandaise', 2],
    kh: ['cambodgien', 'cambodgienne', 2], vn: ['vietnamien', 'vietnamienne', 2],
    id: ['indonésien', 'indonésienne', 2], ph: ['philippin', 'philippine', 2],
    cn: ['chinois', 'chinoise', 1], in: ['indien', 'indienne', 3], pk: ['pakistanais', 'pakistanaise', 3],
    kr: ['sud-coréen', 'sud-coréenne', 1], jp: ['japonais', 'japonaise', 1],
    ru: ['russe', 'russe', 0, 1], au: ['australien', 'australienne'], nz: ['néo-zélandais', 'néo-zélandaise'],
    us: ['américain', 'américaine'],
    mx: ['mexicain', 'mexicaine'], br: ['brésilien', 'brésilienne'], ar: ['argentin', 'argentine'],
    co: ['colombien', 'colombienne'],
    ma: ['marocain', 'marocaine', 5], dz: ['algérien', 'algérienne', 5],
    tr: ['turc', 'turque', 5], tn: ['tunisien', 'tunisienne', 5],
    sn: ['sénégalais', 'sénégalaise', 4], tg: ['togolais', 'togolaise', 4], cm: ['camerounais', 'camerounaise', 4],
    mu: ['mauricien', 'mauricienne', 3, 4],
  };
  const stems = ['Il est', 'Elle est', 'Ils sont', 'Elles sont'];
  const portraitColumns = [[0], [2], [0, 1], [2, 3]];
  const plural = word => /[sxz]$/.test(word) ? word : word + 's';
  const questionCount = 10;
  const byId = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const selection = params.get('pays');
  const series = selection === null
    ? defaultSeries
    : Array.from(new Set(selection.split(',')), code => countries.get(code));

  if (series.some(country => !country)) {
    byId('teacher-link').hidden = true;
    byId('invalid').hidden = false;
    return;
  }

  byId('teacher-link').hidden = selection !== null;
  byId('to-flags').href = activityLink('les-drapeaux', series, params.get('etape'));
  const modes = ['singulier', 'pluriel', 'jouer'];
  let mode = params.get('etape') === 'pluriel' ? 'pluriel' : 'singulier';
  let discoveryMode = mode;
  let countryIndex = 0;
  let quiz = null;
  const livesCounter = byId('quiz-lives');
  const lives = createQuizLives(livesCounter);

  function portraitsFor(country, form) {
    const [code] = country;
    const [, , row = 0, alternateRow = row] = forms[code];
    const group = document.createElement('div');
    group.className = 'character-group';
    group.setAttribute('role', 'img');
    group.setAttribute('aria-label', ['Un garçon', 'Une fille', 'Deux garçons', 'Deux filles'][form]);
    const shift = Array.from(code).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 2;
    for (const column of portraitColumns[form]) {
      const portrait = document.createElement('span');
      portrait.className = 'portrait';
      portrait.setAttribute('aria-hidden', 'true');
      const portraitRow = column % 2 === shift ? alternateRow : row;
      portrait.style.backgroundImage = 'url("./portraits/portraits-' + portraitRow + '.jpg")';
      const shiftedColumn = shift ? (column ^ 1) : column;
      portrait.style.backgroundPosition = (shiftedColumn * 100 / 3) + '% center';
      group.append(portrait);
    }
    return group;
  }

  function sentenceButton(stem, adjective) {
    const button = document.createElement('button');
    button.className = 'country-name';
    button.type = 'button';
    const label = document.createElement('span');
    const emphasis = document.createElement('strong');
    emphasis.textContent = adjective;
    label.append(stem + ' ', emphasis, adjective === '…' ? '' : '.');
    button.append(speaker(), label);
    button.addEventListener('click', () => speak(stem + (adjective === '…' ? '' : ' ' + adjective + '.')));
    return button;
  }

  function showCard(country, formIndexes, adjectives, isQuiz) {
    const label = labelFor(country);
    const characters = byId('characters');
    const sentences = byId('sentences');
    byId('country').textContent = label;
    byId('country-flag').src = flagPath(country);
    characters.classList.toggle('is-single', isQuiz);
    sentences.classList.toggle('is-single', isQuiz);
    characters.replaceChildren(...formIndexes.map(form => portraitsFor(country, form)));
    sentences.replaceChildren(...formIndexes.map(form => sentenceButton(stems[form], isQuiz ? '…' : adjectives[form])));
  }

  function adjectivesFor(country) {
    const [masculine, feminine] = forms[country[0]];
    return [masculine, feminine, plural(masculine), plural(feminine)];
  }

  function renderDiscovery() {
    const country = series[countryIndex];
    showCard(country, mode === 'singulier' ? [0, 1] : [2, 3], adjectivesFor(country), false);
    locateCountry(byId('country-map'), country);
    byId('progress').textContent = (countryIndex + 1) + ' / ' + series.length;
    byId('previous-country').disabled = countryIndex === 0;
    byId('next-country').disabled = countryIndex === series.length - 1;
  }

  function startQuiz() {
    let formOrder = [];
    const questions = drawCountries(series, questionCount).map(country => {
      if (!formOrder.length) formOrder = shuffled([0, 1, 2, 3]);
      return { country, form: formOrder.pop() };
    });
    quiz = { questions, index: 0, score: 0, missed: false, solved: false };
    lives.reset();
    renderQuiz();
  }

  function renderQuiz() {
    const { country, form } = quiz.questions[quiz.index];
    const adjectives = adjectivesFor(country);
    quiz.missed = quiz.solved = false;
    byId('result').hidden = true;
    byId('nationality').hidden = false;
    byId('feedback').textContent = '';
    byId('next-question').hidden = true;
    showCard(country, [form], adjectives, true);
    byId('progress').textContent = (quiz.index + 1) + ' / ' + questionCount;
    const choices = byId('choices');
    choices.replaceChildren();
    for (const adjective of shuffled(new Set(adjectives))) {
      const choice = document.createElement('button');
      choice.className = 'country-name quiz-answer';
      choice.type = 'button';
      choice.textContent = adjective;
      choice.addEventListener('click', () => {
        if (quiz.solved) return;
        if (adjective !== adjectives[form]) {
          quiz.missed = true;
          choice.disabled = true;
          choice.classList.add('is-wrong');
          if (lives.lose() === 0) {
            quiz.solved = true;
            showResult(stems[form] + ' ' + adjectives[form] + '.');
            return;
          }
          byId('feedback').textContent = 'Réessaie.';
          return;
        }
        quiz.solved = true;
        if (!quiz.missed) quiz.score++;
        choice.classList.add('is-correct');
        for (const button of choices.children) button.disabled = true;
        const sentence = stems[form] + ' ' + adjective + '.';
        byId('sentences').replaceChildren(sentenceButton(stems[form], adjective));
        byId('feedback').textContent = 'Bravo !';
        speak(sentence);
        const next = byId('next-question');
        next.textContent = quiz.index + 1 === questionCount ? 'Voir le score' : 'Question suivante';
        next.hidden = false;
        next.focus();
      });
      choices.append(choice);
    }
  }

  function openMode(nextMode) {
    if (mode === 'jouer' && nextMode === 'jouer' && quiz) return;
    mode = nextMode;
    const isQuiz = mode === 'jouer';
    if (!isQuiz) discoveryMode = mode;
    window.speechSynthesis?.cancel();
    byId('audio-status').textContent = '';
    for (const id of modes) byId(id).setAttribute('aria-pressed', String(id === mode));
    byId('decouvrir').setAttribute('aria-pressed', String(!isQuiz));
    byId('number-tabs').hidden = isQuiz;
    byId('country-map').hidden = isQuiz;
    byId('listen-instruction').hidden = isQuiz;
    byId('country-navigation').hidden = isQuiz;
    byId('quiz-controls').hidden = !isQuiz;
    livesCounter.hidden = !isQuiz;
    byId('result').hidden = true;
    byId('nationality').hidden = false;
    if (isQuiz) startQuiz();
    else renderDiscovery();
  }

  for (const id of modes) byId(id).addEventListener('click', () => openMode(id));
  byId('decouvrir').addEventListener('click', () => openMode(discoveryMode));
  for (const [id, direction] of [['previous-country', -1], ['next-country', 1]]) {
    byId(id).addEventListener('click', () => {
      countryIndex += direction;
      window.speechSynthesis?.cancel();
      renderDiscovery();
      byId('country').focus();
    });
  }
  function showResult(correctSentence = '') {
    byId('nationality').hidden = true;
    byId('result').hidden = false;
    const outcome = byId('outcome');
    outcome.hidden = !correctSentence;
    outcome.textContent = correctSentence ? 'Les cinq cœurs sont utilisés. La réponse était « ' + correctSentence + ' »' : '';
    byId('score').textContent = 'Bonnes réponses du premier coup : ' + quiz.score + ' / ' + questionCount + '.';
    byId('restart').focus();
  }
  byId('next-question').addEventListener('click', () => {
    quiz.index++;
    if (quiz.index === questionCount) showResult();
    else {
      renderQuiz();
      byId('country').focus();
    }
  });
  byId('restart').addEventListener('click', () => {
    startQuiz();
    byId('country').focus();
  });
  byId('activity').hidden = false;
  openMode(mode);
  window.speechSynthesis?.getVoices();
  window.addEventListener('pagehide', () => window.speechSynthesis?.cancel());
})();

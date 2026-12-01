(() => {
  'use strict';

  const {
    packs, defaultSeries, countries, labelFor, pronunciationFor, flagPath, speaker,
    shuffled, drawCountries, activityLink, createQuizLives, locateCountry, speak,
  } = window.FLECountries;
  const byId = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const selection = params.get('pays');
  const questionCount = 10;
  function showStudent(series) {
    const template = byId('flag-card');
    const pageSize = 6;
    const pageCount = Math.ceil(series.length / pageSize);
    const flags = byId('flags');
    const map = byId('country-map');
    const previous = byId('previous-flags');
    const next = byId('next-flags');
    let page = 0;

    function showPage() {
      flags.replaceChildren();
      const visible = series.slice(page * pageSize, (page + 1) * pageSize);
      for (const country of visible) {
        const card = template.content.cloneNode(true);
        card.querySelector('img').src = flagPath(country);
        const button = card.querySelector('.country-name');
        const label = labelFor(country);
        const trigger = card.querySelector('.map-trigger');
        trigger.setAttribute('aria-label', 'Situer « ' + label + ' »');
        trigger.addEventListener('click', () => locateCountry(map, country));
        button.querySelector('span').textContent = label;
        button.prepend(speaker());
        button.setAttribute('aria-label', 'Écouter « ' + label + ' »');
        button.addEventListener('click', () => {
          locateCountry(map, country);
          speak(pronunciationFor(country));
        });
        flags.append(card);
      }
      locateCountry(map, visible[0]);
      byId('flag-page').textContent = (page + 1) + ' / ' + pageCount;
      previous.disabled = page === 0;
      next.disabled = page === pageCount - 1;
    }

    for (const [button, direction] of [[previous, -1], [next, 1]]) {
      button.addEventListener('click', () => {
        page += direction;
        window.speechSynthesis?.cancel();
        showPage();
        if (button.disabled) (direction === 1 ? previous : next).focus();
      });
    }
    byId('discovery-navigation').hidden = pageCount === 1;
    byId('discovery').classList.toggle('has-pages', pageCount > 1);
    showPage();

    const nationalityLink = activityLink('les-nationalites', series, params.get('etape'));
    byId('to-nationalities').href = nationalityLink;
    byId('result-to-nationalities').href = nationalityLink;
    byId('student').hidden = false;
    byId('discovery').hidden = false;
    byId('start-quiz').hidden = series.length < 3;
    if (series.length >= 3) setupQuiz(series);
    window.speechSynthesis?.getVoices();
    window.addEventListener('pagehide', () => window.speechSynthesis?.cancel());
  }

  function setupQuiz(series) {
    const discovery = byId('show-discovery');
    const play = byId('start-quiz');
    const title = byId('quiz-title');
    const progress = byId('quiz-progress');
    const flags = byId('quiz-flags');
    const choices = byId('quiz-choices');
    const instruction = byId('quiz-instruction');
    const feedback = byId('quiz-feedback');
    const next = byId('quiz-next');
    const continueButton = byId('quiz-continue');
    const outcome = byId('quiz-outcome');
    const lives = createQuizLives(byId('quiz-lives'));
    let phase = 0;
    let targets = [];
    let index, score, missed, solved, solution;

    function showQuiz(show) {
      byId('discovery').hidden = show;
      byId('quiz').hidden = !show;
      discovery.setAttribute('aria-pressed', String(!show));
      play.setAttribute('aria-pressed', String(show));
      byId('audio-status').textContent = '';
      window.speechSynthesis?.cancel();
    }

    function startPhase(nextPhase) {
      phase = nextPhase;
      targets = drawCountries(series, questionCount);
      index = score = 0;
      lives.reset();
      title.textContent = phase === 0 ? '1. Trouve le drapeau' : '2. Trouve le pays';
      byId('quiz-question').hidden = false;
      byId('quiz-result').hidden = true;
      renderQuestion();
      title.focus();
    }

    function audioButton(country, withName = false) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = withName ? 'country-name quiz-prompt' : 'quiz-audio';
      const label = labelFor(country);
      button.append(speaker());
      if (withName) button.append(label);
      button.setAttribute('aria-label', 'Écouter « ' + label + ' »');
      button.addEventListener('click', () => speak(pronunciationFor(country)));
      return button;
    }

    function renderQuestion() {
      const target = targets[index];
      const trio = shuffled([target, ...shuffled(series.filter(country => country !== target)).slice(0, 2)]);
      solution = phase === 0 ? 'Le bon drapeau était le n° ' + (trio.indexOf(target) + 1) + '.'
        : 'Le bon pays était « ' + labelFor(target) + ' ».';
      missed = solved = false;
      feedback.textContent = '';
      next.hidden = true;
      progress.textContent = (index + 1) + ' / ' + questionCount;
      flags.replaceChildren();
      choices.replaceChildren();
      instruction.textContent = phase === 0
        ? 'Touche le drapeau de ce pays.'
        : 'Touche le nom du pays qui correspond au drapeau encadré.';

      for (const [position, country] of trio.entries()) {
        const item = document.createElement('li');
        const flag = document.createElement('img');
        flag.src = flagPath(country);
        flag.alt = '';
        if (phase === 0) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'quiz-flag-answer quiz-answer';
          button.setAttribute('aria-label', 'Drapeau ' + (position + 1));
          button.append(flag);
          button.addEventListener('click', () => answer(button, country === target));
          item.append(button);
        } else {
          const highlighted = country === target;
          item.classList.toggle('is-target', highlighted);
          flag.alt = highlighted ? 'Drapeau encadré à identifier' : 'Autre drapeau';
          item.append(flag);
        }
        flags.append(item);
      }

      if (phase === 0) {
        choices.append(audioButton(target, true));
        speak(pronunciationFor(target));
      } else {
        // Keep the answer positions independent from the flag positions.
        const offset = 1 + Math.floor(Math.random() * 2);
        const answerOrder = trio.slice(offset).concat(trio.slice(0, offset));
        for (const country of answerOrder) {
          const option = document.createElement('div');
          option.className = 'quiz-option';
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'country-name quiz-answer';
          button.textContent = labelFor(country);
          button.addEventListener('click', () => answer(button, country === target));
          option.append(audioButton(country), button);
          choices.append(option);
        }
      }
    }

    function answer(button, correct) {
      if (solved) return;
      if (!correct) {
        missed = true;
        button.classList.add('is-wrong');
        button.disabled = true;
        if (lives.lose() === 0) {
          solved = true;
          showResult(solution);
          return;
        }
        feedback.textContent = 'Réessaie.';
        return;
      }
      solved = true;
      if (!missed) score++;
      button.classList.add('is-correct');
      for (const choice of byId('quiz-question').querySelectorAll('.quiz-answer')) choice.disabled = true;
      feedback.textContent = 'Bravo !';
      next.textContent = index + 1 === questionCount ? 'Voir le score' : 'Question suivante';
      next.hidden = false;
      next.focus();
    }

    function showResult(correction = '') {
      const lost = Boolean(correction);
      byId('quiz-question').hidden = true;
      byId('quiz-result').hidden = false;
      byId('result-to-nationalities').hidden = lost || phase === 0;
      progress.textContent = '';
      outcome.hidden = !lost;
      outcome.textContent = lost ? 'Les cinq cœurs sont utilisés. ' + correction : '';
      byId('quiz-score').textContent = 'Bonnes réponses du premier coup : ' + score + ' / ' + questionCount + '.';
      continueButton.textContent = lost ? 'Rejouer cette manche'
        : phase === 0 ? 'Continuer · Trouve le pays' : 'Rejouer depuis le début';
      continueButton.focus();
    }

    next.addEventListener('click', () => {
      index++;
      if (index === questionCount) showResult();
      else {
        renderQuestion();
        title.focus();
      }
    });
    continueButton.addEventListener('click', () => startPhase(outcome.hidden ? 1 - phase : phase));
    discovery.addEventListener('click', () => showQuiz(false));
    play.addEventListener('click', () => {
      if (!byId('quiz').hidden) return;
      showQuiz(true);
      if (targets.length === 0) startPhase(0);
      else title.focus();
    });
  }

  function prepareSeries() {
    const boxes = [];
    const packControls = [];
    const copy = byId('copy');
    const preview = byId('preview');
    const input = byId('student-link');
    const status = byId('copy-status');
    const manualCopy = byId('link-copy');
    const nationalityMode = params.get('activite') === 'nationalites';
    const stage = byId('nationality-stage');
    const clear = byId('clear-selection');
    stage.addEventListener('change', updateLink);
    clear.addEventListener('click', () => {
      for (const box of boxes) box.checked = false;
      updateLink();
    });

    function updateLink() {
      const selected = boxes.filter(box => box.checked).map(box => countries.get(box.value));
      const count = selected.length;
      const minimumHint = count > 0 && count < 3 ? ' · 3 pays minimum pour jouer aux drapeaux.' : '';
      byId('selection-count').textContent =
        count + (count === 1 ? ' pays sélectionné' : ' pays sélectionnés') + minimumHint;
      copy.disabled = !count;
      clear.disabled = !count;
      status.textContent = '';
      manualCopy.hidden = true;
      preview.removeAttribute('href');
      input.value = '';
      if (count) {
        const link = activityLink('les-drapeaux', selected, stage.value);
        input.value = link;
        preview.href = link;
      }
      for (const { select, groupBoxes, number } of packControls) {
        const allChecked = groupBoxes.every(box => box.checked);
        select.textContent = (allChecked ? 'Retirer' : 'Ajouter') + ' le paquet ' + number;
      }
    }

    for (const [index, pack] of packs.entries()) {
      const group = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = 'Paquet ' + (index + 1);
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'pack-button';
      const groupBoxes = [];
      packControls.push({ select, groupBoxes, number: index + 1 });
      select.addEventListener('click', () => {
        const checked = groupBoxes.some(box => !box.checked);
        for (const box of groupBoxes) box.checked = checked;
        updateLink();
      });
      const checks = document.createElement('div');
      checks.className = 'checks';
      for (const country of pack) {
        const [code, name] = country;
        const label = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.value = code;
        box.addEventListener('change', updateLink);
        boxes.push(box);
        groupBoxes.push(box);
        label.append(box, name);
        checks.append(label);
      }
      group.append(legend, select, checks);
      byId('packs').append(group);
    }

    copy.addEventListener('click', async () => {
      const link = input.value;
      try {
        await navigator.clipboard.writeText(link);
        status.textContent = input.value === link ? 'Lien élèves copié.' : 'La sélection a changé. Copie le nouveau lien.';
      } catch {
        manualCopy.hidden = false;
        input.focus();
        input.select();
        status.textContent = 'Copie le lien sélectionné.';
      }
    });

    const teacherLink = byId('teacher-link');
    teacherLink.textContent = nationalityMode ? 'Voir les nationalités' : 'Voir l’imagier';
    teacherLink.href = nationalityMode ? '../les-nationalites/' : './';
    updateLink();
    byId('teacher').hidden = false;
  }

  if (selection !== null) {
    byId('teacher-link').hidden = true;
    const codes = new Set(selection.split(','));
    const series = Array.from(codes, code => countries.get(code));
    if (series.every(Boolean)) showStudent(series);
    else byId('invalid').hidden = false;
  } else if (params.get('mode') === 'prof') {
    prepareSeries();
  } else {
    showStudent(defaultSeries);
  }
})();

(() => {
  'use strict';

  const { packs, defaultSeries, countries, labelFor, pronunciationFor, flagPath, speaker, shuffled, speak } = window.FLECountries;
  const byId = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const selection = params.get('pays');
  const questionCount = 10;
  function showStudent(series) {
    const template = byId('flag-card');
    for (const country of series) {
      const card = template.content.cloneNode(true);
      card.querySelector('img').src = flagPath(country);
      const button = card.querySelector('button');
      const label = labelFor(country);
      button.querySelector('span').textContent = label;
      button.prepend(speaker());
      button.setAttribute('aria-label', 'Écouter « ' + label + ' »');
      button.addEventListener('click', () => speak(pronunciationFor(country)));
      byId('flags').append(card);
    }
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
    let phase = 0;
    let targets = [];
    let index, score, missed, solved;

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
      targets = [];
      while (targets.length < questionCount) {
        const batch = shuffled(series);
        if (batch[0] === targets.at(-1)) [batch[0], batch[1]] = [batch[1], batch[0]];
        targets.push(...batch);
      }
      index = score = 0;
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

    next.addEventListener('click', () => {
      index++;
      if (index < questionCount) {
        renderQuestion();
        title.focus();
        return;
      }
      byId('quiz-question').hidden = true;
      byId('quiz-result').hidden = false;
      progress.textContent = '';
      byId('quiz-score').textContent = 'Bonnes réponses du premier coup : ' + score + ' / ' + questionCount + '.';
      continueButton.textContent = phase === 0 ? 'Continuer · Trouve le pays' : 'Rejouer depuis le début';
      continueButton.focus();
    });
    continueButton.addEventListener('click', () => startPhase(1 - phase));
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
    const copy = byId('copy');
    const preview = byId('preview');
    const input = byId('student-link');
    const status = byId('copy-status');
    const manualCopy = byId('link-copy');
    const nationalityMode = params.get('activite') === 'nationalites';
    const stage = byId('nationality-stage');
    if (nationalityMode) {
      byId('teacher-title').textContent = 'Préparer une série · Les nationalités';
      byId('nationality-start').hidden = false;
      byId('teacher').querySelector('.teacher-intro').textContent =
        'Choisis les pays de ta série, puis l’étape de départ pour tes élèves.';
      stage.addEventListener('change', updateLink);
    }

    function updateLink() {
      const selected = boxes.filter(box => box.checked).map(box => box.value);
      const count = selected.length;
      byId('selection-count').textContent = count + (count === 1 ? ' pays sélectionné' : ' pays sélectionnés');
      copy.disabled = !count;
      status.textContent = '';
      manualCopy.hidden = true;
      preview.removeAttribute('href');
      input.value = '';
      if (count) {
        const link = nationalityMode ? new URL('../les-nationalites/', location.href) : new URL(location.href);
        link.search = '';
        link.hash = '';
        link.searchParams.set('pays', selected.join(','));
        if (nationalityMode && stage.value === 'pluriel') link.searchParams.set('etape', stage.value);
        input.value = link.href;
        preview.href = link.href;
      }
    }

    for (const [index, pack] of packs.entries()) {
      const group = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = 'Paquet ' + (index + 1);
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'pack-button';
      select.textContent = 'Choisir le paquet ' + (index + 1);
      select.addEventListener('click', () => {
        const codes = new Set(pack.map(([code]) => code));
        for (const box of boxes) box.checked = codes.has(box.value);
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
        box.checked = defaultSeries.includes(country);
        box.addEventListener('change', updateLink);
        boxes.push(box);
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

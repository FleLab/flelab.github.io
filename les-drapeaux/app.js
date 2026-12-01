(() => {
  'use strict';

  const packs = [
    [
      ['fr', 'la France'], ['it', 'l’Italie'], ['es', 'l’Espagne'],
      ['gb-eng', 'l’Angleterre'], ['pt', 'le Portugal'], ['be', 'la Belgique'],
    ],
    [
      ['my', 'la Malaisie'], ['th', 'la Thaïlande'], ['kh', 'le Cambodge'],
      ['vn', 'le Viet-Nam', 'le Vietnam'], ['id', 'l’Indonésie'], ['ph', 'les Philippines'],
    ],
    [
      ['cn', 'la Chine'], ['in', 'l’Inde'], ['pk', 'le Pakistan'],
      ['kr', 'la Corée du Sud'], ['jp', 'le Japon'],
    ],
    [
      ['ru', 'la Russie'], ['au', 'l’Australie'], ['nz', 'la Nouvelle-Zélande'],
      ['us', 'les États-Unis'],
    ],
    [
      ['mx', 'le Mexique'], ['br', 'le Brésil'], ['ar', 'l’Argentine'],
      ['co', 'la Colombie'],
    ],
    [
      ['ma', 'le Maroc'], ['dz', 'l’Algérie'], ['tr', 'la Turquie'],
      ['tn', 'la Tunisie'],
    ],
    [
      ['sn', 'le Sénégal'], ['tg', 'le Togo'], ['cm', 'le Cameroun'],
    ],
  ];
  const countries = new Map(packs.flat().map(country => [country[0], country]));
  const byId = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const selection = params.get('pays');

  function speak(name) {
    const status = byId('audio-status');
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) {
      status.textContent = 'L’audio est indisponible sur cet appareil.';
      return;
    }

    status.textContent = '';
    synth.cancel();
    const phrase = new SpeechSynthesisUtterance(name);
    const voices = synth.getVoices();
    const french = voices.find(voice => voice.lang.replace('_', '-').toLowerCase() === 'fr-fr')
      || voices.find(voice => /^fr\b/i.test(voice.lang.replace('_', '-')));
    if (french) phrase.voice = french;
    phrase.lang = french?.lang || 'fr-FR';
    phrase.rate = 0.86;
    phrase.onerror = event => {
      if (event.error === 'canceled' || event.error === 'interrupted') return;
      status.textContent = 'L’audio est indisponible. Réessaie ou demande de l’aide à ton professeur.';
    };
    synth.speak(phrase);
  }

  function showDiscovery(series) {
    const template = byId('flag-card');
    for (const [code, name, pronunciation = name] of series) {
      const card = template.content.cloneNode(true);
      card.querySelector('img').src = './drapeaux/' + code + '.svg';
      const button = card.querySelector('button');
      const label = name[0].toLocaleUpperCase('fr') + name.slice(1);
      button.querySelector('span').textContent = label;
      button.setAttribute('aria-label', 'Écouter « ' + label + ' »');
      button.addEventListener('click', () => speak(pronunciation));
      byId('flags').append(card);
    }
    byId('discovery').hidden = false;
    window.speechSynthesis?.getVoices();
    window.addEventListener('pagehide', () => window.speechSynthesis?.cancel());
  }

  function prepareSeries() {
    const boxes = [];
    const copy = byId('copy');
    const preview = byId('preview');
    const input = byId('student-link');
    const status = byId('copy-status');
    const manualCopy = byId('link-copy');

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
        const link = new URL(location.href);
        link.search = '';
        link.hash = '';
        link.searchParams.set('pays', selected.join(','));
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
      for (const [code, name] of pack) {
        const label = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.value = code;
        box.checked = index === 0;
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
    teacherLink.textContent = 'Voir l’imagier';
    teacherLink.href = './';
    updateLink();
    byId('teacher').hidden = false;
  }

  if (selection !== null) {
    byId('teacher-link').hidden = true;
    const codes = new Set(selection.split(','));
    const series = Array.from(codes, code => countries.get(code));
    if (series.every(Boolean)) showDiscovery(series);
    else byId('invalid').hidden = false;
  } else if (params.get('mode') === 'prof') {
    prepareSeries();
  } else {
    showDiscovery(packs[0]);
  }
})();

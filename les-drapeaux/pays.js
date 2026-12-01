(() => {
  'use strict';

  const packs = [
    [
      ['fr', 'la France'], ['it', 'l’Italie'], ['es', 'l’Espagne'],
      ['gb-eng', 'l’Angleterre'], ['pt', 'le Portugal'], ['be', 'la Belgique'], ['de', 'l’Allemagne'],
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
  const defaultSeries = packs[0].slice(0, 6);
  const countries = new Map(packs.flat().map(country => [country[0], country]));
  const byId = id => document.getElementById(id);
  const labelFor = ([, name]) => name[0].toLocaleUpperCase('fr') + name.slice(1);
  const pronunciationFor = ([, name, pronunciation = name]) => pronunciation;
  const flagPath = ([code]) => '../les-drapeaux/drapeaux/' + code + '.svg';
  const speaker = () => byId('speaker').content.cloneNode(true);

  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function drawCountries(series, count) {
    const result = [];
    while (result.length < count) {
      const batch = shuffled(series);
      if (batch.length > 1 && batch[0] === result.at(-1)) {
        [batch[0], batch[1]] = [batch[1], batch[0]];
      }
      result.push(...batch);
    }
    return result.slice(0, count);
  }

  function activityLink(activity, series, stage) {
    const link = new URL('../' + activity + '/', location.href);
    link.searchParams.set('pays', series.map(([code]) => code).join(','));
    if (stage === 'pluriel') link.searchParams.set('etape', stage);
    return link.href;
  }

  function createQuizLives(counter) {
    const maximum = 5;
    let remaining = maximum;

    function render() {
      counter.setAttribute('aria-label', remaining + (remaining === 1 ? ' vie' : ' vies'));
      counter.replaceChildren(...Array.from({ length: maximum }, (_, index) => {
        const heart = document.createElement('span');
        heart.textContent = '♥';
        heart.setAttribute('aria-hidden', 'true');
        heart.classList.toggle('is-lost', index >= remaining);
        return heart;
      }));
    }

    return {
      reset() {
        remaining = maximum;
        render();
      },
      lose() {
        if (remaining > 0) remaining--;
        render();
        return remaining;
      },
    };
  }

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

  window.FLECountries = {
    packs, defaultSeries, countries, labelFor, pronunciationFor, flagPath, speaker,
    shuffled, drawCountries, activityLink, createQuizLives, speak,
  };
})();

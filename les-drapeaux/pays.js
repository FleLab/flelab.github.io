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
      ['sn', 'le Sénégal'], ['tg', 'le Togo'], ['cm', 'le Cameroun'], ['mu', 'l’île Maurice'],
    ],
  ];
  const defaultSeries = packs[0].slice(0, 6);
  const countries = new Map(packs.flat().map(country => [country[0], country]));
  const byId = id => document.getElementById(id);
  const labelFor = ([, name]) => name[0].toLocaleUpperCase('fr') + name.slice(1);
  const pronunciationFor = ([, name, pronunciation = name]) => pronunciation;
  const flagPath = ([code]) => '../les-drapeaux/drapeaux/' + code + '.svg';
  const speaker = () => byId('speaker').content.cloneNode(true);
  // Approximate country locations as [latitude, longitude], not capital cities.
  const locations = {
    fr: [46.6, 2.6], it: [42.7, 12.5], es: [40.3, -3.7], 'gb-eng': [52.5, -1.4],
    pt: [39.6, -8.0], be: [50.7, 4.6], de: [51.1, 10.4],
    my: [4.1, 102], th: [15.5, 101], kh: [12.7, 104.9], vn: [16.0, 107.9],
    id: [-2.1, 115], ph: [12.5, 122.3],
    cn: [35.9, 104.2], in: [22.5, 79.1], pk: [30.4, 69.3], kr: [36.4, 127.9], jp: [36.7, 138.2],
    ru: [61.5, 95.0], au: [-25.3, 134.8], nz: [-41.4, 173.3], us: [39.8, -98.6],
    mx: [23.6, -102.5], br: [-10.8, -53], ar: [-36, -64], co: [4.8, -73.8],
    ma: [32.0, -6.4], dz: [28.1, 2.6], tr: [39.2, 35.1], tn: [34, 9.4],
    sn: [14.5, -14.5], tg: [8.6, 0.9], cm: [5.7, 12.6], mu: [-20.2, 57.5],
  };

  function locateCountry(map, country) {
    const [latitude, longitude] = locations[country[0]];
    const point = map.querySelector('.map-point');
    point.style.left = ((longitude + 180) / 360 * 100) + '%';
    point.style.top = ((85 - latitude) / 150 * 100) + '%';
    map.querySelector('figcaption').textContent = labelFor(country);
  }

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
    shuffled, drawCountries, activityLink, createQuizLives, locateCountry, speak,
  };
})();

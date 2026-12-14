(() => {
  'use strict';
  const script = document.currentScript;
  if (!script?.src || document.querySelector('#fle-game-menu')) return;
  const assets = new URL('.', script.src);
  const site = new URL('..', assets);
  const page = new URL(location.href);
  const path = page.pathname.split('/').filter(Boolean);
  const externalClothes = page.origin === 'https://thomasgorlier01-lgtm.github.io' && path[0] === 'quiestcevetements';
  if (!externalClothes && page.origin !== site.origin) return;
  if (page.searchParams.get('mode') === 'prof') return;

  const activity = (title, selector, reset, optional = false) => ({ title, selector, reset, optional });
  const oral = (selector = '.oral-launch') => activity('Et toi ?', selector, null, true);
  const level = (number, title) => activity(title, '#home [data-level="' + number + '"], #menu [data-level="' + number + '"], .level-grid [data-level="' + number + '"], .level-card[data-level="' + number + '"]');
  const list = (title, discovery, games, extra = {}) => ({ title, discovery, games, ...extra });
  const face = [
    ['les yeux', 'atelier-visages/assets/preview_yeux.webp'],
    ['les cheveux', 'atelier-visages/assets/preview_cheveux.webp'],
    ['le nez', 'atelier-visages/assets/preview_nez.webp'],
    ['la bouche', 'atelier-visages/assets/preview_bouche.webp'],
    ['les oreilles', 'atelier-visages/assets/preview_oreilles.webp'],
    ['les lunettes', 'atelier-visages/assets/preview_lunettes.webp']
  ];
  const clothes = [
    ['un tee-shirt', 'atelier-habillage/assets/vignettes/apercu_tshirt.webp'],
    ['un pantalon', 'atelier-habillage/assets/vignettes/apercu_pantalon.webp'],
    ['une jupe', 'atelier-habillage/assets/vignettes/apercu_jupe.webp'],
    ['des baskets', 'atelier-habillage/assets/vignettes/apercu_baskets.webp'],
    ['une robe', 'atelier-habillage/assets/vignettes/apercu_robe.webp'],
    ['un chapeau', 'atelier-habillage/assets/vignettes/apercu_chapeau_classique.webp']
  ];
  const foods = [
    ['du poulet','atelier-repas/assets/poulet.webp'],
    ['du riz','atelier-repas/assets/riz.webp'],
    ['des carottes','atelier-repas/assets/carottes.webp'],
    ['un yaourt','atelier-repas/assets/yaourt.webp'],
    ['une glace','atelier-repas/assets/glace.webp'],
    ['de l’eau','atelier-repas/assets/eau.webp']
  ];
  const bodyThumbs = {
    'qui-est-ce-douleurs': 'qui-est-ce-douleurs', 'qui-est-ce-monstres': 'qui-est-ce-monstres',
    'qui-est-ce-visages': 'qui-est-ce-visages', 'fabrique-ton-monstre': 'fabrique-ton-monstre',
    'atelier-visages': 'atelier-des-visages'
  };
  const configs = {
    'tous-au-sommet': list('Tous au sommet !', activity('Découvrir','#discover-tab'),
      [activity('Jouer','#play-tab')], { nativeMenu: true }),
    'les-transports': list('Les moyens de transport',
      activity('Découvrir · Série 1', 'a[href="#discover-1"]'), [
        activity('Découvrir · Série 2', 'a[href="#discover-2"]'),
        activity('Trouve le transport · Série 1', 'a[href="#quiz-1"]'),
        activity('Trouve le transport · Série 2', 'a[href="#quiz-2"]'),
        activity('Associe le mot et l’image · Série 1', 'a[href="#pairs-1"]'),
        activity('Associe le mot et l’image · Série 2', 'a[href="#pairs-2"]'),
        activity('Construis la phrase', 'a[href="#phrase-1"]'),
        activity('Choisis aussi à ou en', 'a[href="#phrase-2"]')
      ], { nativeMenu: true }),
    'les-metiers': list('Les métiers', activity('Découvrir','[data-mode="discover"]'),
      [activity('Trouve le portrait','[data-mode="portraits"]'),activity('Qui est-ce ? Où travaille-t-il ou elle ?','[data-mode="gender"]')]),
    'les-lieux-de-la-ville': list('Les lieux de la ville', activity('Découvrir','[data-mode="discover"]'),
      [activity('Trouve le lieu','[data-mode="places"]'),activity('Que fais-tu ?','[data-mode="actions"]')]),
    'les-drapeaux': list('Les pays', activity('Découvrir','#show-discovery'),
      [activity('Trouver le drapeau, puis le pays','#start-quiz',null,true)]),
    'les-nationalites': list('Les nationalités', activity('Découvrir','#decouvrir'),
      [activity('Jouer avec les nationalités','#jouer',null,true)]),
    'les-matieres-a-lecole': list('Les matières à l’école', activity('Découvrir','#open-subjects'),
      [activity('Associer les matières aux images','#subject-play-tab','#open-subjects'),activity('L’emploi du temps','#open-schedule')]),
    'que-fait-il-que-fait-elle': list('Que fait-il ? Que fait-elle ?', activity('Découvrir','[data-mode="discover"]'),
      [activity('Trouve l’action','[data-mode="quiz"]'),activity('Memory','[data-mode="memory"]')]),
    'la-routine-quotidienne': list('La routine quotidienne', activity('Découvrir','[data-start="discover"]'),
      [activity('Trouver l’image','[data-start="pictures"]'),activity('Trouver l’horloge','[data-start="clocks"]')]),
    'dans-la-classe': list('Dans la classe', activity('Découvrir','#mode-list .mode:nth-child(1)'),
      [activity('Montrer le mobilier','#mode-list .mode:nth-child(2)'),activity('Compter dans la classe','#mode-list .mode:nth-child(3)'),activity('Situer les objets','#mode-list .mode:nth-child(4)')]),
    'qui-est-ce-douleurs': list('Qui est-ce ? Les douleurs', [
      ['J’ai mal à la tête.'], ['J’ai mal au bras.'], ['J’ai mal à la jambe.'],
      ['un pansement','qui-est-ce-douleurs/assets/pansement.webp'], ['un bandage']
    ], [activity('Qui est-ce ? En classe','#choose-cards','#class-mode'),activity('Qui est-ce ? En autonomie','#solo-mode'),activity('L’infirmerie','#choose-infirmary','#class-mode')]),
    'qui-est-ce-monstres': list('Qui est-ce ? Corps de monstres', face,
      [activity('Jouer en classe','#class-mode'),activity('Jouer en autonomie','#solo-mode')]),
    'atelier-visages': list('L’atelier des visages', face,
      [level(1,'Les traits du visage'),level(2,'Les couleurs et les accessoires'),level(3,'Les émotions et les négations')]),
    'fabrique-ton-monstre': list('Fabrique ton monstre !', face, [activity('Fabriquer un monstre','#screen [data-start]')]),
    'qui-est-ce-visages': list('Qui est-ce ? Visages', face,
      [activity('Jouer en classe','#class-mode'),activity('Jouer en autonomie','#solo-mode')]),
    'atelier-habillage': list('L’atelier des vêtements', clothes,
      [level(1,'Les vêtements de base'),level(2,'Les vêtements et les accessoires'),level(3,'Les négations')]),
    'quiestcevetements': list('Qui est-ce ? Les vêtements', clothes,
      [activity('Jouer en classe','#classMode'),activity('Jouer en autonomie','#soloMode')]),
    'pique-nique-famille': list('Le pique-nique en famille', activity('Découvrir','#discover'),
      [activity('Préparer les sandwichs','#sandwich'),oral()]),
    'marche-fruits': list('Au marché', activity('Découvrir','#discover'),
      [activity('Faire les courses','#shopping'),oral()]),
    'cafe-boissons': list('Au café', activity('Découvrir','#discover'),
      [activity('Servir les boissons','#serving'),oral()]),
    'cantine-menus': list('À la cantine', activity('Découvrir','#discover'),
      [activity('Préparer les plateaux','#start'),oral('#start-oral')]),
    'les-repas-de-la-journee': list('Les repas de la journée', activity('Découvrir','#start-discover'),
      [activity('Préparer les repas','#start-play'), activity('Et toi, que veux-tu manger ?','#start-free')]),
    'au-restaurant': list('Au restaurant', activity('Découvrir','#start-discover'),
      [activity('Prendre les commandes','#start-play')], { levels: ['images','mots'] }),
    'atelier-repas': list('À table', foods,
      [level(1,'Préparer le repas'),level(2,'Préparer le repas et le dessert'),level(3,'Préparer le repas, le dessert et la boisson'),oral()]),
    'compose-salade': list('Je compose ma salade', [
      ['de la salade','compose-salade/assets/salade.webp'], ['des tomates','compose-salade/assets/tomates.webp'],
      ['du concombre','compose-salade/assets/concombre.webp'], ['un peu de'], ['beaucoup de'], ['pas de']
    ], [activity('Reconnaître les quantités','[data-start="1"]'),activity('Composer une salade','[data-start="2"]'),oral()]),
    'la-cuisine': list('Dans la cuisine',
      ['la fourchette','le couteau','la cuillère','l’assiette','le verre','le bol'].map((word, i) => [word,'la-cuisine/assets/objets.png',i%5,Math.floor(i/5)]),
      [activity('Placer les objets','#start'),activity('Placer les objets et les aliments','#start-2')]),
    'familles-aliments': list('Les familles d’aliments', activity('Découvrir','#start-discover'),
      [activity('Trouver la famille','#start-classify'),activity('Remplir le panier','#start-basket'),
       {...activity('Trouve l’intrus','#start-intruder'),thumbnail:'miniatures/trouve-l-intrus.jpg'}], { levels: ['cp','ce1'] }),
    'la-meteo-du-jour': list('La météo du jour', activity('Découvrir','[data-mode="discover"]','#brand'),
      [activity('Écouter et trouver','[data-mode="listen"]','#brand'),activity('Dire le temps qu’il fait','[data-mode="oral"]','#brand'),
       activity('Choisir une tenue en autonomie','[data-mode="solo"]','#brand'),activity('Choisir une tenue en classe','[data-mode="class"]','#brand')], { levels: ['CP','CE1'] }),
    'le-bulletin-meteo': list('Le bulletin météo', [
      ['Il y a du soleil.'], ['Il y a des nuages.'], ['Il pleut.'], ['Il neige.'], ['Il y a du vent.'], ['Il y a de l’orage.']
    ], [activity('Bulletin de la France','button[data-country="france"]','[data-home]'),activity('Bulletin de la Malaisie','button[data-country="malaisie"]','[data-home]')]),
    'les-mots-de-noel': list('Les mots de Noël', activity('Découvrir','#discover-mode','[data-week="0"]'),
      [activity('Écouter et montrer','#quiz-mode','[data-week="0"]'),activity('Décorer le sapin','#workshop-mode','[data-week="0"]'),
       activity('Habiller le père Noël','#workshop-mode','[data-week="1"]'),activity('L’histoire de Noël','#story-tab')])
  };
  const slug = externalClothes ? 'quiestcevetements' :
    path[0] === 'la-meteo' ? (path[1] === 'le-bulletin-meteo.html' ? 'le-bulletin-meteo' : path[1] === 'activites.html' ? '' : 'la-meteo-du-jour') :
    path[0] === 'vacances-et-fetes' ? (path[1] === 'les-mots-de-noel.html' ? 'les-mots-de-noel' : '') : path[0]?.replace(/\.html$/, '');
  const game = configs[slug];
  if (!game) return;

  const create = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  function button(className, text, action) {
    const el = create('button', className, text);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }
  function image(src) {
    const el = create('img','');
    el.alt = '';
    el.src = new URL(src, site).href;
    return el;
  }

  function init() {
    if (document.querySelector('#fle-game-menu') || (game.nativeMenu && document.querySelector('[data-fle-native-menu]'))) return;
    const available = item => !item.optional || [...document.querySelectorAll(item.selector)].some(el => !el.hidden && !el.disabled);
    const discovery = Array.isArray(game.discovery) ? { title: 'Découvrir', vocabulary: game.discovery } : game.discovery;
    const choices = [discovery, ...game.games.filter(available)];
    const style = create('link','');
    style.rel = 'stylesheet';
    style.href = new URL('fle-beginner.css?v=1', assets).href;
    document.head.append(style);

    const dialog = create('dialog','fle-beginner-menu');
    dialog.id = 'fle-game-menu';
    dialog.setAttribute('aria-labelledby','fle-menu-title');
    const panel = create('div','fle-beginner-panel');
    const sheet = create('div','fle-beginner-sheet');
    const tools = create('div','fle-beginner-tools');
    const close = button('fle-beginner-quiet','Retour au jeu', () => dismiss());
    const home = create('a','fle-beginner-logo');
    home.href = site.href;
    home.target = '_top';
    home.setAttribute('aria-label','FLE Lab, accueil');
    home.append(image('fle-lab-bandeau.jpg'));
    tools.append(home);
    const teacher = [...document.querySelectorAll('a[href]')].find(link => link.getAttribute('href').includes('mode=prof'));
    if (teacher) {
      const settings = create('a','fle-beginner-quiet','Espace professeur');
      settings.href = teacher.href;
      tools.append(settings);
    }
    if (window.FLEFullscreen) {
      const fullscreen = button('fle-beginner-quiet','⛶', () => window.FLEFullscreen.toggle());
      fullscreen.setAttribute('aria-label','Basculer le plein écran');
      tools.append(fullscreen);
    }
    tools.append(close);
    const hero = create('div','fle-beginner-hero');
    const title = create('h2','',game.title);
    title.id = 'fle-menu-title';
    const thumbnail = bodyThumbs[slug] ? 'le-corps-humain/miniatures/' + bodyThumbs[slug] + '.webp' : 'miniatures/' + slug + '.jpg';
    hero.append(title, image(thumbnail));
    const levelRow = create('div','fle-beginner-levels');
    if (game.levels) {
      levelRow.setAttribute('aria-label','Choisir un niveau');
      for (const item of game.levels) {
        const original = document.querySelector('[data-level="' + item + '"]');
        if (!original) continue;
        const copy = button('fle-beginner-quiet', original.textContent.trim(), () => {
          original.click();
          for (const el of levelRow.children) el.setAttribute('aria-pressed', String(el === copy));
        });
        copy.setAttribute('aria-pressed', original.getAttribute('aria-pressed') ?? 'false');
        levelRow.append(copy);
      }
    }
    const nav = create('ol','fle-beginner-activities');
    choices.forEach((choice, i) => {
      const entry = create('li','');
      const shortcut = button('fle-beginner-entry', '', () => select(choice, i));
      const explanation = i === 0 ? create('small','','Les mots à écouter et à observer') : null;
      const copy = create('span','fle-beginner-entry-copy');
      copy.append(create('strong','',choice.title));
      if (explanation) copy.append(explanation);
      shortcut.append(create('span','fle-beginner-index',String(i+1)),copy);
      if (choice.thumbnail) {
        const thumbnail = image(choice.thumbnail);
        thumbnail.classList.add('intruder-menu-thumb');
        shortcut.append(thumbnail);
      }
      entry.append(shortcut);
      nav.append(entry);
    });
    const feedback = create('p','fle-beginner-feedback');
    feedback.setAttribute('role','status');
    sheet.append(tools,hero,levelRow,nav,feedback);
    panel.append(sheet);
    dialog.append(panel);
    document.body.append(dialog);
    const start = button('fle-beginner-trigger','Activités', () => resume());
    let used = false;
    const header = document.querySelector('header');
    (header?.querySelector('[data-fullscreen-slot],.header-actions') || header || document.body).append(start);
    if (!header) start.classList.add('fle-beginner-floating');
    start.setAttribute('aria-haspopup','dialog');

    function dismiss() {
      window.speechSynthesis?.cancel();
      if (dialog.open) dialog.close();
    }
    function showMain() {
      panel.querySelector('.fle-beginner-vocabulary')?.remove();
      sheet.hidden = false;
      feedback.textContent = '';
    }
    function showVocabulary(words) {
      sheet.hidden = true;
      const section = create('section','fle-beginner-vocabulary');
      const bar = create('div','fle-beginner-vocab-top');
      const back = button('fle-beginner-quiet','← Activités', () => {
        window.speechSynthesis?.cancel();
        showMain();
        nav.querySelector('button')?.focus();
      });
      bar.append(back,create('h3','','Découvrir'));
      const cards = create('div','fle-beginner-vocab-grid');
      for (const [word, src, col, row] of words) {
        const card = button('fle-beginner-word','', () => {
          if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') return;
          window.speechSynthesis.cancel();
          const phrase = new SpeechSynthesisUtterance(word);
          phrase.lang = 'fr-FR';
          phrase.rate = .86;
          window.speechSynthesis.speak(phrase);
        });
        card.setAttribute('aria-label','Écouter : ' + word);
        if (Number.isInteger(col)) {
          const tile = create('span','fle-beginner-sprite');
          tile.style.backgroundImage = 'url("' + new URL(src, site).href + '")';
          tile.style.backgroundPosition = col * 25 + '% ' + row * (100/3) + '%';
          tile.setAttribute('aria-hidden','true');
          card.append(tile);
        } else if (src) card.append(image(src));
        card.append(create('span','',word),create('small','','🔊'));
        cards.append(card);
      }
      section.append(bar,cards);
      panel.append(section);
      back.focus();
    }
    function resume() {
      showMain();
      close.hidden = !used;
      if (!dialog.open && typeof dialog.showModal === 'function') dialog.showModal();
    }
    function select(choice, index, restarting = false) {
      if (choice.vocabulary) {
        showVocabulary(choice.vocabulary);
        return;
      }
      if (choice.reset) document.querySelector(choice.reset)?.click();
      const target = choice.selector && document.querySelector(choice.selector);
      if (!target) {
        if (used && !restarting) {
          try {
            sessionStorage.setItem('fle-beginner-reopen:' + slug, String(index));
            location.reload();
            return;
          } catch { /* Keep the current screen if browser storage is disabled. */ }
        }
        feedback.textContent = 'Cette activité est indisponible. Choisis une autre activité.';
        return;
      }
      used = true;
      dismiss();
      target.click();
    }
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (!sheet.hidden && used) dismiss();
      else if (sheet.hidden) {
        window.speechSynthesis?.cancel();
        showMain();
      }
    });
    let reopen = null;
    try {
      const key = 'fle-beginner-reopen:' + slug;
      reopen = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
    } catch { /* Browser storage is optional. */ }
    const direct = slug === 'familles-aliments' && page.searchParams.get('activite') === 'intrus'
      ? choices.findIndex(choice => choice.selector === '#start-intruder') : -1;
    if (direct >= 0) {
      select(choices[direct], direct);
      return;
    }
    resume();
    if (reopen !== null && choices[Number(reopen)]) select(choices[Number(reopen)], Number(reopen), true);
  }

  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init, { once: true });
})();

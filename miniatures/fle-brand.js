(() => {
  'use strict';
  const source = document.currentScript;
  if (!source?.src) return;
  const assets = new URL('.', source.src);
  const site = new URL('..', assets);
  const sections = {
    'la-nourriture': { art: 'nourriture-bandeau.png', cutout: true },
    'le-corps-humain': { art: 'le-corps-humain.jpg' },
    'les-vetements': { art: 'les-vetements.jpg' },
    'la-meteo': { art: 'la-meteo.jpg' },
    'la-maison': { art: 'la-maison.jpg' },
    'vacances-et-fetes': { art: 'vacances-et-fetes.jpg' },
  };

  function sectionKey(path) {
    const segments = path.replace(/\/$/, '').split('/');
    const page = segments[1];
    if (!sections[page]) return null;
    if (page === 'la-meteo') return segments[2] === 'activites.html' ? page : null;
    return segments.length === 2 || segments.length === 3 && segments[2] === 'index.html' ? page : null;
  }

  function element(doc, tag, className) {
    const node = doc.createElement(tag);
    node.className = className;
    return node;
  }

  function brand(doc) {
    const link = element(doc, 'a', 'fle-brand-mark');
    link.href = site.href;
    link.target = '_top';
    link.setAttribute('aria-label', 'FLE Lab, accueil');
    link.dataset.flePortalBack = '';
    const logo = doc.createElement('img');
    logo.src = new URL('fle-lab-bandeau.jpg', site).href;
    logo.alt = 'FLE Lab';
    logo.width = 1440;
    logo.height = 336;
    link.append(logo);
    return link;
  }

  function applyMasthead(doc, header, isSection) {
    const logo = brand(doc);
    const oldBrand = header.querySelector(':scope > .brand, :scope > .wordmark, :scope > .header-inner > .brand');
    const houseBrand = isSection && header.querySelector(':scope > span');
    const previous = oldBrand || houseBrand;
    if (previous) {
      previous.classList.add('fle-legacy-brand');
      previous.before(logo);
    } else header.prepend(logo);
    header.classList.add(isSection ? 'fle-section-mast' : 'fle-game-mast');
  }

  function applySection(doc, key) {
    const config = sections[key];
    const header = doc.querySelector('header');
    const hero = doc.querySelector('main .hero, main .folder-heading, main .card');
    const title = hero?.querySelector('h1');
    if (!header || !title) return;
    applyMasthead(doc, header, true);
    const banner = element(doc, 'section', 'fle-section-banner');
    const copy = element(doc, 'div', 'fle-section-copy');
    if (!title.id) title.id = 'fle-section-title';
    banner.setAttribute('aria-labelledby', title.id);
    copy.append(title);
    const description = hero.querySelector('.hero-text p, :scope > p');
    if (description) copy.append(description);
    const art = element(doc, 'div', config.cutout ? 'fle-section-art fle-section-cutout' : 'fle-section-art');
    const image = doc.createElement('img');
    image.src = new URL(config.art, assets).href;
    image.alt = '';
    image.decoding = 'async';
    art.append(image);
    banner.append(copy, art);
    if (key === 'la-maison') {
      hero.querySelector('.eyebrow')?.remove();
      hero.querySelector('.house-miniature')?.remove();
      hero.before(banner);
    } else hero.replaceWith(banner);
    doc.title = title.textContent.trim() + ' · FLE Lab';
    doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#102f53');
    doc.documentElement.classList.add('fle-section-theme');
  }

  function applyGame(doc) {
    const header = doc.querySelector('body header');
    const heading = doc.querySelector('h1');
    if (!heading) return;
    doc.documentElement.classList.add('fle-game-theme');
    heading.classList.add('fle-game-title');
    const home = doc.querySelector('#home, .screen-home, main .welcome, main .home');
    if (home) home.classList.add('fle-game-home');
    if (header && !header.contains(home)) applyMasthead(doc, header, false);
    else if (home || heading.parentElement) {
      const mark = element(doc, 'div', 'fle-game-mark-row');
      mark.append(brand(doc));
      if (home) home.prepend(mark);
      else heading.before(mark);
    }
  }

  function apply(doc) {
    if (!doc?.body || doc.documentElement.dataset.fleBrandReady === 'true') return;
    const address = new URL(doc.URL);
    if (address.origin !== site.origin || !address.pathname.startsWith(site.pathname)) return;
    doc.documentElement.dataset.fleBrandReady = 'true';
    const frame = doc.querySelector('#player iframe');
    if (frame) frame.addEventListener('load', () => {
      try { apply(frame.contentDocument); } catch { /* An external game owns its page. */ }
    });
    const relative = address.pathname.slice(site.pathname.length);
    if (!relative || relative === 'index.html') return;
    const stylesheet = doc.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('fle-brand.css?v=1', assets).href;
    doc.head.append(stylesheet);
    const key = sectionKey('/' + relative);
    if (key) {
      applySection(doc, key);
      return;
    }
    applyGame(doc);
    if (!relative.startsWith('la-maison/')) {
      const menu = doc.createElement('script');
      menu.src = new URL('fle-beginner.js?v=intrus-20261204', assets).href;
      doc.head.append(menu);
    }
  }

  apply(document);
})();

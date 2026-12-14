(() => {
  const thumbnailBase = new URL('.', document.currentScript.src);
  const siteBase = new URL('..', thumbnailBase);
  if (!document.querySelector('script[data-fle-brand-script]')) {
    const brand = document.createElement('script');
    brand.src = new URL('fle-brand.js?v=1', thumbnailBase).href;
    brand.dataset.fleBrandScript = '';
    document.head.append(brand);
  }
  const available = new Set([
    'atelier-des-verbes', 'atelier-habillage', 'atelier-repas', 'au-restaurant', 'cafe-boissons',
    'cantine-menus', 'compose-salade', 'dans-la-classe', 'dire-voir-prendre-venir', 'en-ville',
    'familles-aliments', 'jeu-de-loie-quatre-verbes', 'jeu-de-loie-verbes-et-mots-interrogatifs',
    'les-repas-de-la-journee', 'la-cuisine', 'la-maison', 'la-meteo-du-jour', 'la-meteo', 'la-nourriture',
    'la-routine-quotidienne', 'le-bulletin-meteo', 'le-corps-humain', 'les-detectives-des-questions',
    'les-drapeaux', 'les-matieres-a-lecole', 'les-mots-de-noel', 'les-nationalites', 'les-transports',
    'les-lieux-de-la-ville', 'les-prepositions-de-lieu', 'les-vetements', 'marche-fruits', 'mission-terre-ce1', 'pique-nique-famille', 'quiestcevetements',
    'que-fait-il-que-fait-elle', 'tour-du-monde-des-verbes', 'tous-au-sommet', 'vacances-et-fetes'
  ]);
  const clothingGame = 'https://thomasgorlier01-lgtm.github.io/quiestcevetements/';

  const style = document.createElement('style');
  style.textContent = `
    [data-fle-miniatures] .art.fle-miniature-ready {
      height: auto;
      aspect-ratio: 16 / 9;
    }
    [data-fle-miniatures] .art.fle-miniature-ready::before,
    [data-fle-miniatures] .art.fle-miniature-ready::after,
    [data-fle-miniatures] .art.fle-miniature-ready .character,
    [data-fle-miniatures] .art.fle-miniature-ready .bubble {
      display: none;
    }
    [data-fle-miniatures] .fle-miniature {
      position: absolute;
      inset: 0;
      display: block;
      visibility: hidden;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    [data-fle-miniatures] .fle-miniature-ready .fle-miniature {
      visibility: visible;
    }
  `;
  document.head.append(style);

  function thumbnailFor(link) {
    const target = new URL(link);
    if (target.origin === siteBase.origin && target.pathname.startsWith(siteBase.pathname)) {
      const relativePath = target.pathname.slice(siteBase.pathname.length);
      const [segment] = relativePath.split('/');
      const folder = segment.replace(/\.html$/, '');
      const activity = relativePath === 'vacances-et-fetes/les-mots-de-noel.html'
        ? 'les-mots-de-noel'
        : folder;
      if (available.has(activity)) return new URL(activity + '.jpg', thumbnailBase);
    }
    if (target.origin + target.pathname === clothingGame) {
      return new URL('quiestcevetements.jpg', thumbnailBase);
    }
    return null;
  }

  function addImages(grid) {
    for (const card of grid.querySelectorAll('a.game[href]')) {
      const artwork = card.querySelector('.art');
      if (!artwork || artwork.querySelector('img') || artwork.dataset.fleMiniatureTried) continue;

      const source = thumbnailFor(card.href);
      if (!source) continue;

      const image = document.createElement('img');
      image.className = 'fle-miniature';
      image.alt = '';
      image.width = 720;
      image.height = 405;
      image.loading = 'lazy';
      image.decoding = 'async';

      artwork.dataset.fleMiniatureTried = 'true';
      image.addEventListener('load', () => artwork.classList.add('fle-miniature-ready'), { once: true });
      image.addEventListener('error', () => image.remove(), { once: true });
      image.src = source.href;
      artwork.append(image);
    }
  }

  for (const grid of document.querySelectorAll('[data-fle-miniatures]')) {
    addImages(grid);
    const observer = new MutationObserver(() => addImages(grid));
    observer.observe(grid, { childList: true });
  }
})();

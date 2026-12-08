const asset = name => 'assets/' + name + '.png';
const profiles = {
  velo: [57, 7, 25, 0], voiture: [65, 28, 13, 0], train: [69, 24, 11, 1],
  avion: [83, 23, 11, 0], bateau: [60, 24, 15, 0], pied: [48, 9, 35, 0],
  fusee: [50, 42, 20, 0], moto: [57, 10, 24, 0], bus: [85, 33, 10, 0],
  camion: [82, 26, 12, 0], 'sous-marin': [78, 61, 11, 0],
  montgolfiere: [50, 82, 26, 0], trottinette: [52, 2, 28, 0], ski: [51, 10, 29, 0],
};
const walkingAndRiding = ['velo', 'moto', 'trottinette', 'ski'];
const air = ['avion', 'montgolfiere', 'fusee'];
const water = ['bateau', 'sous-marin'];
const landscapes = ['ecole', 'campagne', 'montagne', 'ville'];

function path(ctx, fill, draw) {
  ctx.beginPath();
  draw(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  path(ctx, fill, p => p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
}
function outline(ctx, color, width, draw) {
  ctx.beginPath();
  draw(ctx);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function cloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, 6, 43, 12, '#fcfdff');
  ellipse(ctx, -12, 0, 16, 13, '#fcfdff');
  ellipse(ctx, 7, -4, 22, 17, '#fcfdff');
  ctx.restore();
}
function trees(ctx, positions) {
  for (const [x, y, scale] of positions) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#957860';
    ctx.fillRect(-4, -22, 8, 25);
    ellipse(ctx, 0, -30, 22, 29, '#79ad8f');
    ellipse(ctx, -6, -36, 13, 20, '#a3c8a0');
    ctx.restore();
  }
}
function coast(ctx) {
  path(ctx, '#f3dfad', p => {
    p.moveTo(0, 315); p.quadraticCurveTo(500, 325, 850, 171);
    p.lineTo(960, 176); p.lineTo(960, 360); p.lineTo(0, 360);
  });
  for (const [x, y] of [[86, 206], [219, 298], [510, 242], [724, 273], [843, 171]]) {
    outline(ctx, '#d8f3ef', 3, p => {
      p.moveTo(x, y); p.quadraticCurveTo(x + 16, y - 6, x + 35, y); p.lineTo(x + 51, y);
    });
  }
}
function eiffel(ctx) {
  const curve = p => {
    p.moveTo(674, 265); p.bezierCurveTo(704, 248, 724, 149, 728, 80);
    p.lineTo(739, 80); p.bezierCurveTo(746, 153, 764, 247, 795, 265);
  };
  outline(ctx, '#74615e', 10, curve);
  outline(ctx, '#74615e', 5, p => {
    p.moveTo(733, 83); p.lineTo(733, 62);
    p.moveTo(718, 145); p.lineTo(749, 145);
    p.moveTo(698, 220); p.lineTo(769, 220);
    p.moveTo(698, 220); p.lineTo(749, 145);
    p.moveTo(769, 220); p.lineTo(718, 145);
    p.moveTo(704, 259); p.quadraticCurveTo(734, 207, 765, 259);
    p.moveTo(690, 242); p.lineTo(776, 242);
  });
}
function petronas(ctx) {
  ctx.fillStyle = '#a0b7c7';
  ctx.fillRect(697, 154, 78, 12);
  ctx.fillStyle = '#e9eff2';
  ctx.fillRect(699, 154, 78, 3);
  for (const x of [679, 753]) {
    outline(ctx, '#68849b', 4, p => { p.moveTo(x + 16, 78); p.lineTo(x + 16, 51); });
    for (const [top, width, bottom] of [[78, 10, 109], [102, 18, 130], [124, 25, 150], [146, 32, 179], [174, 40, 218], [210, 49, 265]]) {
      ctx.fillStyle = '#809fb4';
      ctx.fillRect(x + 16 - width / 2, top, width, bottom - top);
      ctx.fillStyle = '#c3d5dc';
      ctx.fillRect(x + 14 - width / 2, top + 2, width + 4, 3);
      ctx.fillStyle = '#eaf1f3';
      ctx.fillRect(x + 13, top + 4, 3, bottom - top - 4);
    }
  }
}
function moon(ctx) {
  for (const [x, y, r] of [[56, 59, 2], [174, 88, 3], [270, 45, 2], [386, 90, 2], [502, 48, 3], [865, 52, 2], [815, 237, 3], [944, 179, 2], [600, 46, 2], [311, 221, 2], [71, 238, 3], [467, 290, 2]]) {
    ellipse(ctx, x, y, r, r, '#fff0c3');
  }
  ellipse(ctx, 737, 158, 94, 94, '#faf0cb');
  for (const [x, y, rx, ry] of [[724, 119, 16, 12], [764, 164, 24, 19], [695, 175, 11, 13], [730, 207, 14, 11], [775, 111, 10, 9]]) {
    ellipse(ctx, x, y, rx, ry, '#ddd0ad');
  }
}
function paint(canvas, place, transport) {
  const ctx = canvas.getContext('2d');
  const space = place === 'lune';
  const aquatic = water.includes(transport) || place === 'mer';
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, space ? '#232e56' : '#c4e7f5');
  sky.addColorStop(1, space ? '#54628d' : '#f3f9fb');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 360);
  if (space) { moon(ctx); return; }
  cloud(ctx, 147, 64, 1.1);
  cloud(ctx, 399, 41, 0.7);
  cloud(ctx, 855, 71, 0.9);
  if (aquatic) {
    path(ctx, transport === 'sous-marin' ? '#8bcddd' : '#a5d7e3', p => {
      p.moveTo(0, 133); p.quadraticCurveTo(540, 169, 960, 138);
      p.lineTo(960, 360); p.lineTo(0, 360);
    });
    coast(ctx);
    if (place === 'mer') {
      path(ctx, '#efad80', p => {
        p.moveTo(724, 226); p.quadraticCurveTo(774, 158, 828, 226); p.closePath();
      });
      outline(ctx, '#886d63', 4, p => { p.moveTo(776, 221); p.lineTo(770, 272); });
    }
    return;
  }
  path(ctx, '#b5d6b1', p => {
    p.moveTo(0, 173); p.quadraticCurveTo(183, 99, 409, 192);
    p.quadraticCurveTo(672, 92, 960, 177); p.lineTo(960, 360); p.lineTo(0, 360);
  });
  path(ctx, '#9bc697', p => {
    p.moveTo(0, 228); p.quadraticCurveTo(181, 272, 424, 210);
    p.quadraticCurveTo(737, 161, 960, 240); p.lineTo(960, 360); p.lineTo(0, 360);
  });
  trees(ctx, [[65, 227, .8], [132, 216, .6], [491, 211, .65], [549, 209, .52], [875, 244, 1.02], [911, 253, .89]]);
  path(ctx, transport === 'ski' ? '#f0f7f9' : '#e9d6bd', p => {
    p.moveTo(0, 290); p.quadraticCurveTo(660, 270, 713, 238);
    p.quadraticCurveTo(725, 235, 771, 241);
    p.quadraticCurveTo(673, 314, 412, 360); p.lineTo(0, 360);
  });
  if (transport === 'train') {
    for (const y of [290, 304]) {
      outline(ctx, '#8a8280', 3, p => {
        p.moveTo(0, y + 16); p.quadraticCurveTo(399, y - 2, 563, y - 30);
      });
    }
  }
}
function art(name, className) {
  const image = new Image();
  image.src = asset(name);
  image.className = className;
  image.alt = '';
  image.draggable = false;
  return image;
}

export function createScene(place, transport, pronoun) {
  const scene = document.createElement('div');
  scene.className = 'scene';
  scene.setAttribute('role', 'img');
  scene.setAttribute('aria-label', 'Scène du trajet à décrire');
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 360;
  paint(canvas, place, transport);
  scene.append(canvas);
  if (landscapes.includes(place)) {
    const destination = art(place, 'destination ' + place);
    scene.append(destination);
  } else if (place === 'france') eiffel(canvas.getContext('2d'));
  else if (place === 'malaisie') petronas(canvas.getContext('2d'));

  const vehicle = document.createElement('div');
  vehicle.className = 'vehicle vehicle-' + transport;
  if (air.includes(transport)) vehicle.classList.add('air');
  if (water.includes(transport)) vehicle.classList.add('water');
  const [x, y, size, flip] = profiles[transport];
  vehicle.style.setProperty('--face-x', x + '%');
  vehicle.style.setProperty('--face-y', y + '%');
  vehicle.style.setProperty('--face-size', size + '%');

  const model = art(transport === 'pied' ? 'marche' : transport, 'model');
  if (flip) model.classList.add('flip');
  vehicle.append(model);
  if (walkingAndRiding.includes(transport)) {
    const shirt = document.createElement('div');
    shirt.className = 'rider-shirt ' + (pronoun === 'Elle' ? 'girl' : 'boy');
    vehicle.append(shirt);
  }
  vehicle.append(art(pronoun === 'Elle' ? 'fille' : 'garcon', 'face'));
  scene.append(vehicle);
  return scene;
}

import {groups,courses,partLabels,makeOrders,speechFor,checkAnswer} from './data.js';
import {playAudio,stopAudio} from './audio.js';

const $ = id => document.getElementById(id);
let level = 'images', discovering = false, orders = [], guestIndex = 0, courseIndex = 0;
let score = 0, errors = [], picks = {}, kept = {}, failed = false, passed = false;

function element(tag, text, className) {
 const node = document.createElement(tag);
 if (text) node.textContent = text;
 if (className) node.className = className;
 return node;
}
function picture(item) {
 if (item.image) {
  const img = element('img');
  img.alt = '';
  img.src = item.image;
  return img;
 }
 const tile = element('span','', 'menu-tile');
 tile.setAttribute('aria-hidden','true');
 tile.style.backgroundPosition = (item.tile%4)*100/3+'% '+Math.floor(item.tile/4)*100/3+'%';
 return tile;
}
function view(id) {
 stopAudio();
 for (const s of ['home','restaurant','results']) $(s).hidden = s!==id;
}
function changeLevel(button) {
 level = button.dataset.level;
 document.body.dataset.menuMode = level;
 document.querySelectorAll('[data-level]').forEach(choice => {
  if (choice.tagName==='BUTTON') choice.setAttribute('aria-pressed',String(choice===button));
 });
 if (!$('restaurant').hidden) render();
}
function currentOrder() { return orders[guestIndex]; }
function currentCourse() { return courses[courseIndex]; }
function listen() {
 if (discovering || passed || $('restaurant').hidden) return;
 const order = currentOrder();
 const course = currentCourse().id;
 const words = speechFor(order,course);
 playAudio(course==='entree' ? ['serveur',...words] : words);
}
function resetCourse() {
 picks = {};
 kept = {};
 failed = false;
 passed = false;
 $('feedback').textContent = '';
 render();
}
function start(discovery) {
 discovering = discovery;
 orders = discovery ? [] : makeOrders();
 guestIndex = 0;
 courseIndex = 0;
 score = 0;
 errors = [];
 view('restaurant');
 resetCourse();
 if (!discovery) listen();
}
function categoryButton(course,i) {
 const button = element('button');
 button.type = 'button';
 button.setAttribute('aria-label',course.label);
 button.setAttribute('aria-current',i===courseIndex?'step':'false');
 button.append(element('span',level==='images'?course.icon:course.label));
 button.disabled = !discovering;
 if (discovering) button.onclick = () => {
  stopAudio();
  courseIndex = i;
  resetCourse();
 };
 return button;
}
function option(item,part) {
 const button = element('button','', 'option');
 button.type = 'button';
 button.setAttribute('aria-label',item.name);
 button.dataset.item = item.id;
 button.append(level==='images'?picture(item):element('span',item.name));
 if (discovering) {
  button.onclick = () => playAudio([item.id]);
 } else {
  button.setAttribute('aria-pressed',String(picks[part]===item.id));
  if (kept[part]===item.id) button.classList.add('correct');
  button.disabled = passed || Boolean(kept[part]);
  button.onclick = () => {
   if (part==='dessert' && item.id!==picks.dessert) delete picks.parfum;
   picks[part] = item.id;
   $('feedback').textContent = '';
   renderOptions();
   $('options').querySelector('[data-item="'+item.id+'"]')?.focus({preventScroll:true});
  };
 }
 return button;
}
function renderOptions() {
 const course = currentCourse();
 const displayParts = [...course.parts];
 if (course.id==='dessert' && (discovering || picks.dessert==='glace')) displayParts.push('parfum');
 const sections = displayParts.map(part => {
  const row = element('section','', 'menu-group');
  const label = partLabels[part];
  if (label) {
   const title = element('h3',level==='images'?label[1]:label[0]);
   title.setAttribute('aria-label',label[0]);
   row.append(title);
  }
  const grid = element('div','', 'options-grid');
  grid.append(...groups[part].map(item => option(item,part)));
  row.append(grid);
  return row;
 });
 $('options').replaceChildren(...sections);
 $('validate').disabled = displayParts.some(part => !picks[part]);
}
function render() {
 const marker = $('speaker-marker');
 marker.hidden = discovering;
 if (!discovering) {
  const guest = currentOrder().guest;
  marker.style.left = guest.x+'%';
  marker.style.top = guest.y+'%';
 }
 $('progress').textContent = discovering ? 'Découvrir' : currentOrder().guest.name+' · '+(guestIndex+1)+' / '+orders.length;
 $('listen').hidden = discovering || passed;
 const vegetarian = !discovering && currentCourse().id==='plat' && currentOrder().vegetarian;
 $('dialogue').hidden = !vegetarian;
 $('dialogue').textContent = vegetarian ? (level==='images'?'🌱':'🌱 Je ne mange pas de viande.') : '';
 $('courses').replaceChildren(...courses.map(categoryButton));
 $('validate').hidden = discovering || passed;
 $('next').hidden = !passed;
 $('next').textContent = courseIndex < courses.length-1 ? 'Rubrique suivante →'
  : guestIndex < orders.length-1 ? 'Commande suivante →' : 'Voir le bilan →';
 renderOptions();
}
function validate() {
 const course = currentCourse();
 const answer = checkAnswer(currentOrder()[course.id],picks);
 if (answer.correct) {
  if (!failed) score++;
  passed = true;
  kept = answer.kept;
  $('feedback').textContent = '✓ C’est la bonne commande !';
 } else {
  if (!failed) errors.push({guest:currentOrder().guest.name,course:course.label});
  failed = true;
  kept = answer.kept;
  picks = {...kept};
  $('feedback').textContent = Object.keys(kept).length
   ? 'Réécoute la commande. Les bons choix restent en vert.'
   : 'Réécoute la commande, puis essaie encore.';
 }
 render();
}
function advance() {
 if (courseIndex < courses.length-1) {
  courseIndex++;
 } else if (guestIndex < orders.length-1) {
  guestIndex++;
  courseIndex = 0;
 } else {
  view('results');
  $('score').textContent = score+' / 20 rubriques réussies au premier essai';
  $('errors').replaceChildren(...errors.map(error => element('li',error.guest+' · '+error.course)));
  if (!errors.length) $('errors').append(element('li','Toutes les commandes ont été servies au premier essai.'));
  return;
 }
 resetCourse();
 listen();
}
document.querySelectorAll('button[data-level]').forEach(button => {button.onclick = () => changeLevel(button);});
document.querySelectorAll('[data-home]').forEach(button => {button.onclick = () => view('home');});
$('start-discover').onclick = () => start(true);
$('start-play').onclick = $('replay').onclick = () => start(false);
$('listen').onclick = listen;
$('validate').onclick = validate;
$('next').onclick = advance;
document.body.dataset.menuMode = level;
document.addEventListener('visibilitychange',() => {if (document.hidden) stopAudio();});

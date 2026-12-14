"use strict";

const byId = id => document.getElementById(id);
const lastCase = 35;
const kids = [
  ["Corail", "#ff827f", "#dd9c72", "#3c242c"],
  ["Menthe", "#6eeac8", "#8b523c", "#261d2b"],
  ["Citron", "#ffdb6b", "#f3bd98", "#7f462d"],
  ["Lilas", "#cbabff", "#b37858", "#34262e"],
  ["Azuré", "#65cffa", "#9c5e45", "#24202b"],
  ["Rose", "#ff9bce", "#efb88f", "#50332c"],
  ["Orange", "#ffb174", "#724634", "#201d27"],
  ["Pistache", "#bce88e", "#c88762", "#4b352e"]
];
const challengeFamilies = typeof families === "undefined"
  ? { verbs: "Verbes du 3ᵉ groupe", complements: "Compléments", questions: "Mots interrogatifs" }
  : families;
const groups = Object.fromEntries(Object.keys(challengeFamilies).map(family => [family, [...new Set(deck[family].map(card => card.group))]]));
const storageKey = document.documentElement.dataset.questionHistory || "flelab-mission-terre-questions";
const board = byId("board");
const cardDialog = byId("card");
const cells = [];
const points = [[8, 13]];
const dicePips = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
let positions, current, stage, target, rollTimer, turns, previousCount;
let familyBag, groupBags, seen, activeDrag;
let history = {};
try {
  history = JSON.parse(localStorage.getItem(storageKey) || "{}");
} catch {
  // The game still works when browser storage is disabled.
}

function shuffle(values) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function drawQuestion(space) {
  if (!familyBag.length) familyBag = shuffle(Object.keys(challengeFamilies));
  const family = familyBag.pop();
  if (!groupBags[family].length) groupBags[family] = shuffle(groups[family]);
  const group = groupBags[family].pop();
  const recent = history[space] || [];
  const eligible = deck[family].filter(question => !recent.includes(question.id));
  const fresh = eligible.filter(question => !seen.has(question.id));
  const preferred = fresh.filter(question => question.group === group);
  const choices = preferred.length ? preferred : fresh.length ? fresh : eligible;
  const question = choices[Math.floor(Math.random() * choices.length)];
  seen.add(question.id);
  history[space] = [question.id, ...recent].slice(0, 16);
  try {
    localStorage.setItem(storageKey, JSON.stringify(history));
  } catch {
    // Keep the in-memory history for subsequent games on this page.
  }
  return { family, question };
}

function place(element, x, y) {
  element.style.left = x + "%";
  element.style.top = y + "%";
}

function drawBoard() {
  const origin = document.createElement("span");
  origin.className = "origin";
  place(origin, ...points[0]);
  byId("route").append(origin);
  for (let space = 1; space <= lastCase; space++) {
    const row = Math.floor((space - 1) / 7);
    const offset = (space - 1) % 7;
    const column = row % 2 ? 6 - offset : offset;
    const x = 18 + 10.8 * column + 1.6 * Math.sin(row * 1.7 + column * .7);
    const y = 13 + 18 * row + 2.2 * Math.sin(column * 1.1 + row * .5);
    points.push(space === lastCase ? [91, 86] : [x, y]);
    const button = document.createElement("button");
    button.type = "button";
    button.className = space === lastCase ? "cell finish" : "cell";
    button.textContent = space;
    button.setAttribute("aria-label", space === lastCase ? "Case 35, la Terre" : "Case " + space);
    place(button, ...points[space]);
    button.addEventListener("click", () => landOn(space));
    byId("cells").append(button);
    cells.push(button);
  }
  const segments = points.slice(1).map(() => {
    const segment = document.createElement("i");
    segment.className = "route-line";
    byId("route").append(segment);
    return segment;
  });
  const lineLayout = () => {
    const width = byId("route").clientWidth;
    const height = byId("route").clientHeight;
    segments.forEach((segment, index) => {
      const [x, y] = points[index];
      const dx = (points[index + 1][0] - x) * width / 100;
      const dy = (points[index + 1][1] - y) * height / 100;
      place(segment, x, y);
      segment.style.width = Math.hypot(dx, dy) + "px";
      segment.style.transform = "translateY(-50%) rotate(" + Math.atan2(dy, dx) + "rad)";
    });
  };
  new ResizeObserver(lineLayout).observe(board);
  lineLayout();
}

function astronaut(index) {
  const kid = document.createElement("span");
  const [, suit, skin, hair] = kids[index];
  kid.className = "kid";
  kid.setAttribute("aria-hidden", "true");
  kid.style.setProperty("--suit", suit);
  kid.style.setProperty("--skin", skin);
  kid.style.setProperty("--hair", hair);
  kid.innerHTML = '<span class="suit"></span><span class="helmet"><span class="visor"><span class="face"></span></span></span>';
  return kid;
}

function render() {
  byId("roll").disabled = stage !== "ready";
  cells.forEach(cell => {
    // During a move, allow taps on any case so pupils can try counting the spaces.
    cell.disabled = stage !== "move";
  });
  const roster = byId("roster");
  const tokens = byId("tokens");
  roster.replaceChildren();
  tokens.replaceChildren();

  positions.forEach((space, index) => {
    const name = kids[index][0];
    const entry = document.createElement("div");
    entry.className = "roster-item" + (index === current ? " current" : "");
    entry.setAttribute("aria-label", name + (space ? ", case " + space : ", au départ"));
    entry.title = name + (space ? " · Case " + space : " · Départ");
    entry.append(astronaut(index), String(space || "D"));
    roster.append(entry);

    const neighbours = positions.map((position, player) => position === space ? player : -1).filter(player => player >= 0);
    const slot = neighbours.indexOf(index);
    const columns = Math.min(neighbours.length, 4);
    const active = index === current && stage === "move";
    const token = document.createElement("span");
    token.className = "token" + (active ? " active" : "");
    token.title = name;
    token.setAttribute("aria-hidden", "true");
    token.append(astronaut(index));
    const [x, y] = points[index === current && stage === "challenge" ? target : space];
    const columnOffset = (slot % 4 - (columns - 1) / 2) * 2.9;
    const verticalOffset = (slot > 3 ? 1 : -1) * 4;
    place(token, x + columnOffset, y + verticalOffset);
    if (active) {
      token.addEventListener("pointerdown", startDrag);
      token.addEventListener("pointermove", moveDrag);
      token.addEventListener("pointerup", endDrag);
      token.addEventListener("pointercancel", endDrag);
    }
    tokens.append(token);
  });
  byId("turn").textContent = stage === "won" ? kids[current][0] + " a gagné !" : "À " + kids[current][0] + " de jouer";
}

function status(message) {
  byId("status").textContent = message;
}

function paintDie(value) {
  const die = byId("die");
  die.setAttribute("aria-label", "Dé, " + value);
  [...die.children].forEach((pip, index) => pip.classList.toggle("visible", dicePips[value - 1].includes(index)));
}

function startGame(count) {
  clearInterval(rollTimer);
  byId("die").classList.remove("rolling");
  previousCount = count;
  byId("count").value = count;
  positions = Array(count).fill(0);
  current = 0;
  target = null;
  activeDrag = null;
  stage = "ready";
  turns = 0;
  familyBag = [];
  groupBags = Object.fromEntries(Object.keys(challengeFamilies).map(family => [family, []]));
  seen = new Set();
  paintDie(1);
  status("Lance le dé pour quitter Nébula.");
  render();
}

function roll() {
  if (stage !== "ready") return;
  stage = "rolling";
  render();
  status("Le dé tourne…");
  byId("die").classList.add("rolling");
  let frames = 0;
  rollTimer = setInterval(() => {
    const value = 1 + Math.floor(Math.random() * 6);
    paintDie(value);
    if (++frames < 8) return;
    clearInterval(rollTimer);
    byId("die").classList.remove("rolling");
    target = Math.min(lastCase, positions[current] + value);
    stage = "move";
    render();
    cells[positions[current]].focus();
    const instruction = target < positions[current] + value ? " Arrête-toi sur la case 35." : " Compte les cases, puis avance ton pion.";
    status("Le dé indique " + value + "." + instruction);
  }, 85);
}

function startDrag(event) {
  if (activeDrag || (event.pointerType === "mouse" && event.button !== 0)) return;
  const token = event.currentTarget;
  activeDrag = { id: event.pointerId, left: token.style.left, top: token.style.top };
  token.setPointerCapture(event.pointerId);
  token.classList.add("dragging");
}

function moveDrag(event) {
  if (activeDrag?.id !== event.pointerId) return;
  const rect = byId("tokens").getBoundingClientRect();
  place(event.currentTarget, (event.clientX - rect.left) / rect.width * 100, (event.clientY - rect.top) / rect.height * 100);
}

function endDrag(event) {
  if (activeDrag?.id !== event.pointerId) return;
  const token = event.currentTarget;
  token.style.left = activeDrag.left;
  token.style.top = activeDrag.top;
  token.classList.remove("dragging");
  activeDrag = null;
  if (event.type !== "pointerup") return;
  const hit = document.elementFromPoint(event.clientX, event.clientY);
  // Hide the drag target for hit testing if the pointer is still over the original token.
  if (hit?.closest(".token")) {
    token.style.pointerEvents = "none";
    const under = document.elementFromPoint(event.clientX, event.clientY);
    token.style.pointerEvents = "";
    const index = cells.indexOf(under);
    if (index >= 0) landOn(index + 1);
    return;
  }
  const index = cells.indexOf(hit);
  if (index >= 0) landOn(index + 1);
}

function formatPrompt(prompt) {
  const element = byId("prompt");
  element.replaceChildren();
  prompt.split(/\[([^\]]+)\]/).forEach((part, index) => {
    if (index % 2) {
      const mark = document.createElement("mark");
      mark.textContent = part;
      element.append(mark);
    } else {
      element.append(part);
    }
  });
}

function landOn(space) {
  if (stage !== "move") return;
  if (space !== target) {
    status("Recompte les cases depuis ton pion en suivant les numéros.");
    return;
  }
  stage = "challenge";
  render();
  const { family, question } = drawQuestion(space);
  byId("category").textContent = challengeFamilies[family] + " · Case " + space;
  byId("card-title").textContent = question.title;
  byId("direction").textContent = question.direction;
  formatPrompt(question.prompt);
  byId("answer-label").textContent = question.open ? "Une réponse possible" : "Réponse";
  byId("solution").textContent = question.answer;
  byId("answer").hidden = true;
  byId("wrong").hidden = true;
  byId("right").hidden = true;
  byId("reveal").hidden = false;
  cardDialog.showModal();
}

function judge(correct) {
  if (stage !== "challenge" || byId("answer").hidden) return;
  if (correct) positions[current] = target;
  cardDialog.close();
  if (correct && target === lastCase) {
    stage = "won";
    status("La case 35 est validée.");
    render();
    byId("winner").textContent = kids[current][0] + " a posé le pied sur Terre après avoir réussi le dernier défi.";
    byId("victory").showModal();
    return;
  }
  const player = kids[current][0];
  turns++;
  current = (current + 1) % positions.length;
  target = null;
  stage = "ready";
  status(correct ? player + " avance. Lance le dé pour le tour suivant." : player + " revient à sa position de départ pour ce tour.");
  render();
  byId("roll").focus();
}

byId("roll").addEventListener("click", roll);
byId("reveal").addEventListener("click", () => {
  byId("reveal").hidden = true;
  byId("answer").hidden = false;
  byId("wrong").hidden = false;
  byId("right").hidden = false;
  byId("right").focus();
});
cardDialog.addEventListener("cancel", event => event.preventDefault());
byId("right").addEventListener("click", () => judge(true));
byId("wrong").addEventListener("click", () => judge(false));
byId("rules").addEventListener("click", () => byId("help").showModal());
byId("reset").addEventListener("click", () => {
  if (turns || stage === "move" || stage === "rolling" || stage === "won") {
    byId("restart").returnValue = "";
    byId("restart").showModal();
  } else {
    startGame(previousCount);
  }
});
byId("count").addEventListener("change", event => {
  if (turns || stage !== "ready") {
    byId("restart").returnValue = "";
    byId("restart").showModal();
  } else {
    startGame(Number(event.target.value));
  }
});
byId("restart").addEventListener("close", () => {
  if (byId("restart").returnValue === "restart") startGame(Number(byId("count").value));
  else byId("count").value = previousCount;
});
byId("victory").addEventListener("close", () => {
  if (byId("victory").returnValue === "restart") startGame(previousCount);
});

drawBoard();
startGame(Number(byId("count").value));

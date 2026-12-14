"use strict";

const families = {
  verbs: "Conjugaison", find: "Le verbe",
  negative: "La négation", questions: "Les questions"
};
const deck = Object.fromEntries(Object.keys(families).map(family => [family, []]));

function addCard(family, group, title, direction, prompt, answer, open = false) {
  const cards = deck[family];
  cards.push({ id: family + "-" + cards.length, group, title, direction, prompt, answer, open });
}

const subjects = ["Je", "Tu", "Elle", "Nous", "Vous", "Ils"];
// Each row gives one context in space and one context from everyday life.
const verbData = [
  ["avoir",   "ai as a avons avez ont",                         "des photos de la Lune",      "un livre à la maison"],
  ["être",    "suis es est sommes êtes sont",                   "dans la fusée",              "au parc"],
  ["aller",   "vais vas va allons allez vont",                  "sur la Lune",                "à la piscine"],
  ["faire",   "fais fais fait faisons faites font",            "un tour autour de la Terre", "un gâteau au chocolat"],
  ["aimer",   "aime aimes aime aimons aimez aiment",            "regarder les étoiles",       "les crêpes"],
  ["chanter", "chante chantes chante chantons chantez chantent", "dans la fusée",              "sous la douche"],
  ["danser",  "danse danses danse dansons dansez dansent",      "sur la Lune",                "dans le salon"],
  ["dessiner","dessine dessines dessine dessinons dessinez dessinent", "des planètes",          "un chat"],
  ["écouter", "écoute écoutes écoute écoutons écoutez écoutent", "un message de la Terre",      "une chanson"],
  ["jouer",   "joue joues joue jouons jouez jouent",            "aux cartes dans la fusée",   "au ballon dans le jardin"],
  ["manger",  "mange manges mange mangeons mangez mangent",     "une soupe dans la fusée",    "une pomme au goûter"],
  ["marcher", "marche marches marche marchons marchez marchent", "sur la Lune",                 "dans le parc"],
  ["parler",  "parle parles parle parlons parlez parlent",      "à la radio",                 "avec les voisins"],
  ["regarder","regarde regardes regarde regardons regardez regardent", "la Terre par la fenêtre", "un dessin animé"],
  ["sauter",  "saute sautes saute sautons sautez sautent",      "sur la Lune",                "dans les flaques"]
];

function sentence(subject, form, tail, negative = false) {
  const elide = /^[aàâeéèêëiîoôuùûy]/i.test(form);
  if (negative) {
    const part = tail.replace(/^(un|une|des) (\S)/i, (_, article, initial) =>
      /^[aàâeéèêëiîoôuùûy]/i.test(initial) ? "d’" + initial : "de " + initial);
    return subject + (elide ? " n’" : " ne ") + form + " pas " + part + ".";
  }
  return (subject === "Je" && elide ? "J’" : subject + " ") + form + " " + tail + ".";
}

verbData.forEach(([verb, words, space, everyday], verbIndex) => {
  const forms = words.split(" ");
  subjects.forEach((subject, index) => {
    const inSpace = (index + verbIndex) % 2 === 0;
    const tail = inSpace ? space : everyday;
    const otherTail = inSpace ? everyday : space;
    addCard("verbs", verb, "Conjugue au présent", "Dis toute la phrase avec le verbe au présent.",
      "[" + subject + " (" + verb + ")] " + tail + ".", sentence(subject, forms[index], tail));
    const form = forms[index];
    const affirmative = sentence(subject, form, otherTail);
    const negative = sentence(subject, form, otherTail, true);
    if (index < 4) {
      addCard("negative", "mettre à la forme négative", "Mets la phrase à la forme négative",
        "Utilise « ne… pas » ou « n’… pas ».", affirmative, negative);
    } else {
      addCard("negative", "revenir à la forme affirmative", "Mets la phrase à la forme affirmative",
        "Enlève « ne… pas » ou « n’… pas ».", negative, affirmative);
    }
  });
});

const finding = [
  ["Mila regarde les étoiles.", "regarde", "regarder"],
  ["Les cosmonautes arrivent sur la Lune.", "arrivent", "arriver"],
  ["La fusée décolle ce soir.", "décolle", "décoller"],
  ["Noé écoute un message de la Terre.", "écoute", "écouter"],
  ["Nous marchons sur la Lune.", "marchons", "marcher"],
  ["Les enfants jouent aux cartes dans la fusée.", "jouent", "jouer"],
  ["Les cosmonautes parlent à la radio.", "parlent", "parler"],
  ["Je dessine une planète.", "dessine", "dessiner"],
  ["Tu sautes très haut sur la Lune.", "sautes", "sauter"],
  ["Les étoiles brillent dans le ciel.", "brillent", "briller"],
  ["Le chat joue avec une balle.", "joue", "jouer"],
  ["Vous mangez des crêpes au goûter.", "mangez", "manger"],
  ["Je range mes jouets dans ma chambre.", "range", "ranger"],
  ["Zoé chante sous la douche.", "chante", "chanter"],
  ["Vous dansez dans le salon.", "dansez", "danser"],
  ["Nous regardons un dessin animé.", "regardons", "regarder"],
  ["Les enfants n’écoutent pas la radio.", "écoutent", "écouter"],
  ["Tu ne parles pas au téléphone.", "parles", "parler"],
  ["Mila est dans la fusée.", "est", "être"],
  ["Les cosmonautes ont des casques.", "ont", "avoir"],
  ["Je vais à la piscine.", "vais", "aller"],
  ["Il ne fait pas de gâteau.", "fait", "faire"],
  ["Vous êtes dans la cuisine.", "êtes", "être"],
  ["Elles font un tour autour de la Terre.", "font", "faire"]
];
finding.forEach(([phrase, form, infinitive], index) => {
  const nameVerb = index % 3 === 1;
  addCard("find", nameVerb ? "infinitif" : "verbe conjugué", nameVerb ? "Trouve le verbe et son infinitif" : "Quel est le verbe ?",
    nameVerb ? "Dis le verbe de la phrase, puis donne son infinitif." : "Dis le verbe que tu entends dans la phrase.", phrase,
    "« " + form + " »" + (nameVerb ? " → « " + infinitive + " »" : ""));
});

const questionScenes = {
  Qui: [
    ["[Mila] écoute un message de la Terre.", "Qui écoute un message de la Terre ?"],
    ["[Noé] joue aux cartes dans la fusée.", "Qui joue aux cartes dans la fusée ?"],
    ["[Les cosmonautes] marchent sur la Lune.", "Qui marche sur la Lune ?"],
    ["[Zoé] regarde les étoiles.", "Qui regarde les étoiles ?"],
    ["[Le chat] joue avec la balle.", "Qui joue avec la balle ?"],
    ["[Papa] fait des crêpes.", "Qui fait des crêpes ?"],
    ["[Lina] a un vélo rouge.", "Qui a un vélo rouge ?"],
    ["[Les enfants] dansent dans le salon.", "Qui danse dans le salon ?"]
  ],
  Quand: [
    ["La fusée décolle [ce soir].", "Quand est-ce que la fusée décolle ?"],
    ["Les cosmonautes arrivent [demain].", "Quand est-ce que les cosmonautes arrivent ?"],
    ["Mila regarde les étoiles [la nuit].", "Quand est-ce que Mila regarde les étoiles ?"],
    ["Noé écoute un message [le matin].", "Quand est-ce que Noé écoute un message ?"],
    ["Lina joue au ballon [après le goûter].", "Quand est-ce que Lina joue au ballon ?"],
    ["Noé va à la piscine [le samedi].", "Quand est-ce que Noé va à la piscine ?"],
    ["Sami range ses jouets [avant le dîner].", "Quand est-ce que Sami range ses jouets ?"],
    ["Les enfants mangent des crêpes [le dimanche].", "Quand est-ce que les enfants mangent des crêpes ?"]
  ],
  Où: [
    ["Mila est [dans la fusée].", "Où est Mila ?"],
    ["Les cosmonautes marchent [sur la Lune].", "Où est-ce que les cosmonautes marchent ?"],
    ["Noé range son casque [sous son siège].", "Où est-ce que Noé range son casque ?"],
    ["Les enfants jouent aux cartes [dans la fusée].", "Où est-ce que les enfants jouent aux cartes ?"],
    ["Lina joue au ballon [dans le jardin].", "Où est-ce que Lina joue au ballon ?"],
    ["Léo va [à la piscine].", "Où est-ce que Léo va ?"],
    ["Le chat est [sous la table].", "Où est le chat ?"],
    ["Sami fait un gâteau [dans la cuisine].", "Où est-ce que Sami fait un gâteau ?"]
  ]
};

Object.entries(questionScenes).forEach(([word, scenes]) => {
  scenes.forEach(([phrase, question], index) => {
    addCard("questions", word, index % 2 ? "Choisis le mot et pose la question" : "Pose une question avec « " + word.toLowerCase() + " »",
      index % 2 ? "Commence par « qui », « quand » ou « où ». Les mots en couleur donnent la réponse." :
        "Les mots en couleur donnent la réponse.", phrase, question, true);
    addCard("questions", word, "Réponds à la question", "Dis une phrase complète.",
      question, phrase.replace(/[\[\]]/g, ""), true);
  });
});

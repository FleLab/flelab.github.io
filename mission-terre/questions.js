"use strict";

const deck = { verbs: [], complements: [], questions: [] };

function addCard(family, group, title, direction, prompt, answer, open = false) {
  deck[family].push({ id: family + "-" + deck[family].length, group, title, direction, prompt, answer, open });
}

// Each verb has one everyday context and one space context.
const verbData = [
  ["venir", "viens viens vient venons venez viennent", "dîner à la maison", "voir la fusée"],
  ["prendre", "prends prends prend prenons prenez prennent", "le bus le matin", "une photo de la Lune"],
  ["pouvoir", "peux peux peut pouvons pouvez peuvent", "jouer dans le jardin", "voir la Terre depuis la fusée"],
  ["vouloir", "veux veux veut voulons voulez veulent", "manger une glace", "marcher sur la Lune"],
  ["dire", "dis dis dit disons dites disent", "bonjour aux voisins", "au revoir avant de monter dans la fusée"],
  ["voir", "vois vois voit voyons voyez voient", "un chat dans la rue", "des étoiles par la fenêtre de la fusée"],
  ["aller", "vais vas va allons allez vont", "au marché le samedi", "sur la Lune"],
  ["faire", "fais fais fait faisons faites font", "un gâteau au chocolat", "un tour autour de la Terre"],
  ["devoir", "dois dois doit devons devez doivent", "attendre le bus", "mettre un casque avant le départ"],
  ["écrire", "écris écris écrit écrivons écrivez écrivent", "une carte à un ami", "un message depuis la fusée"],
  ["lire", "lis lis lit lisons lisez lisent", "une bande dessinée avant de dormir", "un livre sur les étoiles"],
  ["comprendre", "comprends comprends comprend comprenons comprenez comprennent", "l’histoire du film", "le message envoyé depuis la Terre"],
  ["apprendre", "apprends apprends apprend apprenons apprenez apprennent", "à faire du vélo", "le nom des planètes"]
];

const subjects = ["Je", "Tu", "Elle", "Nous", "Vous", "Ils"];

function sentence(index, form, tail, negative = false) {
  const vowel = /^[aàâeéèêëiîoôuùûy]/i.test(form);
  if (negative) return subjects[index] + (vowel ? " n’" : " ne ") + form + " pas " + tail + ".";
  const subject = index === 0 && vowel ? "J’" : subjects[index] + " ";
  return subject + form + " " + tail + ".";
}

verbData.forEach(([verb, words, everyday, space]) => {
  const forms = words.split(" ");
  forms.forEach((form, index) => {
    const firstTail = index % 2 ? space : everyday;
    const secondTail = index % 2 ? everyday : space;
    addCard("verbs", verb, "Conjugue au présent",
      "Dis toute la phrase en conjuguant le verbe entre parenthèses.",
      subjects[index] + " [(" + verb + ")] " + firstTail + ".", sentence(index, form, firstTail));
    const next = (index + 3) % subjects.length;
    addCard("verbs", verb, "Change le sujet",
      "Remplace le sujet par « " + subjects[next].toLowerCase() + " » et dis la nouvelle phrase.",
      sentence(index, form, secondTail), sentence(next, forms[next], secondTail));
    addCard("verbs", verb, "Dis le contraire",
      "Transforme cette phrase avec ne… pas ou n’… pas.",
      sentence(index, form, firstTail), sentence(index, form, firstTail, true));
  });
});

// Each scene pairs a simple clause with three removable complements and plausible replacements.
const scenes = [
  { base: "les astronautes ont observé", object: "des étoiles lointaines",
    parts: ["pendant le voyage", "dans leur fusée", "avec soin"],
    replacements: ["hier soir", "sur la Lune", "en silence"] },
  { base: "Sami prépare un gâteau",
    parts: ["le dimanche matin", "dans la cuisine", "avec soin"],
    replacements: ["après le déjeuner", "chez sa grand-mère", "sans se presser"] },
  { base: "Nora promène son chien",
    parts: ["après le dîner", "dans le parc", "tranquillement"],
    replacements: ["ce matin", "près de chez elle", "en courant"] },
  { base: "les enfants jouent au ballon",
    parts: ["le samedi", "dans le jardin", "sans faire de bruit"],
    replacements: ["avant le goûter", "sur la plage", "en riant"] },
  { base: "Lina range ses livres",
    parts: ["avant de dormir", "dans sa chambre", "rapidement"],
    replacements: ["ce matin", "dans le salon", "avec soin"] },
  { base: "Maïa lit une histoire",
    parts: ["avant le dîner", "sur le canapé", "à voix haute"],
    replacements: ["le matin", "dans sa chambre", "tout doucement"] },
  { base: "nous avons mangé nos sandwichs",
    parts: ["à midi", "sur la plage", "en silence"],
    replacements: ["un peu plus tard", "dans le jardin", "sans nous presser"] },
  { base: "les astronautes ont marché",
    parts: ["après le déjeuner", "sur la Lune", "lentement"],
    replacements: ["ce matin", "près de la fusée", "à petits pas"] },
  { base: "Léo range son casque",
    parts: ["avant le départ", "dans la fusée", "avec soin"],
    replacements: ["le lendemain", "près de la porte", "rapidement"] },
  { base: "nous avons pris des photos",
    parts: ["pendant la sortie", "près de la fusée", "avec soin"],
    replacements: ["hier matin", "sur la Lune", "en riant"] },
  { base: "Maya raconte une histoire",
    parts: ["avant de dormir", "dans la fusée", "à voix basse"],
    replacements: ["après le repas", "près de la fenêtre", "en chuchotant"] },
  { base: "les cosmonautes ont salué leurs amis",
    parts: ["après leur retour", "devant la fusée", "joyeusement"],
    replacements: ["hier soir", "à la maison", "en souriant"] }
];
const complementTypes = ["de temps", "de lieu", "de manière"];
const capital = value => value[0].toUpperCase() + value.slice(1);

function sceneSentence({base, object}, [time, place, manner] = []) {
  const action = object ? [base, manner, object] : [base, manner];
  return capital([time && time + ",", ...action, place].filter(Boolean).join(" ")) + ".";
}

scenes.forEach(scene => {
  const { parts, replacements } = scene;
  const source = sceneSentence(scene, parts);
  complementTypes.forEach((type, part) => {
    const variants = parts.map((value, position) => position === part ? replacements[part] : value);
    const added = parts.map((value, position) => position === part ? value : null);
    addCard("complements", "Repérer", "Repère le complément",
      "Quel groupe de mots est le complément " + type + " ?",
      source, "« " + parts[part] + " »");
    addCard("complements", "Remplacer", "Modifie la phrase",
      "Remplace le complément " + type + " par un autre complément " + type + ". Garde les autres informations.",
      source, sceneSentence(scene, variants), true);
    addCard("complements", "Ajouter", "Enrichis la phrase",
      "Ajoute un complément " + type + " et dis la phrase complète.",
      sceneSentence(scene), sceneSentence(scene, added), true);
  });
});

const questionData = {
  "Qui": [
    ["[Lina] a préparé le goûter.", "Qui a préparé le goûter ?"],
    ["[Le père de Nora] promène le chien.", "Qui promène le chien ?"],
    ["[Maïa] aide son frère à faire du vélo.", "Qui aide son frère à faire du vélo ?"],
    ["[Sami] pilote la fusée.", "Qui pilote la fusée ?"],
    ["Léo partage son repas avec [la pilote].", "Avec qui est-ce que Léo partage son repas ?"],
    ["[Nora] a pris une photo de la Lune.", "Qui a pris une photo de la Lune ?"]
  ],
  "Quand": [
    ["Les enfants vont à la piscine [le samedi].", "Quand est-ce que les enfants vont à la piscine ?"],
    ["Sami sort le chien [après le dîner].", "Quand est-ce que Sami sort le chien ?"],
    ["Lina a acheté des pommes [hier matin].", "Quand est-ce que Lina a acheté des pommes ?"],
    ["La fusée part [demain matin].", "Quand est-ce que la fusée part ?"],
    ["Maya a vu la Terre [pendant le voyage].", "Quand est-ce que Maya a vu la Terre ?"],
    ["Les astronautes reviennent [ce soir].", "Quand est-ce que les astronautes reviennent ?"]
  ],
  "Où": [
    ["Sami a retrouvé son ballon [sous le lit].", "Où est-ce que Sami a retrouvé son ballon ?"],
    ["Les enfants mangent une glace [dans le parc].", "Où est-ce que les enfants mangent une glace ?"],
    ["Nora lit une histoire [dans sa chambre].", "Où est-ce que Nora lit une histoire ?"],
    ["Léo dort [dans la fusée].", "Où est-ce que Léo dort ?"],
    ["Les astronautes ont marché [sur la Lune].", "Où est-ce que les astronautes ont marché ?"],
    ["Maïa a posé son casque [près de la porte].", "Où est-ce que Maïa a posé son casque ?"]
  ],
  "Pourquoi": [
    ["Sami prend son parapluie [parce qu’il pleut].", "Pourquoi est-ce que Sami prend son parapluie ?"],
    ["Lina mange un sandwich [parce qu’elle a faim].", "Pourquoi est-ce que Lina mange un sandwich ?"],
    ["Noé parle doucement [parce que sa sœur dort].", "Pourquoi est-ce que Noé parle doucement ?"],
    ["Nora met son casque [parce qu’elle va sortir de la fusée].", "Pourquoi est-ce que Nora met son casque ?"],
    ["Les astronautes sourient [parce qu’ils voient la Terre].", "Pourquoi est-ce que les astronautes sourient ?"],
    ["Léo a pris une photo [parce que la Lune était très belle].", "Pourquoi est-ce que Léo a pris une photo ?"]
  ],
  "Comment": [
    ["Lina découpe le gâteau [avec soin].", "Comment est-ce que Lina découpe le gâteau ?"],
    ["Les enfants ferment la porte [sans faire de bruit].", "Comment est-ce que les enfants ferment la porte ?"],
    ["Nora a lu son histoire [à voix haute].", "Comment est-ce que Nora a lu son histoire ?"],
    ["Les astronautes ont marché [lentement] sur la Lune.", "Comment est-ce que les astronautes ont marché sur la Lune ?"],
    ["Sami a posé son casque [tout doucement].", "Comment est-ce que Sami a posé son casque ?"],
    ["Maya a parlé à son ami [à voix basse] dans la fusée.", "Comment est-ce que Maya a parlé à son ami dans la fusée ?"]
  ],
  "Qu’est-ce que": [
    ["Nora mange [une tartine].", "Qu’est-ce que Nora mange ?"],
    ["Sami a acheté [des tomates].", "Qu’est-ce que Sami a acheté ?"],
    ["Les enfants regardent [un dessin animé].", "Qu’est-ce que les enfants regardent ?"],
    ["Lina voit [une étoile filante].", "Qu’est-ce que Lina voit ?"],
    ["Maïa a photographié [la Lune].", "Qu’est-ce que Maïa a photographié ?"],
    ["Les astronautes portent [un casque].", "Qu’est-ce que les astronautes portent ?"]
  ],
  "Est-ce que": [
    ["Nora prend le bus ce matin.", "Est-ce que Nora prend le bus ce matin ?"],
    ["On peut jouer dehors.", "Est-ce qu’on peut jouer dehors ?"],
    ["Il a mangé le dernier morceau de gâteau.", "Est-ce qu’il a mangé le dernier morceau de gâteau ?"],
    ["La fusée part ce soir.", "Est-ce que la fusée part ce soir ?"],
    ["Les cosmonautes voient la Terre.", "Est-ce que les cosmonautes voient la Terre ?"],
    ["Elle a vu une étoile filante.", "Est-ce qu’elle a vu une étoile filante ?"]
  ]
};

Object.entries(questionData).forEach(([word, prompts]) => {
  prompts.forEach(([prompt, answer], index) => {
    const closed = word === "Est-ce que";
    const direction = closed ? "Transforme cette phrase en question avec « Est-ce que »."
      : index % 2 ? "Pose une question avec « " + word + " » pour obtenir le groupe surligné."
      : "Trouve le mot interrogatif, puis pose une question pour obtenir le groupe surligné.";
    addCard("questions", word, closed ? "Pose une question oui/non" : "Formule une question",
      direction, prompt, answer, !closed);
  });
});

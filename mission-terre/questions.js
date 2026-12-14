"use strict";

const deck = { verbs: [], complements: [], questions: [] };

function addCard(family, group, title, direction, prompt, answer, open = false) {
  deck[family].push({ id: family + "-" + deck[family].length, group, title, direction, prompt, answer, open });
}

// Each line gives the six present-tense forms and two contexts that work with every subject.
const verbData = [
  ["venir", "viens viens vient venons venez viennent", "avec le groupe", "à l’observatoire"],
  ["prendre", "prends prends prend prenons prenez prennent", "le sac de secours", "la carte du ciel"],
  ["pouvoir", "peux peux peut pouvons pouvez peuvent", "observer la Lune", "ouvrir le hublot"],
  ["vouloir", "veux veux veut voulons voulez veulent", "explorer cette planète", "revenir sur Terre"],
  ["dire", "dis dis dit disons dites disent", "bonjour à l’équipage", "la vérité"],
  ["voir", "vois vois voit voyons voyez voient", "la Terre par le hublot", "une comète"],
  ["aller", "vais vas va allons allez vont", "au planétarium", "vers le module de secours"],
  ["faire", "fais fais fait faisons faites font", "une pause", "un dessin de la Lune"],
  ["devoir", "dois dois doit devons devez doivent", "vérifier les casques", "suivre la carte"],
  ["écrire", "écris écris écrit écrivons écrivez écrivent", "un message à la classe", "dans le carnet de bord"],
  ["lire", "lis lis lit lisons lisez lisent", "les consignes à voix haute", "un livre sur les étoiles"],
  ["comprendre", "comprends comprends comprend comprenons comprenez comprennent", "le message radio", "les règles du jeu"],
  ["apprendre", "apprends apprends apprend apprenons apprenez apprennent", "à piloter le vaisseau", "le nom des planètes"]
];
const subjects = ["Je", "Tu", "Elle", "Nous", "Vous", "Ils"];

function sentence(index, form, tail, negative = false) {
  const vowel = /^[aàâeéèêëiîoôuùûy]/i.test(form);
  if (negative) return subjects[index] + (vowel ? " n’" : " ne ") + form + " pas " + tail + ".";
  const subject = index === 0 && vowel ? "J’" : subjects[index] + " ";
  return subject + form + " " + tail + ".";
}

verbData.forEach(([verb, words, firstTail, secondTail]) => {
  const forms = words.split(" ");
  forms.forEach((form, index) => {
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

// Independently removable time, place and manner phrases in each context.
const scenes = [
  ["Lina dessine une planète", "ce matin", "dans le vaisseau", "avec soin"],
  ["Les cosmonautes vérifient les casques", "avant le départ", "dans le hangar", "en silence"],
  ["Nous regardons les étoiles", "après le dîner", "près du hublot", "sans parler"],
  ["Sami lit son carnet", "à midi", "dans la cabine", "à voix basse"],
  ["Les enfants rangent les combinaisons", "après la sortie", "dans le vestiaire", "rapidement"],
  ["Maïa écrit un message", "le soir", "près de la radio", "avec application"],
  ["Nora raconte son voyage", "le lendemain", "dans la classe", "avec enthousiasme"],
  ["Les enfants observent la Lune", "à la tombée de la nuit", "dans le jardin", "attentivement"],
  ["Notre équipe prépare une maquette", "le mercredi", "dans l’atelier", "avec précision"],
  ["Noé photographie le ciel", "avant le lever du soleil", "sur la terrasse", "sans faire de bruit"],
  ["Tu découpes les formes", "pendant l’atelier", "dans la salle de classe", "avec précaution"],
  ["Les pilotes saluent le public", "après l’atterrissage", "devant le musée", "joyeusement"]
];
const complementTypes = ["de temps", "de lieu", "de manière"];
const alternatives = [
  ["demain matin", "avant le déjeuner", "en fin de journée"],
  ["dans le couloir", "près de la porte", "dans la salle commune"],
  ["calmement", "en souriant", "sans se presser"]
];
const capital = value => value[0].toUpperCase() + value.slice(1);
const lowerSubject = base => /^(Les|Notre|Nous|Tu) /.test(base) ? base[0].toLowerCase() + base.slice(1) : base;
const fullSentence = ([base, time, place, manner]) => capital(time) + ", " + lowerSubject(base) + " " + manner + " " + place + ".";

scenes.forEach(([base, ...parts], index) => {
  complementTypes.forEach((type, part) => {
    const source = fullSentence([base, ...parts]);
    const replacement = alternatives[part][index % 3];
    const variants = parts.map((value, position) => position === part ? replacement : value);
    addCard("complements", "Repérer", "Repère le complément",
      "Quel groupe de mots est le complément " + type + " ?",
      source, "« " + parts[part] + " »");
    addCard("complements", "Remplacer", "Modifie la phrase",
      "Remplace le complément " + type + " par un autre complément " + type + ". Garde les autres informations.",
      source, fullSentence([base, ...variants]), true);
    const added = part === 0 ? capital(parts[part]) + ", " + lowerSubject(base) : base + " " + parts[part];
    addCard("complements", "Ajouter", "Enrichis la phrase",
      "Ajoute un complément " + type + " et dis la phrase complète.",
      base + ".", added + ".", true);
  });
});

const questionData = {
  "Qui": [
    ["[Lina] pilote le vaisseau.", "Qui pilote le vaisseau ?"],
    ["[Nora et Sami] prennent les photos.", "Qui prend les photos ?"],
    ["[Maya] prépare le matériel.", "Qui prépare le matériel ?"],
    ["[Le professeur] observe la Lune avec les élèves.", "Qui observe la Lune avec les élèves ?"],
    ["Lina voyage avec [son frère].", "Avec qui Lina voyage-t-elle ?"],
    ["Noé parle à [la pilote].", "À qui Noé parle-t-il ?"]
  ],
  "Quand": [
    ["L’équipe décolle [demain matin].", "Quand est-ce que l’équipe décolle ?"],
    ["Les enfants visitent le musée [mercredi].", "Quand les enfants visitent-ils le musée ?"],
    ["Nora lit la carte [après le déjeuner].", "Quand est-ce que Nora lit la carte ?"],
    ["Le signal retentit [à minuit].", "Quand est-ce que le signal retentit ?"],
    ["La classe observe la Lune [ce soir].", "Quand est-ce que la classe observe la Lune ?"],
    ["Le pilote envoie son message [avant le départ].", "Quand le pilote envoie-t-il son message ?"]
  ],
  "Où": [
    ["Sami vérifie son casque [dans le hangar].", "Où est-ce que Sami vérifie son casque ?"],
    ["Les enfants dessinent [dans le jardin].", "Où les enfants dessinent-ils ?"],
    ["Nora écrit son message [près du hublot].", "Où est-ce que Nora écrit son message ?"],
    ["Les cosmonautes dorment [dans la cabine].", "Où est-ce que les cosmonautes dorment ?"],
    ["Lina lit son carnet [sur la terrasse].", "Où Lina lit-elle son carnet ?"],
    ["L’équipe attend [devant le musée].", "Où est-ce que l’équipe attend ?"]
  ],
  "Pourquoi": [
    ["Lina met son casque [parce qu’elle sort du vaisseau].", "Pourquoi Lina met-elle son casque ?"],
    ["Sami ferme la fenêtre [parce qu’il fait froid].", "Pourquoi est-ce que Sami ferme la fenêtre ?"],
    ["On allume la lampe [parce qu’il fait noir].", "Pourquoi est-ce qu’on allume la lampe ?"],
    ["Nora chuchote [parce que les autres dorment].", "Pourquoi Nora chuchote-t-elle ?"],
    ["L’équipage attend [parce que le signal n’est pas arrivé].", "Pourquoi est-ce que l’équipage attend ?"],
    ["Les enfants sourient [parce qu’ils voient la Terre].", "Pourquoi les enfants sourient-ils ?"]
  ],
  "Comment": [
    ["Lina pose le casque [avec précaution].", "Comment est-ce que Lina pose le casque ?"],
    ["Noé lit la consigne [à voix haute].", "Comment Noé lit-il la consigne ?"],
    ["Sami traverse la salle [sans faire de bruit].", "Comment est-ce que Sami traverse la salle ?"],
    ["Les enfants travaillent [avec soin].", "Comment est-ce que les enfants travaillent ?"],
    ["Nora marche [lentement].", "Comment Nora marche-t-elle ?"],
    ["Les cosmonautes saluent le public [joyeusement].", "Comment est-ce que les cosmonautes saluent le public ?"]
  ],
  "Qu’est-ce que": [
    ["Lina dessine [une fusée].", "Qu’est-ce que Lina dessine ?"],
    ["Sami voit [une comète].", "Qu’est-ce que Sami voit ?"],
    ["Nora prépare [un message].", "Qu’est-ce que Nora prépare ?"],
    ["Les enfants lisent [un carnet de bord].", "Qu’est-ce que les enfants lisent ?"],
    ["Maïa prend [son casque].", "Qu’est-ce que Maïa prend ?"],
    ["L’équipage observe [la Terre].", "Qu’est-ce que l’équipage observe ?"]
  ],
  "Est-ce que": [
    ["Lina voit la Lune.", "Est-ce que Lina voit la Lune ?"],
    ["Nora peut ouvrir la porte.", "Est-ce que Nora peut ouvrir la porte ?"],
    ["Sami veut partir demain.", "Est-ce que Sami veut partir demain ?"],
    ["Il prend la radio.", "Est-ce qu’il prend la radio ?"],
    ["On fait une pause.", "Est-ce qu’on fait une pause ?"],
    ["Elle vient au musée.", "Est-ce qu’elle vient au musée ?"]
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

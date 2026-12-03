# Préférence de l’utilisateur pour les jeux

Tout nouveau jeu ou toute refonte de jeu dans ce dossier doit proposer un petit bouton à icône pour entrer en plein écran et en sortir, sans recharger la page ni modifier la partie en cours.

Réutiliser `fullscreen.js` avec un chemin relatif approprié. Les jeux du portail doivent aussi fonctionner dans une iframe autorisant le plein écran. Conserver le retour par le même bouton, la synchronisation avec Échap et un affichage agrandi de secours si le navigateur ne propose pas le plein écran natif.

## Retour aux jeux de français

Chaque jeu ouvert directement ou dans un nouvel onglet propose « ← Tous les jeux » vers l’accueil du portail. Utiliser `portal-back.js`, chargé par `fullscreen.js` ou inclus directement. Pour un fichier HTML autonome, placer le lien dans l’en-tête. Conserver le retour du lecteur quand le jeu est intégré au portail.

## Miniatures des jeux

À la publication sur FLE Lab, prévoir une miniature distincte pour chaque nouveau jeu et chaque nouveau dossier. L’image, au format paysage 16:9, représente une action, un personnage ou un objet clé du jeu. Elle reste lisible en petit sur iPad pour les élèves non lecteurs. Réutiliser en priorité les illustrations pastel déjà validées. Laisser le titre en texte HTML sous l’image. Utiliser un fichier JPEG optimisé de 720 × 405 px, un texte alternatif vide quand le titre voisin identifie déjà le jeu, et un chargement différé pour les listes.

Pour les cartes des listes existantes, placer le fichier dans `miniatures/` à la racine du site et lui donner le nom du dossier du jeu suivi de `.jpg`. Les listes marquées `data-fle-miniatures` le chargent avec `miniatures/catalogue.js`. Dans un dossier à cartes statiques, donner à chaque carte un lien vers sa miniature. Vérifier la présence de l’image sur la carte d’accueil ou de rubrique avant de terminer la publication.

## Accueils et progression FLE Lab

Les dossiers utilisent le bandeau bleu profond commun avec le logo FLE Lab, le titre du dossier dans la police de l’accueil et une illustration du thème. Afficher les jeux et leurs miniatures pastel sous le bandeau.

Pour chaque jeu, proposer d’abord « 1 · Découvrir » avec les mots à observer et à écouter. Numéroter ensuite les activités du jeu en gardant leurs intitulés et leur nombre. Réutiliser les découvertes existantes ou proposer un imagier sonore pour le vocabulaire réellement utilisé. Conserver l’accès aux activités depuis les écrans de jeu.

Pour ajouter un jeu débutant au menu partagé, déclarer son imagier ou son accès Découvrir et ses activités dans `miniatures/fle-beginner.js`. Vérifier chaque entrée dans le portail et dans la page seule.

Laisser le dossier La maison et ses jeux dans leur présentation actuelle jusqu’à la reprise demandée par l’utilisateur.

# FLE Lab — La maison : journal de reprise V17

## V17 — Écran unique sans défilement (20 novembre 2026)

**Demande :** tout faire tenir sur une seule page sans devoir faire défiler sur iPad, y compris les pièces zoomées, les consignes, les six emplacements et les palettes.

**Implémentation :**
- La page occupe la hauteur réelle du viewport (`100dvh`), sans défilement vertical ni horizontal.
- Un ajustement JavaScript calcule la hauteur maximale de l'illustration en fonction du bandeau, des six niveaux et du panneau d'activité. L'image garde ses proportions ; l'élève n'a pas besoin de réduire le zoom du navigateur.
- Dans tous les paliers et modes des niveaux 1, 2, 3, l'image est immédiatement suivie des consignes, boutons et illustrations à sélectionner.
- Les palettes de niveau 2 sont organisées en six colonnes maximum (deux rangées pour les douze personnages/animaux), pour garder des étiquettes lisibles.
- Dans le niveau 3, les trois objets proposés, les six numéros et les boutons « Indice »/« Consigne suivante » restent visibles.
- Le bouton « Agrandir la pièce » du niveau 2 est conservé comme petit contrôle superposé au décor.
- Le zoom modal des pièces reste entièrement contenu dans le viewport, bouton Fermer compris.
- Les règles et contenus précédents (18 missions du niveau 3, six choix, trois chambres, deux paliers, objets réduits, masquages, niveaux 1 et 2) sont inchangés.

**Tests automatisés effectués :**
- 10 modes/paliers sur 1024×768, 768×1024, 1360×900 et 1024×600 (40 configurations) : document sans défilement, image et panneau dans le viewport, pas d'erreur JS.
- Ouverture et fermeture du zoom « Salle de bains » en paysage et portrait : fenêtre intégralement visible.
- Placement du chien au niveau 2, puis ouverture du zoom de la pièce : fonctionnement confirmé.
- Réponse correcte au niveau 3 : bouton Consigne suivante visible et accessible, progression possible.
- Les tests sont réalisés dans Chromium avec simulation tactile : il reste à confirmer le comportement sur un véritable iPad Safari.

**Important :** La V16 est conservée séparément. Aucun fichier image ou ressource pédagogique n'a été modifié pour cette version : seuls l'interface, la taille adaptative et le journal ont changé.

## Reprise pour prochaine conversation
1. Prendre `FLELab_La_maison_V17_un_ecran/index.html` et son dossier `assets` comme état actuel.
2. Ne pas réintroduire de scroll ni de panneau déroulant ; tester les changements au format iPad paysage ET portrait.
3. Conserver tous les niveaux déjà développés et la progression validée à six niveaux ; seuls les trois premiers sont jouables.
4. Prochaine étape pédagogique après validation ergonomique : niveau 4 « Que fait la famille ? ».

---

# FLE Lab — La maison : journal de reprise V16

## V16 — Modification demandée le 20 novembre 2026
- **Règle commune aux niveaux 1, 2 et 3 et à tous leurs paliers et modes** : la grande image de la maison ou de la pièce est toujours située **au-dessus** du panneau de consignes. Plus de panneau latéral à droite, même sur grand écran.
- Ordre du panneau : nom de l'activité → consigne → explication → retour de réponse → boutons « Indice » et « Consigne suivante » → progression → cartes d'objets et d'animaux.
- Les cartes de la famille, des animaux et des fournitures ne se trouvent plus dans un panneau à défilement intérieur. Le défilement éventuel concerne uniquement la page entière.
- Sur iPad **et sur grand écran**, le bouton « Consigne suivante » reste visible après réussite grâce à une barre inférieure dédiée.
- La disposition est adaptée aux orientations portrait/paysage ; les dimensions de la scène sont limitées en paysage afin de laisser de l'espace sous l'image.
- Les **18 missions du niveau 3** et leurs **six positions de réponse**, ainsi que les niveaux 1–2, sont conservés.
- Aucun changement aux illustrations, aux réponses attendues ni aux coordonnées des objets.

## Tests de validation
- Tester le niveau 1 : Je découvre, Je trouve, J'associe, Je place.
- Tester le niveau 2 : La famille, Les animaux, Tous ensemble, Mes missions.
- Tester le niveau 3 : les deux paliers, en portrait et paysage sur iPad.
- Contrôler le glisser-déposer et l'accès au bouton « Consigne suivante » après une bonne réponse.
- Sur l'iPad réel, vérifier que la largeur de l'image et le défilement de la page restent confortables.

---

## Historique conservé

# FLE Lab — La maison : journal de reprise V15

## Source
- V14 : `La_maison_FLELab_V14_lexique_reinvesti.zip` conservée comme version précédente.
- Les 18 missions du niveau 3 sont conservées, neuf par palier.
- Les images validées de la maison, les niveaux 1 et 2, les six membres de la famille, les six animaux et les fournitures restent inchangés.
- V15 ajoute un petit marqueur illustré rond translucide fabriqué spécifiquement pour les six positions.

## V15 — corrections demandées le 20 novembre 2026
1. **Six positions minimum** par mission (contre trois auparavant), réparties sur des endroits distincts de la scène. Les deux chambres permettent notamment « sur le lit », « sous le lit », « sur le bureau », « sous le bureau », « sur le tapis » et « sur l’étagère ».
2. **Réduction du gabarit** des animaux et des objets ajoutés dans les zooms, ainsi que des objets servant de repères fixes, afin de respecter la taille des meubles.
3. Les six cibles numérotées sont illustrées par des badges pastel avec numéros en texte net ; choix par toucher ou glissement.
4. Les scènes de garage mettent à disposition le toit, sous la voiture, devant, derrière, l’étagère et près du vélo.
5. Les effets d’occultation derrière/sous la voiture et derrière/dans les accessoires restent en place.
6. Tous les niveaux 1 et 2 restent opérationnels sans retouche du contenu pédagogique.

## À tester sur vrai iPad
- Lisibilité des six numéros dans les pièces étroites en mode portrait.
- Placement de la souris sous/derrière la voiture, de la règle dans la trousse, de la gomme derrière le cartable.
- Taille relative des objets vs mobilier à 1024 px de large.
- Compréhension des six alternatives, en particulier lit et bureau dans chaque chambre.

## Prochaine étape
Après retour sur V15 : affiner les 18 repères spatiaux si un meuble est mal ciblé, puis passer au niveau 4 « Que fait la famille ? ».

**Ne pas écraser les sources d’origine ni supprimer les anciennes versions.**


## V18 — Correction de « Place la règle dans la trousse » (20 novembre 2026)
- Signalement : le placement gagnant affichait la règle **au-dessus / sur** la trousse et non dedans.
- Avant la réponse : trousse vide illustrée en bas de la chambre.
- Après la bonne réponse : la trousse vide est remplacée par un seul sprite transparent composé à partir des **illustrations originales** ; la règle sort de la trousse par le haut, sa partie inférieure est occultée par le bord avant et par la fermeture.
- Aucun changement aux 17 autres missions, aux six numéros par mission, aux niveaux 1–2 ou à la disposition « un écran ».
- Ressource ajoutée : `assets/niveau3/fournitures/regle_dans_trousse.png`.
- Tester sur un iPad réel avant validation définitive.

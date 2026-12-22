# Arts Mada — Studio TV

Éditeur d'habillage d'antenne Full HD (1920 × 1080) sans serveur, utilisable hors ligne après téléchargement d'index.html.

## Modèles et composition

Dix modèles : synthé, ouverture, attente, direct, reportage, interruption, crédits, défilant, composition libre et vierge. Le synthé reprend les styles Signature, Minimal et Dynamique du précédent studio.

Ajouter des calques de texte, d'image, de titre, de forme, de synthé et de défilant. Sélectionner un calque, modifier ses propriétés (position, taille, couleur, opacité), le déplacer ou redimensionner dans l'aperçu. Les images PNG/JPEG/WebP/GIF sont intégrées localement (GIF converti en image fixe). Les écrans reprennent les usages du kit Canva 2027, avec des modèles éditables redessinés ; les images originales Canva s'importent en PNG/JPG depuis Canva. Le lien du dossier Canva est configuré et mémorisé uniquement dans le navigateur.

## Régie OBS

* **PNG Full HD** : Source Image, ajuster à l'écran. Les zones vides sont transparentes.
* **HTML animé** : Source Navigateur, Fichier local, 1920 × 1080. Cocher « Actualiser le navigateur lorsque la scène devient active ». Entrée animée et ticker continu ; images embarquées, pas de connexion requise.
* Le PNG capture le défilant au début de la boucle, sans animation.

## Sauvegarde

La bibliothèque réside dans IndexedDB sur l'appareil (repli localStorage). Exporter un projet JSON ou la bibliothèque complète avant de changer de navigateur, d'appareil ou d'origine. Le lien GitHub Pages n'a pas accès à la bibliothèque du domaine AppDeploy d'origine. Pour l'ancien site, ouvrir les DevTools sur le domaine d'origine, exporter la valeur localStorage de la clé `arts-banners-v1` au format JSON, puis importer avec « Importer une bibliothèque ». Aucune image importée n'est envoyée sur GitHub.

## Déploiement GitHub Pages

Settings → Pages → Deploy from a branch → main / (root) → Save. Aucun build, package ou secret requis.

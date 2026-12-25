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

## V3 — Logo officiel, transparence, pack OBS

Le logo d'origine Radio Arts Mada, issu du précédent kit ArtsMada_OBS_V4, est disponible dans l'en-tête, les nouveaux synthés et sous « + Logo Arts Mada ». Le logo peut être déplacé et masqué comme un calque classique.

Chaque calque possède une opacité globale et un fondu de bord optionnel. Les textes, synthés, titres et défilants disposent en plus d'une opacité de fond et de texte indépendante. Les effets sont rendus dans les PNG et les HTML embarqués.

### Pack OBS complet

Dans « Pack OBS », choisir la composition courante, toutes les créations de la bibliothèque, ou les modèles et les créations. Le fichier ZIP contient :
- Arts_Mada_IMPORT.json : collection de scènes OBS ;
- collection.template.json et Preparer_collection.cmd : adaptation des chemins après extraction sous Windows ;
- assets : les HTML animés, PNG transparents et le logo ;
- images : les images importées, et projets : les compositions éditables JSON ;
- bibliotheque-studio.json, LISEZ_MOI.txt et CHECKLIST_REGIE.txt.

Indiquer le **dossier exact d'extraction** sur le PC OBS. En cas de déplacement, extraire intégralement le ZIP et lancer Preparer_collection.cmd (Windows) avant de sélectionner Arts_Mada_IMPORT.json dans Collection de scènes → Importer. La caméra unique et les micros doivent être configurés manuellement sur le PC de régie. Les fonds opaques masquent la caméra ; les bandeaux transparents la laissent visible. Ne pas diffuser directement la scène SOURCE.

La checklist est mémorisée dans le navigateur, téléchargeable et réinitialisable pour chaque émission.

### Validation technique
`node test-render.cjs` (dépendance @napi-rs/canvas) valide les modèles. `node test-obs.cjs` vérifie les pixels alpha, le logo, la génération HTML, les chemins et UUID et crée une archive de test. L'import natif sur OBS et l'exécution réelle du script Windows restent à valider sur le PC régie.

## Documentation utilisateur

Le [guide Web](documentation.html) couvre la préparation d'une émission, la transparence et les exports OBS. Le [PDF imprimable](guide/Arts_Mada_Studio_TV_Guide_V3.pdf) est également disponible depuis le guide et le studio. Les illustrations proviennent des rendus de l'éditeur ; le sommaire et la recherche restent utilisables sans service externe.


## V3.1 — Fonds animés broadcast

Six styles procéduraux (Dégradé premium, Ondes radio, Rubans TV, Lumières studio, Poussière cinéma, Grille newsroom), quatre palettes, base et accents éditables, vitesse, intensité, transparence, fondu et aperçu temps réel. Trois nouveaux modèles : Générique animé, Attente animée, Synthé animé. Le bouton + Fond animé insère un fond plein écran en arrière-plan ; les synthés, titres, textes et défilants disposent aussi d'une animation intégrée au calque. Les animations sont rendues localement avec un objectif de 30 images/seconde, dans les HTML autonomes et le pack OBS ; PNG fixe. Le schéma JSON v3 est rétrocompatible (champs additionnels), le PDF V3 initial reste disponible, le guide Web détaille V3.1.

Les tests vérifient les six animations, le gel à 0 %, l'alpha composité et la conservation des paramètres dans le JSON et le HTML généré.

## V3.2 — Assistant d’émission et habillage Magazine

Le bouton **✨ Assistant d’émission** reprend le principe du conducteur d’« Ici on en parle » : on remplit l’émission, l’édition spéciale éventuelle, l’animateur ou l’animatrice, les invités et chroniqueurs, les intervenants au téléphone et les sujets du jour (une ligne chacun, « Nom ; fonction » ou « Sujet ; précision »), les rubriques du bandeau et la réalisation technique. Toutes les scènes sont créées d’un coup dans la bibliothèque, dans l’ordre de diffusion : ouverture, plateau avec bandeau, un synthé par personne, un plateau « au téléphone » par intervenant, un carton par sujet, défilant facultatif, à retenir, pause, générique de fin avec crédits. Attente et carton « En direct » restent disponibles.

**Habillage Magazine** (par défaut, fixe ou animé), dans l’esprit du kit « Ici on en parle » :
- carton plein écran : fond anthracite, pans diagonaux, filet d’accent, signature Arts Mada ; l’édition spéciale passe l’accent en doré ;
- bandeau permanent : logo rond, nom de l’émission, « Avec … », bloc rubriques ; reflet sur le logo toutes les 45 s en version animée ;
- synthé en deux cartouches (nom, fonction), largeur ajustée au texte ;
- badge « EN LIGNE au téléphone » avec ondes animées dans les HTML.

Ces styles sont aussi disponibles comme modèles (Carton magazine, Plateau magazine, Au téléphone) et dans l’inspecteur. L’habillage classique reste proposé.

Chaque scène reste modifiable et, enregistrée, reste rattachée à son émission. Dans le Pack OBS, le contenu « Émission : … » exporte uniquement les scènes de cette émission, dans l’ordre. Relancer l’assistant avec le même nom propose de remplacer les anciennes scènes. Le formulaire garde la dernière émission en mémoire dans le navigateur.

`node test-show.mjs` (Playwright et Chromium) vérifie le parcours complet ; `node test-obs.cjs` couvre la lecture des lignes, le conducteur, les rendus Magazine et l’export par émission.

## V3.3 — Conducteur pour l’animateur et modèles d’émission

Le bouton **Conducteur** (ou le lien direct `…/arts-mada-studio/#conducteur`, à donner aux animateurs) ouvre un formulaire guidé en 4 étapes :
1. **L’émission** : choisir un modèle (« Ici on en parle », « Nouvelle émission » ou ses propres modèles), la date, l’heure de début, l’édition spéciale et la durée prévue.
2. **À l’antenne** : animation et invités en plateau (Entrée passe à la ligne suivante).
3. **Le déroulé** : séquences ajoutées en un clic (ouverture, tour de table, sujet, invité, téléphone, média, plateau, pause, à retenir, fin), réordonnées par glisser-déposer ou par flèches, durées en ± 1 min ; les horaires se calculent seuls, et chaque séquence peut recevoir une note pour la régie.
4. **C’est prêt ?** : une liste signale ce qui manque (un clic y mène). Ensuite : envoyer à la régie (un lien qui contient tout le conducteur, ou un fichier), imprimer ou faire un PDF (horaires, notes et numéros des scènes OBS), préparer la semaine suivante (même équipe et même déroulé, sujets à remplir), enregistrer comme modèle.

Le résumé à droite montre en direct le début et la fin, la durée par rapport à la durée prévue et le nombre de scènes OBS. Tout s’enregistre automatiquement dans le navigateur ; « Mes conducteurs » permet de revenir à un ancien conducteur. Une suppression peut toujours être annulée.

Côté régie, le lien reçu ouvre le conducteur ; « Créer les scènes » produit les scènes dans l’ordre de diffusion, avec l’habillage choisi, et présélectionne le pack OBS de l’émission. Les modèles sont aussi proposés dans l’assistant d’émission.

`node test-rundown.mjs` rejoue le parcours complet, de l’animatrice à la régie.

### Médias, jingles, scène live et suggestions

- **Média** : on colle le lien (YouTube, Instagram, TikTok, Facebook, LinkedIn, Dailymotion, Pinterest). La plateforme est reconnue tout de suite ; « Convertir en MP4 » ouvre l’extracteur Arts Mada avec le lien prérempli en 1080p (il reste à cocher la case des droits). Spotify et les sites non pris en charge sont signalés.
- **Jingle** : jingle habituel, jingle fourni par lien (YouTube, Drive, WeTransfer, SoundCloud…) ou jingle spécial à demander à la régie avec un descriptif. Le modèle « Ici on en parle » inclut les génériques de début et de fin.
- **Scène live** : artiste, chanson, instrumental ou playback, besoins techniques cumulables ; un synthé « En live : « chanson » » est créé.
- **Suggestions en un clic** sous les champs (moment du jingle, ambiance, fonction, message de pause…) et **blocs prêts** (pause avec jingles, interview, séquence vidéo, live sur scène, appel d’auditeur).
- **Frise collante** : en faisant défiler, une frise compacte reste en haut avec l’heure de fin et le dépassement éventuel.
- Côté régie, « Médias et scènes OBS » liste ce qu’il faut récupérer et les jingles à créer.
- **Créer avec l’IA** : l’animateur décrit son émission (ou colle un ancien conducteur, un mail, des notes), copie la demande préparée dans l’IA de son choix (Claude, ChatGPT…), puis colle la réponse. Le Studio la vérifie, montre un aperçu et remplace le conducteur (annulable). Le format est décrit dans [FORMAT-CONDUCTEUR.md](FORMAT-CONDUCTEUR.md).

### Espace de l’équipe (cedric-OS)

Sur https://cedric-os.tail4864f4.ts.net:10000/studio/, le bouton **Se connecter** (en haut) ouvre une session avec un compte de l’extracteur. Les modèles d’émission, les conducteurs et la bibliothèque d’habillages sont alors enregistrés dans la base de l’extracteur et partagés avec toute l’équipe ; les modifications des autres arrivent en moins d’une minute. Au premier passage, ce qui n’existait que dans le navigateur est envoyé. Sans connexion, ou sur GitHub Pages (version de secours), tout reste local comme avant. Un habillage de plus de 32 Mo reste local.

`test-equipe.mjs` vérifie le partage entre deux navigateurs contre un vrai serveur de l’extracteur (adresse locale 127.0.0.1:18299, comptes `essai` et `emma`).

## Régie en direct : le conducteur pilote OBS

Dans le conducteur, « Diriger OBS en direct » change les scènes d'OBS Studio dans l'ordre de l'émission.

1. Importer dans OBS le pack de l'émission (« Créer les scènes », puis « Pack OBS »).
2. Dans OBS : Outils → Paramètres du serveur WebSocket → activer le serveur.
3. Dans le navigateur du PC de régie : saisir le mot de passe, se connecter, puis « Prendre l'antenne ». Accepter l'accès au réseau local s'il est demandé.

La connexion ne change aucune scène. L'enchaînement automatique est désactivé par défaut et se coupe si une scène manque ou si la connexion tombe. Un changement fait directement dans OBS recale la conduite. L'adresse et le mot de passe restent dans ce navigateur ; les conducteurs et modèles passent par l'espace de l'équipe. Le fichier `regie-obs.js` doit être publié avec `index.html`.

`node test-regie.mjs` vérifie ce parcours face à un OBS simulé. L'essai avec un vrai OBS reste à faire sur le PC de régie.

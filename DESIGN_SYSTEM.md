# Arts-Mada Design System v1.0

Oswald 500–700 pour les titres, Nunito 400–800 pour l'interface, IBM Plex Mono pour les données techniques. Les polices distantes ont des fallbacks système.

Le fichier CSS contient les tokens préfixés am- et les composants opt-in am-button, am-card, am-heading, am-mono et am-ui. Charger le fichier avant les styles locaux. Les couleurs existantes et les exports audiovisuels restent inchangés pendant la migration typographique.

Palette de référence : rouge #D92532, rouge intense #B91C29, fond #101114, surface #1C1E23, secondaire #A1A1AA, texte #F8F9FC. Utiliser le rouge intense pour les boutons avec texte blanc. Espacements multiples de 4 px, rayons 8/12 px, transitions 180 ms.

Recette avant fusion : vérifier mobile 360 px, tablette, desktop, focus clavier, chargement des polices et absence de régression des exports OBS. Les trois copies CSS doivent rester identiques ; Studio est la référence de cette première version. Une distribution versionnée centralisée pourra remplacer les copies.

## v1.1 — Bibliothèque de composants

- Formulaires : am-field, am-label, am-input ; associer label et id, aria-invalid et message d'erreur.
- Boutons : am-button, am-button--secondary ; utiliser button ou a selon l'action.
- Tableaux : am-table-wrap, am-table ; conserver les en-têtes th.
- Modales : am-dialog sur un élément dialog natif, showModal(), close(), titre accessible et retour du focus.
- Notifications : am-notice, am-notice--error, am-notice--success ; role=status ou alert selon le contexte.
- Navigation : am-nav et aria-current=page.
- Audio : am-player autour d'un audio controls natif ; am-live pour le statut.
- Habillage TV : am-lower-third avec strong et span. Prototype CSS, non intégré au moteur d'export OBS.

Les composants sont opt-in ; leur ajout ne remplace pas automatiquement les composants historiques. Les styles des applications restent à migrer progressivement. Les polices Google nécessitent une connexion ; prévoir un hébergement local si nécessaire.

## v1.2 — Catalogue interactif

Ouvrir `design-system.html` via un serveur statique local, avec design-system.css dans le même dossier. Le catalogue contient les tokens, composants et démonstrations de formulaire et modale. Le lecteur audio ne contient pas de flux réel. Le bandeau est un aperçu HTML. Aucun déploiement nécessaire pour la recette locale.

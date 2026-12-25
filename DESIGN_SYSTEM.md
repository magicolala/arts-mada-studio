# Arts-Mada Design System v1.0

Oswald 500–700 pour les titres, Nunito 400–800 pour l'interface, IBM Plex Mono pour les données techniques. Les polices distantes ont des fallbacks système.

Le fichier CSS contient les tokens préfixés am- et les composants opt-in am-button, am-card, am-heading, am-mono et am-ui. Charger le fichier avant les styles locaux. Les couleurs existantes et les exports audiovisuels restent inchangés pendant la migration typographique.

Palette de référence : rouge #D92532, rouge intense #B91C29, fond #101114, surface #1C1E23, secondaire #A1A1AA, texte #F8F9FC. Utiliser le rouge intense pour les boutons avec texte blanc. Espacements multiples de 4 px, rayons 8/12 px, transitions 180 ms.

Recette avant fusion : vérifier mobile 360 px, tablette, desktop, focus clavier, chargement des polices et absence de régression des exports OBS. Les trois copies CSS doivent rester identiques ; Studio est la référence de cette première version. Une distribution versionnée centralisée pourra remplacer les copies.

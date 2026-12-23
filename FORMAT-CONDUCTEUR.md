# Format du conducteur Arts Mada

Un conducteur est un fichier JSON. Le Studio l’accepte de deux façons :
- **Conducteur → Créer avec l’IA** : coller la réponse de l’IA à l’étape 2 (le texte autour du JSON est ignoré) ;
- **Côté régie → Ouvrir un fichier de conducteur** : un fichier `.json` comme ci-dessous.

Le bouton « Créer avec l’IA » prépare lui-même la demande complète pour l’IA. Ce document sert à créer un conducteur ailleurs, avec n’importe quel outil.

## Structure

```json
{
  "type": "arts-mada-conducteur",
  "version": 1,
  "conducteur": {
    "name": "Ici on en parle",
    "special": "Spéciale Noël",
    "date": "2026-12-27",
    "start": "15:00",
    "target": 60,
    "host": "Emma Courrège",
    "hostRole": "Présentatrice",
    "guests": [{ "name": "Rabah Bahloul", "role": "Président et fondateur d’Arts Mada" }],
    "segments": [
      { "type": "jingle", "title": "Générique de début", "mode": "usual", "minutes": 1 },
      { "type": "opening", "minutes": 1 },
      { "type": "tour", "minutes": 5 },
      { "type": "topic", "title": "Les vitraux de Notre-Dame", "detail": "Claire Tabouret et l’atelier Simon-Marq", "minutes": 15 },
      { "type": "media", "title": "Reportage", "link": "https://www.youtube.com/watch?v=…", "minutes": 3 },
      { "type": "stage", "title": "Nom de l’artiste", "detail": "Titre de la chanson", "tech": "Micro main · Instrumental à lancer", "minutes": 5 },
      { "type": "pause", "minutes": 2 },
      { "type": "recap", "detail": "Dates, lieu, site", "minutes": 3 },
      { "type": "jingle", "title": "Générique de fin", "mode": "usual", "minutes": 1 },
      { "type": "end", "minutes": 1 }
    ]
  }
}
```

`date` (AAAA-MM-JJ), `start` (HH:MM), `special` et `notes` sont facultatifs. `target` et `minutes` sont des minutes entières.

## Types de séquence

| type | rôle | champs |
|---|---|---|
| `jingle` | jingle ou générique | `title` = moment ; `mode` = `usual` (habituel), `own` (`link` = lien fourni) ou `request` (`detail` = jingle à créer) |
| `opening` | carton d’ouverture | `detail` = sous-titre facultatif |
| `tour` | tour de table, un synthé par personne | aucun |
| `topic` | sujet | `title` (obligatoire), `detail` = précision à l’écran |
| `guest` | invité qui arrive en cours d’émission | `title` = nom, `detail` = fonction |
| `phone` | intervenant au téléphone | `title` = nom, `detail` = fonction |
| `stage` | scène live | `title` = artiste, `detail` = chanson, `link` = instrumental, `tech` = besoins |
| `media` | vidéo diffusée | `link` = lien de la vidéo, `title` = ce que c’est |
| `plateau` | échange en plateau | `title` = thème |
| `pause` | pause | `detail` = message à l’écran |
| `recap` | « À retenir » | `detail` = infos à l’écran |
| `end` | générique de fin avec crédits | aucun |

Chaque séquence peut avoir `notes` (note pour la régie). Les types inconnus sont ignorés et signalés ; les textes trop longs sont coupés (titres : 80 caractères, précisions : 120).

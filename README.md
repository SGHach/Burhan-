# Burhan (برهان)

Site de dawah trilingue (English · العربية · Deutsch) pour les personnes qui doutent de l'existence de Dieu.
Nom tiré de 2:111 : « Apportez votre *burhan* (preuve), si vous êtes véridiques ».

## Contenu

`site/` contient le site complet, prêt à être hébergé tel quel (HTML/CSS/JS statique, sans serveur) :

- `en/`, `ar/`, `de/` : les pages de chaque langue (parcours en 7 étapes, 10 arguments, 20 doutes, versets, labo, lettre, histoires, aide, app).
- `assets/` : styles, scripts, polices et icônes.
- `sw.js` + `manifest.webmanifest` : fonctionne hors ligne et s'installe comme application (PWA) sur téléphone et PC.

Pour le voir en local : `cd site && python3 -m http.server 8000`, puis ouvrir http://localhost:8000.

## Historique

La première version (14 décembre 2026) a été construite dans un environnement temporaire. Le site publié a été récupéré
fichier par fichier (sommes SHA-256 vérifiées). Le générateur de pages, les projets Android/iOS (Capacitor),
l'application de bureau (Electron) et le workflow GitHub Actions n'ont pas survécu et seront reconstruits ici.

## Avant publication publique

1. Faire relire tous les versets, traductions, hadiths et citations par une personne qualifiée.
2. Faire relire l'arabe et l'allemand par des locuteurs natifs.

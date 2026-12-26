# Burhan (برهان)

Site et applications de dawah en trois langues (English · العربية · Deutsch) pour les personnes qui doutent de l'existence de Dieu.
Le nom vient de 2:111 : « Apportez votre *burhan* (preuve), si vous êtes véridiques ».

Gratuit, sans publicité, sans pistage, fonctionne hors ligne.

## Ce que contient le dépôt

| Dossier | Contenu |
|---|---|
| `src/pages/<langue>/` | Le texte de chaque page (une page = un fichier). C'est ici qu'on corrige le contenu. |
| `src/layouts/<langue>.html` | Le cadre commun : en-tête, menu, pied de page, textes de l'interface. |
| `src/static/` | Styles, scripts, polices, icônes, manifeste de l'application. |
| `scripts/` | Le générateur (`build.mjs`), la vérification des liens (`check.mjs`) et les icônes (`make-icons.mjs`). |
| `android/`, `ios/` | Les applications téléphone (Capacitor). |
| `desktop/` | L'application PC : Windows, macOS, Linux (Electron). |
| `resources/` | Images sources des icônes et de l'écran de démarrage des applis téléphone. |
| `.github/workflows/` | Les constructions automatiques sur GitHub. |

Le dossier `site/` est généré : il n'est pas dans le dépôt.

## Modifier le contenu

Chaque fichier de `src/pages/` commence par un petit en-tête :

```html
<!--
title: The Lab · Burhan
description: Four small experiences, to help the arguments land not only in your head.
bodyClass: page-lab labpage
scripts: lab
-->
<main id="main" tabindex="-1">
  … le contenu de la page …
</main>
```

Modifie le texte, puis :

```bash
npm run check   # construit site/ et vérifie tous les liens
npm run serve   # ouvre le site sur http://localhost:8000
```

Il faut Node.js 24 ou plus récent. Sur GitHub, chaque modification déclenche la même vérification (onglet *Actions*, « Check website »).

## Construire les applications

Le plus simple est de laisser GitHub le faire : onglet **Actions** → **Build apps** → **Run workflow**.
Les fichiers apparaissent en bas de la page du résultat :

- `android` : un APK installable directement sur un téléphone Android ;
- `desktop-Windows` : l'installateur `.exe` et une version `.zip` ;
- `desktop-macOS` : un `.dmg` ;
- `desktop-Linux` : un `.AppImage` et un `.deb` ;
- `website` : le site complet en `.zip`.

En poussant un tag de version (par exemple `v1.0.1`), la même construction crée une *Release* GitHub avec tous ces fichiers.
La case « iOS » vérifie que l'appli iPhone compile ; une vraie appli iPhone demande un compte Apple Developer (99 $/an) et un Mac.

Sur sa propre machine :

```bash
npm install
npm run android        # ouvre le projet dans Android Studio
npm run ios            # ouvre le projet dans Xcode (Mac seulement)
cd desktop && npm install && npm start      # lance l'appli PC
cd desktop && npm run dist                  # crée l'installateur pour ce système
```

Après un changement d'icône (`src/static/assets/img/icon.svg`) : `npm run icons -- --force` puis `npm run mobile:assets`.

## Publier le site

Le workflow **Publish website** met le site en ligne gratuitement sur GitHub Pages.
Il ne se lance qu'à la main : d'abord *Settings → Pages → Source : GitHub Actions*, puis *Actions → Publish website → Run workflow*.

## Publication sur les stores

- **Android (Google Play)** : un compte développeur (25 $ une fois) et une clé de signature. Remplace d'abord `app.burhan.mobile` dans `capacitor.config.json` par un identifiant à toi.
- **iPhone (App Store)** : un compte Apple Developer et un Mac.
- **Windows / macOS** : les installateurs ne sont pas signés, donc Windows et macOS afficheront un avertissement à l'ouverture.

## Avant une publication publique

1. Faire relire tous les versets, traductions, hadiths et citations par une personne qualifiée.
2. Faire relire l'arabe et l'allemand par des locuteurs natifs.
3. Mettre ton propre identifiant d'application (`app.burhan.mobile`, `app.burhan.desktop`) et ton domaine (`src/config.json`).

## Historique

La première version (14 décembre 2026) a été construite dans un environnement temporaire qui a disparu.
Le site publié a été récupéré fichier par fichier (sommes SHA-256 vérifiées), puis découpé en sources éditables :
le générateur reproduit exactement les 92 fichiers d'origine. Seul `sw.js` change, volontairement : l'ancien listait
19 icônes qui n'existaient pas, ce qui empêchait le mode hors ligne de s'installer. Ces icônes ont été recréées.

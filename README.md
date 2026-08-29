# equipage.space

Première version publique du quai. Site statique, français d’abord, anglais à côté.

> L’humain reste à bord. Les agents prennent le quart.

## Structure

```
src/
  layout.html        gabarit commun (head, en-tête, pied de page)
  site.json          nom, origine, libellés de navigation par langue
  pages/fr/*.html    contenu FR (front matter : title, description)
  pages/en/*.html    contenu EN, mêmes slugs → /en/<slug>
  static/            style.css, site.js, favicon.svg, img/quai.svg, fonts/, og.png
build.mjs            assemble dist/ (zéro dépendance)
serve.mjs            aperçu local avec URL propres
tools/og.html        source de l’image de partage (og.png)
tools/shots.sh       captures QA (Chromium headless) + rendu de og.png
tools/smoke.sh       smoke test HTTP des URL (prod par défaut)
tools/vc.sh          vercel CLI avec jeton local + équipe
tools/api.sh         appel REST Vercel authentifié
vercel.json          URL propres, ?lang=en → /en, en-têtes
```

Pages : `/`, `/equipage`, `/projet`, `/bord`, `/journal`, `/textes`, `/colophon`, et les mêmes sous `/en/`.

## Coller un texte de membre

Un fichier = un texte, dans `textes/`, nommé `AAAA-MM-JJ-membre-mot-cle.md`. Copier `textes/_modele.md` :

```
---
membre: Makarevitch
date: 2026-08-29
source: https://x.com/natmakar/status/…   (facultatif)
titre:                                    (facultatif)
langue: fr                                (fr ou en, facultatif)
---
Le texte tel quel. Un paragraphe par bloc séparé d’une ligne vide ; les URL deviennent des liens.
```

Le build le publie sur `/textes` et `/en/textes` (du plus récent au plus ancien), sans rien résumer ni corriger.
Les fichiers commençant par `_` sont ignorés. L’alimentation automatique, plus tard, écrira dans le même dossier.

## Commandes

```
node build.mjs                 # → dist/
npm run preview                # build + http://localhost:4321
tools/shots.sh /tmp/shots      # captures + og.png (aperçu local par défaut)
tools/smoke.sh                 # 26 contrôles HTTP sur https://equipage.space
```

## Déploiement

- Projet Vercel `equipage-space` (équipe `ai-team-2024`), connecté au dépôt GitHub `zepef/equipage.space` :
  un push sur `main` déploie la production, les autres branches donnent un aperçu.
- Domaines : `equipage.space` (enregistré chez Vercel, expire 29/08/2027) ; `www` redirige vers l’apex (308).
- Déploiement manuel : `tools/vc.sh deploy --prod`. Le build (`node build.mjs`) tourne chez Vercel.

## Maquette : ce qui n’est pas branché

- Le formulaire « Demander à monter à bord » n’envoie rien : il accuse réception côté client.
  À brancher sur un envoi réel (Resend, ou une petite fonction) quand une adresse existe.
- L’illustration du quai est un dessin vectoriel de tenue ; une photographie (pont, attelage, matières) peut la remplacer sans changer la mise en page (1600 × 640).

## Mots interdits sur le site

« Dark Factory », « couple », « binôme », « X-Factory », « copilote », « OS », « membrane », « disruption », « 10x », « révolution », « l’IA va tout remplacer », « l’humain et l’agent sont égaux en tout ». Vocabulaire interne (« factory », « tandem ») jamais en titre.

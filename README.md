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
vercel.json          URL propres, ?lang=en → /en, en-têtes
```

Pages : `/`, `/equipage`, `/projet`, `/bord`, `/journal`, `/colophon`, et les mêmes sous `/en/`.

## Commandes

```
node build.mjs        # → dist/
npm run preview       # build + http://localhost:4321
```

Régénérer `og.png` (Chromium headless) :

```
chromium --headless --screenshot=src/static/og.png --window-size=1200,630 --hide-scrollbars tools/og.html
```

## Déploiement

Projet Vercel `equipage-space` (équipe `ai-team-2024`), domaine `equipage.space`.
`vercel --prod` depuis la racine. Le build (`node build.mjs`) tourne chez Vercel.

## Maquette : ce qui n’est pas branché

- Le formulaire « Demander à monter à bord » n’envoie rien : il accuse réception côté client.
  À brancher sur un envoi réel (Resend, ou une petite fonction) quand une adresse existe.
- L’illustration du quai est un dessin vectoriel de tenue ; une photographie (pont, attelage, matières) peut la remplacer sans changer la mise en page (1600 × 640).

## Mots interdits sur le site

« Dark Factory », « couple », « binôme », « X-Factory », « copilote », « OS », « membrane », « disruption », « 10x », « révolution », « l’IA va tout remplacer », « l’humain et l’agent sont égaux en tout ». Vocabulaire interne (« factory », « tandem ») jamais en titre.

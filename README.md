# Site KParcours

Site statique : ouvrir `index.html`, ou déposer le dossier tel quel chez un hébergeur. Aucune étape de compilation, aucun appel à un service tiers.

- `js/parcours.js` : paysage animé de l'accueil
- `js/demo.js` : démo de l'application (données fictives, rien n'est enregistré)
- `js/sections.js` : évaluation, bilan, droits, assistant, message de contact
- `css/site.css` : couleurs et mise en page ; `css/police.css` : police DM Sans intégrée (licence OFL)
- `vendor/` : GSAP 3.13 et ScrollTrigger

Les animations se coupent quand le visiteur demande moins de mouvement dans son système.

## Déploiement

Hébergé sur Vercel comme site statique (préréglage « Other », sans commande de build). `vercel.json` règle les en-têtes de sécurité et de cache. Une fois le projet Vercel relié à ce dépôt, chaque envoi sur `main` met le site à jour.

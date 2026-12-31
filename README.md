# Site KParcours

Site statique : ouvrir `index.html`, ou déposer le dossier tel quel chez un hébergeur. Aucune étape de compilation, aucun appel à un service tiers.

- `js/parcours.js` : paysage animé de l'accueil
- `js/demo.js` : démo de l'application (données fictives, rien n'est enregistré)
- `js/sections.js` : évaluation, bilan, droits, assistant, message de contact
- `css/site.css` : couleurs et mise en page ; `css/police.css` : police DM Sans intégrée (licence OFL)
- `vendor/` : GSAP 3.13. Les diapositives du bilan apparaissent avec IntersectionObserver

Les animations se coupent quand le visiteur demande moins de mouvement dans son système.

## Déploiement

Hébergé sur Vercel comme site statique (préréglage « Other », sans commande de build). `vercel.json` règle les en-têtes de sécurité et de cache. Une fois le projet Vercel relié à ce dépôt, chaque envoi sur `main` met le site à jour.

## Visite interactive

Le lien `/#demo` démarre la visite guidée. Les raccourcis `data-start` ouvrent directement une étape, de 0 pour le tableau de bord à 4 pour les bilans. La visite utilise les données fictives de la démo et réagit aux choix du visiteur. Réinitialiser la démo efface ces essais.

Les styles complémentaires figurent dans `css/visite.css`. Le parcours animé conserve ses six étapes. Le paysage et les portraits du dossier `images/` sont des illustrations générées pour KParcours. Le bouton de lecture avance étape par étape si les animations sont réduites.

La demande de présentation prépare un brouillon local avec les disponibilités et sujets choisis. Le visiteur décide de l’envoyer depuis sa messagerie. Aucun service de réservation n'est connecté.

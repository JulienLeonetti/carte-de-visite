<p align="center"><a href="https://julienleonetti.github.io/carte-de-visite/">https://julienleonetti.github.io/carte-de-visite/</a></p>

<p align="center"><img src="public/carte-visite.png" alt="Carte de visite de Julien Leonetti" width="900"></p>

# Ma carte de visite AR

J'ai fait une carte de visite en réalité augmentée. Quand on la scanne, les fleurs envahissent l'écran puis mes projets s'affichent un par un en boucle, avec un lien vers mon GitHub. Mes infos restent visibles même si on éloigne la carte de la caméra.

## Mon code

- `index.html` contient la structure et `src/main.js` lance la caméra.
- `core/Experience.js` initialise l'AR, `core/AnimationLoop.js` gère le temps et les animations.
- `ar/CameraStream.js` gère la vidéo, `ar/MarkerTracker.js` suit la carte et `ar/CardProjector.js` calcule le placement à l'écran.
- `elements/ARElement.js` est la classe de base. `FlowerBloom.js` anime les fleurs, `ProjectShowcase.js` affiche mes projets et `GitHubLink.js` crée le bouton GitHub. `registry.js` charge ces éléments.
- `config/card.js` contient les réglages de la carte, `flowers.js` ceux des fleurs, `projects.js` mes projets et mon lien GitHub. `timeline.js` fixe l'ordre et les durées.
- `styles/base.css` gère l'écran et la caméra, `card.css` la carte et les fleurs, `showcase.css` la présentation des projets.
- `public/marker/` contient les fichiers de suivi, `public/projects/` mes projets et `public/flowers/` les fleurs. La carte HD reste dans `public/carte-visite.png`. `package.json` contient les dépendances et les commandes.

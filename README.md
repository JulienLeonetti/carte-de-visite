# Julien Leonetti · Portfolio en réalité augmentée

<p align="center"><a href="https://julienleonetti.github.io/carte-de-visite/"><img src="public/carte-visite.jpg" alt="Carte de visite de Julien Leonetti" width="516"></a></p>

**[Scanner la carte](https://julienleonetti.github.io/carte-de-visite/)** · [Afficher la cible](https://julienleonetti.github.io/carte-de-visite/carte-visite.jpg) · [Voir la scène sans caméra](https://julienleonetti.github.io/carte-de-visite/?demo)

Ouvrir la cible sur un autre écran ou l’imprimer. Sur téléphone, ouvrir le premier lien, autoriser la caméra et cadrer la carte entière. Le son s’active avec le haut-parleur. Le viseur laisse de la place au-dessus de la carte pour la vidéo et le modèle. La caméra est demandée directement sur GitHub Pages.

## Lire le code

Commencer par **src/config.ts**, puis suivre une entrée de la liste dans **src/registry.ts** jusqu’à sa classe. Exemple avec la vidéo, qui démarre à 3,3 secondes et se déploie en 1,2 seconde.

~~~mermaid
flowchart LR
  A[MindAR détecte la carte] --> B[experience.ts]
  B --> C[engine.ts]
  D[config.ts] --> C
  C --> E[registry.ts]
  E --> F[film.ts]
  E --> G[Autres éléments]
~~~

~~~text
index.html             Caméra, viseur et commande du son
src/
  main.ts              Demande la caméra et gère le son
  style.css            Viseur et messages
  stage.ts             Relie le flux à MindAR ou crée un aperçu
  mind.d.ts            Types de MindAR
  experience.ts        Rendu Three.js et pause
  config.ts            Positions, médias et chronologie
  engine.ts            Lance chaque élément à son heure
  lifecycle.ts         Interface ARElement et base Layer
  registry.ts          Associe un type à une classe
  elements/
    flowers.ts         Tiges, fleurs en relief et pétales en vol
    name.ts            Nom extrudé
    film.ts            Vidéo en texture
    model.ts           GLB en suspension et en rotation
    links.ts           Trois pictogrammes décoratifs
public/                Carte, cible, médias et licences
scripts/               Compilation de cible, création des exemples et tests
LEONETTI-AirCard.txt   Liens pour le rendu ENT
~~~

Chaque élément suit cinq étapes communes. **load** prépare les ressources, **show** affiche, **update** anime, **hide** masque et **dispose** libère les ressources. Pour ajouter un type, créer une classe qui hérite de Layer dans elements, l’inscrire dans registry et placer son entrée dans config. Le moteur reste inchangé.

## Animation de neuf secondes

| Début | Effet |
| --- | --- |
| 0 s | Douze fleurs éclosent depuis les motifs imprimés. |
| 1 s | Des pétales volent autour de la carte. |
| 2,2 s | Le nom apparaît en relief. |
| 3,3 s | La vidéo se déploie au-dessus de la carte. |
| 6,4 s | La vidéo se replie et le modèle prend sa place. |
| 7 s | Les icônes portfolio, GitHub et LinkedIn se placent en arc. |

La vidéo et le modèle alternent selon un cycle de treize secondes. Le film est suspendu quand il est masqué. La perte de suivi suspend la scène jusqu’au retour de la carte.

## Lancer et publier

Node 24, Vite 6.4.3, TypeScript strict 5.8.3, MindAR 1.2.5 et Three.js 0.160.1. Les dépendances sont figées dans package-lock.json. Le compilateur de cible utilise Chrome et ne demande pas de compilation native de canvas.

~~~sh
npm ci
npm run dev
~~~

- **Changer la carte** — remplacer public/carte-visite.jpg, puis lancer `npm run target` pour reconstruire public/carte.mind. Si la composition change, ajuster les centres dans config et le cadre CSS.
- **Personnaliser** — remplacer public/projets.mp4 par son montage H.264 16:9 et public/modele.glb par son modèle autonome orienté Y vertical. Les exemples livrés sont trois études graphiques et un appareil photo. L’ambiance public/jardin.mp3 a été générée avec Sound.
- **Vérifier** — lancer `npm run build` puis `npm test` avec Chrome installé. Le test simule la caméra, la détection, la disparition et le retour de la cible. [Mesurer les images par seconde sur téléphone](https://julienleonetti.github.io/carte-de-visite/?fps). Le seuil de 30 i/s et le suivi sur papier restent à vérifier sur Safari iOS et Chrome Android.
- **Publier** — envoyer les sources sur main et lancer `npm run deploy` depuis le clone autorisé. GitHub Pages sert la branche gh-pages en HTTPS.

## Cinq questions pour l’oral

**Pourquoi MindAR et Three.js ?** MindAR repère la carte dans la vidéo et calcule sa pose. Three.js dessine les objets dans ce repère.

**Comment les fleurs sont-elles positionnées ?** La largeur de la carte vaut une unité. Sur une grille de largeur 1000, un centre (u, v) devient (u/1000 − 0,5, ratio/2 − v/1000). Les centres sont relevés à la main.

**Comment décaler la vidéo ?** Modifier le champ start de film dans config. Le champ length règle la durée de son apparition.

**Pourquoi un registre ?** Il associe chaque type à sa classe. Le moteur peut donc piloter un nouvel élément sans connaître sa géométrie ni son média.

**Comment gérer une perte de suivi ?** L’horloge s’arrête, la vidéo passe en pause et le contexte audio est suspendu. À la reprise, le temps hors champ est exclu du calcul.

Les logos GitHub et LinkedIn proviennent de Simple Icons. Les licences DM Sans et Helvetiker sont dans public.


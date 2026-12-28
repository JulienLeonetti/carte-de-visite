# Julien Leonetti · Portfolio en réalité augmentée

<p align="center"><a href="https://julienleonetti.github.io/carte-de-visite/"><img src="public/carte-visite.jpg" alt="Carte de visite de Julien Leonetti" width="516"></a></p>

**[Scanner la carte](https://julienleonetti.github.io/carte-de-visite/)** · [Afficher la cible](https://julienleonetti.github.io/carte-de-visite/carte-visite.jpg) · [Voir la scène sans caméra](https://julienleonetti.github.io/carte-de-visite/?demo)

Ouvrir la cible sur un autre écran ou l’imprimer. Sur téléphone, ouvrir le premier lien, autoriser la caméra et cadrer la carte entière. Le son s’active avec le haut-parleur. Le viseur laisse de la place au-dessus de la carte pour la vidéo et le modèle. La caméra est demandée directement sur GitHub Pages.

## Lire le code

NFT signifie Natural Feature Tracking. Le moteur reconnaît les détails imprimés sur la carte, sans QR code. Voir la [documentation du suivi d’image AR.js](https://ar-js-org.github.io/AR.js-Docs/image-tracking/).

~~~mermaid
flowchart LR
  A[AR.js] --> B[main.js]
  C[config.js · registre et chronologie] --> B
  B --> D[ARElement]
  D --> E[Invasion]
  D --> F[Nom, vidéo, modèle et icônes]
~~~

~~~text
index.html             Interface et styles
src/
  main.js              Caméra, suivi, rendu, son et pause
  config.js            Réglages, chronologie et registre
  elements/
    ARElement.js       Classe JavaScript commune aux cinq éléments
    FlowerInvasion.js  Projection et invasion en canvas 2D
    name.js            Nom extrudé
    film.js            Vidéo en texture
    model.js           GLB en suspension et en rotation
    links.js           Trois pictogrammes décoratifs
public/                Carte, cible, médias et licences
~~~

Chaque élément suit cinq étapes communes. **load** prépare les ressources, **show** affiche, **update** anime, **hide** masque et **dispose** libère les ressources.

## Invasion en sept secondes

| Temps | Animation |
| --- | --- |
| 0 à 1 s | Les douze motifs prennent vie aux centres imprimés. |
| 1 à 4 s | 220 fleurs partent de ces centres et grandissent avec un rebond. |
| 4 à 5 s | Le canvas fixe recouvre la caméra, même dans les coins. |
| 5 à 7 s | Les fleurs se rétractent des bords au centre. Le nom, la vidéo, le modèle et les icônes apparaissent ensemble. |

Les deux motifs SVG ont été retracés à partir du JPG de 258 × 173 pixels. Le dessin reste approximatif à fort grossissement. FlowerInvasion prépare ces deux images une seule fois puis les réutilise dans un canvas 2D. Le calque est masqué après sept secondes.

Dans src/config.js, invasion règle les repères, la densité de pixels, le nombre de fleurs, le rebond, la rotation et les durées. Le total est plafonné à 300. Une perte courte suspend la scène. Après trois secondes hors champ (newScanDelay), une nouvelle détection relance la chronologie.

## Lancer et publier

JavaScript, Node 24, Vite 6.4.3, AR.js 3.4.8 et Three.js 0.164.1. Les dépendances sont verrouillées dans package-lock.json.

~~~sh
npm ci
npm run dev
~~~

- **Changer la carte** — remplacer public/carte-visite.jpg et générer les trois fichiers carte.iset, carte.fset et carte.fset3 avec [NFT Marker Creator du TD8](https://github.com/Carnaux/NFT-Marker-Creator). Les placer ensemble dans public. Le chemin "./carte" est fourni sans extension à AR.js.
- **Échelle** — les fichiers livrés ont été créés avec @webarkit/nft-marker-creator-app 0.4.0, niveau 4, à partir du JPG converti en PNG de 774 × 519 pixels à 230 ppp. Dans config.js, widthMm vaut largeur en pixels × 25,4 / résolution en ppp. Adapter aussi le ratio, le cadre CSS et les centres des fleurs si la composition change.
- **Calibration** — [camera_para.dat](https://github.com/AR-js-org/AR.js/blob/3.4.8/data/data/camera_para.dat) vient de AR.js. Le détecteur analyse un cadre 4:3 de 480 × 360 pixels. Le recadrage respecte les proportions du flux vidéo, même en portrait.
- **Personnaliser** — remplacer public/projets.mp4 par son montage H.264 16:9 et public/modele.glb par son modèle autonome orienté Y vertical. Les exemples livrés sont trois études graphiques et un appareil photo. L’ambiance public/jardin.mp3 a été générée avec Sound.
- **Vérifier** — lancer `npm run build` puis `npm run preview`. Tester la détection, la disparition et le retour de la cible sur localhost. [Mesurer les images par seconde sur téléphone](https://julienleonetti.github.io/carte-de-visite/?fps). Le seuil de 30 i/s et le suivi sur papier restent à vérifier sur Safari iOS et Chrome Android.
- **Publier** — envoyer les sources sur main et lancer `npm run deploy` depuis le clone autorisé. GitHub Pages sert la branche gh-pages en HTTPS.

## Cinq questions pour l’oral

**Pourquoi AR.js et Three.js ?** AR.js repère la carte dans la vidéo et calcule sa pose. Three.js dessine les objets dans ce repère.

**Comment les fleurs sont-elles positionnées ?** La largeur de la carte vaut une unité. Sur une grille de largeur 1000, un centre (u, v) devient (u/1000 − 0,5, ratio/2 − v/1000). Les centres sont relevés à la main.

**Comment décaler la vidéo ?** Modifier le champ start de film dans config. Le champ length règle la durée de son apparition.

**Pourquoi un registre ?** Il associe chaque type à sa classe. Le moteur peut donc piloter un nouvel élément sans connaître sa géométrie ni son média.

**Comment gérer une perte de suivi ?** L’horloge s’arrête, la vidéo passe en pause et le contexte audio est suspendu. À la reprise, le temps hors champ est exclu du calcul.

Les logos GitHub et LinkedIn proviennent de Simple Icons. Les licences DM Sans et Helvetiker sont dans public.


## Démonstration et cours

### Démonstration en une minute

1. **Avant le scan** — Montrer la carte seule. Les coordonnées sont à gauche. Les fleurs jaunes à droite servent de points de départ à l’animation.
2. **Pendant le scan** — Ouvrir [le scanner](https://julienleonetti.github.io/carte-de-visite/) et autoriser la caméra. Garder de la place au-dessus de la carte. Activer le son avec le haut-parleur. Après sept secondes, la vidéo et le modèle apparaissent côte à côte.
3. **Pendant la vidéo** — Masquer toute la carte une seconde, puis la remettre dans le cadre. Montrer que la lecture reprend à la même position.
4. **Dans le code** — Ouvrir la chronologie et le registre dans [config.js](src/config.js), puis [film.js](src/elements/film.js). Expliquer comment la ligne de configuration choisit la classe et le moment de son apparition.

## Les TD que je peux citer

| Support | Notion du cours | Application dans ma carte |
| --- | --- | --- |
| TD1 | Scène, caméra, rendu Three.js et chargement de modèles | [main.js](src/main.js) dessine la scène et [model.js](src/elements/model.js) charge le GLB. |
| TD3 | Publication et test mobile | GitHub Pages fournit le lien HTTPS. Le lien du dépôt donne accès au code. |
| TD5 | Échelle et pivot | Une boîte englobante Box3 mesure le modèle. Je place son centre sur le pivot et je ramène sa plus grande dimension à 30,8 % de la largeur de la carte. |
| TD7 | Suivi par marqueur | Dans [main.js](src/main.js), les objets sont enfants de la même ancre. Ils suivent les mouvements de la carte. |
| TD8, pages 3 à 6 | Associer une image à une vidéo et gérer la perte du suivi | AR.js signale la carte par getNFTMarker. Le suivi passe en pause après 250 ms sans détection. La vidéo est une texture appliquée à un plan. |
| TD9 | Son et commande utilisateur | Dans [main.js](src/main.js), le haut-parleur active une ambiance discrète. La perte de suivi suspend le son. |

Les TD2, 4 et 6 concernent surtout l’émulation WebXR, le menu de sélection et la VR. Ces exercices sont utiles pour comprendre d’autres approches. Le scénario de la carte est automatique.

## La différence à connaître avec le TD8

Le TD8 utilise AR.js avec la balise HTML a-nft de A-Frame. Le projet utilise le même suivi NFT via ArToolkitContext en JavaScript et dessine la scène directement avec Three.js. Dans main.js, createTracker charge les trois fichiers avec loadNFTMarker. Chaque événement getNFTMarker fournit la position et la rotation de la carte. La fonction sync joue le rôle des gestionnaires markerFound et markerLost du TD.

Dans l’exemple de la page 5, la perte remet la vidéo au début. Dans ma carte, la méthode hide appelle pause sans remettre currentTime à zéro. Le moteur arrête aussi son chronomètre. Un mouvement involontaire du téléphone ne fait donc pas recommencer toute la présentation.

## Montrer l’évolutivité

Dans [config.js](src/config.js), repérer la ligne film. Le champ start vaut 5 secondes après détection. Le champ length vaut 1,2 seconde et règle le déploiement de l’écran, indépendamment de la durée du MP4.

Pour ajouter un nouvel effet, je crée une classe qui respecte ARElement, je l’inscris dans le registre et je lui donne une entrée dans la chronologie. [main.js](src/main.js) continue d’appeler les mêmes méthodes.

## Avant de présenter

- Tester sur le téléphone de l’oral avec la carte imprimée, notamment sous un éclairage qui ne crée pas de reflets.
- Prévoir [l’aperçu sans caméra](https://julienleonetti.github.io/carte-de-visite/?demo) si la caméra est indisponible.
- Remplacer les exemples de vidéo et de modèle par des réalisations personnelles ou les identifier clairement comme démonstrations.


## Rendu ENT
Enregistrer ces lignes dans LEONETTI-AirCard.txt pour le dépôt.
~~~text
Julien Leonetti — BUT MMI 3 — B3MAR56
Application mobile https://julienleonetti.github.io/carte-de-visite/
Code source https://github.com/JulienLeonetti/carte-de-visite
Carte à scanner https://julienleonetti.github.io/carte-de-visite/carte-visite.jpg
Ouvrir la carte sur un autre écran et autoriser la caméra sur le téléphone.

~~~

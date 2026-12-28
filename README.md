# Julien Leonetti · Carte de visite en réalité augmentée

<p align="center"><a href="public/carte-visite.jpg"><img src="public/carte-visite.jpg" alt="Carte de visite de Julien Leonetti, étudiant en BUT MMI" width="516"></a></p>

**[Ouvrir AirCard sur mobile](https://julienleonetti.github.io/carte-de-visite/)** · [Afficher la carte seule](https://julienleonetti.github.io/carte-de-visite/carte-visite.jpg) · [Mesurer le rendu](https://julienleonetti.github.io/carte-de-visite/?fps)

Affichez la carte sur un autre écran ou imprimez-la sans rogner les bords. Sur le téléphone en portrait, appuyez sur **Démarrer**, acceptez la caméra et visez la carte entière. Gardez une marge au-dessus pour la vidéo et en dessous pour les trois icônes. L’option **Aperçu sans caméra** présente la même scène sur une carte virtuelle.

Les fleurs reprennent les motifs imprimés. Le nom monte au-dessus des coordonnées pour les laisser lisibles. Un écran présente trois études graphiques et un appareil photo illustre la création audiovisuelle. La vidéo et le modèle sont des exemples de démonstration. Les pictogrammes sont décoratifs.

[Code source](https://github.com/JulienLeonetti/carte-de-visite) · BUT MMI 3 · R5.Crea.06 · B3MAR56

## Déroulement

| Temps depuis la détection | Événement |
| --- | --- |
| 0 à 2,1 s | Les douze corolles se déplient depuis les centres imprimés. |
| 1 à 2,2 s | Quarante pétales apparaissent et dérivent autour de la carte. |
| 2,2 à 3,55 s | Le nom extrudé s'élève au-dessus du texte. |
| 3,65 à 5,2 s | L’écran vidéo émerge du bouquet. |
| 5,25 à 6,9 s | Le modèle tourne et se pose sur une fleur. |
| 7 à 9 s | Les pictogrammes portfolio, GitHub et LinkedIn se déploient en arc. |

Après neuf secondes, la vidéo, le son et les mouvements de respiration, de flottement et de rotation bouclent sans relancer les entrées. Le bouton × permet de recommencer. Le bouton audio agit sur le gain. Le flux caméra est traité dans le navigateur.

## Architecture

~~~mermaid
flowchart TD
  A[main.ts · clic et son] --> B[experience.ts · session et horloge]
  C[stage.ts · MindAR ou aperçu] -->|visibilité de la cible| B
  B --> D[engine.ts · chronologie]
  E[config.ts · médias et positions] --> D
  D --> F[registry.ts · type vers classe]
  F --> G[ARElement]
  G --> H[Fleurs et particules]
  G --> I[Nom et icônes]
  G --> J[Écran et modèle]
~~~

~~~text
index.html             Accueil, commandes et zone caméra
src/
  main.ts              Geste initial, Web Audio et erreurs
  style.css            Mise en page mobile et bureau
  config.ts            Palette, médias, fleurs, durée et entrées
  mind.d.ts            Contrat TypeScript de l’adaptateur MindAR
  stage.ts             Caméra suivie ou orthographique
  experience.ts        Rendu, événements, éclairage, diagnostic FPS
  engine.ts            Horloge de scène et activation des éléments
  lifecycle.ts         Interface ARElement, classe Layer, libération GPU
  registry.ts          Constructeurs contrôlés par TypeScript
  elements/
    flowers.ts         Flowers et Drift, surface de pétale commune
    name.ts            Texte extrudé
    film.ts            Vidéo en texture
    model.ts           Chargement GLB, normalisation et socle
    links.ts           Trois textures dessinées sur canvas
public/                Cible, carte, illustration SVG, médias et licences
scripts/
  browser.mjs          Lanceur Playwright et serveur Vite
  target.mjs           Compilation MindAR
  demo.mjs             Création des médias de démonstration
  test.mjs             Parcours avec caméra simulée
tsconfig.json          TypeScript strict
vite.config.js         Chemins relatifs compatibles avec GitHub Pages
package*.json          Versions et verrouillage des dépendances
LEONETTI-AirCard.txt   Liens pour le dépôt ENT
~~~

### Ajouter un élément

1. Déclarer une entrée dans `timeline` avec un type unique, le début et la durée en secondes, la position x, y, z et les options métier. Le type union `Cue` est déduit de cette liste.
2. Créer une classe dans `src/elements` héritant de `Layer`. Construire les ressources dans `load`, gérer une éventuelle lecture dans `show` et `hide`, animer dans `update(progress, time)`. Le premier argument va de 0 à 1 avec lissage et le second compte les secondes visibles. Pour les ressources hors graphe, compléter `dispose` et appeler `super.dispose()`.
3. Associer le type au constructeur dans `registry.ts`. Un type oublié provoque une erreur de compilation. Le moteur reste inchangé. Pour ajouter une autre instance d’un type existant, seule la configuration change.

### Repérage et suivi

L’ancre 0 est centrée sur le visuel, de largeur 1, avec y vers le haut et z vers le spectateur. Sur la grille de mesure de largeur 1 000, un centre (u, v) devient (u/1000 − 0,5, ratio/2 − v/1000). Chaque ligne de `blooms` ajoute rayon, angle en degrés et nombre de pétales. Les centres ont été relevés manuellement. Les surfaces sont stylisées et peuvent déborder aux bords de la carte.

MindAR garde la recherche active à la perte de cible. Le moteur masque les objets, suspend l’horloge, la vidéo et le contexte audio. Le retour de la cible réinitialise la référence temporelle pour éviter un saut. Le même mécanisme gère un onglet masqué.

## Exécuter et publier

Environnement utilisé sous Windows avec Node 24.21, npm 11, Chrome, MindAR 1.2.5, Three.js 0.160.1, TypeScript 5.8.3 et Vite 6.4.3. La dépendance Three respecte la plage déclarée par MindAR et fournit encore sRGBEncoding utilisé par son adaptateur. Le verrou npm fige aussi les versions indirectes. Le fichier .npmrc évite la compilation de canvas natif, inutile pour le compilateur exécuté dans Chrome.

~~~sh
npm ci
npm run dev
npm run build
npm run preview
~~~

Ouvrir l’URL localhost indiquée par Vite. Sur un téléphone, utiliser l'adresse HTTPS du site. Une adresse HTTP locale du PC ne suffit généralement pas pour la caméra.

- **Cible** — remplacer `public/carte-visite.jpg` puis lancer `npm run target` avec Chrome installé. Le script redimensionne la référence à 774 pixels de large dans un canvas, compile son index et écrit `public/carte.mind`. Cette interpolation ne recrée aucun détail. Pour un autre format, modifier aussi le ratio, le cadre CSS et les relevés. Recompiler et republier après toute modification.
- **Tests** — lancer `npm run build` puis `npm test`. La caméra simulée montre la référence, la retire puis la réintroduit. Les captures restent dans .local. Pour viser la publication, définir SITE_URL avec son URL complète terminée par une barre oblique. BROWSER peut désigner un canal Chromium installé comme msedge.
- **Publication** — depuis un clone disposant des droits d’écriture, lancer `npm run deploy`. Le script compile puis publie dist sur gh-pages. GitHub Pages sert la racine de cette branche. Publier séparément les changements de sources sur main. Le dossier dist peut aussi être servi tel quel par un hébergeur statique HTTPS.

## Personnalisation

| Fichier | Média livré | Remplacement conseillé |
| --- | --- | --- |
| public/projets.mp4 | Éclosion, Orbites et Vagues, trois études animées | Montage personnel 16:9 H.264, sans audio, 640 × 360 ou 720p |
| public/modele.glb | Appareil photo créé pour la démo | Objet personnel autonome, centré, axe Y vertical, sans compression Draco, textures légères |
| public/jardin.mp3 | Feuillage et oiseaux générés avec Sound | Facultatif, ambiance personnelle en boucle |
| public/carte-visite.jpg | Original de 258 × 173 pixels | Export net du même cadrage pour améliorer la lecture avant scan |

Les fichiers GLB et MP4 sont autonomes. Pour régénérer uniquement les exemples, installer FFmpeg avec libx264 et exécuter `node scripts/demo.mjs` avec Chrome. Cette commande écrase ces deux médias. Les pictogrammes GitHub et LinkedIn viennent de Simple Icons, le dossier et les fleurs sont dessinés dans le projet. DM Sans et Helvetiker sont accompagnées de leurs licences.

## Validation mobile

Le rendu limite la densité à 1,35 et suit une seule cible. Les corolles, les cœurs et les particules utilisent trois lots instanciés. Les modules lourds sont chargés à la demande. Pour mesurer le débit, ouvrir le lien de diagnostic, scanner la carte et observer le compteur pendant 30 secondes après les entrées. Sur Safari iOS et Chrome Android, vérifier aussi cadrage portrait et paysage, refus caméra, son au premier geste, perte de cible et retour d’arrière-plan. Le seuil de 30 i/s reste à mesurer sur téléphone réel.

## Cinq questions pour l’oral

**1. Pourquoi une interface commune et un registre ?**  
Le moteur ne connaît que cinq opérations et une chronologie. Un nouvel élément apporte son propre comportement. TypeScript vérifie que chaque type configuré possède un constructeur compatible.

**2. Comment les fleurs restent-elles à la bonne place ?**  
Le fichier .mind décrit les points caractéristiques de la carte. MindAR estime sa pose, puis Three.js applique cette transformation à tous les enfants de l’ancre. Les centres sont donc exprimés dans le repère de la carte.

**3. Comment éviter que les médias avancent quand on perd la carte ?**  
La perte déclenche hide et suspend Web Audio. La vidéo conserve sa position avec pause. À la reprise, le temps hors champ est exclu du calcul du delta.

**4. Pourquoi ces médias ?**  
Le bouquet fait le lien avec le papier. Le nom dégage les contacts. Le montage montre le travail graphique et l’objet permet de présenter une réalisation sous plusieurs angles. Le son reste discret et désactivable.

**5. Comment préserver les performances ?**  
Les pétales partagent une géométrie et un matériau. Chaque instance ne modifie que sa matrice. Je limite aussi la résolution et je mesure sur appareil réel avant de réduire le nombre de particules ou la taille des textures.

# DEAD GRID

Jeu de survie horreur **top-down** en HTML5 Canvas. Survis à des vagues de morts-vivants (ou de bêtes en forêt), récupère des armes, améliore ton personnage entre les manches et tente de t'échapper.

## Jouer en ligne

Le jeu est déployé sur Vercel. Une fois connecté au dépôt GitHub, Vercel le sert automatiquement en site statique.

## Lancer en local

Aucune compilation requise — site statique pur.

```bash
# Option 1 : serveur simple
npx serve .

# Option 2 : script npm
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000) dans ton navigateur.

## Contrôles

| Plateforme | Viser | Se déplacer | Esquive |
|------------|-------|-------------|---------|
| **Mobile** | Stick gauche (tir au relâché) | Stick droit | Bouton DASH central |
| **Clavier / souris** | Souris (clic pour tirer) | ZQSD ou flèches | Espace |

## Modes de jeu

- **Sans fin** — survive le plus longtemps possible, manche après manche.
- **Extraction** — atteins la manche 12 puis rejoins la sortie pour gagner.

## Cartes

| Carte | Ambiance |
|-------|----------|
| Le Manoir | Grande demeure, couverture et angles serrés |
| L'Entrepôt | Hangar ouvert, lignes de tir longues |
| La Cabane | Petit refuge, peu de couverture |
| La Forêt | Bois sombre avec loups, ours et wendigo |

## Armes

- **Laser** — arme de départ, tir au relâché
- **M** — Mitraillette (tir continu)
- **S** — Sniper (dégâts élevés)
- **F** — Lance-flammes (dégâts de zone)
- **B** — Bombes (explosion)
- **H** — Hache (mêlée, munitions infinies)

Les armes apparaissent au sol. Recharge les munitions en restant immobile sur la caisse **AMMO**.

## Structure du projet

```
├── index.html          # Page principale
├── css/
│   └── styles.css      # Styles et mise en page
├── js/
│   ├── config.js       # Cartes, armes, améliorations
│   ├── storage.js      # Scores (localStorage)
│   ├── audio.js        # Sons procéduraux (Web Audio API)
│   ├── game.js         # Logique de jeu, physique, entrées
│   ├── render.js       # Rendu Canvas
│   └── main.js         # Initialisation et boucle de jeu
├── vercel.json         # Configuration Vercel
└── package.json
```

## Déploiement sur Vercel

1. Pousse le code sur GitHub.
2. Va sur [vercel.com](https://vercel.com) et importe le dépôt.
3. Laisse les paramètres par défaut (framework : **Other**, build : vide, output : racine).
4. Déploie — le jeu est accessible immédiatement.

Aucune variable d'environnement ni commande de build n'est nécessaire.

## Scores

Les meilleurs scores sont enregistrés localement dans le navigateur (`localStorage`), par carte et par mode de jeu.

## Licence

Projet personnel — libre d'utilisation pour apprendre et s'amuser.

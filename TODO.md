# Pistes pour MudBlazor.Transition

## Nouveaux composants à évaluer

Les noms sont provisoires. Chaque exemple doit fonctionner dans les deux thèmes, au clavier et au toucher, y compris sans animation.

### Premiers prototypes

- [ ] **MotionMascot** — Donner un visage à une opération à côté de `ThinkingStates`. Tester les trois silhouettes ci-dessous sur la même séquence de travail. [Bot Avatars](https://libraries.dev/bots)
- [ ] **MotionCompare** — Superposer deux images avant/après. Déplacer la séparation avec un `MudSlider`, au doigt ou aux flèches. Garder les deux légendes visibles et vérifier les extrêmes à 0 et 100 %. [beUI](https://beui.dev/components/motion/before-after-slider)
- [ ] **MotionUploadQueue** — Afficher une vignette par fichier avec sa progression réelle. Transformer la zone de dépôt en aperçu et permettre de relancer uniquement le fichier en échec. Réutiliser `MotionProgress` et laisser le transfert à l’hôte. [BoardUI](https://www.boardui.com/) · [Transitions.dev](https://transitions.dev/)

### À explorer ensuite

- [ ] **MotionDelta** — Afficher la valeur précédente, la valeur actuelle et l’écart signé. Réutiliser `SpinningCounter` pour le nombre. Vérifier le passage par zéro et le cas où une baisse est favorable, par exemple la latence. [Change Summary d’affectUI](https://www.affectui.com/)
- [ ] **MotionRangePreview** — Sur une miniature de série temporelle, déplacer une plage ou ajuster ses deux bornes. Transmettre la sélection au graphique hôte et conserver la vue d’ensemble. Tester une sélection au clavier sur une série courte. [Brush d’Evil Charts](https://evilcharts.com/docs/echarts/ui/brush) · [Repères de Bencho](https://bencho.dev/blocks/scrubber)
- [ ] **MotionNotificationStack** — Regrouper les notifications récentes et les déplier au focus, au survol ou à l’appui. Après fermeture d’un élément, garder le focus dans la pile. Vérifier d’abord si un exemple avec les snackbars natives suffit. [Arc UI](https://uiarc.dev/components/toast-stack) · [beUI](https://beui.dev/)

### Références sans ajout au catalogue

- [Kobra](https://kobra.systems/) propose des icônes qui changent de forme. Comparer les transitions avec `MorphIconButton` avant d’envisager une variante.
- [HorizonX](https://horizonx.so/) propose notamment des textures, des shaders et des kits visuels. Aucun besoin d’interaction distinct retenu pour cette sélection.

## Mascottes vivantes

### Trois personnages originaux

Garder deux yeux en forme de graines, un volume doux et une petite couture en M. La silhouette doit suffire à reconnaître le personnage à 32 px, même en monochrome.

| Personnage | Silhouette et rôle | Geste lié à l’opération |
| --- | --- | --- |
| **Motte** | Petit galet de terre avec une pousse, pour les tâches de fond | La pousse se déroule au démarrage et ouvre ses deux feuilles à la réussite. |
| **Plis** | Enveloppe en feutre aux coins arrondis, pour les fichiers | Le rabat suit la progression, se ferme à la livraison et reste entrouvert en cas d’échec. |
| **Virgule** | Boucle de laine avec une queue courbe, pour les conversations | Le regard se tourne vers le dernier message, la queue se déroule pendant la réponse puis retrouve sa courbe. |

### Essayer Motte dans le playbook

Dans **Interactions → États de la mascotte**, choisir l’état, la forme, la texture, la couleur, la taille et l’animation. L’aperçu et le code à copier se mettent à jour ensemble. `transition.js` charge le moteur lorsque la première mascotte devient visible.

Pour régénérer `MudBlazor.Transition/wwwroot/bot-avatars.min.js` uniquement, exécuter ces commandes PowerShell à la racine.

```powershell
npm install --prefix .local/canvas --no-audit --no-fund --ignore-scripts esbuild@0.25.12
$env:NODE_PATH = (Resolve-Path .local/canvas/node_modules).Path
node tools/build-motte.cjs
```

Le script télécharge les huit modules Canvas de [Bot Avatars 0.2.2](https://github.com/Jakubantalik/Libraries.dev/tree/d06640864eb4adc2fe240f899a44ee6210779782/packages/bot-avatars/src) et leur licence MIT. Conserver le fichier généré et la notice dans le dépôt et le paquet NuGet. Aucun paquet npm ne doit entrer dans le rendu. Seul esbuild sert à la compilation.

### Comment les intégrer

- [x] **Comparer le rendu peluche sur la même silhouette.** [Bot Avatars](https://libraries.dev/bots) accepte un tracé SVG dans un carré de 100 × 100 et le matériau `fabric`. Le playbook utilise directement le moteur Canvas 2D sans React. L’animation s’arrête hors écran et quand le composant disparaît.
- [x] **Distinguer les cinq états.** Aux trois poses du moteur s’ajoutent le sourire de réussite et la tête inclinée en cas d’erreur. Le texte accompagne chaque pose.

### Critères de choix

- [ ] Simuler travail, erreur, relance immédiate et réussite. La pose doit toujours refléter le dernier état. Garder le texte d’état accessible et masquer la mascotte décorative aux lecteurs d’écran.
- [ ] Avec `MotionScope Effects="false"` ou `prefers-reduced-motion`, montrer une pose fixe par état. Au repos, éviter les boucles continues. Suspendre les animations hors écran et décaler les clignements dans une liste.
- [ ] Comparer la lisibilité en clair et sombre, le poids chargé et la fluidité avec une mascotte puis vingt. Retenir le moteur externe uniquement si le gain de texture reste visible aux tailles utilisées.

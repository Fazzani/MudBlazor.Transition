# MudBlazor.Transition

## Objectif

- Maintenir un playbook local pour visualiser et tester les composants de base de MudBlazor.
- Présenter les variantes sur les composants natifs de la bibliothèque, par exemple `MudButton`, `MudTextField`, `MudSelect`, `MudTabs`, `MudAlert`, `MudMenu` et `MudDialog`.
- Prévoir une comparaison sur les mêmes composants avec les effets du playbook activés ou désactivés. Chaque exemple possède une interaction observable.
- Garder les exemples dans ce dépôt. Valider leur intégration localement dans StoreLocator BackOffice. Réserver les changements du checkout StoreLocator aux demandes d’intégration explicites.

## Ajout d’un composant

- À chaque nouveau composant, mettre à jour ce fichier `AGENTS.md` dans le même changement. Ajouter le nom public du composant, le geste ou l’état qui déclenche son effet et le contrôle à effectuer pour le valider.
- Ajouter l’exemple éditable dans Interactions, documenter ses paramètres dans `README.md` et couvrir son comportement dans les tests Playwright. Vérifier la copie, les deux thèmes et le mouvement réduit.
- Décrire le composant avec `@attribute [MotionCatalog("besoin", "déclencheur", Section = "...")]`, en anglais, et chaque paramètre avec un commentaire `/// <summary>`. Régénérer `MudBlazor.Transition/components.json` en lançant les tests avec `CATALOG_WRITE=1`, puis le commiter. `tests/catalog.cjs` échoue sinon.

## Composants suivis

- `MotionMascot` : `State` pilote la posture de Motte. Contrôle : passer de `Working` à `Error`, relancer puis sélectionner `Success`. Vérifier le rendu peluche sur Canvas, les yeux souriants et le texte d’état, y compris sans mouvement. Modifier `Shape`, `Texture`, `Color` et `Size` et vérifier que le code à copier suit l’aperçu unique.

- `MotionScope` : la valeur `Effects="false"` coupe le mouvement des composants descendants et ramène les variables `--mt-*` à `0s`. Contrôle : basculer « Effets activés » sur « Contrôles natifs » et vérifier `data-motion-effects="off"` et l’absence de rebond de la case.
- Contrôles natifs dans `motion-surfaces` : changement de valeur de `MudCheckBox` et `MudRadio` (souris, toucher, clavier), sélection d’une note `MudRating` au pointeur, appui sur le curseur `MudSlider`, échec de validation de `MudTextField`. Contrôle : cocher au clavier avec Espace, puis vider le champ requis et le quitter.
- `MotionPresence` : passage de `Visible` à `false` puis `true`, y compris pendant la sortie. Contrôle : le contenu reste `inert` pendant `ExitDurationMs`, quitte le DOM ensuite et revient sans saut si on le réaffiche pendant la sortie.
- `MatrixDotLoader` en indicateur : `ShowControls="false"` retire le bouton et la hauteur minimale, `Failed="true"` arrête la pulsation et applique `--matrix-error-color`. Le rendu statique reste utilisable : l’hôte peut basculer `data-loading` et `data-failed` sans circuit. `--matrix-color` posé par l’hôte prime sur `Color`. Contrôle : dans l’exemple éditable, ajouter `Loading="true" Failed="true" ShowControls="false"` et vérifier l’absence de bouton, d’animation et de hauteur minimale.
- `SpinnerToCheck` et `ThinkingStates` pilotés : changement de `Busy`, `Step` et `Succeeded` selon l’opération réelle. Contrôle : `Succeeded="false"` affiche la croix et `ErrorLabel`, `Busy="true"` sans `OnCancel` désactive le bouton.

## Composants et événements

- Conserver les API, le DOM accessible et les comportements natifs de MudBlazor. Appliquer les effets via les classes et paramètres publics, comme `Class` et `PopoverClass`.
- Relier le mouvement à un événement ou à une transition d’état réelle. Couvrir selon le cas la pression, le focus, le changement de valeur, l’ouverture, la fermeture, le chargement, la réussite et l’erreur.
- Garder les contrôles utilisables au clavier, au toucher et à la souris. Vérifier le retour du focus après fermeture et le comportement lors d’actions rapides ou répétées.
- Privilégier les animations CSS ciblées et les états Razor. Garder l’interop JavaScript pour les interactions qui en ont besoin.
- Réutiliser une bibliothèque éprouvée si elle améliore sensiblement le rendu ou la réponse aux événements. Évaluer Motion pour les ressorts interruptibles et GSAP MorphSVG pour interpoler des tracés SVG différents. Garder le choix compatible avec Blazor, les thèmes et le mouvement réduit. [Motion pour JavaScript](https://motion.dev/docs/animate) · [GSAP MorphSVG](https://gsap.com/docs/v3/Plugins/MorphSVGPlugin/)
- Respecter `prefers-reduced-motion`. Remplacer les déplacements décoratifs par un retour visuel statique ou un fondu court. Garder les messages d’état visibles et accessibles.

## Effets et thèmes

- Documenter les effets par leur comportement et leurs paramètres. Conserver les licences et les attributions requises des dépendances intégrées.
- Garder les composants et les effets agnostiques du thème. Lire les couleurs, la typographie et les rayons dans les variables du thème MudBlazor actif. Tester en clair et en sombre.
- Utiliser le thème StoreLocator dans l’hôte de prévisualisation uniquement. Garder les scripts et styles d’exemples libres de dépendances aux thèmes, services, identités et données métier du BackOffice.
- Prévoir une surface opaque exploitable quand le flou d’arrière-plan est indisponible ou que la transparence est réduite.

## Développement et validation

- Commencer les sessions avec le nom du dépôt et le sujet. Vérifier les skills applicables et utiliser antislop en mode during pour les changements d’interface.
- Lire les instructions du BackOffice et son `DESIGN.md` avant tout travail sur l’intégration StoreLocator. Vérifier les API MudBlazor pour la version utilisée.
- Préférer des changements ciblés, les composants existants et les API de la plateforme. Ajouter une dépendance uniquement si elle répond à un besoin concret.
- Garder les démonstrations sur des données fictives. Conserver l’authentification et les autorisations du BackOffice pendant toute vérification de son hôte.
- Compiler le playbook, exécuter `tests/playbook.cjs` et vérifier les interactions touchées. Distinguer une compilation dans le BackOffice d’un test navigateur dans le playbook.
- Laisser le checkout et les changements locaux existants intacts pendant les essais isolés. Ne pas créer de branche, de worktree, de commit ou de PR sans demande explicite.

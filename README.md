# MudBlazor.Transition

`MudBlazor.Transition/MudBlazor.Transition.csproj` est la bibliothèque Razor pour .NET 10 et MudBlazor 9.15. `MotionLab.csproj` la référence et présente ses composants avec des données fictives. L’accueil détaille l’installation. [Interactions](http://127.0.0.1:5189/interactions) regroupe les 22 exemples. Le storybook utilise `MotionTabs` pour naviguer, `MotionSwitch` pour le thème et les effets et `CopyCodeButton` pour copier les extraits.

## Installer le paquet NuGet

Le paquet [MudBlazor.Transition 0.1.0](https://github.com/Fazzani/MudBlazor.Transition/releases/tag/v0.1.0) est distribué sur GitHub Releases. Il n’est pas publié sur NuGet.org. Dans le dossier de votre projet Blazor .NET 10, utilisez PowerShell et la CLI GitHub pour télécharger le paquet et vérifier son empreinte avant installation.

```powershell
$version = '0.1.0'
$package = "MudBlazor.Transition.$version.nupkg"
$feed = Join-Path $PWD ".local/nuget/$version"
gh release download "v$version" --repo Fazzani/MudBlazor.Transition --pattern $package --pattern SHA256SUMS --dir $feed
$hash = (Get-FileHash (Join-Path $feed $package) -Algorithm SHA256).Hash
if ((Get-Content (Join-Path $feed SHA256SUMS)) -notcontains "$hash  $package") { throw 'Empreinte SHA-256 incorrecte' }
dotnet add package MudBlazor.Transition --version $version --no-restore
dotnet restore --source $feed --source https://api.nuget.org/v3/index.json
```

La source locale ne sert qu’à cette restauration. Pour une compilation sur une autre machine, téléchargez aussi le paquet ou placez-le dans votre flux NuGet interne. Continuez avec la [configuration MudBlazor](#configuration-mudblazor).

## Lancer le storybook

```powershell
dotnet watch --project MotionLab.csproj --no-hot-reload run --urls http://127.0.0.1:5189
```

Pour reprendre les palettes et les CSS du BackOffice uniquement dans l’hôte, indiquez le dossier de son projet Blazor.

```powershell
$backOffice = '../BackOffice'
dotnet run --project MotionLab.csproj -p:StoreLocatorBackOffice="$backOffice" --urls http://127.0.0.1:5189
```

## Versions et intégration continue

Chaque push et chaque pull request lancent [GitHub Actions](https://github.com/Fazzani/MudBlazor.Transition/actions). La CI publie le viewer en Release et exécute les tests Playwright sur cette version. Un tag `vX.Y.Z` déclenche ensuite une [release GitHub](https://github.com/Fazzani/MudBlazor.Transition/releases) avec le paquet NuGet, l’archive du viewer et les empreintes `SHA256SUMS`.

Pour lancer le viewer publié, décompressez l’archive et exécutez `dotnet MotionLab.dll --urls http://127.0.0.1:5189` depuis son dossier avec le runtime ASP.NET Core 10.

## Héberger le viewer

Le viewer utilise Blazor Server et nécessite un serveur ASP.NET Core avec WebSockets. Pour une démonstration gratuite sur [Render](https://render.com/docs/free), créez un **Web Service**, connectez le dépôt GitHub et sélectionnez `master`, **Docker** et **Free**. Choisissez **After CI Checks Pass** dans les [options de déploiement](https://render.com/docs/deploys). Le `Dockerfile` à la racine écoute sur le port 10000. Le service gratuit se met en veille après 15 minutes sans trafic entrant. Les modifications de code dans le viewer restent liées à la session.

## Développer avec les sources locales

Pour modifier la bibliothèque en même temps que votre application, remplacez la référence NuGet par une référence au projet local.

```powershell
dotnet add reference ../MudBlazor.Transition/MudBlazor.Transition/MudBlazor.Transition.csproj
```

## Configuration MudBlazor

Dans une Blazor Web App, activez le rendu interactif, appelez `builder.Services.AddMudServices()` et `app.MapStaticAssets()`. Conservez les fournisseurs de thème et de popovers MudBlazor dans le layout interactif. Les extraits complets sont sur [Accueil](http://127.0.0.1:5189/).

Après les ressources de MudBlazor, chargez la feuille de style et le module dans `App.razor`.

```html
<link rel="stylesheet" href="_content/MudBlazor.Transition/transition.css" />
<script type="module" src="_content/MudBlazor.Transition/transition.js"></script>
```

Le namespace est au pluriel pour éviter le type `MudBlazor.Transition` de MudBlazor.

```razor
@using MudBlazor
@using MudBlazor.Transitions

<GetProButton Effects="true">Get Pro</GetProButton>
<LikeButton Variant="Variant.Outlined" Color="Color.Primary">J’aime</LikeButton>
```

## Modifier un exemple

Dans **Interactions**, ouvrez **Code** sous un aperçu. Changez une balise, un texte ou un paramètre littéral. Par exemple, remplacez `Color.Error` par `Color.Success` sur la cloche. Chaque éditeur garde ses modifications jusqu’à la réinitialisation ou à la fermeture de la page. **Copier le code** copie le balisage courant. Les événements et animations font partie de la bibliothèque.

L’aperçu accepte les composants présentés et les balises `MudButton`, `MudIconButton`, `MudIcon`, `MudBadge`, `MudPaper`, `MudText`, `MudAlert` et `MudStack`. Les valeurs prises en charge sont les booléens, les entiers, les énumérations, les libellés de la bibliothèque et les icônes `Icons.Material.Outlined`. Une saisie incorrecte conserve le dernier rendu valide. L’éditeur ne compile pas de C# arbitraire.

## Choisir et personnaliser les exemples

Le fond ardoise et ambre, son grain et les panneaux translucides appartiennent uniquement à l’hôte. Le mode clair utilise un fond plus lumineux. Si le système demande moins de transparence, l’hôte et la fiche de la carte utilisent des surfaces opaques. Les composants prennent leurs couleurs dans le thème MudBlazor actif.

Les réglages de durée sont en millisecondes. Les événements et les liaisons `@bind` s’utilisent dans le projet Razor. L’éditeur intégré accepte les valeurs littérales.

| Exemple | Comportement | Personnalisation |
| --- | --- | --- |
| Get Pro button | Halo tournant au bord de la capsule, impulsion supplémentaire à l’appui | `Size`, `OrbitDurationMs`, `Disabled`, `OnClick` |
| Gooey plus menu | Séparation fluide en éventail, icônes et palette MudBlazor | `Color`, trois icônes et libellés, `OnAction` |
| Spinner to check morph | L’anneau laisse place à une pastille verte où se dessine la coche. Le titre reste en place | `Title`, `DurationMs`, libellés, `OnCompleted` |
| Thinking states | Reflet suivi d’un changement de ligne, séquence de trois étapes | `StateDurationMs`, textes, `OnCompleted` |
| Confetti burst | Trajectoires en arc et rebond sur le bouton | `ParticleCount`, `BurstDurationMs`, `OnBurst` |
| Matrix dot loader | Grille 4 × 4, quatre motifs. Le motif change au démarrage | `Pattern` de 1 à 4 ou 0 pour alterner, `CycleDurationMs`, `Loading` |
| Notification badge | Arrivée en diagonale puis rebond sur la cloche | `Icon`, `Count`, `MaxBadgeCount`, `Color` |
| Spinning counter | Trois tambours 3D, tirage ou valeur imposée | `Value`, `InitialValue`, `ButtonText` |
| Icon morph | Un des gestes de la démo, menu vers croix | `Open`, `Color`, `Label` |
| Like button | Remplissage du cœur et particules | `Liked`, `Variant`, `Color`, texte enfant |
| Drag & drop with physics | Retour amorti et contour qui épouse la tuile. Déplacement horizontal dans deux zones | `ChildContent`, textes de départ et de dépôt |
| 3D tilt | Inclinaison avec reflet au pointeur, illustration originale | `MaxTilt`, `ChildContent` ou textes de la carte |
| Shimmer Text | Le reflet parcourt uniquement les lettres en 2,4 s. La pause conserve sa position | `DurationMs`, `AutoPlay`, `Repeat`, `PlayLabel`, `PauseLabel` |
| Switch | Le curseur rebondit en fin de course | `Value`, `ValueChanged`, `Label`, `Color`, `Disabled` |
| Bouton plein | Reflet ondulant et bord lumineux appliqués au bouton natif | `Size`, `Color`, `OnClick`, `ShowControls` |
| Bouton contour | Adaptation de Border Beam à une activation | `Size`, `Color`, `Disabled`, `OnClick` |
| Bouton texte | Dégradé masqué sur les lettres | `Size`, `Color`, `OnClick`, texte enfant |
| Saisie | Exemple MudBlazor de focus et de sélection | `Options`, `InitialSelection`, libellés |
| Onglets | La capsule glisse et adapte sa largeur au libellé sélectionné | `FirstTab`, `SecondTab`, `ThirdTab` facultatif, `@bind-ActiveIndex`, textes ou panneaux Razor |
| Progression | Exemple MudBlazor de progression par étapes | `Step`, `Color`, `ProgressChanged` |
| Border Beam | Effet de Libraries.dev sur une carte de vérification | `DurationMs` par tour, `StrokeWidth`, `Continuous`, `OnVerify` |
| Liquid Glass | Le reflet suit le pointeur. La pression sur la carte ou la sélection au clavier déforme le verre en laissant le texte immobile | `GlassThickness`, `Blur`, titres, descriptions, `OnSelect` |

## Interactions et accessibilité

- Get Pro illumine la bordure au survol et au focus. Gooey plus menu déploie trois actions. Échap rend le focus au bouton.
- Spinner to check morph et Thinking states permettent d’interrompre puis de relancer une séquence. Confetti burst rejoue à chaque activation. Matrix dot loader change de motif à chaque démarrage.
- Notification badge, Spinning counter, Icon morph, Like button, Drag & drop with physics et 3D tilt se pilotent aussi au clavier. Entrée ou Espace déplace l’image. Les flèches inclinent la carte et Échap la redresse.
- La démo [Border Beam](https://libraries.dev/beam) tourne en continu pour rester visible en bas de page. Avec `Continuous="false"`, la vérification rejoue deux tours. Sélectionnez un repère pour déplacer la carte sous la fiche en verre. [Liquid Glass](https://github.com/DevSam7t3/liquid-glass) applique une réfraction SVG dans Chromium, avec un repli flouté ou opaque selon le navigateur et les préférences de transparence.

## Vérification

Avec Chrome et Playwright accessibles à Node.js, lancez le storybook puis exécutez ces commandes dans un second terminal.

```powershell
npm install --prefix .local/browser --no-save --ignore-scripts playwright@1.62.1
$env:NODE_PATH = (Resolve-Path .local/browser/node_modules).Path
$env:MOTION_LAB_URL = 'http://127.0.0.1:5189'
node tests/playbook.cjs
```

Les tests couvrent les interactions, l’édition, la copie, les thèmes clair et sombre, le clavier et le mouvement réduit sur mobile.

## Régénérer les ressources des bibliothèques

Les ressources MIT sont livrées dans `MudBlazor.Transition/wwwroot` avec leurs licences. Cette opération est réservée à leur mise à jour. React sert uniquement à extraire la feuille de style du composant Border Beam. Le navigateur charge le CSS et le module de réfraction sans React ni CDN.

```powershell
$deps = Join-Path $env:TEMP 'motion-lab-deps'
npm install --prefix $deps --ignore-scripts --no-audit --no-fund border-beam@1.4.1 react@19.3.1 react-dom@19.3.1 @avenra/liquid-glass@1.2.0 esbuild@0.28.2
$env:NODE_PATH = Join-Path $deps 'node_modules'
node tools/generate-effects.cjs
```

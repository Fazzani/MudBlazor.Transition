# MudMotion

[English](../README.md) · **Français**

[![CI et release](https://github.com/Fazzani/Synker.MudMotion/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/Fazzani/Synker.MudMotion/actions/workflows/ci.yml)
[![NuGet](https://img.shields.io/nuget/v/Synker.MudMotion?logo=nuget&label=NuGet)](https://www.nuget.org/packages/Synker.MudMotion/)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-218739)](../LICENSE)
[![Dernière version](https://img.shields.io/github/v/release/Fazzani/Synker.MudMotion?logo=github&color=2563eb)](https://github.com/Fazzani/Synker.MudMotion/releases/latest)
[![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet)](https://dotnet.microsoft.com/download/dotnet/10.0)
[![MudBlazor 9.15.0](https://img.shields.io/badge/MudBlazor-9.15.0-594AE2)](https://www.nuget.org/packages/MudBlazor/9.15.0)
[![Démo Render](https://img.shields.io/badge/D%C3%A9mo-Render-17634b?logo=render&logoColor=white)](https://mudblazor-transition.onrender.com/interactions)

Des composants Razor animés pour MudBlazor. Une capsule suit l’onglet actif, un indicateur de chargement se transforme en coche et une carte réagit au pointeur. Chaque composant reprend les couleurs du thème et respecte la préférence de mouvement réduit.

**[Essayer les 24 exemples](https://mudblazor-transition.onrender.com/interactions)** · [Guide d’intégration](https://mudblazor-transition.onrender.com/) · [Installer le paquet](#installer-le-paquet-nuget) · [Catalogue](#catalogue) · [Développement](#développement-local)

## Essayer un composant

Le site s’ouvre en anglais. Choisissez **FR** dans l’en-tête pour afficher les exemples en français. Le bouton soleil/lune change le thème. Le navigateur mémorise ces deux choix.

Dans [Boutons et formulaires](https://mudblazor-transition.onrender.com/interactions#controles), ouvrez **Code** sous **Reflet sur le texte**. Remplacez `DurationMs="2400"` par `DurationMs="4000"`, puis lancez le reflet. **Copier le code** récupère votre version.

```razor
<ShimmerText DurationMs="4000" Repeat="true" AutoPlay="false"
             PlayLabel="Lancer le reflet" PauseLabel="Pause">
    Préparation de la prochaine étape
</ShimmerText>
```

L’aperçu accepte les composants du catalogue, les paramètres littéraux et une sélection de balises MudBlazor. En cas d’erreur, il garde le dernier rendu valide. Les modifications restent dans la page. Pour ajouter des événements C# ou une liaison `@bind`, copiez l’extrait dans votre projet Razor.

> [!NOTE]
> La démo gratuite peut prendre environ une minute à démarrer après une période d’inactivité. Les composants de votre application fonctionnent indépendamment de ce serveur.

## Installer le paquet NuGet

Dans le dossier de votre projet Blazor **.NET 10**, installez [Synker.MudMotion](https://www.nuget.org/packages/Synker.MudMotion/) depuis NuGet.org.

```shell
dotnet add package Synker.MudMotion
```

<details>
<summary>Utiliser directement le projet Razor depuis un clone local</summary>

Si vous développez la bibliothèque avec votre application, remplacez la référence au paquet par une référence au projet. Adaptez ce chemin à votre arborescence.

```powershell
dotnet add reference ../Synker.MudMotion/src/Synker.MudMotion/Synker.MudMotion.csproj
```

</details>

Si vous utilisez `Synker.MudBlazor.Transition`, remplacez cette référence de paquet par `Synker.MudMotion`. Dans les fichiers Razor et C#, remplacez les imports de `MudBlazor.Transitions` par `Synker.MudMotion`. Mettez aussi à jour les URL de ressources de `_content/MudBlazor.Transition/` vers `_content/Synker.MudMotion/`.

## Configuration MudBlazor

1. Dans `Program.cs`, configurez MudBlazor avec `builder.Services.AddMudServices()` et exposez les ressources avec `app.MapStaticAssets()`. Activez le rendu interactif pour les composants. Le [guide pas à pas](https://mudblazor-transition.onrender.com/) fournit un exemple complet en mode serveur.
2. Dans le layout interactif, conservez `MudThemeProvider` et `MudPopoverProvider`. Ajoutez les imports suivants à `_Imports.razor`.

```razor
@using MudBlazor
@using Synker.MudMotion
```

3. Dans `App.razor`, chargez les ressources de la bibliothèque après celles de MudBlazor.

```html
<!-- Dans <head> -->
<link rel="stylesheet" href="_content/Synker.MudMotion/transition.css" />

<!-- Avant </body> -->
<script type="module" src="_content/Synker.MudMotion/transition.js"></script>
```

4. Ajoutez un composant à une page interactive. Ici, la valeur de l’interrupteur active ou désactive le déplacement de la capsule.

```razor
<MotionSwitch @bind-Value="_effects" Label="Animations" />
<MotionTabs Effects="_effects"
            FirstTab="Horaires" FirstContent="Du lundi au vendredi, de 9 h à 18 h."
            SecondTab="Accès" SecondContent="Entrée côté place du Marché."
            ThirdTab="Contact" ThirdContent="Accueil au rez-de-chaussée." />

@code {
    private bool _effects = true;
}
```

## Catalogue

Les noms correspondent aux balises Razor à copier. Les durées sont exprimées en millisecondes. Chaque groupe renvoie à ses exemples interactifs.

### [Actions et chargement](https://mudblazor-transition.onrender.com/interactions#actions)

| Composant | Effet | Paramètres utiles |
| --- | --- | --- |
| `GetProButton` | Halo sur la bordure et impulsion à l’appui | `Size`, `OrbitDurationMs`, `OnClick` |
| `GooeyPlusMenu` | Trois actions se déploient en éventail | `Color`, `OnAction`, icônes et libellés |
| `SpinnerToCheck` | L’anneau devient une pastille verte avec une coche, ou rouge avec une croix en cas d’échec | `Busy`, `Succeeded`, `OnRun`, `OnCancel`, `ErrorLabel`, `DurationMs` |
| `MotionMascot` | Motte utilise le moteur Canvas de [Bot Avatars](https://libraries.dev/bots) (MIT). Charger `transition.js` et prévoir un libellé d’état accessible séparé. | `State` (`MascotState.Idle`, `Working`, `Sleeping`, `Success`, `Error`), `Shape` (18 formes, `MascotShape.Pebble` par défaut), `Texture` (`MascotTexture.Fabric`, `Plastic`, `Smooth`, `Crisp`, `Flat`), `Color` (`Color.Default` conserve la couleur de la forme), `Size` (96 px par défaut), `Effects` |
| `ThinkingStates` | Reflet et enchaînement de trois états | `Busy`, `Step`, `Succeeded`, `OnRun`, `OnCancel`, `StateDurationMs` |
| `ConfettiBurst` | Confettis en arc et rebond du bouton | `ParticleCount`, `BurstDurationMs`, `OnBurst` |
| `MatrixDotLoader` | Matrice 4 × 4 avec quatre motifs ; `Failed` l’arrête dans la couleur d’erreur | `Pattern`, `CycleDurationMs`, `Loading`, `Failed`, `ShowControls`, `ShowStatus` |

### [Gestes et compteurs](https://mudblazor-transition.onrender.com/interactions#gestes)

| Composant | Effet | Paramètres utiles |
| --- | --- | --- |
| `NotificationBell` | La cloche sonne à l’arrivée, le badge change avec le compteur et disparaît à zéro | `Count`, `OnClick`, `ArrivalVersion`, `Compact`, `Label`, `MaxBadgeCount` |
| `SpinningCounter` | Trois rouleaux affichent une valeur tirée ou imposée | `Value`, `InitialValue`, `ButtonText` |
| `MorphIconButton` | Les traits du menu forment une croix | `Open`, `Color`, `Label` |
| `LikeButton` | Remplissage du cœur et particules | `Liked`, `Variant`, `Color`, `ChildContent` |
| `PhysicsDragDrop` | Déplacement entre deux zones et retour amorti | `ChildContent`, libellés des zones |
| `TiltCard` | Inclinaison 3D et reflet qui suit le pointeur | `MaxTilt`, `ChildContent` |

### [Boutons et formulaires](https://mudblazor-transition.onrender.com/interactions#controles)

| Composant | Effet | Paramètres utiles |
| --- | --- | --- |
| `ShimmerText` | Reflet limité aux lettres, avec pause et reprise | `DurationMs`, `AutoPlay`, `Repeat`, `PlayLabel`, `PauseLabel` |
| `MotionSwitch` | Rebond du curseur en fin de course | `@bind-Value`, `Label`, `Color`, `Disabled` |
| `MotionButton` · `Filled` | Vague lumineuse sur le bouton | `Size`, `Color`, `OnClick`, `ShowControls` |
| `MotionButton` · `Outlined` | Faisceau sur le contour | `Size`, `Color`, `Disabled`, `OnClick` |
| `MotionButton` · `Text` | Reflet sur le libellé | `Size`, `Color`, `OnClick`, `ChildContent` |
| `MotionFields` | Les champs encadrés affichent un halo au focus. Les champs soulignés dans `.catalog-inputs` conservent uniquement le trait inférieur. | `Options`, `InitialSelection`, libellés |
| `MotionTabs` | L’indicateur suit l’onglet et le contenu apparaît dans le sens de navigation | `MudTabPanel`, `@bind-ActivePanelIndex`, `KeepPanelsAlive`, `Effects` |
| `MotionProgress` | Progression réelle ou démonstration par étapes | `Value`, `Indeterminate`, `Step`, `ProgressChanged` |
| Contrôles natifs dans `motion-surfaces` | L’icône de la case ou du bouton radio rebondit au changement de valeur, le curseur grossit pendant l’appui et le champ tremble une fois quand la validation échoue | `MudCheckBox`, `MudRadio`, `MudRating`, `MudSlider`, `MudTextField` |
| `MotionPresence` | Le contenu joue sa sortie avant que Blazor le retire, et revient s’il est réaffiché pendant la sortie | `@bind-Visible`, `Transition`, `EnterDurationMs`, `ExitDurationMs`, `OnExited` |

### Intégration dans une application

```razor
<NotificationBell Compact="true" Label="Notifications" Count="@unread"
                  ArrivalVersion="@arrivals" OnClick="ToggleDrawer" />
<MotionTabs @bind-ActivePanelIndex="activeTab" KeepPanelsAlive="true">
    <MudTabPanel Text="Résumé">@summary</MudTabPanel>
    <MudTabPanel Text="Historique">@history</MudTabPanel>
</MotionTabs>
```

Avec `OnClick`, l’application garde la main sur `Count`. Incrémentez `ArrivalVersion` uniquement à chaque nouvelle notification. Sans ce paramètre, la cloche réagit aux hausses du compteur. Sans gestionnaire de clic, la démonstration incrémente le compteur. `MotionTabs` accepte autant de panneaux natifs que nécessaire. Les exemples à deux ou trois libellés conservent `FirstTab`, `SecondTab`, `ThirdTab` et `@bind-ActiveIndex`.

Liez `Busy` de `MotionButton` ou `MotionIconButton` à la tâche en cours. `MotionButton.Succeeded` accepte `true`, `false` ou `null` pour indiquer le succès, l’échec ou l’absence de résultat. `Class` et `Style` permettent d’adapter les contrôles au thème.

`SpinnerToCheck` et `ThinkingStates` suivent le même contrat. Dès que vous renseignez `Busy`, `Succeeded` ou `OnRun` (et `Step` pour `ThinkingStates`), le composant affiche l’état de votre opération au lieu de sa démonstration minutée. `Succeeded="false"` affiche `ErrorLabel`. Sans `OnCancel`, le bouton reste désactivé pendant le traitement.

```razor
<SpinnerToCheck Busy="@checking" Succeeded="@found" OnRun="CheckAddress" OnCancel="() => cts?.Cancel()" />

@code {
    private bool checking;
    private bool? found;
    private CancellationTokenSource? cts;

    private async Task CheckAddress()
    {
        cts = new CancellationTokenSource();
        (checking, found) = (true, null);
        try { found = await addresses.ExistsAsync(address, cts.Token); }
        catch (OperationCanceledException) { }
        finally { checking = false; }
    }
}
```

Blazor retire un contenu dès que sa condition devient fausse. Placez-le dans `MotionPresence` pour le garder dans le DOM pendant `ExitDurationMs`, le temps de sa sortie. Pendant la sortie, le contenu est `inert` et ne peut plus recevoir le focus. Le contenu présent au premier rendu apparaît sans mouvement, sauf avec `AnimateOnFirstRender`. Pour un contenu qui remplace un `MudSkeleton`, ajoutez la classe `motion-enter` : il apparaît en fondu à son insertion.

```razor
<MotionPresence @bind-Visible="showNotice" Transition="MotionPresenceTransition.Collapse">
    <MudAlert Severity="Severity.Info" ShowCloseIcon="true" CloseIconClicked="() => showNotice = false">Livraisons suspendues.</MudAlert>
</MotionPresence>
```

### Variables de mouvement et portées

Tous les composants lisent les mêmes propriétés CSS. Redéfinissez-les sur `:root` ou sur un conteneur pour changer le rythme de toute la bibliothèque.

| Variable | Valeur par défaut | Usage |
| --- | --- | --- |
| `--mt-duration-press` | `100ms` | Retour d’appui, curseur du slider |
| `--mt-duration-hover` | `150ms` | Survol et couleurs des surfaces natives |
| `--mt-duration-enter` | `200ms` | Entrées, rebond des cases, refus d’un champ |
| `--mt-duration-exit` | `160ms` | Sorties |
| `--mt-duration-layout` | `250ms` | Progression et changements de taille |
| `--mt-ease-out`, `--mt-ease-in`, `--mt-ease-in-out`, `--mt-ease-spring` | | Entrées, sorties, changements d’état, stabilisation |
| `--mt-shift` | `6px`, `0px` en mouvement réduit | Amplitude des déplacements d’entrée et de sortie |

`MotionScope Effects="false"` coupe le mouvement de tous les composants de la bibliothèque qu’il contient et ramène les variables à `0s` pour les surfaces natives. Les portées s’imbriquent : une portée intérieure ne peut pas réactiver le mouvement. Les dialogues, menus et snackbars sont rendus hors de votre balisage, dans les fournisseurs MudBlazor : placez ces fournisseurs dans la portée ou utilisez le paramètre `Effects`.

```razor
<MotionScope Effects="@userWantsMotion">
    <MotionTabs>...</MotionTabs>
    <MudStack Class="motion-surfaces">...</MudStack>
</MotionScope>
```

Placez `motion-surfaces` sur le conteneur des composants MudBlazor ou sur `body` pour inclure dialogues, menus, listes et snackbars. Dans un dialogue, appliquez `motion-dialog-icon` à l’icône du contenu et `motion-dismiss` aux boutons de fermeture. Les effets respectent `prefers-reduced-motion`. Le module facultatif `_content/Synker.MudMotion/surfaces.js` chargé avec `type="module"` anime le déplacement de l’indicateur de navigation et le repositionnement des lignes et des snackbars conservées dans le DOM.

### [Lumière et verre](https://mudblazor-transition.onrender.com/interactions#surfaces)

| Composant | Effet | Paramètres utiles |
| --- | --- | --- |
| `BeamCard` | Faisceau en continu ou deux tours à chaque vérification | `DurationMs`, `StrokeWidth`, `Continuous`, `OnVerify` |
| `LiquidGlassMap` | Réfraction au pointeur ou au changement de repère | `GlassThickness`, `Blur`, `OnSelect` |

### Clavier et préférences système

- **Entrée** ou **Espace** déplace la tuile. Les flèches inclinent la carte 3D et **Échap** la redresse.
- **Échap** ferme le menu ou la fiche de la carte et rend le focus au déclencheur.
- `prefers-reduced-motion` réduit les déplacements décoratifs. La fiche de la carte utilise une surface opaque lorsque la transparence est réduite. La réfraction SVG dépend du navigateur.
- Les libellés par défaut suivent `CultureInfo.CurrentUICulture` (français pour `fr` et ses variantes, anglais sinon). Les libellés passés en paramètres restent prioritaires.
- Les composants utilisent le thème MudBlazor actif. Le fond ardoise et ambre reste propre au site de démonstration.

## Pour les agents IA

Un agent de code peut vérifier qu’un composant répond à son besoin sans lire le code source :

- [`llms.txt`](https://mudblazor-transition.onrender.com/llms.txt) liste chaque composant avec le besoin couvert, ce qui déclenche son mouvement et ses paramètres.
- [`components.json`](https://mudblazor-transition.onrender.com/components.json) ajoute les types, valeurs par défaut et descriptions des paramètres. Le paquet NuGet contient le même fichier à sa racine, à côté de `README.md`.
- Le paquet inclut la documentation XML : les éditeurs et serveurs de langage affichent un résumé pour chaque paramètre.

Ces deux fichiers sont générés à partir des composants, de leur attribut `[MotionCatalog]` et de leurs commentaires `///` : ils suivent le code.

## Développement local

La bibliothèque et le playbook se trouvent dans `src/`, la documentation dans `docs/`, les tests navigateur dans `tests/` et les générateurs de ressources dans `tools/`.

Depuis la racine du dépôt, lancez le [storybook local](http://127.0.0.1:5189/) avec le SDK .NET 10.

```powershell
dotnet watch --project src/Synker.MudMotion.Playground/Synker.MudMotion.Playground.csproj --no-hot-reload run --urls http://127.0.0.1:5189
```

Pour tester une release sans compiler les sources, décompressez l’archive `Synker.MudMotion.Playground-*.zip` et lancez `dotnet Synker.MudMotion.Playground.dll --urls http://127.0.0.1:5189` depuis son dossier avec le runtime ASP.NET Core 10 à jour.

### Tests navigateur

Avec Chrome et Node.js 24 installés, laissez le site ouvert et exécutez ces commandes dans un second terminal PowerShell.

```powershell
npm install --prefix .local/browser --no-save --ignore-scripts playwright@1.62.1
$env:NODE_PATH = (Resolve-Path .local/browser/node_modules).Path
$env:MOTION_LAB_URL = 'http://127.0.0.1:5189'
node tests/playbook.cjs
```

Les tests couvrent tous les exemples éditables, l’édition, la copie, les thèmes clair et sombre, le clavier et le mouvement réduit sur mobile. Ils échouent aussi quand un composant public n’a pas d’attribut `[MotionCatalog]`, quand un paramètre n’a pas de résumé `///`, ou quand `Synker.MudMotion/components.json` n’est plus à jour. Pour régénérer ce fichier après avoir modifié un composant, lancez les tests avec `$env:CATALOG_WRITE = '1'`, puis commitez-le.

### Publication et hébergement

[GitHub Actions](https://github.com/Fazzani/Synker.MudMotion/actions/workflows/ci.yml) teste le viewer publié avec Playwright et vérifie le démarrage du conteneur Docker ainsi que la disponibilité du script Blazor. Un tag `vX.Y.Z` publie le paquet NuGet, l’archive du viewer et les empreintes `SHA256SUMS` sur GitHub Releases après validation. Le job `nuget` vérifie ensuite les empreintes et publie le même paquet sur NuGet.org. Avant de créer un tag de release, configurez Trusted Publishing sur NuGet.org avec le propriétaire `Fazzani`, le dépôt `Synker.MudMotion`, le fichier de workflow `ci.yml` et l’environnement `nuget`. Réservez cet environnement GitHub aux tags `v*`. [Configuration de Trusted Publishing sur NuGet.org](https://learn.microsoft.com/nuget/nuget-org/trusted-publishing)

Le viewer utilise Blazor Server et WebSockets. Pour le déployer sur [Render](https://render.com/docs/web-services), créez un **Web Service** basé sur `master`, avec le [Dockerfile](../Dockerfile) à la racine, le port `10000` et le contrôle HTTP `/`. Pour les déploiements automatiques, connectez le fournisseur Git et choisissez **After CI Checks Pass**. Les [filtres Render](https://render.com/docs/monorepo-support#build-filters) du site ciblent le code, les ressources web et les fichiers de compilation. Les changements de documentation ou de tests seuls ne déclenchent pas de déploiement.

<details>
<summary>Charger un thème BackOffice local</summary>

Le thème reste dans l’hôte de démonstration. Indiquez le dossier contenant le projet Blazor du BackOffice.

```powershell
$backOffice = (Resolve-Path '../BackOffice').Path
dotnet run --project src/Synker.MudMotion.Playground/Synker.MudMotion.Playground.csproj -p:StoreLocatorBackOffice="$backOffice" --urls http://127.0.0.1:5189
```

</details>

<details>
<summary>Régénérer les ressources des effets</summary>

Les ressources de [Border Beam](https://libraries.dev/beam) et [Liquid Glass](https://github.com/DevSam7t3/liquid-glass) sont livrées avec leurs licences MIT dans `src/Synker.MudMotion/wwwroot`. React sert uniquement à extraire la feuille de style de Border Beam. Le navigateur charge les ressources localement.

```powershell
$deps = Join-Path $env:TEMP 'motion-lab-deps'
npm install --prefix $deps --ignore-scripts --no-audit --no-fund border-beam@1.4.1 react@19.3.1 react-dom@19.3.1 @avenra/liquid-glass@1.2.0 esbuild@0.28.2
$env:NODE_PATH = Join-Path $deps 'node_modules'
node tools/generate-effects.cjs
```

</details>

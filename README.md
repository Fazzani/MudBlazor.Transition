# MudBlazor.Transition

**English** · [Français](https://github.com/Fazzani/MudBlazor.Transition/blob/master/README.fr.md)

[![CI and releases](https://github.com/Fazzani/MudBlazor.Transition/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/Fazzani/MudBlazor.Transition/actions/workflows/ci.yml)
[![NuGet](https://img.shields.io/nuget/v/Synker.MudBlazor.Transition?logo=nuget&label=NuGet)](https://www.nuget.org/packages/Synker.MudBlazor.Transition/)
[![MIT License](https://img.shields.io/badge/license-MIT-218739)](https://github.com/Fazzani/MudBlazor.Transition/blob/master/LICENSE)
[![Latest release](https://img.shields.io/github/v/release/Fazzani/MudBlazor.Transition?logo=github&color=2563eb)](https://github.com/Fazzani/MudBlazor.Transition/releases/latest)
[![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet)](https://dotnet.microsoft.com/download/dotnet/10.0)
[![MudBlazor 9.15.0](https://img.shields.io/badge/MudBlazor-9.15.0-594AE2)](https://www.nuget.org/packages/MudBlazor/9.15.0)
[![Live demo on Render](https://img.shields.io/badge/Demo-Render-17634b?logo=render&logoColor=white)](https://mudblazor-transition.onrender.com/interactions)

Animated Razor components for MudBlazor. Slide a highlight between tabs, turn a spinner into a checkmark, or tilt a card as the pointer moves. Components use your MudBlazor theme and respect reduced motion preferences.

**[Try all 22 examples](https://mudblazor-transition.onrender.com/interactions)** · [Setup guide](https://mudblazor-transition.onrender.com/) · [Install](#install-the-nuget-package) · [Component catalog](#component-catalog) · [Local development](#local-development)

## Install the NuGet package

Run this command in your **.NET 10** Blazor project directory to install [Synker.MudBlazor.Transition](https://www.nuget.org/packages/Synker.MudBlazor.Transition/).

```shell
dotnet add package Synker.MudBlazor.Transition
```

<details>
<summary>Reference a local clone of the Razor project</summary>

If you’re working on the library alongside your app, use a project reference instead of the package. Adjust the path to your checkout.

```shell
dotnet add reference ../MudBlazor.Transition/MudBlazor.Transition/MudBlazor.Transition.csproj
```

</details>

## Configure MudBlazor

1. In `Program.cs`, register MudBlazor with `builder.Services.AddMudServices()` and map static assets with `app.MapStaticAssets()`. Enable interactive rendering for your components. The [setup guide](https://mudblazor-transition.onrender.com/) includes a complete interactive server example.
2. Add `MudThemeProvider` and `MudPopoverProvider` once in your interactive layout. Import both namespaces in `_Imports.razor`. The plural `Transitions` avoids a name collision with the `MudBlazor.Transition` type.

```razor
@using MudBlazor
@using MudBlazor.Transitions
```

3. In `App.razor`, load the stylesheet and module after their MudBlazor counterparts. The asset path uses `MudBlazor.Transition` without the NuGet package prefix.

```html
<!-- In <head> -->
<link rel="stylesheet" href="_content/MudBlazor.Transition/transition.css" />

<!-- Before </body> -->
<script type="module" src="_content/MudBlazor.Transition/transition.js"></script>
```

4. Add a component to an interactive page. In this example, the switch controls whether the highlight slides between tabs.

```razor
<MotionSwitch @bind-Value="_effects" Label="Animations" />
<MotionTabs Effects="_effects"
            FirstTab="Hours" FirstContent="Monday to Friday, 9 am to 6 pm."
            SecondTab="Directions" SecondContent="Use the entrance on Market Square."
            ThirdTab="Contact" ThirdContent="Reception is on the ground floor." />

@code {
    private bool _effects = true;
}
```

## Try a component

Open [Buttons and forms](https://mudblazor-transition.onrender.com/interactions#controles), select **Code** under **Shimmer text**, and change `DurationMs="2400"` to `DurationMs="4000"`. Select **Start shimmer** to see the slower animation. **Copy code** copies your edited example.

```razor
<ShimmerText DurationMs="4000" Repeat="true" AutoPlay="false"
             PlayLabel="Start shimmer" PauseLabel="Pause">
    Preparing the next step
</ShimmerText>
```

The preview accepts components from the catalog, literal parameter values, and selected MudBlazor tags. If an edit fails, the last valid preview stays visible. Edits last until you leave or reload the page. To add C# event handlers or `@bind` expressions, copy the snippet into your Razor project.

The site opens in English. Choose **FR** for French or use the sun and moon button to change the theme. Your browser remembers both settings.

> The free demo may take about a minute to start after a period of inactivity. Apps using the library run independently of the demo server.

## Component catalog

Use the names below as Razor tags. Durations are in milliseconds. Each section links to its interactive examples.

### [Actions and loading](https://mudblazor-transition.onrender.com/interactions#actions)

| Component | Effect | Useful parameters |
| --- | --- | --- |
| `GetProButton` | A gradient glows along the edge and pulses inward on press | `Size`, `OrbitDurationMs`, `OnClick` |
| `GooeyPlusMenu` | Three actions fan out from the plus button | `Color`, `OnAction`, icons and labels |
| `SpinnerToCheck` | A spinning ring turns into a green checkmark | `Title`, `DurationMs`, `OnCompleted` |
| `ThinkingStates` | A shimmer follows three stages of progress | `StateDurationMs`, `OnCompleted` |
| `ConfettiBurst` | Confetti arcs over the button as it bounces | `ParticleCount`, `BurstDurationMs`, `OnBurst` |
| `MatrixDotLoader` | A 4 × 4 dot matrix cycles through four patterns | `Pattern`, `CycleDurationMs`, `Loading` |

### [Gestures and counters](https://mudblazor-transition.onrender.com/interactions#gestes)

| Component | Effect | Useful parameters |
| --- | --- | --- |
| `NotificationBell` | The bell rings on arrival and the badge updates or fades out at zero | `Count`, `OnClick`, `ArrivalVersion`, `Compact`, `Label`, `MaxBadgeCount` |
| `SpinningCounter` | Three reels spin to a random or specified number | `Value`, `InitialValue`, `ButtonText` |
| `MorphIconButton` | The menu lines rotate into a cross | `Open`, `Color`, `Label` |
| `LikeButton` | The heart fills and releases particles | `Liked`, `Variant`, `Color`, `ChildContent` |
| `PhysicsDragDrop` | A tile moves between two zones and springs back on release | `ChildContent`, zone labels |
| `TiltCard` | A 3D tilt and a highlight follow the pointer | `MaxTilt`, `ChildContent` |

### [Buttons and forms](https://mudblazor-transition.onrender.com/interactions#controles)

| Component | Effect | Useful parameters |
| --- | --- | --- |
| `ShimmerText` | A pausable shimmer moves across the letters | `DurationMs`, `AutoPlay`, `Repeat`, `PlayLabel`, `PauseLabel` |
| `MotionSwitch` | The thumb bounces at the end of its travel | `@bind-Value`, `Label`, `Color`, `Disabled` |
| `MotionButton` · `Filled` | A wave of light crosses the button | `Size`, `Color`, `OnClick`, `ShowControls` |
| `MotionButton` · `Outlined` | A beam travels around the outline | `Size`, `Color`, `Disabled`, `OnClick` |
| `MotionButton` · `Text` | A highlight sweeps across the label | `Size`, `Color`, `OnClick`, `ChildContent` |
| `MotionFields` | Outlined fields gain a focus ring. Underlined inputs in `.catalog-inputs` keep their native bottom line. | `Options`, `InitialSelection`, labels |
| `MotionTabs` | The slider follows the active tab and the panel enters in the direction of navigation | `MudTabPanel`, `@bind-ActivePanelIndex`, `KeepPanelsAlive`, `Effects` |
| `MotionProgress` | Display live progress or advance the demo in steps | `Value`, `Indeterminate`, `Step`, `ProgressChanged` |

### Application integration

```razor
<NotificationBell Compact="true" Label="Notifications" Count="@unread"
                  ArrivalVersion="@arrivals" OnClick="ToggleDrawer" />
<MotionTabs @bind-ActivePanelIndex="activeTab" KeepPanelsAlive="true">
    <MudTabPanel Text="Summary">@summary</MudTabPanel>
    <MudTabPanel Text="History">@history</MudTabPanel>
</MotionTabs>
```

With `OnClick`, your application controls `Count`. Increment `ArrivalVersion` only for incoming notifications. Omit it to ring on count increases. Without a click handler, the demo increments the count. `MotionTabs` supports any number of native panels. Two- and three-label examples still support `FirstTab`, `SecondTab`, `ThirdTab` and `@bind-ActiveIndex`.

Bind `Busy` on `MotionButton` or `MotionIconButton` to pending work. Set `MotionButton.Succeeded` to `true`, `false` or `null` for success, failure or no result. Use `Class` and `Style` to customize the controls.

Apply `motion-surfaces` to a MudBlazor container or to `body` to include dialogs, menus, lists and snackbars. Use `motion-dialog-icon` on the dialog body icon and `motion-dismiss` on dismissal buttons. Effects respect `prefers-reduced-motion`. Load the optional `_content/MudBlazor.Transition/surfaces.js` script with `type="module"` to move the active navigation indicator and reposition table rows and snackbars that remain in the DOM.

### [Light and glass](https://mudblazor-transition.onrender.com/interactions#surfaces)

| Component | Effect | Useful parameters |
| --- | --- | --- |
| `BeamCard` | A beam traces the border continuously or twice per check | `DurationMs`, `StrokeWidth`, `Continuous`, `OnVerify` |
| `LiquidGlassMap` | The glass refracts as the pointer moves or a marker changes | `GlassThickness`, `Blur`, `OnSelect` |

### Keyboard and system preferences

- **Enter** or **Space** moves the tile. The arrow keys tilt the 3D card and **Escape** resets it.
- **Escape** closes the menu or map details and returns focus to the trigger.
- `prefers-reduced-motion` limits decorative movement. The map uses an opaque panel when the user requests reduced transparency. SVG refraction depends on browser support.
- Default labels follow `CultureInfo.CurrentUICulture`. French cultures use French and all others use English. Explicit component labels take precedence.
- Components use the active MudBlazor theme. The slate and amber background belongs to the demo site.

## Local development

From the repository root, use the .NET 10 SDK to start the [local storybook](http://127.0.0.1:5189/).

```shell
dotnet watch --project MotionLab.csproj --no-hot-reload run --urls http://127.0.0.1:5189
```

To try a release without building it, extract `MotionLab-*.zip` and run `dotnet MotionLab.dll --urls http://127.0.0.1:5189` from the extracted directory with the ASP.NET Core 10 runtime installed.

### Browser tests

Install Chrome and Node.js 24. Leave the site running and open a second PowerShell terminal.

```powershell
npm install --prefix .local/browser --no-save --ignore-scripts playwright@1.62.1
$env:NODE_PATH = (Resolve-Path .local/browser/node_modules).Path
$env:MOTION_LAB_URL = 'http://127.0.0.1:5189'
node tests/playbook.cjs
```

The tests cover all 22 examples, editing and copying code, language and theme selection, keyboard controls, and reduced motion on mobile.

### Releases and hosting

[GitHub Actions](https://github.com/Fazzani/MudBlazor.Transition/actions/workflows/ci.yml) tests the published viewer in Chrome with Playwright, starts the Docker container, and checks that the Blazor script loads. After validation, a `vX.Y.Z` tag publishes the NuGet package file, viewer archive, and `SHA256SUMS` to GitHub Releases.

The viewer uses Blazor Server and WebSockets. On [Render](https://render.com/docs/web-services), create a **Web Service** from `master` with the root [Dockerfile](https://github.com/Fazzani/MudBlazor.Transition/blob/master/Dockerfile), port `10000`, and health check path `/`. For automatic deployments, connect your Git provider and select **After CI Checks Pass**. The demo’s [build filters](https://render.com/docs/monorepo-support#build-filters) watch source code, web assets, and build files. Changes limited to documentation or tests skip deployment.

<details>
<summary>Load a local BackOffice theme</summary>

The theme stays in the demo host. Set the path to the Blazor BackOffice project directory.

```powershell
$backOffice = '../BackOffice'
dotnet run --project MotionLab.csproj -p:StoreLocatorBackOffice="$backOffice" --urls http://127.0.0.1:5189
```

</details>

<details>
<summary>Regenerate effect assets</summary>

The [Border Beam](https://libraries.dev/beam) and [Liquid Glass](https://github.com/DevSam7t3/liquid-glass) assets ship with their MIT licenses in `MudBlazor.Transition/wwwroot`. React is only needed to extract the Border Beam stylesheet. Browsers load the resulting assets locally.

```powershell
$deps = Join-Path $env:TEMP 'motion-lab-deps'
npm install --prefix $deps --ignore-scripts --no-audit --no-fund border-beam@1.4.1 react@19.3.1 react-dom@19.3.1 @avenra/liquid-glass@1.2.0 esbuild@0.28.2
$env:NODE_PATH = Join-Path $deps 'node_modules'
node tools/generate-effects.cjs
```

</details>

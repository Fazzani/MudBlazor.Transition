# MudMotion ideas

## Component candidates

Names are provisional. Test each example in both themes, with keyboard and touch input, and with reduced motion enabled.

### First prototypes

- [ ] **MotionMascot** — Show a character alongside `ThinkingStates`. Test all three silhouettes below with the same sequence of states. [Bot Avatars](https://libraries.dev/bots)
- [ ] **MotionCompare** — Overlay before and after images. Move the divider with a `MudSlider` using touch or arrow keys. Keep both captions visible and test the 0% and 100% positions. [beUI](https://beui.dev/components/motion/before-after-slider)
- [ ] **MotionUploadQueue** — Turn the drop zone into a preview with a thumbnail and actual progress for each file. Let users retry a failed file independently. Reuse `MotionProgress` and let the host handle uploads. [BoardUI](https://www.boardui.com/) · [Transitions.dev](https://transitions.dev/)

### Further ideas

- [ ] **MotionDelta** — Show the previous value, current value and signed difference. Reuse `SpinningCounter`. Test crossing zero and metrics where a decrease is good, such as latency. [Change Summary by affectUI](https://www.affectui.com/)
- [ ] **MotionRangePreview** — Let users move or resize a range on a time series thumbnail. Send the selection to the host chart while keeping the overview visible. Test keyboard selection on a short series. [Evil Charts brush](https://evilcharts.com/docs/echarts/ui/brush) · [Bencho scrubber](https://bencho.dev/blocks/scrubber)
- [ ] **MotionNotificationStack** — Group recent notifications and expand them on focus, hover or press. Keep focus in the stack after dismissal. First check whether native snackbars cover the use case. [Arc UI](https://uiarc.dev/components/toast-stack) · [beUI](https://beui.dev/)

### References outside the catalog

- [Kobra](https://kobra.systems/) offers morphing icons. Compare them with `MorphIconButton` before adding a variant.
- [HorizonX](https://horizonx.so/) offers textures, shaders and visual kits. None of the examples reviewed requires a distinct interaction.

## Animated mascots

### Three original characters

Use seed-shaped eyes, soft shapes and a small M-shaped seam. Each silhouette should be recognizable at 32 px, even in monochrome.

| Character | Shape and role | Response to the operation |
| --- | --- | --- |
| **Motte** | A small clump of soil with a sprout for background tasks | The sprout unfurls at startup and opens both leaves on success. |
| **Plis** | A rounded felt envelope for files | The flap tracks progress, closes on delivery and stays ajar on failure. |
| **Virgule** | A wool loop with a curved tail for conversations | The eyes follow the latest message. The tail uncoils during the reply and curls back afterward. |

### Try Motte in the playground

Open the mascot example in **Interactions**. Change the state, shape, texture, color, size or animation. The preview and copyable code update together. `transition.js` loads the renderer when the first mascot becomes visible.

To rebuild only `src/Synker.MudMotion/wwwroot/bot-avatars.min.js`, run these PowerShell commands from the repository root.

```powershell
npm install --prefix .local/canvas --no-audit --no-fund --ignore-scripts esbuild@0.25.12
$env:NODE_PATH = (Resolve-Path .local/canvas/node_modules).Path
node tools/build-motte.cjs
```

The script downloads eight Canvas modules from [Bot Avatars 0.2.2](https://github.com/Jakubantalik/Libraries.dev/tree/d06640864eb4adc2fe240f899a44ee6210779782/packages/bot-avatars/src) and their MIT license. Keep the generated file and license notice in the repository and NuGet package. Rendering requires no npm packages. Only the build uses esbuild.

### Integration

- [x] **Compare plush textures on the same silhouette.** [Bot Avatars](https://libraries.dev/bots) accepts an SVG path in a 100 × 100 square and the `fabric` material. The playground uses Canvas 2D directly without React. Animation stops when the mascot leaves the viewport or the component is removed.
- [x] **Distinguish five states.** A smile on success and a tilted head on error complement the three built-in poses. Each pose has a text label.

### Evaluation criteria

- [ ] Simulate work, failure, immediate retry and success. The pose must reflect the latest state. Keep status text accessible and hide the decorative mascot from screen readers.
- [ ] With `MotionScope Effects="false"` or `prefers-reduced-motion`, show a static pose for each state. Avoid continuous idle loops. Pause offscreen animations and stagger blinks in lists.
- [ ] Compare readability in both themes, download size and frame rate with one mascot and then twenty. Keep the external renderer only if the texture improvement is visible at the sizes used.

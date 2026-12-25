# page-heatmap

[简体中文](./README.md) · **English** · [Auto / 自动选择语言](https://goumang2020.github.io/page-heatmap/?docs)

A framework-independent TypeScript library that turns **aggregated values for DOM elements** into a heatmap. It draws on a separate canvas overlay using [simpleheat](https://github.com/mourner/simpleheat) by default. You can supply your own renderer.

**[Open the live demo](https://goumang2020.github.io/page-heatmap/)** · [English demo](https://goumang2020.github.io/page-heatmap/?lang=en) · [中文版](https://goumang2020.github.io/page-heatmap/?lang=zh)

Click **Explore trails** or a destination card to see the heatmap and click rankings update. Try another sample dataset, adjust the opacity, or preview the mobile layout on desktop. Your clicks stay on the current page.

[![Travel site with heat spots over buttons and destination cards, alongside opacity controls and live click rankings](./docs/images/demo-en.png)](https://goumang2020.github.io/page-heatmap/?lang=en)

The demo and the **Auto** link above use the first supported language in your browser preferences, falling back to English. The language switch in the top right of the demo keeps your current counts and settings.

**Version 2.0 is a breaking rewrite.** It removes the old `Adapter`, Vue 2 example, Git submodule and arbitrary URL proxy. The library does not collect, store or transmit events. It has no backend, worker or GPU pipeline.

## Run locally

Use Node.js 22.13+ (tested on Node 24) and npm. The repository includes a lockfile.

```sh
npm ci --ignore-scripts
npm run dev            # Open the 127.0.0.1 address printed in the terminal
npm run build          # dist/index.js and TypeScript declarations
npm run build:demo     # Standalone static demo in demo-dist/
```

The demo uses local markup and sample data. It never fetches or proxies third-party pages. This branch has not been published to npm. Build from the repository or install a locally packed build.

## Quick start

Run this after the target document has a `body` and elements matching `#buy` and `#details`.

```ts
import { PageHeatmap } from 'page-heatmap';

const heatmap = new PageHeatmap({
  data: [
    { id: 'buy', selector: '#buy', value: 120 },
    { id: 'details', selector: '#details', value: 40 },
  ],
  max: 200, // Optional fixed scale for comparing batches
});

heatmap.setData([
  { id: 'buy', selector: '#buy', value: 150 },
  { id: 'details', selector: '#details', value: 50 },
]);

heatmap.pause();   // Freeze the image and disconnect observers and listeners
heatmap.start();   // Resume using the current DOM and data
heatmap.destroy(); // Call on unmount. Safe to repeat.
```

If you run the example from the repository root, import from `./src/index`. In React, Vue or Svelte, create an instance after mounting, call `setData()` when values change and call `destroy()` on unmount.

## Data and scale

```ts
interface HeatDatum {
  readonly id: string;
  readonly selector: string;
  readonly value: number;
}
```

- Give each item a unique, nonempty string `id`. The string `"0"` is valid. Keep IDs stable as items move or change order.
- Use a valid CSS `selector`. Only the first match in the target document contributes a point. An unmatched item remains in the dataset until a matching element appears or the data changes.
- Supply a finite, nonnegative `value`. Negative numbers, `NaN`, infinity, invalid selectors, duplicate IDs and sparse arrays throw a `TypeError`.
- The library copies input data. `setData()` validates the entire batch before replacing the previous valid data.
- Zero values produce no heat. An empty array clears the overlay.
- Set `max` to a finite positive number to fix the scale. Otherwise, each `setData()` uses the highest value across the **entire dataset**, or 1 for empty or all-zero data. Scrolling, occlusion and DOM changes leave the scale intact.
- Each point uses `normalized = min(1, value / max)`. Overlapping spots can saturate. Use the underlying values for exact comparisons.

## API

### `new PageHeatmap(options?)`

The constructor schedules the first frame automatically.

| Option | Default | Behavior |
| --- | --- | --- |
| `window` | Current `window` | The target same-origin window supplies coordinates and observers. A same-origin iframe's `contentWindow` also works. |
| `data` | `[]` | Initial element values. |
| `max` | Dataset maximum | A fixed positive finite scale helps compare time periods or pages. |
| `visibility` | `'viewport'` | `'viewport'` checks geometry. `'unoccluded'` also tests the visible center with `elementFromPoint()`. |
| `renderer` | `canvas => new CanvasRenderer(canvas)` | A factory that creates a separate renderer for each instance. |
| `onHover` | None | `(point, event) => void`. The point is `null` on a miss or when the pointer leaves the page. |

### Instance methods

| Method | Behavior |
| --- | --- |
| `setData(data)` | Replaces all data atomically, updates the automatic scale and schedules a frame. Stores data while paused. Throws after destruction. |
| `refresh()` | Resolves selectors again and checks geometry. Skips drawing when the result is unchanged. |
| `pause()` / `stop()` | Cancels the pending frame and detaches observers and listeners. Keeps the last image visible. |
| `start()` | Resumes observation and refreshes. Repeated calls do not create extra loops. |
| `destroy()` | Cancels pending work, detaches listeners and observers, destroys the renderer and removes the overlay. Safe to repeat. Other controls cannot restart the instance. |

`onHover` tests the clipped rectangles of rendered points. If they overlap, the last matching item in the dataset wins regardless of DOM stacking order. The overlay lets mouse events through. Handle any errors in your callback.

## Coordinates, visibility and scheduling

- `HeatPoint.x`, `y` and `rect` use **CSS pixels relative to the target layout viewport**. They come from `getBoundingClientRect()` without adding the scroll offset.
- Each spot sits at the center of the visible portion of the element after clipping to the viewport and overflow ancestors.
- The default filter skips zero-size, hidden and transparent elements, including those with transparent ancestors. The optional occlusion test samples a single point. Complex clipping and `pointer-events: none` can affect the result.
- The canvas fills the viewport in CSS pixels. Each backing dimension is `round(CSS size × DPR)`. The renderer converts positions and radii to backing pixels.
- Scrolls (including nested scrolls), viewport or DPR changes, DOM mutations, target and ancestor resizes, resource and font loads, and transition or animation endings trigger checks. The scheduler combines pending changes into one `requestAnimationFrame`.
- There is no idle polling loop. An unchanged point set and viewport skip drawing. Pausing stops DOM observation.
- Each instance owns its overlay and ignores other overlays' drawing mutations. Overlays have no fixed ID, use `pointer-events: none` and `aria-hidden="true"`, and leave application elements untouched.

## Customize rendering

Configure the default renderer's radius and blur in CSS pixels and set a minimum opacity for nonzero points.

```ts
import { PageHeatmap, CanvasRenderer } from 'page-heatmap';

const heatmap = new PageHeatmap({
  data: [],
  renderer: canvas => new CanvasRenderer(canvas, {
    radius: 24,     // Default 28, must be positive
    blur: 20,       // Default 30, must be nonnegative
    minOpacity: 0,  // Default 0, range [0, 1]
  }),
});
```

A custom renderer implements this interface.

```ts
interface Renderer {
  resize(viewport: { width: number; height: number; dpr: number }): void;
  draw(points: readonly HeatPoint[]): void;
  destroy(): void;
}
```

The library calls `resize()` before the first draw and whenever the viewport or DPR changes. The renderer manages CSS size, backing dimensions, pixel scaling and clearing. Implement `draw([])` to erase the previous image. Treat points as read-only, release resources in `destroy()` and return a fresh instance from each factory call.

## Limitations

- Use a modern browser with Canvas 2D, `MutationObserver`, `ResizeObserver`, `requestAnimationFrame` and `matchMedia`. There are no legacy browser polyfills. Server-side imports work, but creating an instance requires a browser window.
- Selectors operate in the regular document DOM. They cannot cross shadow roots or reach cross-origin frames. Multiple selectors that match one element still produce separate points.
- Continuous CSS transforms, stylesheet or CSSOM edits, layout shifts without observed size changes and state selectors such as `:hover` may require an explicit `refresh()` after a change or on animation frames.
- Axis-aligned overflow clipping is supported. Rotations, clip paths, masks, root transforms, browser top layers and complex pinch zoom may affect alignment. A transform on the body does not move the overlay.
- Global styles can affect the overlay. It provides no security isolation.
- Rendering cost in simpleheat scales with the canvas pixel area. DPR 2 has roughly four times as many pixels as DPR 1. Large, high-DPR viewports can still make individual draws expensive.

## Checks and benchmarks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:package # Check NodeNext, Node16, bundler types and SSR imports
npm run build:demo
# The browser test detects Chromium or accepts an explicit executable path
CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:browser
npm run check
```

Unit tests cover validation, scheduling and lifecycle in a simulated DOM, the Canvas adapter and demo language selection. Browser tests exercise scrolling, node replacement, occlusion, iframes, DPR, rendered pixels and cleanup across multiple instances.

See the [validation record](./VALIDATION.md) for the checks actually run and their environment, and [benchmark instructions](./benchmarks/README.md) for same-machine comparisons. Both documents are in Chinese.

## License

This project uses the [MIT license](./LICENSE). The default renderer depends on [simpleheat under BSD-2-Clause](https://github.com/mourner/simpleheat/blob/main/LICENSE). Historical implementations used in benchmarks retain their own licenses.

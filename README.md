<h1 align="center">valaxy-theme-lolimeow</h1>

<pre align="center">A soft anime-style Valaxy theme for a calm daily writing space.</pre>

<p align="center">
  <a href="https://www.npmjs.com/package/valaxy-theme-lolimeow"><img src="https://img.shields.io/npm/v/valaxy-theme-lolimeow/latest.svg?color=66ccff" alt="npm version"></a>
  <a href="https://npm.chart.dev/valaxy-theme-lolimeow" target="__blank"><img src="https://img.shields.io/npm/dm/valaxy-theme-lolimeow.svg?color=66ccff" alt="Downloads"></a>
  <a href="https://github.com/Yoyo-514/valaxy-theme-lolimeow/tree/main/LICENSE" target="__blank"><img src="https://img.shields.io/github/license/Yoyo-514/valaxy-theme-lolimeow.svg?color=66ccff" alt="License"></a>
</p>

<p align="center">
  <img src="./public/images/preview.png" alt="valaxy-theme-lolimeow desktop preview">
</p>

<div align="center">
<table>
<tbody>
<tr>
<td align="center">
  <img width="2000" height="0" alt="" aria-hidden="true"><br>
  <span><b>English | <a href="./README.zh-CN.md">简体中文</a></b></span><br>
  <sub>Light anime atmosphere, soft reading surfaces, built-in Hitokoto motto, local search, and themed aggregate pages.</sub><br>
  <sub><a href="https://lolimeow.yoyo514.top/">Live Demo</a> | <a href="https://lolimeow.yoyo514.top/docs/">Documentation</a></sub><br>
  <img width="2000" height="0" alt="" aria-hidden="true">
</td>
</tr>
</tbody>
</table>
</div>

## Preview

<div align="center">
<table>
<tbody>
<tr>
<td align="center" width="50%">
  <img src="./public/images/tablet-preview.png" alt="valaxy-theme-lolimeow tablet preview" width="320"><br>
  <sub><b>Tablet</b></sub>
</td>
<td align="center" width="50%">
  <img src="./public/images/mobile-preview.png" alt="valaxy-theme-lolimeow mobile preview" width="220"><br>
  <sub><b>Mobile</b></sub>
</td>
</tr>
</tbody>
</table>
</div>

## Quick Start

If this is your first Valaxy site, read the [Valaxy getting started guide](https://valaxy.site/guide/getting-started) first.

```bash
pnpm add valaxy-theme-lolimeow
```

```ts
import { defineValaxyConfig } from 'valaxy'

export default defineValaxyConfig({
  theme: 'lolimeow',
  themeConfig: {
    ui: {
      colors: {
        primary: '#66CCFF',
      },
    },
  },
})
```

## Theme Highlights

### Layered Anime Atmosphere

- Separate global and hero background pipelines for static images, image pools, and random image APIs.
- Image preload and decode handling for smoother background transitions.
- Soft shared reading planes that let illustrations stay visible behind posts, cards, footer, and aggregate pages.

### Hero Motto Scene

- Typewriter motto animation for fixed text, rotating local text, or the built-in Hitokoto API mode.
- Optional Hitokoto source suffix rendered as `sentence —— source`, with configurable sentence types and length filters.
- Hero cover, author identity, social links, and scroll hint are composed as one landing scene.

### Gentle Reading Interactions

- Auto-hide navbar with scroll-lock coordination for anchor jumps and pagination changes.
- Uneven or classic mobile drawer styles.
- A cat-head back-to-top control fills with reading progress, gently lifts on hover, respects reduced motion, and sits above the mobile TOC button.

### Local Search Modal

- Fuse search based on Valaxy generated local search data.
- Debounced input, keyboard navigation, and theme-styled loading / empty / error states.
- Search modal uses the same soft surface language as drawers, cards, and reading panels.

### Aggregate Pages With Their Own Shape

- Archive timeline rail with responsive accordion behavior.
- Click-to-expand category tree for nested browsing.
- Compact, weighted tag cloud powered by d3-cloud, with keyboard-accessible click-to-filter results.
- Friend-link cards with Markdown preface, optional comments, and avatar-corner status hints.

### Themed Reading And Comments

- Cover and non-cover article headers share the same rhythm.
- Markdown styles are tuned for translucent reading surfaces, including code blocks, tables, media, footnotes, containers, and Mermaid examples.
- Waline comments are restyled with the theme surface tokens.

## Documentation

The README only keeps the minimal setup and overview. For full usage and module-based configuration, see the [Documentation](https://lolimeow.yoyo514.top/docs/).

Useful references for development:

- [theme/types/config.d.ts](./theme/types/config.d.ts) for the exported theme configuration structure.
- [theme/node/config.ts](./theme/node/config.ts) for default values and fallback behavior.
- [demo/valaxy.config.ts](./demo/valaxy.config.ts) for the demo configuration.

## Addons

| Addon                                                               | Usage                                            |
| ------------------------------------------------------------------- | ------------------------------------------------ |
| [valaxy-addon-waline](https://github.com/walinejs/waline)           | Comment area                                     |
| [valaxy-addon-mermaid](https://valaxy.site/addons/official/mermaid) | Optional diagrams, loaded on pages that use them |

With Valaxy `1.0.0-rc.16` or later, Mermaid requires installing `valaxy-addon-mermaid` and adding `addonMermaid()` to your site's `addons`. See [plugin setup](./docs/guide/comments-plugins.md#使用-mermaid). Existing Mermaid fences remain compatible.

## Development

```bash
pnpm install
pnpm dev
```

```bash
pnpm demo
pnpm build
pnpm lint
pnpm typecheck
```

Supports Valaxy `1.x` starting from `1.6.0`. Node.js `>=22.12.0` is required.

Build before the first typecheck to generate Valaxy declarations. Browser checks use the production preview and source fixtures:

```bash
pnpm test
pnpm check:unused
pnpm exec playwright install chromium
pnpm build
pnpm test:browser
pnpm -C theme pack
```

The theme ships source. Framework entries live in `App.vue`, `components/`, `layouts/`, and `pages/`. Larger features use `background/runtime`, `hero/motto`, `home/history`, `home/pagination`, and `navigation/drawer` subdirectories. Shared browser utilities live in `shared/`; configuration and build code live in `node/`. Tests are grouped under `tests/unit` and `tests/browser`.

`valaxy-theme-lolimeow/client` exports `useThemeConfig` and the data behind the built-in pages (archives, categories, tags, links, projects, about, pinned posts) for sites that build their own pages. Import Node configuration and types from the root entry. Components, layouts, and styles can be referenced through the `components/`, `layouts/`, and `styles/` paths. `features/` and `shared/` are internal and can change between versions.

## Acknowledgements

- [Valaxy](https://github.com/YunYouJun/valaxy)
- [Hitokoto](https://hitokoto.cn/)
- [Waline](https://github.com/walinejs/waline)

## License

[MIT License](./LICENSE) © Yoyo514

# Ruang UI Lab

A public, no-build interactive showcase inside the Notion Archive. It contains **24 working UI demonstrations** that can be opened in a browser.

## Open the live site

- **Live interactive showcase:** https://xyznemui.github.io/notion-archive/showcase/
- **Site landing page:** https://xyznemui.github.io/notion-archive/
- **Repository source:** [showcase/index.html](index.html)
- **Fallback preview:** https://htmlpreview.github.io/?https://github.com/xyznemui/notion-archive/blob/main/showcase/index.html

The site is published by GitHub Actions to GitHub Pages. The source file is deliberately self-contained: HTML, CSS, and JavaScript are all in one document. It has no build system, external fonts, remote images, npm packages, or third-party runtime dependencies.

## 24 interactive features

| # | Feature | Interaction |
| --- | --- | --- |
| 01 | Glass surface studio | Live blur and transparency controls |
| 02 | Cursor spotlight | Pointer-reactive radial light |
| 03 | 3D tilt card | Perspective follows pointer position |
| 04 | Magnetic action | Button responds to pointer proximity |
| 05 | Living gradient | Switch between three animated palettes |
| 06 | Typewriter reveal | Replay a short text animation |
| 07 | Smart tabs | Switch accessible tab panels |
| 08 | Compact accordion | Expand and collapse information |
| 09 | Toast notifications | Trigger timed success and info messages |
| 10 | Focus modal | Open, close, Escape, and backdrop dismissal |
| 11 | Side drawer | Slide-in secondary settings panel |
| 12 | Swipeable carousel | Navigate three slides with controls |
| 13 | Pricing switch | Change monthly and annual display |
| 14 | Progress ring | Adjust progress with a range input |
| 15 | Mini analytics chart | Switch between sample 7D, 30D, and 90D data |
| 16 | Skeleton loading | Toggle between loading and ready states |
| 17 | Reorderable list | Move tasks using accessible up/down controls |
| 18 | Copy-ready snippet | Copy a CSS example to the clipboard |
| 19 | Inline validation | Validate an email format locally |
| 20 | Animated metrics | Animate sample numbers to target values |
| 21 | Ripple interaction | Press a button to trigger feedback |
| 22 | Preference switch | Toggle product-update preference |
| 23 | Accent color picker | Change the interface accent token |
| 24 | Command palette | Search and jump using Ctrl/⌘ + K |

## Interaction and accessibility notes

- Layout is responsive for desktop, tablet, and narrow mobile screens.
- The browser's `prefers-reduced-motion` setting is respected.
- The navigation includes a manual Motion: reduced mode.
- Native controls, semantic buttons, accessible labels, visible focus rings, and live status messages are used where appropriate.
- No demo sends data to a server. The pricing, metrics, and analytics samples are fictional and only demonstrate UI behavior.
- The animations are restrained; the page remains readable when motion is disabled.

## Design references and community inspiration

The implementation is original and written for this repository. These open-source projects and community discussions informed the choice of interaction patterns and the focus on live previews, responsive behavior, and purposeful motion. Their source code and visual assets were not copied into this page.

- [Aceternity UI — interactive and animated components](https://ui.aceternity.com/components)
- [Spectrum UI — reusable component gallery](https://github.com/arihantcodes/spectrum-ui)
- [Glass UI — glassmorphism components](https://github.com/crenspire/glass-ui)
- [Motion Lab — reduced-motion-aware animation recipes](https://github.com/arvion-technology/motion-lab)
- [shadcn-animated community showcase](https://www.reddit.com/r/reactjs/comments/1ws8hkf/i_made_a_collection_of_animated_shadcnui/)
- [Reddit discussion: keep motion useful and subtle](https://www.reddit.com/r/web_design/comments/1wcj9yw/overly_animated_sites_show_a_lack_of_design_skill/)
- [Reddit discussion: respect reduced-motion and slower devices](https://www.reddit.com/r/web_design/comments/1xyibu0/are_websites_becoming_too_focused_on_animation/)

## Run locally

You can open `index.html` directly in a modern browser. For a local static server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/showcase/` from the repository root.

## Publishing

GitHub Pages is enabled with **GitHub Actions** as the publishing source. The workflow at `.github/workflows/pages.yml` assembles the site landing page and showcase, validates the output paths, uploads the artifact, and deploys it. Changes to `site/**`, `showcase/**`, or the Pages workflow trigger a new deployment.

Workflow status: [Publish Ruang UI Lab to GitHub Pages](https://github.com/xyznemui/notion-archive/actions/workflows/pages.yml).

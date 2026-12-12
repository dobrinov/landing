# Landing

Full-screen guided product tours, built from fake screens you script in code. One idea per slide, it plays by itself until the visitor takes over, every slide is one key or one click away, and every path ends on the one action you want people to take.

No dependencies and no build step: one ES module and one stylesheet. The stylesheet loads Inter, Inter Tight and JetBrains Mono from Google Fonts; remove that `@import` at the top of `landing.css` to self-host them or use your own.

See it at https://dobrinov.github.io/tools/landing/: Landing's own page is a Landing tour, like every tool page on dobrinov.github.io/tools. Those pages, Landing's included, live in the [dobrinov.github.io](https://github.com/dobrinov/dobrinov.github.io) repository under `public/tools/<tool>/`, and load a copy of `src/` from `public/tools/_landing/`.

```sh
npm test       # navigation tests (Node 20+)
```

To try a change in a real tour: in a checkout of dobrinov.github.io next to this one, run `scripts/sync-landing.sh` to copy `src/` over, then `npx serve public` and open `/tools/landing/` or any other tool.

## A tour in one file

```js
import { tour, ui } from './landing/src/index.js';

// A fake screen. It is rebuilt for every slide, so it must be a function.
const screen = () => ui.window([
  ui.toolbar([ui.title('Q1 plan', { icon: 'home' }), ui.spacer(), ui.button('Share', { variant: 'primary', id: 'share' })]),
  ui.timeline({
    columns: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'], today: 1.4,
    rows: [
      ui.track('Billing', [ui.bar('Build', { at: 0, len: 3, tone: 'blue' })]),
      ui.track('Mobile', [ui.bar('Beta', { at: 2, len: 2, tone: 'green', id: 'beta' })], { id: 'mobile' }),
    ],
  }),
]);

tour('#app', {
  product: { name: 'Roadmap', logo: '<svg …>' },
  themes: ['light', 'dark'],          // only the themes your product really has
  screen,
  cta: { label: 'Install' },          // the top-right button; jumps to the Install slide
  intro: { badge: 'Gantt charts · Mac and Windows', title: 'Plan your team’s work on one Gantt chart.', body: '…' },
  install: {                          // the dark Install slide, after the features: how to get it
    eyebrow: 'Get Roadmap', title: 'Your next plan is two clicks away.',
    actions: [{ label: 'Download for Mac', note: '.dmg', href: '…' }, { label: 'Download for Windows', note: '.exe', href: '…' }],
    steps: [{ title: 'Open the installer', body: '…' }, { title: 'Start a plan', body: '…' }],
    live: { label: 'Try the live app', href: '…' },   // optional, and only ever after the tour
  },
  end: {                              // the last slide: what it is, in a few facts, and where to go next
    title: 'One chart, in a file you own.',
    facts: [{ value: '18 KB', label: 'JavaScript, gzipped' }],  // size, technology, support
    links: [{ label: 'GitHub', href: '…' }],
  },
})
  .slide({ name: 'Drag', title: 'Drag a bar to move dates', body: 'Grab a phase and drop it in its new week.', focus: '#mobile' },
    (s) => s.drag('#beta', { vars: { at: 4 } }).note('#beta', 'Beta moved two months'))
  .slide({ name: 'Share', title: 'Share it, or present it', focus: '#share',
    action: { label: 'Send the link', run: (s) => s.click('#share').toast('Link copied') } })
  .start();
```

Or put it on any page with the element:

```html
<script type="module" src="./landing/src/element.js"></script>
<landing-tour src="./roadmap.tour.js"></landing-tour>
```

where `roadmap.tour.js` has `export default (el) => tour(el, { … }).slide(…)`.

## How a tour is put together

- **Intro**: the headline over the blurred screen and “Show me around”. Set `intro.chips: true` to add a chip per feature slide that jumps to it.
- **Feature slides**: one per `.slide()`. The `focus` selector stays lit and the rest dims. There is no fixed explainer card: the steps show what the slide is about, and where words help, a step puts up a coachmark with `note()`. A slide can have none, one or several, each appearing at the moment it makes sense. `title` and `body` are read out to screen readers. `delay` (ms, default 380) is the beat before the first step. `zoom: sel` (or a list) shows only that part of the screen, brought up to fill the stage (at most 1.8×, or `zoomMax`), so the slide is about one thing; the camera moves between slides. On phones notes dock to the bottom, latest only.
- **Install** (`install`): dark. One headline, your actions (downloads, a command, “Open the app”) and a few first steps. Its id is `install`, so `#install` always opens it; `aliases: ['get-roadmap']` keeps older links working. The top-right button and the intro’s second button go here.
- **At a glance** (`end`): the last slide, light, over the blurred product. A headline, the facts (size, technology, support), a footnote, your links, “Read it as one page” and “Replay the tour”. Without `install`, the last slide is the dark box and holds everything.
- **One page**: the same tour as a plain page that scrolls, at the same URL with `?page`, for visitors who would rather read. “View as one page” in the top bar and “Read it as one page” on the last slide lead there. The intro is the hero, each slide a section with its title, its text and its screen as the slide leaves it, then Install and At a glance. Each section's screen can play its slide in place (cursor, keys, notes) with Play, Stop and Replay; nothing plays by itself, and starting one stops the one already playing. Notes about the tour's own controls dock to the bottom of the screen there. Nothing is written twice: it is built from the same definition. `page: false` turns it off.

Moving around (keys work while focus is in the tour, or nowhere in particular and the tour is on screen): arrow keys, Page Up/Down, Space and Shift+Space, Home and End, number keys 1–9, the scroll wheel (one gesture moves one slide), swiping on phones, the side arrows, the dots, the slide menu behind the slide label, and the intro chips when they are on. Every slide has its own URL (`#drag`), and the browser’s Back button goes to the previous slide.

## Steps

`.slide(def, (s) => s…)` records steps that act on the fake screen:

| step | what it does |
| --- | --- |
| `wait(ms)` | pauses |
| `move(sel)` | moves the ghost cursor to an element |
| `click(sel, { props })` | moves, presses, optionally changes the element |
| `type(sel, text, { speed, keys })` | types into an element. The text shows where it is typed; `keys: true` also shows it in the key display, which is off by default because it repeats what is already on screen |
| `key(combo, { label, sel, props })` | presses a shortcut such as `'Mod+K'` and shows the keys, big enough to read: for keys whose effect isn't visible as text |
| `set(sel, props)` | changes elements: `{ text, attrs, style, vars, add, remove, toggle }` |
| `show(sel)`, `hide(sel)` | toggles `hidden` |
| `drag(sel, props)` | presses, applies `props` while the cursor follows, lets go |
| `note(sel, text)` or `note(sel, { title, body, place })` | a coachmark next to `sel`, with an arrow, on the side with room (`place` picks one when it fits). It stays put until the slide ends or `unnote()`. A bare line of text (no background or border, such as a terminal line) is aimed at its words, not the middle of its row. Point it at something on screen; take it down before scrolling what it points at. It may also point at the tour's own controls (`.lt-dots`, `.lt-label`, `.lt-arrow-next`, `.lt-theme`; `ring: true` rings them); where that control is hidden, as the dots and arrows are on phones, the note is skipped |
| `unnote()` | takes this slide's notes down |
| `zoom(sel, { max, pad })` | brings part of the screen up to fill the stage, for the rest of the slide; `zoom(null)` shows it all again |
| `drag(sel, props, { on })` | with `on: sel2`, the cursor drags `sel` but the change goes to `sel2`, for a handle whose position its parent holds (`ui.compare`) |
| `toast(text)` | a short message at the bottom of the stage |
| `call(fn)` | your own step; gets `{ screen, stage, $, $$, tour, instant, replay }`. `replay` is true while an earlier slide is rebuilt; `instant` is also true under reduced motion |

When a visitor jumps to slide 5, Landing rebuilds the screen and replays slides 1–4 instantly, so every slide always looks right whatever the order. A slide’s opening `set`, `show`, `hide` and `call` steps, before anything moves, are applied with that replay, so a slide never shows the last one’s screen first. Steps must therefore only depend on the screen, never on outside state.

A slide can offer one thing to try with `action: { label, done, run }`: a button at the bottom of the stage. It is applied once and replayed on later slides; clicking again undoes it. With `repeat: true` it runs on every click and is never replayed (for things like switching the theme).

## The screen kit

`ui.window`, `ui.browser`, `ui.terminal`, `ui.termInput`, `ui.termLine`, `ui.split`, `ui.pane`, `ui.toolbar`, `ui.spacer`, `ui.title`, `ui.button`, `ui.segmented`, `ui.badge`, `ui.text`, `ui.row`, `ui.col`, `ui.field`, `ui.prompt`, `ui.sidebar`, `ui.list`, `ui.table`, `ui.timeline`, `ui.track`, `ui.bar`, `ui.milestone`, `ui.board`, `ui.node`, `ui.edge`, `ui.pin`, `ui.popover`, `ui.code`, `ui.compare`, plus `ui.h(tag, props, …children)` for anything else.

Frames: pick the one the product really runs in. Don't put a terminal inside a browser.

| element | what it is |
| --- | --- |
| `ui.window(children)` | a plain app window that fills its box |
| `ui.browser({ url, tab, nav, bar }, children)` | traffic lights, back/forward/reload and the address. `tab: 'Title'` adds a tab strip, `nav: false` drops the arrows, `bar: false` shows the page alone; the class `is-bare` hides the bar for part of a tour |
| `ui.terminal({ title }, lines)` | a terminal, dark in every theme |
| `ui.termInput(text, { id, prompt = '$' })` | a command line with a block cursor; the `id` goes on the text, so `s.type('#id', 'npm test')` fills it |
| `ui.termLine(text, { tone, mark, id, hidden })` | output: `tone` is `muted`, `ok`, `err`, `warn` or `accent`; `mark` is a sign in the margin such as `✓` |

To make a fake look real, use real sizes and real content, not grey bars:

| element | what it is |
| --- | --- |
| `ui.scaled(child, { width = 1280, height })` | lays a screen out at full size and shrinks it to fit its box, so text and buttons stay real. Without `height` the screen keeps its width and takes the box's shape |
| `ui.phone(child, { width = 390, height = 844, time })` | a phone with a status bar and a full-size screen, scaled to its box |
| `ui.avatar(name, { tone, size, src })`, `ui.avatars(names, { max })` | people: initials on a colour that stays the same per name, or overlapping with “+n” |
| `ui.compare(before, after, { at = 50, labels })` | two versions of the same thing, one over the other, and a handle to slide between them: `before` shows left of it, `after` right. Visitors drag it or use the arrow keys; a step moves it with `s.drag('#cmp .lk-compare-handle', { vars: { at: 20 } }, { on: '#cmp' })`. A swipe on it never changes the slide |
| `ui.stat(label, value, { delta, trend })` | a number with its change and a sparkline |
| `ui.sparkline(values, { tone })`, `ui.chart(values, { labels, highlight })` | a trend line and a small bar chart from your numbers |

Tones: `gray`, `blue`, `teal`, `green`, `amber`, `red`, `purple`. Timeline positions are in columns: `{ at: 2, len: 3 }`. Every colour is a CSS variable (`--lt-*` for the player, `--lk-*` for the kit) with a light and a dark value, so a theme for your product is a block of variables.

## Options

| option | default | |
| --- | --- | --- |
| `product` | | `{ name, logo }`, where `logo` is SVG markup or an image URL |
| `screen` | | a function returning the fake screen |
| `themes` | `['light']` | the themes your product supports. With two or more, the tour opens in the visitor’s system theme and shows a toggle |
| `theme` | | force a theme |
| `cta` | `{ label: 'Get started' }` | the top-right button |
| `intro`, `install`, `end` | | the first slide, the Install slide and the last slide |
| `page` | `true` | the one-page version at `?page`; `false` for none, `{ param }` for another query parameter |
| `autoplay` | `true` | the tour plays by itself: the intro starts it after a moment, and each slide moves on by itself once it has shown everything (with a short countdown under “Next”). Anything the visitor does, a click, a key, a scroll or a swipe, turns it off; the play button next to the dots turns it back on |
| `autoplayDelay` | `2600` | ms to wait on a finished slide before autoplay moves on |
| `typingKeys` | `false` | show what `type()` steps type in the key display too |
| `history` | `'push'` | `'push'`, `'replace'` or `false` |
| `keyboard` | `true` | listen to keys on the whole window |
| `fill` | `'viewport'` | `'container'` to fill the target element instead of the screen |
| `badge` | `true` | “Tour made with Landing” on the last slide |
| `onSlide` | | called with `{ index, id, kind }`; the root also fires `landing:slide` and `landing:theme` events |

The tour instance has `go(indexOrId)`, `next()`, `prev()`, `setTheme(name)`, `toggleTheme()` and `destroy()`.

## Showcase: a page that scrolls

The second format. No slides and nothing to sit through: one scrolling page whose hero shows the tool or its agent at work beside the result, a feature explorer that shows what you type, what appears on screen and what was done, and copyable install steps one click away from every section. `src/showcase.js` and `src/showcase.css`, no dependencies.

```html
<link rel="stylesheet" href="src/showcase.css">
<div id="page"></div>
<script type="module">
  import { showcase } from './src/showcase.js';
  import page from './wireframe.page.js';
  showcase('#page', page);
</script>
```

A page is one object. Every section but the hero is optional:

| key | what it is |
|---|---|
| `name`, `icon`, `repo`, `footer` | the tool's name and icon above the headline, the GitHub link and the footer line |
| `site` | `{ name, href, avatar, links: [{ label, href, current }], themeKey }`: the bar of the site the page belongs to (dobrinov.github.io's: the person, Me / Tools / Blog, and an Auto / Light / Dark switch stored under `themeKey`). Without it the bar shows the tool and section links |
| `updated` | a date (`'2026-12-03'`), or `true` for the date of the last commit to `repo` on GitHub, fetched when the page opens (a `…/tree/main/folder` link counts that folder only). Shows “Updated 3 Dec 2026” under the tool's name; nothing if the request fails |
| `back` | `{ label, href }`: the link above the tool's name back to the list of tools. A site page with a `more` list gets one by itself, to `more.back` or `more.href` |
| `problem` | `{ problem, solution }`: “The problem” and “What it does”, under the hero |
| `accent` | `'blue'`, `'teal'`, `'green'`, `'ink'` or any colour that white text can sit on |
| `hero` | `{ eyebrow, title, lede, primary, secondary, command, facts, run, screen }`. `run` is `{ title, prompt, mark, steps, done }`: the prompt types itself, the steps tick in, then `screen` (the result) appears over it |
| `how` | `{ title, lede, steps: [{ title, cmd, body }] }`, usually three |
| `features` | `{ title, lede, agent, autoplay, dwell, items: [{ title, body, ask, askMono, screen, did }] }`. On a wide screen it plays through the items until the visitor picks one; on a phone each item opens under its title |
| `contrast` | `{ title, without: { label, text }, with: { label, text } }` |
| `facts` | `[{ value, label }]` |
| `install` | `{ cta, title, body, links, note, steps }` or `platforms: [{ label, match: 'mac' \| 'windows' \| 'linux', steps }]`, which opens on the visitor's platform. A step is `{ title, cmd, body, link }`; a `cmd` gets a Copy button |
| `more` | `{ title, href, all, tools: [{ name, tagline, icon, href }] }` |

The look is dobrinov.github.io's: Geist, ink on white, hairlines, a black primary button, and dark mode from the system or `html[data-theme]`. Screens come from a kit of fake UI parts, each `{ kind, ... }`: `list`, `terminal`, `gantt`, `kanban`, `tables` (ER diagrams), `chat`, `stats`, `doc`, `grid`, `window` (wraps another screen, with an optional sidebar) and `split`. Most parts take a `tone` per item: `new`, `gone`, `warn`, `on`, `accent` or `muted`. `screen(def)` is exported too.

Pages for every tool are in `examples/<tool>/`. Serve the repository root (`python3 -m http.server`) and open `/examples/`.

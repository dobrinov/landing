import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/landing';

// The page definition, as the code screens show it.
const DEFINITION = `export default {
  name: '{me}',
  accent: 'green',
  hero: { title, lede, run, screen },
  how: { steps },
  features: { items },
  facts, install, more,
};`;

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.landing,
  name: 'Landing',
  icon: '../icons/landing.svg',
  accent: 'blue',
  repo: REPO,
  footer: 'Landing · a JavaScript library with no dependencies',
  hero: {
    eyebrow: 'A JavaScript library · no dependencies',
    title: 'Landing pages that show your tool at work.',
    lede: 'Landing builds two kinds of page from fake screens you write as code: a scrolling page with a hero run, a feature explorer and copyable install steps, or a full-screen guided tour. Either way, visitors see the tool doing its job.',
    primary: { label: 'Get Landing', href: '#install' },
    facts: ['No dependencies', 'No build step', 'ES modules and one stylesheet'],
    run: {
      title: 'Claude Code · ~/site',
      prompt: 'Write a Showcase page for {me} from its README',
      steps: ['Read README.md: the headline, the features, the install steps', 'Picked screens from the kit: window, doc, gantt, terminal', 'Wrote tools/jsonme/jsonme.page.js: one definition object'],
      done: 'Ready. showcase(\'#page\', page) draws it.',
    },
    screen: { kind: 'window', url: 'localhost · tools/jsonme/', body: { kind: 'doc', lines: [
      { h: 'Your CV, in your own repo.' },
      { p: '{me} turns a me.json file and a folder of Markdown posts into a CV and blog, published by a GitHub Action.' },
      { tag: '01', text: 'Overview first' },
      { tag: '02', text: 'Proof over keywords' },
      { tag: '03', text: 'A career line that tells the story' },
      { tag: 'Install', text: 'Three steps, each with a Copy button', tone: 'accent' },
    ] } },
  },
  how: {
    title: 'One object, one call.',
    steps: [
      { title: 'Describe the page', cmd: 'export default { name, hero, features, install }', body: 'The headline, the hero run, each feature with its screen, the facts and the install steps, in one object.' },
      { title: 'Pick screens from the kit', cmd: "{ kind: 'terminal', lines: [ … ] }", body: 'Lists, terminals, Gantt charts, boards, tables, chats, stats, documents, grids, windows and splits, each from a few fields.' },
      { title: 'Draw it', cmd: "showcase('#page', page)", body: 'One call fills the element: top bar, hero, three moves, features, facts, install and more tools.' },
    ],
  },
  features: {
    title: 'Two formats, one kit of fake screens.',
    lede: 'Each feature shows what you write, what visitors see, and what Landing does with it.',
    agent: 'Landing',
    items: [
      {
        title: 'A page is one object',
        body: 'A Showcase page is a single definition: name, accent, hero, how it works, features, facts, install, more tools. No markup to keep in sync.',
        ask: "showcase('#page', page)",
        screen: { kind: 'doc', title: 'jsonme.page.js', lines: [{ code: DEFINITION }] },
        did: 'Top bar, hero, three moves, features, facts and install, drawn from that one object.',
      },
      {
        title: 'The hero shows a run',
        body: 'A prompt or command types itself, the steps tick off one by one, and the result slides in beside it.',
        ask: "run: { title, prompt, steps, done }",
        screen: { kind: 'terminal', title: 'Claude Code · ~/site', lines: [
          { kind: 'prompt', text: 'Write a Showcase page for {me} from its README' },
          { kind: 'ok', text: 'Read README.md: the headline, the features, the install steps' },
          { kind: 'ok', text: 'Picked screens from the kit: window, doc, gantt, terminal' },
          { kind: 'ok', text: 'Wrote tools/jsonme/jsonme.page.js' },
          { kind: 'agent', text: 'Ready. The page is drawn next to the run.' },
        ] },
        did: 'The run plays once when the page opens. With reduced motion, it all shows at once.',
      },
      {
        title: 'Screens from a kit, not screenshots',
        body: 'Eleven kinds of fake screen, each a few fields: list, terminal, gantt, kanban, tables, chat, stats, doc, grid, window and split. Tones mark what is new, gone or needs a look.',
        ask: "{ kind: 'kanban', columns: [ … ] }",
        screen: { kind: 'split', panes: [
          { kind: 'kanban', label: 'kanban', columns: [
            { title: 'To do', cards: ['Hero run'] },
            { title: 'Doing', cards: [{ text: 'Feature screens', tone: 'accent' }] },
            { title: 'Done', cards: [{ text: 'Install steps', tone: 'new' }] },
          ] },
          { kind: 'stats', label: 'stats', items: [
            { value: '11', label: 'kinds of screen' },
            { value: '6', label: 'tones: new, gone, warn, on, accent, muted', tone: 'new' },
          ] },
        ] },
        did: 'Drawn in HTML and CSS, so a screen changes when you change a line.',
      },
      {
        title: 'A feature explorer that plays through',
        body: 'Each feature shows what you type, what appears on screen and what was done. It plays through on its own, stops when a visitor picks one, and on a phone the screen opens under the feature.',
        ask: 'Scroll to the features.', askMono: false, askWho: 'Visitor',
        screen: { kind: 'window', url: 'localhost · tools/jsonme/#features', sidebar: ['01 Overview first', { text: '02 Proof over keywords', tone: 'on' }, '03 A career line', '04 Three stories', '05 Readable by AI'], body: { kind: 'chat', messages: [
          { from: 'you', name: 'You', text: '"proof": "Moved card authorization off a 9-year-old monolith"' },
          { from: 'agent', name: '{me}', text: 'Not a keyword: one line a reader can check.' },
        ] } },
        did: 'Each feature gets a few seconds, then the next. It waits while the section is out of view, and Play through starts it again.',
      },
      {
        title: 'Install, one click from anywhere',
        body: 'Install is in the top bar and in the hero. Each step carries its command with a Copy button, and platform tabs open on the visitor’s system.',
        ask: 'Click Copy.', askMono: false, askWho: 'Visitor',
        screen: { kind: 'doc', title: '#install', lines: [
          { tag: '1', text: 'Copy the template' },
          { code: 'git clone https://github.com/dobrinov/jsonme' },
          { tag: '2', text: 'Push it to GitHub' },
          { code: 'gh repo create my-cv --public --source . --push' },
          { tag: 'Copied', text: 'The command is on the clipboard.', tone: 'new' },
        ] },
        did: 'Copied. Mac, Windows and Linux steps can sit in tabs, with the visitor’s own picked first.',
      },
      {
        title: 'Or a full-screen guided tour',
        body: 'The second format: a fake, scriptable copy of your product, one idea per slide. Spotlight, hover, click, drag, type and press keys, with a note where words help.',
        ask: ".slide({ name: 'Features' }, (s) => s.drag('#beta', { vars: { at: 3 } }).key('Mod+S'))",
        screen: { kind: 'window', url: 'example.com', body: {
          kind: 'gantt', cols: 6, scale: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
          rows: [
            { label: 'Billing', bars: [{ from: 0, to: 3, label: 'Build' }, { from: 3, to: 4, label: 'Launch' }] },
            { label: 'Mobile', bars: [{ from: 0.5, to: 2, label: 'Design' }, { from: 2, to: 3, tone: 'muted' }, { from: 3, to: 5, label: 'Beta', tone: 'accent' }] },
            { label: 'Reports', bars: [{ from: 1, to: 3, label: 'Research' }, { from: 3, to: 5.5, label: 'Build' }] },
            { label: 'Search', bars: [{ from: 0, to: 2, label: 'Prototype' }, { from: 4, to: 5.5, label: 'Ship' }] },
          ],
        } },
        did: 'Beta moves a month later, and Mod+S shows on screen, large enough to read.',
      },
      {
        title: 'Skip anything, jump anywhere',
        body: 'In the tour, the dots and the slide menu jump straight to any slide. The side arrows, arrow keys, Space and the scroll wheel go one slide at a time, and every slide has its own link.',
        ask: 'ArrowRight',
        screen: { kind: 'list', rows: [
          { label: 'Dots', value: 'One per slide. Click any of them to jump straight there.' },
          { label: 'Slide menu', value: 'Every slide by name, behind the slide label.' },
          { label: 'Arrows', value: 'Back and next, at the sides of the stage.' },
          { label: '→ · Space · wheel', value: 'One slide at a time.', tone: 'accent' },
          { label: 'Links', value: 'Every slide has its own.' },
        ] },
        did: 'Next slide. Go back and its steps replay, so every slide always looks right.',
      },
      {
        title: 'Phones, tablets, light and dark',
        body: 'On a small screen the tour’s dots become a progress bar, notes dock to the bottom and a swipe moves between slides. List your product’s themes and the tour opens in the visitor’s system theme.',
        ask: 'Open the tour on a phone.', askMono: false, askWho: 'Visitor',
        screen: { kind: 'list', rows: [
          { label: 'Phone', value: 'The dots become a progress bar, notes dock to the bottom, and a swipe moves on.' },
          { label: 'Turned', value: 'Portrait or landscape: the tour lays itself out again.' },
          { label: 'Tablet', value: 'The dots come back.' },
          { label: 'Light · dark', value: 'Opens in the system theme. The toggle shows only when there is a choice.', tone: 'accent' },
        ] },
        did: 'Nothing to configure: the tour lays itself out for the screen it is on.',
      },
      {
        title: 'A plain page too, from the same tour',
        body: 'Some visitors would rather read. From the same tour, Landing writes a plain page that scrolls: the headline, each slide’s title and text over a still of its screen, then Install.',
        ask: 'example.com/?page',
        screen: { kind: 'window', url: 'example.com/?page', body: { kind: 'doc', lines: [
          { h: 'Plan every project on one timeline.' },
          { p: 'Example Inc. puts your team’s projects, dates and people on one shared timeline, so everyone knows what ships when.' },
          { tag: '01', text: 'Every project, on one timeline' },
          { p: 'Each project gets a row and each phase a bar, so the whole quarter fits on one screen.' },
          { tag: 'Install', text: 'Start free', tone: 'accent' },
        ] } },
        did: 'The page scrolls and nothing moves. The tour’s last slide links to it.',
      },
    ],
  },
  contrast: {
    without: { label: 'A boring landing page', text: 'A headline, a demo video few people play, six feature boxes nobody reads, and a button at the bottom.' },
    with: { label: 'A page made with Landing', text: 'The tool at work: the hero runs a real prompt, each feature shows what you type and what appears on screen, and Install is one click from every section.' },
  },
  facts: [
    { value: '15 KB', label: 'The scrolling page: JavaScript and CSS, gzipped.' },
    { value: '0', label: 'Dependencies.' },
    { value: 'ES modules', label: 'Plain JavaScript and CSS. No build step, no framework.' },
    { value: '<landing-tour>', label: 'The guided tour as a web component, or tour() from a script.' },
  ],
  install: {
    cta: 'Get Landing',
    title: 'Your next page is one object away.',
    body: 'A few ES modules and one stylesheet. No build step, no framework, no dependencies.',
    links: [{ label: 'View on GitHub', href: REPO, icon: 'github' }, { label: 'Read the guide', href: REPO + '#readme' }],
    note: 'Made for the tools on dobrinov.github.io/tools, and for yours.',
    steps: [
      { title: 'Copy src/ into your site', cmd: 'git clone https://github.com/dobrinov/landing', body: 'Then copy its src/ folder next to your pages. Nothing to install or build.' },
      { title: 'Write a page definition', body: 'One object: the headline, the hero run, the features with screens from the kit, the install steps. Or ask your coding agent to write it from your README.' },
      { title: 'Draw it', cmd: "showcase('#page', page)", body: 'Import showcase from src/showcase.js and link src/showcase.css. For the guided tour: tour(\'#app\', options).start(), or a <landing-tour> tag.' },
    ],
  },
  more: moreTools('landing'),
};

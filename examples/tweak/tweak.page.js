import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/tweak';
const DEMO = 'https://dobrinov.github.io/tweak/demo/';
const LOCAL = 'localhost:5173 · fieldnotes-web / feature/cart';

// Fieldnotes, the made-up shop running on localhost
const app = (body, url = LOCAL) => ({ kind: 'window', url, body });

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.tweak,
  name: 'Tweak',
  icon: '../icons/tweak.svg',
  accent: 'green',
  repo: REPO,
  footer: 'Tweak · a Chrome extension for Claude Code',
  hero: {
    eyebrow: 'A Chrome extension for Claude Code',
    title: 'Your coding agent, directly in the browser.',
    lede: 'Point at any part of your running app. Ask which component renders it and how it works, or hand Claude Code a task. It finds the code, makes the change, and your page reloads.',
    primary: { label: 'Install Tweak', href: '#install' },
    secondary: { label: 'Try the demo', href: DEMO, icon: 'arrow' },
    facts: ['Runs on your machine', 'Works with Claude Code', 'Ask works on any site'],
    run: {
      title: 'Tweak · localhost:5173 · <a.button>',
      prompt: 'Add to cart on click, and show the count in the nav',
      steps: ['Port 5173 → ~/code/fieldnotes-web, branch feature/cart', 'Edited CartContext.js, Nav.js, ProductCard.js', 'Page reloaded, after picture taken'],
      done: 'Done. The pins turned green: try it now.',
    },
    screen: app({ kind: 'list', rows: [
      { label: 'Pocket ruled', value: 'Add to cart', meta: '£12', tone: 'new' },
      { label: 'Dot grid A5', value: 'Add to cart', meta: '£18', tone: 'new' },
      { label: 'Sketch, hardcover', value: 'Add to cart', meta: '£24', tone: 'new' },
      { label: 'Cart', value: '1 item, shown in the nav', tone: 'on' },
    ] }),
  },
  how: {
    title: 'Point, say it, keep building.',
    steps: [
      { title: 'Point at it', cmd: '⌥⇧C · C', body: 'Click any element in your running app. Tweak captures its HTML, selector and a before picture, and finds the repo and branch serving the page.' },
      { title: 'Ask or hand it a task', cmd: 'Tab · ↵', body: 'Ask which component renders it and how it works, or describe the change. A task goes out as soon as you press ↵.' },
      { title: 'Keep building', cmd: 'B', body: 'Your dev server reloads the page and the pins turn green. Hold B to see how it was before.' },
    ],
  },
  features: {
    title: 'Comments on the page, changes in your code.',
    lede: 'Each feature shows what you press or type, what appears on the page, and what was done.',
    agent: 'Claude Code',
    items: [
      {
        title: 'Point at it',
        body: 'Press ⌥⇧C in your running app and click any element. Tweak captures its HTML, selector and a before picture, and finds the repo and branch serving the page.',
        ask: '⌥⇧C · C · click the product grid',
        screen: app({ kind: 'list', rows: [
          { label: 'Product card', value: '<article.card>', tone: 'accent' },
          { label: 'Project', value: 'fieldnotes-web', meta: 'from port 5173' },
          { label: 'Branch', value: 'feature/cart' },
          { label: 'Goes with it', value: 'HTML, selector, a before picture' },
        ] }),
        didWho: 'Tweak',
        did: 'Found the repo and branch behind this page from its port.',
      },
      {
        title: 'Ask the questions you’d ask a teammate',
        body: 'Which component, which file, where the data comes from, why it breaks. Answers point to files and lines, and stay pinned where you asked.',
        ask: 'Tab · “Which component renders this?”', askMono: false,
        screen: app({ kind: 'chat', messages: [
          { from: 'you', text: 'Which component renders this?' },
          { from: 'agent', name: 'Answered', text: 'ProductCard() renders it. ProductGrid() maps data/products.json to it and passes each product. Every product has a price, but the card never renders it.' },
          { from: 'agent', text: 'components/ProductCard.js · components/ProductGrid.js:14' },
        ] }),
        did: 'Answered with files and lines. An amber pin stays on the grid for follow-ups.',
      },
      {
        title: 'Hand it tasks',
        body: 'Wire a button, add a loading state, fix the layout bug. It goes out as soon as you press ↵, and Claude Code edits the repo and branch serving the page.',
        ask: 'Add to cart on click, and show the count in the nav', askMono: false,
        screen: { kind: 'terminal', title: 'Tweak · 2 tasks · fieldnotes-web / feature/cart', lines: [
          { kind: 'prompt', text: 'Add to cart on click, and show the count in the nav' },
          { kind: 'prompt', text: 'Show each notebook’s price from products.json' },
          { kind: 'agent', text: 'Finding the code that renders it' },
          { kind: 'agent', text: 'Editing CartContext.js' },
          { kind: 'agent', text: 'Editing Nav.js' },
          { kind: 'agent', text: 'Editing ProductCard.js' },
        ] },
        did: 'Edits the repo and branch serving this page. Blue pins: on it.',
      },
      {
        title: 'Keep building',
        body: 'Your dev server reloads the page, Tweak takes the after picture and the pins turn green. Try the change straight away.',
        ask: '(nothing: the page reloads)', askMono: false,
        screen: app({ kind: 'list', rows: [
          { label: 'Pocket ruled', value: 'Add to cart', meta: '£12', tone: 'new' },
          { label: 'Dot grid A5', value: 'Add to cart', meta: '£18', tone: 'new' },
          { label: 'Sketch, hardcover', value: 'Add to cart', meta: '£24', tone: 'new' },
          { label: 'Cart', value: '1', meta: 'in the nav', tone: 'new' },
        ] }),
        didWho: 'Tweak',
        did: 'Took the after picture and turned both pins green. 4 files changed.',
      },
      {
        title: 'Before and after',
        body: 'Every Edit keeps a picture of how it was. Hold B on the page to lay the before pictures over it, or open a finished comment to flip between Before and After.',
        ask: 'Hold B',
        screen: { kind: 'split', panes: [
          { kind: 'list', label: 'Before', rows: [
            { label: 'Button', value: 'Shop notebooks', tone: 'gone' },
            { label: 'Pocket ruled', value: 'no price', tone: 'gone' },
            { label: 'Dot grid A5', value: 'no price', tone: 'gone' },
          ] },
          { kind: 'list', label: 'After', rows: [
            { label: 'Button', value: 'Add to cart', tone: 'new' },
            { label: 'Pocket ruled', value: '£12', tone: 'new' },
            { label: 'Dot grid A5', value: '£18', tone: 'new' },
          ] },
        ] },
        didWho: 'Tweak',
        did: 'Laid the before pictures over the page. Let go, and it’s after again.',
      },
      {
        title: 'Like something on another site? Build it.',
        body: 'Ask works on any site. Turn the answer into an Edit for your own app: Tweak picks the project, and the page, the element’s HTML, your question and the answer go with it.',
        ask: 'How does this progress bar work?', askMono: false,
        screen: app({ kind: 'chat', messages: [
          { from: 'you', text: 'How does this progress bar work?' },
          { from: 'agent', name: 'Answered', text: 'A <div> whose inner bar’s width is the bag total over £50, set inline when the bag changes. The message is the same number, counted down.' },
          { from: 'you', text: '↗ Build it in fieldnotes-web: add a free-shipping progress bar like this one above the cart' },
        ] }, 'inkwell.example/cart · No project · scratch folder'),
        didWho: 'Tweak',
        did: 'Back in your app, with the draft ready to send. The reference goes with it.',
      },
      {
        title: 'Retouch the page, not the code',
        body: 'Change this tab only. Rewrite copy or data, then take the screenshot you need. Retouch never touches your code, and a reload drops it.',
        ask: 'R · click the headline',
        screen: app({ kind: 'list', rows: [
          { label: 'Headline', value: 'Notebooks for the way you think.', meta: 'Retouch · this tab only', tone: 'accent' },
          { label: 'Was', value: 'Paper that keeps up with your ideas.', tone: 'muted' },
          { label: 'Code', value: 'Not touched. A reload drops it.' },
        ] }),
        didWho: 'Tweak',
        did: 'Only this tab changed. Undo it from the teal pin.',
      },
      {
        title: 'Screenshots, framed and saved',
        body: 'Area, element or whole page, optionally framed in a browser window, saved to your Desktop. The card that appears can copy it or show it in Finder.',
        ask: 'S · Element · click the product grid',
        screen: app({ kind: 'list', rows: [
          { label: 'Capture', value: 'Area · Element · Page', meta: 'Element', tone: 'on' },
          { label: 'Frame', value: 'In a browser window', tone: 'on' },
          { label: 'Saved to Desktop', value: 'fieldnotes – product grid.png', tone: 'new' },
          { label: 'Then', value: 'Copy · Show in Finder' },
        ] }),
        didWho: 'Tweak',
        did: 'Framed in a browser window and saved to your Desktop.',
      },
      {
        title: 'Runs on your machine. No cloud in the middle.',
        body: 'Tweak talks to a small bridge on your computer, and the bridge drives the Claude Code you already use, in the repo and branch your app runs from.',
        ask: 'npm run bridge',
        screen: { kind: 'terminal', title: 'zsh · ~/tweak', lines: [
          { kind: 'cmd', text: 'npm run bridge' },
          { kind: 'ok', text: 'Listening on 127.0.0.1:47321 · accepts Chrome extensions only' },
          { kind: 'out', text: 'Comment from Tweak · localhost:5173 · <a.button>' },
          { kind: 'out', text: 'Port 5173 → ~/code/fieldnotes-web, branch feature/cart' },
          { kind: 'out', text: 'claude -p · Task mode: read and edit code' },
          { kind: 'ok', text: 'Done · edited CartContext.js, Nav.js, ProductCard.js' },
          { kind: 'dim', text: 'Ask and Retouch never write code. Other sites run in an empty scratch folder.' },
        ] },
        didWho: 'Tweak',
        did: 'Only Chrome extensions can connect. The repo and branch come from the port your app runs on.',
      },
    ],
  },
  facts: [
    { value: '127.0.0.1', label: 'A small bridge on your computer. No cloud in the middle.' },
    { value: 'Claude Code', label: 'Drives the claude you already use, in your repo and branch.' },
    { value: 'Any site', label: 'Ask works anywhere. Edit needs an app served from your machine.' },
  ],
  install: {
    cta: 'Install',
    title: 'Set up in a few minutes.',
    body: 'You need Chrome, Node 20+ and Claude Code, signed in. Tweak isn’t in the Chrome Web Store yet, so it installs from GitHub.',
    links: [{ label: 'View on GitHub', href: REPO, icon: 'github' }, { label: 'Try the demo', href: DEMO }, { label: 'Docs', href: REPO + '#readme' }],
    note: 'Works with Claude Code.',
    steps: [
      { title: 'Get the code', cmd: 'git clone https://github.com/dobrinov/tweak' },
      { title: 'Start the bridge', cmd: 'cd tweak && npm install && npm run bridge' },
      { title: 'Load the extension', body: 'In chrome://extensions turn on Developer mode, click Load unpacked and pick the extension folder. The welcome page takes it from there.' },
    ],
  },
  more: moreTools('tweak'),
};

import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/circle';
const RELEASES = REPO + '/releases/latest';
const MCP_MAC = 'claude mcp add circle -- /Applications/Circle.app/Contents/MacOS/circle-mcp';

// The Personal space's sidebar; `on` is the lit tab, `extra` goes at the bottom.
// In a dark window the space name is plain text: the accent tone is light-only.
const personal = (on, extra = [], dark = false) => [
  dark ? 'Personal' : { text: 'Personal', tone: 'accent' },
  { text: 'Pinned', tone: 'muted' },
  'Routing · Example Docs', 'Mail',
  { text: 'Today', tone: 'muted' },
  'Acme · dev  DEV', 'Field notes on calm software',
  ...extra,
].map((x) => (x === on ? { text: x, tone: 'on' } : x));

// Acme's orders page (a made-up site), as compact lines so it fits beside a sidebar.
const orders = (fresh) => ({ kind: 'doc', title: 'Acme · Orders', lines: [
  { tag: '#10482', text: 'Lena Ivanova · €84.00 · Paid', tone: fresh ? 'new' : undefined },
  { tag: '#10481', text: 'Tom Becker · €12.50 · Paid' },
  { tag: '#10480', text: 'Aiko Tanaka · €230.10 · Refunded' },
  { tag: '#10479', text: 'Sam Okafor · €41.90 · Paid' },
] });

const docs = { kind: 'doc', title: 'Example Docs · Guide', lines: [
  { h: 'Routing' },
  { p: 'Every file in the routes folder becomes a page. Nested folders become nested URLs.' },
  { code: 'routes/\n  index.js    →  /\n  orders/\n    [id].js   →  /orders/:id' },
] };

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.circle,
  name: 'Circle',
  icon: '../icons/circle.png',
  accent: 'blue',
  repo: REPO,
  footer: 'Circle · open source · a browser for macOS, Windows and Linux',
  hero: {
    eyebrow: 'A browser for macOS, Windows and Linux · open source',
    title: 'The arc, completed.',
    lede: 'Circle is a calm, sidebar-first browser built on Chromium and written in Rust. Your tabs live in a sidebar, organised into spaces, with everything else one keystroke away.',
    primary: { label: 'Download Circle', href: '#install', icon: 'down' },
    facts: ['Open source', 'macOS, Windows and Linux', 'Built in Rust on Chromium'],
    run: {
      title: 'Claude Code · ~/acme',
      prompt: 'Open the orders page, add a test order and tell me if the total is right',
      steps: ['circle open_tab localhost:5173/orders', 'circle click "+ New order"', 'circle read_page'],
      done: 'The new order shows €84.00, which matches the cart.',
    },
    screen: { kind: 'window', url: 'localhost:5173/orders', sidebar: personal('Acme · dev  DEV', [{ text: 'Agent driving', tone: 'warn' }]), body: orders(true) },
  },
  how: {
    title: 'A sidebar, a keystroke, and your agent if you want it.',
    steps: [
      { title: 'Tabs in spaces', cmd: 'Ctrl+1 · Ctrl+2', body: 'Tabs live in a sidebar. Keep work, side projects and reading apart in spaces, each with its own pinned tabs and its own colour.' },
      { title: 'Press ⌘K', cmd: '⌘K', body: 'Spotlight opens any tab, site or page from your history. On Windows and Linux, use Ctrl in place of ⌘.' },
      { title: 'Let your agent in', body: 'Add Circle’s MCP server to Claude Code, then choose “Allow Agent Control” in the command bar. It’s off until you do.' },
    ],
  },
  features: {
    title: 'Calm by default, one keystroke from everything.',
    lede: 'Each feature shows what you press, what you see and what Circle did. The sites in it are made up.',
    agent: 'Circle',
    items: [
      {
        title: 'Your tabs, in a sidebar, in spaces',
        body: 'Tabs live in a sidebar instead of a strip across the top. Keep work, side projects and reading apart in spaces, each with its own pinned tabs and colour.',
        ask: 'Ctrl+2',
        screen: { kind: 'window', url: 'board.acme.app/sprint-48', sidebar: [
          { text: 'Work', tone: 'accent' }, { text: 'Pinned', tone: 'muted' },
          { text: 'Team board', tone: 'on' }, 'Calendar', 'Pull requests · acme/web',
          { text: 'Today', tone: 'muted' }, 'Incident review: checkout', 'Design system · Buttons',
        ], body: { kind: 'doc', title: 'Team board · Sprint 48', lines: [
          { h: 'To do' }, { li: 'Refund emails in Bulgarian' }, { li: 'Saved carts on mobile' },
          { h: 'In progress' }, { li: 'Checkout error after deploy', tone: 'accent' }, { li: 'New order dialog', tone: 'accent' },
          { h: 'Done' }, { li: 'Faster search', tone: 'new' }, { li: 'Dark mode for receipts', tone: 'new' }, { li: 'Orders export', tone: 'new' },
        ] } },
        did: 'Switched to the Work space: its own tabs, its own colour. Ctrl+1 goes back to Personal.',
      },
      {
        title: 'Spotlight, for tabs and the web',
        body: 'Press ⌘K and start typing. Jump to an open tab in any space, open a site, search the web, or find that page from yesterday in your history.',
        ask: '⌘K · checkout',
        screen: { kind: 'list', rows: [
          { label: 'Open tab', value: 'Incident review: checkout', meta: 'Switch to tab · Work', tone: 'accent' },
          { label: 'History', value: 'Checkout errors after the deploy · notes', meta: 'Yesterday' },
          { label: 'Search', value: 'checkout', meta: 'Search the web' },
        ] },
        did: 'Found the open tab in another space and that page from yesterday. Enter switches to the tab.',
      },
      {
        title: 'Split view, side by side or stacked',
        body: 'Read the docs next to the thing you’re building. Split with ⌘⇧= or a tab’s right-click menu, and stack the pages with ⌘⇧-.',
        ask: '⌘⇧=',
        screen: { kind: 'window', url: 'docs.example.dev/guide/routing', body: { kind: 'split', panes: [
          { ...docs, label: 'Routing · Example Docs' },
          { ...orders(false), label: 'Acme · dev' },
        ] } },
        did: 'The docs and your app, side by side. ⌘⇧- stacks them.',
      },
      {
        title: 'Light, dark, or your system’s',
        body: 'Circle follows your system or stays light or dark, and websites that support dark mode switch with it.',
        ask: 'Switch the theme', askMono: false,
        screen: { kind: 'window', dark: true, url: 'notes.example.com/calm-software', sidebar: personal('Field notes on calm software', [], true), body: { kind: 'doc', title: 'Essay · 8 min', lines: [
          { h: 'Field notes on calm software' },
          { p: 'Calm software stays out of the way until you need it. It does not count your unread anything, and it puts what you are doing in the middle of the screen.' },
        ] } },
        did: 'Switched the whole browser to dark. Sites that support dark mode switch with it.',
      },
      {
        title: 'DevTools, docked where you want them',
        body: 'Chrome’s developer tools, docked to the right, the bottom or in their own window. Drag the edge to resize.',
        ask: '⌥⌘I',
        screen: { kind: 'window', url: 'localhost:5173/orders', body: { kind: 'split', panes: [
          { ...orders(false), label: 'Acme · dev' },
          { kind: 'doc', label: 'Elements', lines: [
            { code: '<main class="orders">\n  <h1>Orders\n    <button class="new">\n      + New order\n    </button>' },
            { code: '.new {\n  padding: 6px 12px;\n  border-radius: 8px;\n}' },
          ] },
        ] } },
        did: 'Opened the developer tools on the right. The dock button moves them to the bottom or a window of their own.',
      },
      {
        title: 'Your dev server, clearly marked',
        body: 'Tabs on localhost get a DEV badge and the address bar shows the port, so you never confuse your local build with production.',
        ask: 'localhost:5173/orders',
        screen: { kind: 'window', url: 'localhost:5173/orders  · DEV', sidebar: personal('Acme · dev  DEV'), body: orders(false) },
        did: 'Marked the tab DEV and showed the port in the address bar. On macOS the page frame picks up soft stripes too.',
      },
      {
        title: 'Record the page as a video or GIF',
        body: 'Press ⌥⌘R, pick Video or GIF and press Start. Show the bug or the feature, press Stop, and the file lands in your Downloads.',
        ask: '⌥⌘R · GIF · Start',
        screen: { kind: 'window', url: 'localhost:5173/orders', sidebar: personal('Acme · dev  DEV', [{ text: '● Stop · 0:04', tone: 'warn' }]), body: orders(true) },
        did: 'Recorded the tab while you added an order. acme-orders.gif saved to Downloads.',
      },
      {
        title: 'A browser your agent can drive',
        body: 'Circle ships an MCP server, so agents like Claude Code can open tabs, read pages, click and type in your real browser. It’s off until you allow it.',
        ask: 'Open the orders page, add a test order and tell me if the total is right', askMono: false,
        screen: { kind: 'terminal', title: 'Claude Code · ~/acme', lines: [
          { kind: 'prompt', text: 'Open the orders page, add a test order and tell me if the total is right' },
          { kind: 'agent', text: 'circle open_tab localhost:5173/orders' },
          { kind: 'agent', text: 'circle click "+ New order"' },
          { kind: 'agent', text: 'circle read_page' },
          { kind: 'ok', text: 'The new order shows €84.00, which matches the cart.' },
        ] },
        didWho: 'Circle',
        did: 'Showed “Agent in control” in the sidebar the whole time. One click on Stop takes control back.',
      },
    ],
  },
  facts: [
    { value: 'Rust on Chromium', label: 'Built on the Chromium Embedded Framework, so every site works.' },
    { value: 'MCP server', label: 'Agents like Claude Code can drive it, once you allow them.' },
    { value: 'More inside', label: 'Folders, renamed tabs, history you control, downloads, bug reports, a private space.' },
  ],
  install: {
    cta: 'Download',
    title: 'Free, open source, for every platform.',
    body: 'The latest release for macOS 12 or later, Windows 10 or later (64-bit) and Linux (x86_64 and arm64). It updates itself in the background.',
    links: [
      { label: 'Download the latest release', href: RELEASES, icon: 'down' },
      { label: 'Source on GitHub', href: REPO, icon: 'github' },
      { label: 'Report a bug', href: REPO + '/issues' },
    ],
    note: 'Prefer to build it yourself? See Building in the README.',
    platforms: [
      { label: 'macOS', match: 'mac', steps: [
        { title: 'Download for macOS', body: 'Apple Silicon and Intel.', link: { label: 'Download', href: RELEASES } },
        { title: 'Install it', body: 'Circle isn’t notarized yet: if macOS says it “could not verify” Circle, choose Done, then System Settings → Privacy & Security → Open Anyway.' },
        { title: 'Let your agent in', cmd: MCP_MAC, body: 'Then choose “Allow Agent Control” in the command bar.' },
      ] },
      { label: 'Windows', match: 'windows', steps: [
        { title: 'Download for Windows', body: '.exe or .zip, Windows 10 or later (64-bit).', link: { label: 'Download', href: RELEASES } },
        { title: 'Press Ctrl+K', body: 'Spotlight opens any tab, site or page from your history.' },
      ] },
      { label: 'Linux', match: 'linux', steps: [
        { title: 'Download for Linux', body: '.deb or .tar.gz, x86_64 and arm64.', link: { label: 'Download', href: RELEASES } },
        { title: 'Press Ctrl+K', body: 'Spotlight opens any tab, site or page from your history.' },
      ] },
    ],
  },
  more: moreTools('circle'),
};

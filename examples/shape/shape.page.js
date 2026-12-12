import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/shape';
const HOME = 'https://dobrinov.github.io/shape/';

// The tour's board: "This week" as a kanban, "What's next" as a gantt chart in days from Oct 17.
const week = (pdf) => ({ kind: 'kanban', columns: [
  { title: 'To do', cards: ['Schema block · deyan', 'Linux window', ...(pdf ? [{ text: 'Export to PDF', tone: 'new' }] : [])] },
  { title: 'Doing', cards: [{ text: 'Landing page · claude', tone: 'accent' }] },
  { title: 'Done', cards: [{ text: 'To-do lists', tone: 'muted' }] },
] });

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.shape,
  name: 'Shape',
  icon: '../icons/shape.svg',
  accent: 'green',
  repo: REPO,
  footer: 'Shape · MIT licensed · free, with no paid tier',
  hero: {
    eyebrow: 'Think it · Plan it · Present it · Prompt it',
    title: 'From a messy idea to a plan everyone gets.',
    lede: 'Shape is one board for the whole project. Throw in what you know and the AI you already pay for sorts it into mindmaps, plans, timelines, screens and decisions. Then show it to every audience, present it as slides, or copy it as a prompt and let an LLM build it.',
    primary: { label: 'Get Shape', href: '#install' },
    facts: ['MIT licensed, no paid tier', 'No API key: runs on your Claude Code, Codex or Gemini CLI', 'Your board is a text file in your repo'],
    run: {
      title: 'Shape · Add what you know · ⌘K',
      prompt: 'Call with Ana: first outside user on Oct 24. She needs PDF export. Sam takes the Linux window.',
      steps: ['+ kanban This week: Export to PDF, in To do', '+ timeline: Oct 24, First outside user', '~ gantt: Linux window, owner sam'],
      done: '3 changes: 2 added, 1 moved. Keep or discard.',
    },
    screen: week(true),
  },
  how: {
    title: 'One board, from the first idea to the build.',
    steps: [
      { title: 'Add what you know', cmd: '⌘K', body: 'Paste meeting notes, a Slack thread or a screenshot. The AI you already pay for puts every fact where it belongs.' },
      { title: 'Prompt it', cmd: '⌘⇧C', body: 'The whole board, or the part you select, comes out as a clean Markdown spec for your coding agent.' },
      { title: 'Keep it in git', cmd: 'board.shape', body: 'One statement per line. It diffs and merges like code, so collaboration is commits and pull requests.' },
    ],
  },
  features: {
    title: 'You say it. It lands on the board.',
    lede: 'Each feature shows what you type or do, what the board shows, and what happened.',
    agent: 'Your AI',
    items: [
      {
        title: 'Talk to your board',
        body: 'Paste what you learned: meeting notes, a Slack thread, a screenshot. The AI you already pay for puts every fact where it belongs, and shows the change before you keep it.',
        ask: 'Call with Ana: first outside user on Oct 24. She needs PDF export. Sam takes the Linux window.', askMono: false,
        screen: { kind: 'list', rows: [
          { label: '+ This week', value: 'Export to PDF, in To do', meta: 'kanban', tone: 'new' },
          { label: '+ Timeline', value: 'Oct 24, First outside user', meta: 'timeline', tone: 'new' },
          { label: '~ What’s next', value: 'Linux window, owner sam', meta: 'gantt', tone: 'warn' },
          { label: 'Keep', value: '3 changes: 2 added, 1 moved', meta: 'or Discard', tone: 'on' },
        ] },
        did: 'Every fact in its place, shown as a change. Nothing changes until you keep it.',
      },
      {
        title: 'Mindmaps, and prompts as mindmaps',
        body: 'Type a map with Tab and Enter. Branch a task into context, steps and what done looks like, and it copies out as a spec for your coding agent.',
        ask: 'Tab · Add a migration test · Enter',
        screen: { kind: 'doc', title: 'Bring ../schema onto the board', lines: [
          { h: 'Why' },
          { li: 'Data models live in ../schema' },
          { h: 'Steps' },
          { li: 'Wrap schema-core' },
          { li: 'Draw it like ../schema' },
          { li: 'Add a migration test', tone: 'new' },
          { h: 'Done when' },
          { li: 'A schema diffs by column' },
        ] },
        didWho: 'Shape',
        did: 'A new branch under Steps. The whole map copies out as a spec for your coding agent.',
      },
      {
        title: 'Kanban, and gantt charts that forecast',
        body: 'Drag a card to move it. Gantt charts have durations, dependencies and milestones, and unfinished work pushes everything after it, with slips in red.',
        ask: 'Drag Schema block 4 days longer', askMono: false,
        screen: { kind: 'gantt', cols: 28, scale: ['Oct 17', 'Oct 24', 'Oct 31', 'Nov 7'], rows: [
          { label: 'To-do lists', bars: [{ from: 0, to: 2, tone: 'muted' }] },
          { label: 'Beta notes', bars: [{ from: 2, to: 3, tone: 'muted' }] },
          { label: 'Schema block', bars: [{ from: 3, to: 21, tone: 'warn', label: '2w · 40% · +4d' }] },
          { label: 'Linux window', bars: [{ from: 3, to: 10, label: '1w' }] },
          { label: 'npm package', bars: [{ from: 21, to: 24, tone: 'gone', label: '+4d' }] },
          { label: 'Shape 1.0', tone: 'gone', bars: [{ from: 24, diamond: true, tone: 'gone', label: 'Nov 10' }] },
        ] },
        didWho: 'Shape',
        did: 'Schema block runs 4 days over: the npm package and Shape 1.0 move with it, from Nov 6 to Nov 10.',
      },
      {
        title: 'Wireframes and flows, in minutes',
        body: 'Phone, tablet and web screens from about 40 components. Drag from a button to empty space and the next screen appears beside it, with the arrow for the flow.',
        ask: 'Drag from “Schema block” to empty space', askMono: false,
        screen: { kind: 'split', panes: [
          { kind: 'doc', label: 'Comments · phone', lines: [
            { tag: '!', text: '2 comments wait for you', tone: 'warn' },
            { li: 'Local server' },
            { li: 'Schema block → Thread', tone: 'accent' },
            { li: 'Landing page' },
          ] },
          { kind: 'doc', label: 'Thread · phone · new', lines: [
            { h: 'On “Schema block”' },
            { p: 'Deyan · Owner' },
            { p: 'Should schemas get their own perspective?' },
            { code: 'Reply' },
            { li: 'Resolve when sent' },
          ] },
        ] },
        didWho: 'Shape',
        did: 'The next screen, beside the first, and an arrow labelled “opens”. A screen is a few lines of text.',
      },
      {
        title: 'Decision records and risks',
        body: 'Context, decision and consequences, with a status, so “why did we do this?” has an answer. Risks by probability and impact, worst first: drag a dot to re-rate it.',
        ask: 'Drag risk 2 to a lower probability', askMono: false,
        screen: { kind: 'split', panes: [
          { kind: 'doc', label: 'Decision', lines: [
            { tag: 'accepted', text: 'Git is the database', tone: 'new' },
            { tag: 'Context', text: 'Boards should diff, review and merge like code.' },
            { tag: 'Decision', text: 'A board is one text file; collaboration is commits and pull requests.' },
          ] },
          { kind: 'doc', label: 'Risks to Shape', lines: [
            { tag: '1', text: 'AI CLIs change their flags', tone: 'gone' },
            { tag: '2', text: 'Scope creep, again', tone: 'warn' },
            { tag: '3', text: 'Big boards get slow' },
          ] },
        ] },
        didWho: 'Shape',
        did: 'Scope creep, re-rated: less likely now. The decision keeps its status and its why.',
      },
      {
        title: 'Ask the board',
        body: 'Ask “what blocks the launch?” and get the answer in a few words, drawn when a picture says it better, with each piece linked back to the blocks it comes from.',
        ask: 'What blocks the launch?', askMono: false,
        screen: { kind: 'chat', messages: [
          { from: 'agent', name: 'Claude Code', text: 'Shape 1.0 waits on the npm package, which waits on the Schema block, 40% done and 4 days behind.' },
          { from: 'agent', text: 'Schema block → npm package → Shape 1.0' },
          { from: 'agent', text: 'From: What’s next · This week · Risks to Shape' },
        ] },
        did: 'Answered in a picture, linked back to the plan.',
      },
      {
        title: 'Comments, then one click on Rethink',
        body: 'Comment on any box, arrow or spot, reply and resolve. After a week of comments, Rethink acts on the open ones, merges duplicates and brings the whole board up to date.',
        ask: 'Rethink',
        screen: { kind: 'chat', messages: [
          { from: 'other', name: 'deyan · on Schema block', text: 'Should schemas get their own perspective?' },
          { from: 'you', name: 'mia', text: 'Start in Delivery; see the decision in Roadmap.' },
          { from: 'agent', name: 'Rethink', text: '2 comments acted on, 1 duplicate merged. Keep or discard.' },
        ] },
        did: 'Acted on the open comments, merged a duplicate, and brought the board up to date.',
      },
      {
        title: 'One board, every audience',
        body: 'Open the board as Delivery, Product, Marketing, Business or Design. Delivery sees what ships now, with a traffic light and why. Or present it: the view glides across the board, so there is no deck to keep in sync.',
        ask: 'Full board ▾ · Delivery',
        screen: { kind: 'window', title: 'Now delivering: Shape 1.0', sidebar: ['Full board', { text: 'Delivery', tone: 'on' }, 'Product', 'Marketing', 'Business', 'Design'], body: { kind: 'stats', items: [
          { value: 'At risk', label: 'Shape 1.0', tone: 'warn' },
          { value: 'Nov 10', label: 'Forecast; due Nov 6' },
          { value: '+4 days', label: 'Schema block is behind', tone: 'gone' },
          { value: '2', label: 'High risks' },
        ] } },
        didWho: 'Shape',
        did: 'Worked out from the board: on plan or not, and why. Nothing to keep up to date.',
      },
      {
        title: 'Draw the spec. Let the AI build it.',
        body: 'Press ⌘⇧C and the board comes out as a clean Markdown spec: screens as their components, plans and dependencies, decisions, and open comments as questions to ask.',
        ask: '⌘⇧C',
        screen: { kind: 'doc', title: 'Copied as a prompt · Markdown · 1.2k tokens', lines: [
          { h: 'Screens' },
          { li: 'Comments (wireframe screen, mobile)' },
          { code: 'Comments.threads → Thread: opens' },
          { h: 'Plan' },
          { li: 'Schema block: 2w, after Beta notes, 40% done' },
          { li: 'Shape 1.0: milestone, after npm package' },
          { h: 'Decisions' },
          { li: 'Git is the database (accepted)' },
          { h: 'Open questions' },
          { li: 'On Schema block: Its own perspective?', tone: 'warn' },
        ] },
        didWho: 'Shape',
        did: 'Open comments became questions, not guesses. Ready for Claude, ChatGPT, Cursor or your coding agent.',
      },
    ],
  },
  facts: [
    { value: 'MIT', label: 'Free and open source, with no paid tier.' },
    { value: 'No API key', label: 'Runs on your Claude Code, Codex or Gemini CLI.' },
    { value: '.shape', label: 'A plain-text file that diffs and merges in git.' },
  ],
  install: {
    cta: 'Get Shape',
    title: 'Your next kick-off, on one board.',
    body: 'Try it in your browser with nothing to install, or get the app. No account, no server: your board is a text file in your repo.',
    links: [
      { label: 'Try it now, no sign-up', href: HOME + 'app/', icon: 'arrow' },
      { label: 'Explore a finished board', href: HOME + 'examples/' },
      { label: 'Source on GitHub', href: REPO, icon: 'github' },
    ],
    note: 'MIT licensed · no account · Mac, Windows and Linux',
    platforms: [
      { label: 'macOS', match: 'mac', steps: [
        { title: 'Install with Homebrew', cmd: 'brew install dobrinov/tap/shape' },
        { title: 'Or download the app', body: 'Download Shape.dmg and drag it to Applications.', link: { label: 'Download for Mac (.dmg)', href: REPO + '/releases/latest/download/Shape.dmg' } },
        { title: 'Open Shape', body: 'It starts a new board in its own window.' },
      ] },
      { label: 'Windows', match: 'windows', steps: [
        { title: 'In PowerShell', cmd: 'irm ' + HOME + 'install.ps1 | iex', body: 'It adds Shape to the Start menu.' },
        { title: 'Open Shape', body: 'It starts a new board in its own window.' },
      ] },
      { label: 'Linux', match: 'linux', steps: [
        { title: 'In a terminal', cmd: 'curl -fsSL ' + HOME + 'install.sh | sh', body: 'Run it again to upgrade.' },
        { title: 'Open Shape', body: 'It starts a new board in its own window.' },
      ] },
    ],
  },
  more: moreTools('shape'),
};

import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/wireframe';
const seats = (picked = [0, 1], taken = [4, 9, 15, 20, 26], blocked = [30, 31, 32, 33, 34, 35], extra = {}) =>
  Array.from({ length: 36 }, (_, i) => extra[i] || (picked.includes(i) ? 'on' : taken.includes(i) ? 'muted' : blocked.includes(i) ? 'blocked' : ''));

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.wireframe,
  name: 'Wireframe',
  icon: '../icons/wireframe.svg',
  accent: 'blue',
  repo: REPO,
  footer: 'Wireframe · MIT licensed · a plugin for Claude Code',
  hero: {
    eyebrow: 'A plugin for Claude Code',
    title: 'Don’t write the spec. Wireframe it.',
    lede: 'Type /sketch and one sentence. Claude builds a clickable LoFi prototype with test users you can sign in as. Your team comments on any element, and the agent changes the screen while they watch.',
    primary: { label: 'Install in Claude Code', href: '#install' },
    facts: ['MIT licensed', 'Mac, Linux and Windows', 'Prototypes are plain HTML files'],
    run: {
      title: 'Claude Code · ~/Wireframes',
      prompt: '/sketch a seat picker for an airline: book seats for a group, the exit row needs a safety check',
      steps: ['Planned 6 screens, the data and 6 test users', 'Wrote WIREFRAME.md: brief, rules, flows', 'Built the screens from 74 plain components'],
      done: 'Ready. Open the prototype and press U to switch user.',
    },
    screen: { kind: 'grid', title: 'Choose your seats', meta: 'Alex + Sam', cols: 6, cells: seats(), footer: ['2 seats · row 7', '€38.00'] },
  },
  how: {
    title: 'Three moves, and the idea is settled.',
    steps: [
      { title: 'Brief it', cmd: '/sketch <one sentence>', body: 'Claude plans the screens, the data and the test users, then builds them. If the brief is truly ambiguous, it asks one round of short questions.' },
      { title: 'Click and comment', cmd: 'U · C · T', body: 'Sign in as anyone, pin a comment on any element, and the agent changes the screen while you watch.' },
      { title: 'Hand it over', cmd: '/sketch spec', body: 'The rules and decisions are already in WIREFRAME.md. Export them as the spec, in the format your team uses.' },
    ],
  },
  features: {
    title: 'You say it. It happens on screen.',
    lede: 'Each feature shows what you type, what you get, and what Claude did.',
    agent: 'Claude',
    items: [
      {
        title: 'Working, not pictures',
        body: 'Pages link, forms save and the rules apply. Seat prices add up to a real total, and blocked seats stay blocked.',
        ask: 'Book row 7 for Alex and Sam.', askMono: false,
        screen: { kind: 'grid', title: 'Choose your seats', meta: 'Signed in as Alex', cols: 6, cells: seats(), footer: ['7A Alex · 7B Sam', '€38.00'] },
        did: 'Two seats held and the total adds up. The exit row (dashed) is blocked for now: remember that one.',
      },
      {
        title: 'The people who break it come included',
        body: 'Each prototype ships with a cast: someone with no trips, someone with every perk, one person per role and the edge cases. Each says why it exists.',
        ask: 'U',
        screen: { kind: 'list', rows: [
          { label: 'Alex', value: 'Books for a group. Tests hand-offs.', tone: 'on' },
          { label: 'Sam', value: 'Gets seats someone else booked.' },
          { label: 'Priya', value: 'No trips yet. Tests the empty states.' },
          { label: 'Jordan', value: 'Gold member: every perk at once.' },
          { label: 'Tomás', value: 'Joined in v3, when fare holds arrived.', tone: 'accent' },
        ] },
        did: 'Six test users, each with the reason it exists and what to test with it.',
      },
      {
        title: 'One world, many people',
        body: 'Users share the same data, so hand-offs really flow. Alex books seats for Sam; switch to Sam and the trip is already in his account.',
        ask: 'U · Sam',
        screen: { kind: 'window', url: 'localhost · My trips · signed in as Sam', body: { kind: 'list', rows: [
          { label: 'Lisbon', value: 'Fri 14 Mar · seat 7B', meta: 'Booked by Alex', tone: 'new' },
          { label: 'Porto', value: 'Sun 6 Apr · no seat yet', meta: 'Held 24h' },
        ] } },
        did: 'Same record, another person: the trip shows up marked “Booked by Alex”.',
      },
      {
        title: 'Point at the problem',
        body: 'Press C, click any element and say what you want. The comment carries the screen, the exact element and the user you were signed in as.',
        ask: 'C · click row 12 · “Alex wants the exit row. Allow it after a safety check.”',
        screen: { kind: 'grid', title: 'Choose your seats', meta: '1 comment', cols: 6, cells: seats([0, 1], [4, 9, 15, 20, 26], [], { 30: 'warn', 31: 'warn', 32: 'warn', 33: 'warn', 34: 'warn', 35: 'warn' }), footer: ['Row 12 · exit row', 'Send to coding agent ✓'] },
        did: 'Picked up by your /sketch session. No session open? A short background run does it.',
      },
      {
        title: 'Watch it get fixed',
        body: 'Each step streams onto the comment. The page reloads, the comment resolves, and you try the fix straight away.',
        ask: '(nothing: you watch)', askMono: false,
        screen: { kind: 'terminal', title: 'Comment #4 · row 12', lines: [
          { kind: 'agent', text: 'Reading seats.html and WIREFRAME.md' },
          { kind: 'agent', text: 'Exit row: pickable after a safety check' },
          { kind: 'ok', text: 'Added rule R-3 · exit row' },
          { kind: 'ok', text: 'Page reloaded · comment resolved' },
          { kind: 'dim', text: 'Handled by Claude Code · took 28s' },
        ] },
        did: 'Row 12 can now be picked, after a safety check. The rule is written down as R-3.',
      },
      {
        title: 'Every decision, kept',
        body: 'Each comment keeps its replies and the agent’s work log. Search them, filter them and jump to the spot on screen. Press T.',
        ask: 'T',
        screen: { kind: 'list', rows: [
          { label: '#4 Row 12', value: 'Allow the exit row after a safety check', meta: 'resolved', tone: 'new' },
          { label: '#3 Total', value: 'Show the price per passenger', meta: 'resolved', tone: 'new' },
          { label: '#2 My trips', value: 'Who booked this? Show it on the trip', meta: 'resolved', tone: 'new' },
          { label: '#5 Payment', value: 'Can Sam pay for his own seat?', meta: 'open', tone: 'warn' },
        ] },
        did: 'Every thread, with the agent’s reply and work log. Show jumps to the exact spot on screen.',
      },
      {
        title: 'Prototype inside what you already have',
        body: 'Building a feature for an existing product? Claude mocks the host site and loads the new part in an iframe, with a visible boundary and a log of every message between them.',
        ask: '/sketch seat picker inside our current booking site', askMono: true,
        screen: { kind: 'window', url: 'localhost · host: airline.example', sidebar: ['Flights', 'Trips', { text: 'Seats · new', tone: 'accent' }, 'Check-in'], body: { kind: 'terminal', lines: [
          { kind: 'dim', text: 'host → seats  {"booking":"LX42","pax":2}' },
          { kind: 'dim', text: 'seats → host  {"picked":["7A","7B"]}' },
          { kind: 'ok', text: 'host → seats  {"total":"€38.00"}' },
        ] } },
        did: 'The new feature inside the mocked site, and every message between the two, logged.',
      },
      {
        title: 'Then write the spec, your way',
        body: 'WIREFRAME.md keeps the brief, rules, flows, permissions, decisions and open questions, with ids that never change. Half the spec is already written.',
        ask: '/sketch spec',
        screen: { kind: 'doc', title: 'WIREFRAME.md', lines: [
          { h: 'Rules' },
          { tag: 'R-1', text: 'Seats are held for 24 hours.' },
          { tag: 'R-2', text: 'One booker can pick seats for the whole group.' },
          { tag: 'R-3', text: 'Exit row after a safety check.', tone: 'new' },
          { h: 'Open questions' },
          { li: 'Can Sam pay for his own seat?', tone: 'warn' },
        ] },
        did: 'wf export adds what every user sees on every screen. Then the spec comes out in your format.',
      },
    ],
  },
  contrast: {
    without: { label: 'A spec says', text: '“Users can select seats for all passengers in a booking. Exit-row seats require additional confirmation.” Eight people read it eight ways, and the gaps show up in code review.' },
    with: { label: 'A wireframe shows', text: 'Sign in as Alex, book row 7 for yourself and Sam, and watch the total add up. Switch to Sam and the trip is already there. Row 12 is blocked, so you pin a comment on it, and the agent fixes it.' },
  },
  facts: [
    { value: '74', label: 'Greyscale components, usable from the keyboard.' },
    { value: 'Plain HTML', label: 'Prototypes are files in a folder. No build, no database.' },
    { value: 'U · C · T · H', label: 'Switch user, comment, threads, hide the toolbar.' },
    { value: 'MIT', label: 'Free and open source.' },
  ],
  install: {
    cta: 'Install',
    title: 'Three lines in Claude Code.',
    body: 'No npm installs, build tools or databases. If your computer is missing anything, Claude explains it in one sentence and sets it up after you say yes.',
    links: [{ label: 'Source on GitHub', href: REPO, icon: 'github' }, { label: 'Browse the components', href: 'https://dobrinov.github.io/wireframe/library/' }],
    note: 'MIT licensed · Mac, Linux and Windows · a plugin for Claude Code',
    steps: [
      { title: 'Add the plugin source', cmd: '/plugin marketplace add dobrinov/wireframe' },
      { title: 'Install it', cmd: '/plugin install wireframe@dobrinov' },
      { title: 'Let Claude set up the rest', cmd: '/sketch setup' },
    ],
  },
  more: moreTools('wireframe'),
};

import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/roadmap';
const RELEASES = REPO + '/releases/latest';

// The chart runs Oct 1 2026 to Apr 1 2027 in half-months: 12 columns, so Dec 15 is 5.
const SCALE = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
// Phase kinds as the app draws them: done (grey), discovery (dashed), build, wait (an external review), beta
const P = {
  done: (label, from, to) => ({ label, from, to, tone: 'muted' }),
  discovery: (label, from, to) => ({ label, from, to, tone: 'muted' }),
  build: (label, from, to) => ({ label, from, to }),
  wait: (label, from, to) => ({ label, from, to, tone: 'accent' }),
  beta: (label, from, to) => ({ label, from, to, tone: 'new' }),
};
// A launch: dashed while it is a goal, solid once everyone has agreed the date.
const goal = (at, label) => ({ from: at, diamond: true, tone: 'muted', label });
const agreed = (at, label) => ({ from: at, diamond: true, label });
const chart = (rows, o = {}) => ({ kind: 'gantt', cols: 12, scale: SCALE, rows, ...o });
// Zoomed in: Oct 1 to Feb 1 in thirds of a month, so Dec 15 is 7.5.
const zoom = (rows, o = {}) => ({ kind: 'gantt', cols: 12, scale: ['Oct', 'Nov', 'Dec', 'Jan ’27'], rows, ...o });

const WALLETS = 'Wallet payments';

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.roadmap,
  name: 'Roadmap',
  icon: '../icons/roadmap.svg',
  accent: 'blue',
  repo: REPO,
  footer: 'Roadmap · Gantt chart software for Mac and Windows',
  hero: {
    eyebrow: 'Gantt chart software · Mac and Windows',
    title: 'Plan your team’s work on one Gantt chart.',
    lede: 'Lay out goals, projects and their phases on a timeline. Link what depends on what, and move dates by dragging a bar or telling Claude what changed. Then present it to stakeholders or export it in one click.',
    primary: { label: 'Download Roadmap', href: '#install' },
    facts: ['Mac and Windows', 'Plans are plain-text .roadmap files', 'Uses your own Claude account'],
    run: {
      title: 'Roadmap · Shopping roadmap',
      prompt: 'Apple Pay review needs two more weeks',
      steps: ['Apple Pay merchant review now ends Nov 27', 'Beta moves to Dec 14 – Jan 14', 'Flagged: Beta would end on launch day'],
      done: 'A preview on the chart. Nothing changes until you apply it.',
    },
    screen: chart([
      { label: WALLETS, bars: [P.wait('Review', 1.2, 3.74), { label: 'Beta', from: 4.9, to: 6.9, tone: 'warn' }, agreed(6.9, 'Jan 14')] },
      { label: 'Substitutions', bars: [P.build('Build', 4.44, 8.8), P.beta('Beta', 9, 11.2)] },
      { label: 'Family accounts', bars: [P.build('Build', 5, 9.7), P.beta('Beta', 10, 12)] },
      { label: 'Loyalty points', bars: [{ label: 'Blocked', from: 6.2, to: 10.8, tone: 'gone' }] },
      { label: 'Order tracking', bars: [P.wait('Licence', 4, 7.4), P.beta('Beta', 7.6, 9.3), agreed(10.5, 'Mar 8')] },
    ]),
  },
  how: {
    title: 'From one sentence to a plan you can present.',
    steps: [
      { title: 'Start a plan', cmd: 'New plan', body: 'Describe it in a sentence and Claude drafts it, or double-click any .roadmap file.' },
      { title: 'Say what changed', cmd: 'Drag a bar · or type it', body: 'Drag a bar to move only that bar, or tell Claude what changed and preview what would move before you apply it.' },
      { title: 'Show it', cmd: 'Present', body: 'Present it as slides with the right detail for whoever’s in the room, or export it as interactive HTML, SVG or PNG.' },
    ],
  },
  features: {
    title: 'Change the plan. See it on the chart.',
    lede: 'Each feature shows what you do, what the chart shows, and what Roadmap or Claude did.',
    agent: 'Roadmap',
    items: [
      {
        title: 'One line per initiative',
        body: 'Goals hold initiatives. Discovery, build, external waits, beta and launch share one row. Work that runs in parallel gets its own lane in the same row.',
        ask: 'Months',
        screen: chart([
          { label: WALLETS, bars: [P.done('Build', 0, 1.04), P.wait('Review', 1.2, 2.86), P.beta('Beta', 3.94, 6.48), goal(6.9, 'Jan 14')] },
          { label: '', bars: [P.done('Google', 1.2, 2.4)] },
          { label: 'Substitutions', bars: [P.discovery('Discovery', 0.3, 1.96), P.build('Design', 2.1, 4.26), P.build('Build', 4.44, 8.8), P.beta('Beta', 9, 11.2)] },
          { label: 'Family accounts', bars: [P.done('Design', 0.74, 3.3), P.build('Build', 5, 9.7), P.beta('Beta', 10, 12)] },
          { label: '', bars: [P.wait('Security', 8, 9.7)] },
        ]),
        did: 'Reviews, beta and launch on one row for the whole initiative. The Google Pay review runs in its own lane.',
      },
      {
        title: 'See what waits on what',
        body: 'Lines show dependencies. Beta can’t start until both payment reviews are done. If one runs late, everything after it is flagged.',
        ask: '(Apple’s review runs two weeks late)', askMono: false,
        screen: zoom([
          { label: 'Apple review', bars: [{ label: 'Apple review +14d', from: 1.8, to: 5.61, tone: 'warn' }] },
          { label: 'Google review', bars: [P.done('Google', 1.8, 3.6)] },
          { label: 'Beta', bars: [{ label: 'Beta · flagged', from: 5.91, to: 9.72, tone: 'warn' }, goal(10.35, 'Jan 14')] },
        ]),
        did: 'Apple is 14 days late, so Beta is flagged straight away.',
      },
      {
        title: 'Agreed dates and release freezes',
        body: 'A dashed diamond is a goal that can move; mark a date as agreed and it turns solid. Mark the days nothing ships, like a holiday code freeze: work carries on, but a launch inside it is flagged.',
        ask: 'Click Jan 14 · Agreed with stakeholders',
        screen: zoom([
          { label: WALLETS, bars: [P.beta('Beta', 5.91, 9.72), agreed(10.35, 'Jan 14 · agreed')] },
          { label: 'Substitutions', bars: [P.build('Build', 6.66, 12)] },
          { label: 'Family accounts', bars: [P.build('Build', 7.5, 12)] },
          { label: 'Order tracking', bars: [P.wait('Maps licence renewal', 6, 11.1)] },
        ], { freeze: [7.71, 9.42] }),
        did: 'Jan 14 is solid now, and Claude never moves an agreed date. The holiday freeze runs Dec 18 – Jan 4.',
      },
      {
        title: 'Drag a bar to change its dates',
        body: 'Drag a bar sideways and only that bar moves. Anything that now clashes is flagged, and you’re asked whether to log the change.',
        ask: 'Drag Substitutions · Beta two weeks later', askMono: false,
        screen: chart([
          { label: 'Discovery', bars: [P.discovery('Discovery', 0.3, 1.96)] },
          { label: 'Design', bars: [P.build('Design', 2.1, 4.26)] },
          { label: 'Build', bars: [P.build('Build', 4.44, 8.8)] },
          { label: 'Beta', bars: [P.beta('Beta · Mar 1', 10, 12)] },
        ]),
        did: 'Only Beta moved. Logged: Substitutions · Beta: Feb 15 → Mar 1.',
      },
      {
        title: 'Or just say what changed',
        body: 'Type it the way you’d say it in Slack. Claude shows what would move on the chart. Nothing changes until you apply it.',
        ask: 'Apple Pay review needs two more weeks', askMono: false,
        screen: zoom([
          { label: 'Apple review', bars: [{ label: 'Review · ends Nov 27', from: 1.8, to: 5.61, tone: 'accent' }] },
          { label: 'Google review', bars: [P.done('Google', 1.8, 3.6)] },
          { label: 'Beta', bars: [{ label: 'Beta to Jan 14', from: 7.35, to: 10.35, tone: 'warn' }, agreed(10.35, 'Jan 14')] },
        ]),
        didWho: 'Claude',
        did: '2 phases would move. Beta would end on launch day, and your rule needs 2 weeks before launch.',
      },
      {
        title: 'Problems find you',
        body: 'Late blockers, clashing dependencies and broken rules are flagged. Claude suggests ways out, and each one is previewed on the chart before you apply it.',
        ask: '4 to look at',
        screen: { kind: 'list', rows: [
          { label: 'Beta ends on launch day', value: 'The rule needs 2 weeks of buffer before Jan 14.', tone: 'gone' },
          { label: 'Loyalty points is blocked', value: 'Finance hasn’t agreed how points are accounted for.', tone: 'warn' },
          { label: 'Shorten Beta', value: 'Dec 14 – Dec 31. Keeps the Jan 14 launch. Two weeks less testing.', meta: 'Apply option', tone: 'accent' },
          { label: 'Move the launch', value: 'To Jan 28. Not possible: Jan 14 is agreed with stakeholders.', tone: 'muted' },
        ] },
        didWho: 'Claude',
        did: 'Beta shortened to Dec 14 – Dec 31. The launch stays on Jan 14.',
      },
      {
        title: 'The right detail for whoever’s looking',
        body: 'Weeks for the team, Months for R&D, High level for leadership: what shipped, what’s coming soon and what’s later, with risks. External is the same for customers, with nothing internal. Present it as slides, or export it as HTML, SVG or PNG.',
        ask: 'Present · Leadership · Looking ahead 6 months',
        screen: { kind: 'window', title: 'Example Inc. · Shopping roadmap · Nov 27, 2026', body: { kind: 'stats', items: [
          { value: '2', label: 'shipped in the last 3 months' },
          { value: '3', label: 'visions' },
          { value: '4', label: 'key dates in the next 6 months' },
          { value: '2', label: 'risks', tone: 'gone' },
        ] } },
        did: 'Slides with your logo and colours, at the detail leadership needs.',
      },
      {
        title: 'Your plan is a text file',
        body: 'Every bar is one line in shop.roadmap. Edit it in the app, a text editor, a git pull or Claude Code. Each change is a revision you can revert to, with who and why.',
        ask: 'Click line 10',
        screen: { kind: 'split', panes: [
          { kind: 'doc', label: 'shop.roadmap', lines: [
            { code: 'plan "Shopping roadmap"' },
            { code: 'rule buffer 2w before launch' },
            { code: '## Apple Pay and Google Pay' },
            { tag: 'wait', text: 'Oct 19 .. Nov 13 apple-review' },
            { tag: 'beta', text: 'Nov 30 .. Jan 8 after apple-review', tone: 'accent' },
            { tag: 'launch', text: 'Jan 14 fixed' },
          ] },
          { kind: 'list', label: 'Revisions', rows: [
            { label: 'Shortened Beta', value: 'You, with Claude', meta: 'just now', tone: 'new' },
            { label: 'Moved Beta', value: 'You · logged', meta: 'Revert to here' },
            { label: 'Jan 14 agreed', value: 'Maya Chen', meta: 'yesterday' },
          ] },
        ] },
        did: 'Found the bar for that line. The date log is ready to copy for stakeholders as text or a picture.',
      },
      {
        title: 'Roll every team into one roadmap',
        body: 'A company view combines several team plans into one high-level chart. Links between teams are checked, so a slip in Platform shows up in Shopping straight away.',
        ask: 'Drag Shared identity three weeks later', askMono: false,
        screen: chart([
          { label: 'Shopping', bars: [{ label: 'Apple and Google Pay', from: 0, to: 6 }, agreed(6.9, 'Jan 14')] },
          { label: '', bars: [{ label: 'Substitutions · flagged', from: 0.3, to: 11.2, tone: 'gone' }] },
          { label: 'Platform', bars: [{ label: 'Shared identity · to Jan 1', from: 0, to: 6.12, tone: 'warn' }] },
          { label: 'Delivery', bars: [{ label: 'Route batching', from: 9.4, to: 12, tone: 'accent' }] },
          { label: 'Data and pricing', bars: [{ label: 'Demand forecast', from: 3.94, to: 8.28, tone: 'new' }] },
        ]),
        did: 'Shared identity slips 3 weeks, so Substitutions is flagged in Shopping. 1 link broken.',
      },
    ],
  },
  facts: [
    { value: 'Mac and Windows', label: 'A desktop app with a normal installer.' },
    { value: '.roadmap', label: 'Plans are plain-text files you can keep in git.' },
    { value: 'Claude Code', label: 'Drafts and updates plans with your own Claude account.' },
  ],
  install: {
    cta: 'Download',
    title: 'Your next plan is two clicks away.',
    body: 'A normal installer for Mac and Windows. No terminal, no setup.',
    links: [{ label: 'Source on GitHub', href: REPO, icon: 'github' }, { label: 'More tools', href: '../' }],
    note: 'Plans are ordinary files. Keep them in a shared drive or a git repository and everyone sees the same thing.',
    platforms: [
      { label: 'Mac', match: 'mac', steps: [
        { title: 'Download Roadmap', body: 'The .dmg for Mac, from the latest release.', link: { label: 'Download for Mac', href: RELEASES } },
        { title: 'Open the installer', body: 'Drag Roadmap to Applications. It isn’t signed yet: open it once, then choose Open Anyway in System Settings › Privacy & Security.' },
        { title: 'Start a plan', body: 'Choose New plan and describe it in a sentence, or double-click any .roadmap file.' },
        { title: 'Turn on Claude', body: 'Install Claude Code and sign in with your Claude account. Roadmap uses it to draft and update your plans.' },
      ] },
      { label: 'Windows', match: 'windows', steps: [
        { title: 'Download Roadmap', body: 'The .exe for Windows, from the latest release.', link: { label: 'Download for Windows', href: RELEASES } },
        { title: 'Run the installer', body: 'Run the .exe. It isn’t signed yet: choose More info › Run anyway.' },
        { title: 'Start a plan', body: 'Choose New plan and describe it in a sentence, or double-click any .roadmap file.' },
        { title: 'Turn on Claude', body: 'Install Claude Code and sign in with your Claude account. Roadmap uses it to draft and update your plans.' },
      ] },
    ],
  },
  more: moreTools('roadmap'),
};

import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/jsonme';
const HOME = 'https://dobrinov.github.io/jsonme/';
const CV = 'johndoe.github.io/cv';
const HEADLINE = 'I move money-critical systems off legacy code without anyone noticing.';

// The career line, 2010 to 2028: twelve columns of a year and a half, labelled every three years.
const y = (year) => (year - 2010) / 1.5;

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.jsonme,
  name: '{me}',
  icon: '../icons/jsonme.svg',
  accent: 'green',
  repo: REPO + '/tree/main/me',
  footer: '{me} · free and open source · a CV and blog in your own repo',
  hero: {
    eyebrow: 'Free and open source · CV and blog for software developers',
    title: 'Your CV, in your own repo.',
    lede: '{me} turns a me.json file and a folder of Markdown posts into a CV and blog, published by a GitHub Action. No server, no account, nothing to pay. Built to show what an AI can’t write for you.',
    primary: { label: 'Get started', href: '#install' },
    secondary: { label: 'Write your CV', href: HOME + 'write/', icon: 'arrow' },
    facts: ['No server, no account', 'Published by a GitHub Action', 'Readable by people and by AI'],
    run: {
      title: 'zsh · ~/cv',
      mark: '$',
      prompt: 'git commit -am "New role" && git push',
      steps: ['main → github.com/johndoe/cv', 'Action “Publish CV” · dobrinov/jsonme/me/action@v1', 'Built index.html · cv.md · llms.txt · me.json · blog/ · feed.xml'],
      done: 'Live at https://johndoe.github.io/cv/',
    },
    screen: { kind: 'window', url: CV, body: { kind: 'doc', lines: [
      { p: 'John Doe · Staff engineer at Northwind Payments' },
      { h: HEADLINE },
      { tag: '14 yrs', text: 'shipping software, since 2012.' },
      { tag: '2.3M', text: 'card payments a day on the platform my group runs.' },
    ] } },
  },
  how: {
    title: 'Write it, check it, push it.',
    steps: [
      { title: 'Write it with your AI', cmd: 'LinkedIn PDF → me.json', body: 'Give your AI the prompt from the write page and your LinkedIn PDF. It asks you for the proof and numbers it can’t know.' },
      { title: 'Check it', cmd: 'dobrinov.github.io/jsonme/write', body: 'Paste the result. The write page checks the file, says what would make it stronger and shows your CV before you publish.' },
      { title: 'Push it', cmd: 'git push', body: 'A GitHub Action builds the site on every push and publishes it with GitHub Pages.' },
    ],
  },
  features: {
    title: 'What you write, and what readers see.',
    lede: 'Each feature shows a line of your me.json, the CV it becomes, and what {me} did with it.',
    agent: '{me}',
    items: [
      {
        title: 'Overview first',
        body: 'A headline, four facts and a career line fit on one screen. Readers drill down into roles, stories and products only if they want to.',
        ask: '"headline": "' + HEADLINE + '"',
        screen: { kind: 'window', url: CV, body: { kind: 'doc', lines: [
          { p: 'John Doe · Staff engineer at Northwind Payments · Amsterdam, Netherlands' },
          { h: HEADLINE },
          { tag: '14 yrs', text: 'shipping software, since 2012. 10 of them before AI coding tools.' },
          { tag: '2.3M', text: 'card payments a day on the platform my group runs.' },
          { tag: 'Team of 11', text: 'the platform group I lead, across three teams.' },
          { tag: '0', text: 'failed authorizations in the cutover off the monolith.' },
        ] } },
        did: 'One sentence about what you do, shown large, and four facts with numbers.',
      },
      {
        title: 'Proof over keywords',
        body: 'Every area of expertise needs one line of proof. Engineering built before AI tools sits next to how you work with AI now: what you hand to it, what you keep, and how you check it.',
        ask: '"proof": "Moved card authorization off a 9-year-old monolith with zero downtime"',
        screen: { kind: 'doc', title: CV + ' · Expertise', lines: [
          { h: 'Engineering · 14 years, 10 of them before AI tools' },
          { li: 'Strangling legacy systems: moved card authorization off a 9-year-old monolith with zero downtime' },
          { li: 'Latency and reliability: authorization p99 from 900ms to 120ms' },
          { h: 'AI-native · since 2023' },
          { li: 'Migrations with coding agents: 1,400 tests to a new framework in 3 weeks with Claude Code', tone: 'new' },
          { tag: 'Hands to AI', text: 'Mechanical rewrites, test scaffolding, first drafts of migration scripts' },
          { tag: 'Keeps', text: 'The migration plan, money-moving code paths, anything touching card data' },
          { tag: 'Checks it by', text: 'Coverage diff per batch · Code review · Shadow traffic in staging', tone: 'accent' },
        ] },
        did: 'Not a keyword: one line a reader can check, and what you delegate, what you own and how you verify it.',
      },
      {
        title: 'A career line that tells the story',
        body: 'One row per employer, product and school. Several roles at one employer show as a growth path, side products count, and work built or revived with AI is marked.',
        ask: '"work": [{ "name": "Northwind Payments", "position": "Staff engineer", "startDate": "2023-04" }]',
        screen: { kind: 'window', title: '14 years shipping software · 3 employers · 5 own products', body: {
          kind: 'gantt', cols: 12,
          scale: ['2010', '', '2016', '', '2022', ''],
          rows: [
            { label: 'Fabrikam', bars: [{ from: y(2012.5), to: y(2015.6), label: 'Junior' }] },
            { label: 'Contoso Retail', bars: [{ from: y(2015.7), to: y(2019.2), label: 'Engineer' }] },
            { label: 'Northwind', bars: [
              { from: y(2019.25), to: y(2020.62), label: 'SE' },
              { from: y(2020.67), to: y(2023.2), label: 'Senior' },
              { from: y(2023.25), to: y(2026.92), label: 'Staff', tone: 'accent' },
            ] },
            { label: 'Ledgerline', bars: [
              { from: y(2017.2), to: y(2018.4) },
              { from: y(2018.4), to: y(2025.6), label: 'Paused', tone: 'muted' },
              { from: y(2025.6), to: y(2026.92), tone: 'new' },
              { from: y(2025.6), diamond: true, label: 'Revived with AI' },
            ] },
            { label: 'Quayside', bars: [{ from: y(2026.1), to: y(2026.92), tone: 'new' }, { from: y(2026.1), diamond: true, label: 'Vibe-coded' }] },
            { label: 'TU Delft', bars: [{ from: y(2010.7), to: y(2012.5), label: 'MSc' }] },
          ],
        } },
        did: 'Three roles at Northwind read as a growth path, and Ledgerline shows it was built by hand in 2017, paused, then revived with AI in 2025.',
      },
      {
        title: 'How you use LLMs, found in your own prompts',
        body: 'Your own agent reads the prompts you actually wrote and names your habits, one row per goal. Your prompts never leave your machine, and you choose what goes on the CV.',
        ask: 'Read my prompts to Claude Code and name my habits, one row per goal.', askMono: false,
        screen: { kind: 'window', title: 'How I use LLMs · 1,180 prompts to Claude Code, Aug–Oct 2026', body: { kind: 'list', rows: [
          { label: 'Planning', value: 'Plan before code' },
          { label: 'Building', value: 'Batch and prove · Fence the money paths', meta: '9% of prompts', tone: 'accent' },
          { label: 'Reviewing', value: 'Argue with me · Review like a senior' },
          { label: 'Debugging', value: 'Reproduce first · Read the stack trace with me' },
          { label: 'A gap it found', value: 'I rarely ask the agent to write the tests first; those sessions take about twice as many turns.', tone: 'warn' },
        ] } },
        did: 'Found, not claimed: “Batch and prove” comes with a real prompt as the evidence and what it achieves.',
      },
      {
        title: 'Three stories, with proof',
        body: 'Three signature stories carry the problem, what you did and the outcome, with links to the evidence. They are what readers remember.',
        ask: '"highlights": [{ "title": "Card authorization off the monolith", "problem": "…", "did": "…", "outcome": "…" }]',
        screen: { kind: 'doc', title: 'Northwind Payments · Senior engineer · Go, Kafka, PostgreSQL', lines: [
          { h: 'Card authorization off the monolith, with zero downtime' },
          { tag: 'Problem', text: 'Card authorization lived in a 9-year-old Rails monolith. p99 was 900ms and every deploy was a risk.' },
          { tag: 'What I did', text: 'A strangler plan: a Go service fed by shadow traffic, compared response by response for six weeks, then 1% of merchants at a time.' },
          { tag: 'Outcome', text: 'p99 from 900ms to 120ms. No authorization failed during the cutover.', tone: 'new' },
          { li: '↗ Engineering blog post' },
          { li: '↗ Conference talk' },
        ] },
        did: 'Problem, what you did, the outcome, and links a reader can check.',
      },
      {
        title: 'Readable by people and by AI',
        body: 'Recruiters paste CVs into an AI anyway. {me} publishes a version made for that next to the page for people, and a button that hands a reader’s AI the right prompt.',
        ask: 'Ask your AI about me', askWho: 'Reader',
        screen: { kind: 'window', url: CV, body: { kind: 'list', rows: [
          { label: 'Copy a prompt for your AI', value: 'Paste it into ChatGPT, Claude or Gemini', tone: 'accent' },
          { label: 'cv.md', value: 'The whole CV as Markdown, for an AI to read' },
          { label: 'llms.txt', value: 'Tells AI agents where everything is' },
          { label: 'me.json', value: 'The source data, with a JSON Schema' },
        ] } },
        did: 'Prompt copied. cv.md and llms.txt are published next to the page.',
      },
      {
        title: 'Write it with the AI you already use',
        body: 'Give your AI our prompt and your LinkedIn PDF. It asks you for the proof and numbers it can’t know. Paste the result to check it and see your CV before you publish.',
        ask: 'Paste the me.json your AI wrote from my LinkedIn PDF.', askMono: false,
        screen: { kind: 'window', url: 'dobrinov.github.io/jsonme/write', body: { kind: 'doc', lines: [
          { code: '{\n  "basics": { "name": "John Doe", "label": "Staff engineer at Northwind Payments" },\n  "headline": "I move money-critical systems off legacy code…",\n  "highlights": [{ "title": "Card authorization off the monolith", … }]\n}' },
          { tag: '✓', text: 'Valid me.json. Your CV is ready to publish.', tone: 'new' },
          { tag: '!', text: 'highlights[0] has no evidence link. A link to a PR, post, talk or live product makes the story credible.', tone: 'warn' },
        ] } },
        did: 'Checked, with what would make it stronger, and a preview of your CV. Nothing you paste leaves your browser.',
      },
      {
        title: 'Push, and it’s live',
        body: 'Your CV is a file in your own repo. A GitHub Action builds it on every push and publishes it with GitHub Pages: no server, no account, nothing to pay.',
        ask: 'git commit -am "New role" && git push',
        screen: { kind: 'terminal', title: 'zsh · ~/cv', lines: [
          { kind: 'cmd', text: 'git commit -am "New role" && git push' },
          { kind: 'ok', text: 'main → github.com/johndoe/cv' },
          { kind: 'dim', text: 'Action “Publish CV” · dobrinov/jsonme/me/action@v1' },
          { kind: 'dim', text: 'Built index.html · cv.md · llms.txt · me.json · blog/ · feed.xml' },
          { kind: 'ok', text: 'Live at https://johndoe.github.io/cv/' },
        ] },
        did: 'The CV, a blog and versions for AI, at your-name.github.io, from your own repo.',
      },
    ],
  },
  facts: [
    { value: 'No server', label: 'A GitHub Action or GitLab CI builds static pages. No account, nothing to pay.' },
    { value: '6 outputs', label: 'The CV, cv.md and llms.txt for AI, me.json, your blog and an RSS feed.' },
    { value: 'JSON Resume', label: 'Plus a few fields for proof and AI. Only your name is required.' },
  ],
  install: {
    cta: 'Get started',
    title: 'Your CV, live in about ten minutes.',
    body: 'You need a GitHub account. Your AI writes me.json from your LinkedIn PDF, the write page checks it and previews it, and a push publishes it to your-name.github.io.',
    links: [
      { label: 'Write your CV with AI', href: HOME + 'write/', icon: 'arrow' },
      { label: 'See an example CV', href: HOME + 'example/' },
      { label: 'GitHub', href: REPO + '/tree/main/me', icon: 'github' },
    ],
    note: 'On GitLab, the template’s .gitlab-ci.yml publishes to GitLab Pages instead.',
    steps: [
      { title: 'Copy the template', cmd: 'git clone https://github.com/dobrinov/jsonme', body: 'Copy me/template into a new folder: a starter me.json, a sample post and the publish workflow.', link: { label: 'The template', href: REPO + '/tree/main/me/template' } },
      { title: 'Write your me.json', body: 'With the prompt on the write page, or by hand: your editor autocompletes it from the schema.', link: { label: 'The format', href: REPO + '/tree/main/me#format' } },
      { title: 'Push it to GitHub', cmd: 'gh repo create my-cv --public --source . --push', body: 'The workflow builds the site and turns on GitHub Pages.' },
    ],
  },
  more: moreTools('jsonme'),
};

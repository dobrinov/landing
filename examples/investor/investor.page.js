import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/investor';
const APP = 'https://dobrinov.github.io/investor/app/';
const RELEASES = REPO + '/releases/latest';

// The app's sidebar, with one item lit.
const nav = (on) => ['Overview', 'Plan a trade', 'Goals', 'Projections', 'Tax & reporting', 'Your CFO', 'Import statements']
  .map((t) => (t === on ? { text: t, tone: 'on' } : t));
const app = (on, body) => ({ kind: 'window', dark: true, title: 'Investor · household.invest', sidebar: nav(on), body });

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.investor,
  name: 'Investor',
  icon: '../icons/investor.svg',
  accent: 'green',
  repo: REPO,
  footer: 'Investor · Apache 2.0 licensed · Not financial or tax advice.',
  hero: {
    eyebrow: 'Free and open source · Windows, macOS, Linux and the browser',
    title: 'Plan, track and rehearse your investing decisions.',
    lede: 'Your portfolio, goals and taxes in one encrypted file on your computer. No account, no server, no tracking.',
    primary: { label: 'Open the app', href: APP, icon: 'arrow' },
    facts: ['Free and open source', 'One encrypted file', 'Not financial or tax advice'],
    run: {
      title: 'Investor · Assistant · Claude, your own key',
      prompt: 'I bought 20 more VWCE at 131.40 today, €1.25 in fees. Can you record it?',
      steps: ['Read your holdings: 45 VWCE at IBKR', 'Asked: Buy 20 VWCE · €131.40 · fee €1.25', 'You pressed Approve'],
      done: 'Recorded. VWCE is now 65 units, €8,541.',
    },
    screen: { kind: 'list', rows: [
      { label: 'VWCE', value: 'Vanguard FTSE All-World', meta: '65 · €8,541', tone: 'new' },
      { label: 'BTC', value: 'Bitcoin', meta: '0.05 · €4,420' },
      { label: 'EUNL', value: 'iShares Core MSCI World', meta: '30 · €3,138' },
    ] },
  },
  how: {
    title: 'One file, and your whole picture in it.',
    steps: [
      { title: 'Create your file', body: 'Pick a password. It never leaves your computer, and nobody can reset it for you.' },
      { title: 'Import a statement', body: 'From IBKR or Revolut. Every trade, dividend, fee and tax becomes a balanced journal entry. Or try the example portfolio first.' },
      { title: 'Rehearse, then decide', body: 'See what a buy or sale does to your holdings, your cash, your goals and your next 20 years before you record it.' },
    ],
  },
  features: {
    title: 'Your money, worked out on your own computer.',
    lede: 'Each feature shows what you do, what you see and what Investor did. The figures are from a made-up portfolio.',
    agent: 'Investor',
    items: [
      {
        title: 'Everything in one encrypted file',
        body: 'Your books, goals and plans live in one .invest file you keep. It is encrypted on your computer: no account, no database, no tracking.',
        ask: 'Unlock household.invest with your password', askMono: false,
        screen: { kind: 'list', rows: [
          { label: 'household.invest', value: '214 KB · on this computer', meta: 'encrypted', tone: 'on' },
          { label: 'No account', value: 'Nobody to sign up with. We don’t know who you are.' },
          { label: 'No database', value: 'This website stores nothing. There is no server copy of your data.' },
          { label: 'No tracking', value: 'No analytics, no cookies, no ads.' },
        ] },
        did: 'Decrypted it in your browser with AES-256-GCM. The key comes from your password with Argon2id and is never stored.',
      },
      {
        title: 'Import your broker statements',
        body: 'Drop in statements from IBKR and Revolut. Every trade, dividend, fee and tax becomes a balanced journal entry, read in your browser.',
        ask: 'Drop ibkr-2026.csv and revolut-trading.csv, then Import all', askMono: false,
        screen: app('Import statements', { kind: 'list', rows: [
          { label: 'ibkr-2026.csv', value: 'IBKR Flex query', meta: '148 entries added', tone: 'new' },
          { label: 'revolut-trading.csv', value: 'Revolut trading account', meta: '37 entries added', tone: 'new' },
        ] }),
        did: 'Recognised each broker’s format by itself. Rows a config does not recognise are listed, never dropped. Nothing was uploaded.',
      },
      {
        title: 'Your whole picture',
        body: 'Stocks and funds, bank accounts, gold and silver, crypto and private stakes, in five currencies, on one page.',
        ask: 'Overview', askMono: false,
        screen: app('Overview', { kind: 'stats', items: [
          { value: '€57,200', label: 'Net worth', tone: 'accent' },
          { value: '€28,663', label: 'Stocks & funds' },
          { value: '€19,420', label: 'Cash & banks' },
          { value: '€6,040', label: 'Gold & silver' },
          { value: '€3,077', label: 'Private' },
          { value: '€6,312', label: 'Unrealised gain, on €22,351 paid' },
        ] }),
        did: 'Everything you own, split by kind. Each holding shows what you paid, what it is worth and what it earned.',
      },
      {
        title: 'Rehearse before you trade',
        body: 'See what a buy or sale does to your holdings, your cash, your goals and your next 20 years before you record it.',
        ask: 'Buy · VWCE · 20 units at €131.40 · commission €1.25', askMono: false,
        screen: app('Plan a trade', { kind: 'doc', title: 'Buy 20 VWCE · total €2,629.25', lines: [
          { tag: 'VWCE', text: '€5,913 → €8,541', tone: 'new' },
          { tag: 'Cash', text: '€19,420 → €16,791, still above your emergency fund of €15,000' },
          { tag: '20 yrs', text: 'Middle outcome €271,278 without this trade, €273,867 with it (+€2,589)', tone: 'accent' },
        ] }),
        did: 'Worked out every effect. Nothing is recorded until you press Record trade.',
      },
      {
        title: 'Goals that check themselves',
        body: 'An emergency fund, a house deposit, retirement. Each goal is checked against your books every time they change, with its chance of being reached.',
        ask: 'House deposit: put in €550 a month', askMono: false,
        screen: app('Goals', { kind: 'list', rows: [
          { label: 'Emergency fund', value: '100% of €15,000', meta: 'On track' },
          { label: 'House deposit', value: '38% of €40,000 · €550 a month', meta: '78% · On track', tone: 'new' },
          { label: 'Retire at 60', value: '21% of €310,000 · €400 a month', meta: '81% · On track' },
        ] }),
        did: 'Ran 2,000 simulated futures again: the house deposit went from a 64% chance to 78%.',
      },
      {
        title: 'Twenty years ahead, with the range',
        body: 'A range of outcomes, not one hopeful line. In today’s money, after inflation and fund costs. Try weaker or stronger markets.',
        ask: 'Markets: Strong markets', askMono: false,
        screen: app('Projections', { kind: 'stats', items: [
          { value: '€352,910', label: 'Middle outcome in 2046', tone: 'accent' },
          { value: '€241,300', label: 'Bad case in 2046' },
          { value: '€512,780', label: 'Good case in 2046' },
          { value: '€271,278', label: 'Middle outcome, average markets' },
          { value: '€192,000', label: 'New money put in' },
          { value: '20', label: 'Years ahead' },
        ] }),
        did: 'Strong markets: 5% a year above inflation, and the whole range moves up. Plan on the average; hope for this.',
      },
      {
        title: 'Taxes by country',
        body: 'What to declare, sale by sale, under the rules of 13 countries: which sales are taxable, which are exempt, and the estimated tax.',
        ask: 'Tax year 2026 · Country: Bulgaria, then Germany', askMono: false,
        screen: { kind: 'split', panes: [
          { kind: 'doc', label: 'Bulgaria · NRA', lines: [
            { tag: 'AAPL', text: '€239.00 gain · Taxable' },
            { tag: 'VWCE', text: '€300.00 gain · Exempt, EU market', tone: 'new' },
            { tag: 'Tax', text: '€23.90 · 10% flat · Appendix 5' },
          ] },
          { kind: 'doc', label: 'Germany · Finanzamt', lines: [
            { tag: 'AAPL', text: '€239.00 gain · Taxable' },
            { tag: 'VWCE', text: '€300.00 gain · Taxable', tone: 'warn' },
            { tag: 'Tax', text: '€0.00 · under the €1,000 saver’s allowance', tone: 'new' },
          ] },
        ] },
        did: 'Same sales, two sets of rules. These are draft rules, not tax advice: confirm the figures before you file.',
      },
      {
        title: 'A finance chief for your household',
        body: 'It reads your whole picture and tells you what to do first, and why. The app does the maths; a model on your own computer explains it.',
        ask: 'Your CFO', askMono: false,
        screen: app('Your CFO', { kind: 'doc', title: 'Briefing · December 2026', lines: [
          { p: 'You are in good shape, but the car loan costs more than your investments earn.' },
          { tag: 'Now', text: 'Pay down the car loan. It costs 6.9% a year: paying it off is a sure 6.9% return.', tone: 'warn' },
          { tag: 'Soon', text: 'Invest the cash above your emergency fund.' },
          { tag: 'Later', text: 'Raise the house deposit by €120 a month.' },
        ] }),
        did: 'Read your net worth, debts, cash, plan, costs, tax and goals, and put them in order with your own numbers.',
      },
      {
        title: 'Talk to your portfolio, with the AI you choose',
        body: 'A model on your own computer, or Claude, ChatGPT and others with your own key. From Claude Code, Cursor or VS Code too, over MCP.',
        ask: 'I bought 20 more VWCE at 131.40 today, €1.25 in fees. Can you record it?', askMono: false,
        screen: { kind: 'chat', messages: [
          { from: 'you', text: 'I bought 20 more VWCE at 131.40 today, €1.25 in fees. Can you record it?' },
          { from: 'agent', name: 'Record a trade', text: 'Buy 20 VWCE at IBKR · €131.40 · fee €1.25. Approve or Decline?' },
          { from: 'you', text: 'Approve' },
          { from: 'agent', name: 'Assistant', text: 'Recorded. VWCE is now 65 units, €8,541. Your cash stays above the emergency fund.' },
        ] },
        did: 'Nothing changed until you approved it. Investor works fully without an AI.',
      },
    ],
  },
  facts: [
    { value: 'One .invest file', label: 'Encrypted with AES-256-GCM. You keep it; no server ever sees it.' },
    { value: '4 platforms', label: 'macOS (signed by Apple), Windows, Linux, and the browser, offline too.' },
    { value: '13 countries', label: 'Draft tax rules, sale by sale. Not tax advice.' },
    { value: '12 languages', label: 'Free and open source under the Apache 2.0 licence.' },
  ],
  install: {
    cta: 'Get Investor',
    title: 'On your computer, or in the browser.',
    body: 'Open it in the browser with nothing to install, or download the desktop app. It updates itself when a new version is out.',
    links: [
      { label: 'Open the app', href: APP, icon: 'arrow' },
      { label: 'Try the example', href: APP + '#example' },
      { label: 'Source on GitHub', href: REPO, icon: 'github' },
    ],
    note: 'Apache 2.0 licensed · Not financial or tax advice.',
    platforms: [
      { label: 'Browser', steps: [
        { title: 'Open the app', body: 'Nothing to install. It works offline too.', link: { label: 'Open the app', href: APP } },
        { title: 'Create your file', body: 'Pick a password. It never leaves your computer, and nobody can reset it for you.' },
        { title: 'Import a statement', body: 'From IBKR or Revolut. Or try the example portfolio first.' },
      ] },
      { label: 'macOS', match: 'mac', steps: [
        { title: 'Download Investor', body: 'Signed by Apple.', link: { label: 'Download', href: RELEASES } },
        { title: 'Create your file', body: 'Pick a password. It never leaves your computer, and nobody can reset it for you.' },
        { title: 'Import a statement', body: 'From IBKR or Revolut. Or try the example portfolio first.' },
      ] },
      { label: 'Windows', match: 'windows', steps: [
        { title: 'Download Investor', body: 'The first start asks: choose More info, then Run anyway.', link: { label: 'Download', href: RELEASES } },
        { title: 'Create your file', body: 'Pick a password. It never leaves your computer, and nobody can reset it for you.' },
        { title: 'Import a statement', body: 'From IBKR or Revolut. Or try the example portfolio first.' },
      ] },
      { label: 'Linux', match: 'linux', steps: [
        { title: 'Download Investor', link: { label: 'Download', href: RELEASES } },
        { title: 'Create your file', body: 'Pick a password. It never leaves your computer, and nobody can reset it for you.' },
        { title: 'Import a statement', body: 'From IBKR or Revolut. Or try the example portfolio first.' },
      ] },
    ],
  },
  more: moreTools('investor'),
};

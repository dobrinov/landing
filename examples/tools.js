// The tools on dobrinov.github.io/tools: the carousel (index.html) and each page's "More tools" footer.
export const TOOLS = [
  { id: 'wireframe', name: 'Wireframe', tagline: 'Clickable LoFi prototypes instead of specs, for Claude Code.', repo: 'https://github.com/dobrinov/wireframe', icon: '../icons/wireframe.svg' },
  { id: 'landing', name: 'Landing', tagline: 'Landing pages that show your tool at work.', repo: 'https://github.com/dobrinov/landing', icon: '../icons/landing.svg' },
  { id: 'jsonme', name: '{me}', tagline: 'A CV and blog that live in your own repository.', repo: 'https://github.com/dobrinov/jsonme/tree/main/me', icon: '../icons/jsonme.svg' },
  { id: 'roadmap', name: 'Roadmap', tagline: 'Gantt chart software for planning your team’s work.', repo: 'https://github.com/dobrinov/roadmap', icon: '../icons/roadmap.svg' },
  { id: 'tweak', name: 'Tweak', tagline: 'Your coding agent, directly in the browser.', repo: 'https://github.com/dobrinov/tweak', icon: '../icons/tweak.svg' },
  { id: 'schema', name: 'Schema', tagline: 'Interactive ER diagrams and visual git diffs for your database schema.', repo: 'https://github.com/dobrinov/schema', icon: '../icons/schema.svg' },
  { id: 'investor', name: 'Investor', tagline: 'Plan, track and rehearse your investing decisions, in your browser.', repo: 'https://github.com/dobrinov/investor', icon: '../icons/investor.svg' },
  { id: 'shape', name: 'Shape', tagline: 'One board for the whole project, kept up to date by your AI.', repo: 'https://github.com/dobrinov/shape', icon: '../icons/shape.svg' },
  { id: 'circle', name: 'Circle', tagline: 'A calm, sidebar-first browser in the spirit of Arc.', repo: 'https://github.com/dobrinov/circle', icon: '../icons/circle.png' },
];

// Every tool but this one, linked as a sibling page.
export const moreTools = (id) => ({
  title: 'More tools',
  href: '../',
  back: '../#' + id,
  all: 'All tools',
  tools: TOOLS.filter((t) => t.id !== id).map((t) => ({ name: t.name, tagline: t.tagline, icon: t.icon, href: '../' + t.id + '/' })),
});

// The site's own top bar: the person, Me / Tools / Blog, and the theme switch (its key is the site's).
export const SITE = {
  name: 'Deyan Dobrinov',
  href: 'https://dobrinov.github.io/',
  avatar: '../icons/avatar.jpg',
  themeKey: 'me-theme',
  links: [
    { label: 'Me', href: 'https://dobrinov.github.io/' },
    { label: 'Tools', href: '../', current: true },
    { label: 'Blog', href: 'https://dobrinov.github.io/blog/' },
  ],
};

// “The problem” and “What it does”, as on dobrinov.github.io/tools.
export const PROBLEMS = {
  wireframe: { problem: "Specs are long and nobody reads them. Teams agree on the words and then disagree on the screens.", solution: "Claude builds a clickable LoFi prototype, you iterate cheaply with comments, and the agreed wireframe becomes the input for the spec and the HiFi screens." },
  landing: { problem: "Landing pages describe a product with a headline, a demo video few people play and six feature boxes, so visitors leave without seeing what it does.", solution: "Shows your tool at work: one scrolling page whose hero runs the tool next to its result, a feature explorer, and install steps to copy. Or a full-screen guided tour. Both are built from fake screens you write in code." },
  jsonme: { problem: "A PDF CV cannot show how you actually work, and CV sites keep your data on their platform.", solution: "Turns me.json and a folder of Markdown posts into a CV and blog, published by a GitHub Action. No server, no account. This site is built with it." },
  roadmap: { problem: "Ticket-tracker timelines are too rigid for real plans: spikes, builds, waits on other teams, beta and GA don't fit on one line, and every date change means clicking through forms.", solution: "Lay out each initiative's phases on one line, link what depends on what, and move dates by dragging or by telling Claude. Plans are plain files anyone on the team can open." },
  tweak: { problem: "You can see what is wrong on the screen, but not where it lives in the code. Describing UI to an agent in a terminal is slow and vague.", solution: "Point at the element and ask which component renders it, how it works, or what to change. Claude Code finds the code, edits it, and your page reloads." },
  schema: { problem: "A big structure.sql or schema.rb is a wall of text, and a migration in a pull request is a wall of SQL. Nobody can see how the tables fit together, or what a change really does.", solution: "Draws the schema as a diagram you can focus on, and shows every migration as a picture of what was added, removed or changed. Postgres, MySQL, SQLite and Rails." },
  investor: { problem: "Broker apps show what you own, not what a trade will cost you in fees and tax, or where it leaves you in 20 years. And most planners want your data on their server.", solution: "Imports your broker statements into real books, lets you try a trade before you make it, and follows your goals with a range of outcomes. Everything stays in one encrypted file you keep." },
  shape: { problem: "Ideas, plans, decisions and timelines end up scattered across docs, boards and chats, and nobody keeps them in sync.", solution: "Mindmaps, plans, timelines, wireframes, decisions and slides on one board, sorted by the AI you already pay for. It is plain text in your repository." },
  circle: { problem: "Tabs pile up, browsers compete for your attention, and your AI agent cannot drive the browser you actually use.", solution: "Spaces, Spotlight, split view and docked DevTools, built in Rust on Chromium, with an MCP server for AI agents. Open source." },
};

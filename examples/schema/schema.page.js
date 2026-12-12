import { moreTools, SITE, PROBLEMS } from '../tools.js';

const REPO = 'https://github.com/dobrinov/schema';
const HOME = 'https://dobrinov.github.io/schema/';
const BREW = 'brew install dobrinov/tap/schema';

// The tour's sample project: a task tracker. A column is { name, type, tone }; a column without a type
// is the "keys only" view, which keeps narrow tables readable.
const col = (name, type, tone) => ({ name, type, tone });
const keys = (name, cols, tone) => ({ name, tone, cols: cols.map((c) => (typeof c === 'string' ? { name: c } : c)) });
const T = {
  users: { name: 'users', cols: [col('id', 'bigint'), col('email', 'citext'), col('name', 'varchar'), col('time_zone', 'varchar')] },
  tasks: { name: 'tasks', cols: [col('id', 'bigint'), col('project_id', 'bigint'), col('assignee_id', 'bigint'), col('title', 'varchar'), col('status', 'task_status')] },
};
// The diff main...HEAD, as the tour's Compare mode shows it.
const DIFF = {
  task_watchers: { name: 'task_watchers', tone: 'new', cols: [col('id', 'bigint'), col('task_id', 'bigint'), col('user_id', 'bigint'), col('created_at', 'timestamp')] },
  users: { name: 'users', cols: [col('id', 'bigint'), col('name', 'varchar', 'warn'), col('locale', 'varchar(10)', 'new'), col('avatar_url', 'text ?', 'new')] },
};

// Narrow tables (the hero, three in a row) wrap long types, so these keep them short.
const SHORT = {
  tasks: { name: 'tasks', cols: [col('id', 'bigint'), col('project_id', 'bigint'), col('priority', 'smallint', 'warn'), col('estimate_minutes', 'int', 'new')] },
  notifications: { name: 'notifications', tone: 'gone', cols: [col('id', 'bigint'), col('recipient_id', 'bigint'), col('notifiable_id', 'bigint'), col('read_at', 'timestamp')] },
};

export default {
  site: SITE,
  updated: true,
  problem: PROBLEMS.schema,
  name: 'schema',
  icon: '../icons/schema.svg',
  accent: 'teal',
  repo: REPO,
  footer: 'schema · MIT licensed · Rust and WebAssembly',
  hero: {
    eyebrow: 'Rust · WebAssembly · Postgres · MySQL · SQLite · Rails',
    title: 'See your database schema. And how it changes.',
    lede: 'schema turns a structure.sql or schema.rb into an interactive ER diagram, and shows every migration as a visual diff straight from git. Focus on the tables that matter, hide the noise, share it anywhere.',
    primary: { label: 'Install', href: '#install' },
    facts: ['MIT licensed', 'Postgres, MySQL, SQLite and Rails', 'Runs locally; nothing is uploaded'],
    run: {
      title: 'zsh · ~/code/tasks',
      mark: '$',
      prompt: 'schema main...HEAD',
      steps: ['schema 0.7.1 → http://127.0.0.1:5491/', 'Comparing main → HEAD in db/structure.sql', '5 tables changed: 1 new, 1 dropped, 3 changed'],
      done: 'Visual diff open in your browser.',
    },
    screen: { kind: 'tables', tables: [DIFF.task_watchers, SHORT.tasks, DIFF.users, SHORT.notifications] },
  },
  how: {
    title: 'Your schema, as a picture.',
    steps: [
      { title: 'Run it in your app', cmd: 'schema', body: 'In a repository with a structure.sql or schema.rb. A local server starts and your browser opens on the diagram.' },
      { title: 'Focus', cmd: 'schema --focus tasks', body: 'See just the tables you care about and their neighbours. Hide *_at columns, or collapse tables to keys only.' },
      { title: 'Compare', cmd: 'schema main...HEAD', body: 'Every migration as a visual diff, with familiar git ref syntax: working tree, staged changes, commits, branches or tags.' },
    ],
  },
  features: {
    title: 'You run it. The diagram shows it.',
    lede: 'Each feature shows what you type, what you see, and what schema did.',
    agent: 'schema',
    items: [
      {
        title: 'One command',
        body: 'Point it at a schema file. A local server starts and your browser opens on the diagram. Run it again and the open instance is reused.',
        ask: 'schema db/structure.sql',
        screen: { kind: 'window', url: '127.0.0.1:5491 · db/structure.sql · working tree', sidebar: [
          { text: '142 tables', tone: 'muted' }, 'accounts', 'comments', 'memberships', 'projects', { text: 'tasks', tone: 'on' }, 'users',
        ], body: { kind: 'tables', tables: [T.tasks, T.users] } },
        did: 'Opened your schema as a diagram in your browser, and live-reloads when the file, the index or HEAD changes. Nothing is uploaded.',
      },
      {
        title: 'Focus on the part you care about',
        body: 'Rails apps grow to hundreds of tables. Type a table name to see just it and its neighbours, include or exclude with globs, hide *_at columns everywhere, or collapse tables to keys only.',
        ask: 'Show: tasks · Options: keys only',
        screen: { kind: 'window', url: 'Show: tasks · 4 of 142 tables', body: { kind: 'tables', tables: [
          keys('projects', ['id', 'account_id', 'owner_id']),
          keys('tasks', ['id', 'project_id', 'assignee_id', 'reporter_id'], 'focus'),
          keys('users', ['id']),
          keys('comments', ['id', 'task_id', 'author_id']),
        ] } },
        did: 'tasks and the tables it touches, collapsed to their keys. The other 138 step aside.',
      },
      {
        title: 'Every migration as a visual diff',
        body: 'Compare the working tree, staged changes, commits, branches or tags with familiar git ref syntax. Added tables are green, drops are red and dashed, and changed columns show int → smallint.',
        ask: 'schema main...HEAD',
        screen: { kind: 'tables', tables: [DIFF.task_watchers, SHORT.tasks, SHORT.notifications] },
        did: '5 tables changed: task_watchers is new, notifications is dropped, tasks.priority went from int to smallint, and users and comments changed too.',
      },
      {
        title: 'Five layouts, three edge styles',
        body: 'Layered in any direction, force-directed, grid, circular and radial. Orthogonal edges are anchored to the columns, with crow’s-foot cardinality. Curved and straight too.',
        ask: 'Display · radial',
        screen: { kind: 'window', title: 'Display', sidebar: [
          { text: 'Layout', tone: 'muted' }, 'layered →', 'force', 'grid', 'circular', { text: 'radial', tone: 'on' },
          { text: 'Edges', tone: 'muted' }, { text: 'orthogonal', tone: 'on' }, 'curved', 'straight',
        ], body: { kind: 'tables', tables: [
          keys('task_watchers', ['id', 'task_id', 'user_id']),
          keys('users', ['id'], 'focus'),
          keys('tasks', ['id', 'assignee_id', 'reporter_id']),
          keys('comments', ['id', 'author_id']),
        ] } },
        did: 'Laid the tables out radially, with the most connected table, users, in the middle.',
      },
      {
        title: 'Design, then hand off',
        body: 'Sketch new tables and changes on top of your real schema, see them as a diff, and export a spec an agent turns into migrations.',
        ask: 'Let people label tasks, with a colour per label.', askMono: false,
        screen: { kind: 'split', panes: [
          { kind: 'tables', label: 'Designing · task-labels', tables: [
            { name: 'task_labels', tone: 'new', cols: [col('id', 'bigint'), col('task_id', 'bigint'), col('name', 'varchar'), col('color', 'varchar(7)')] },
            keys('tasks', ['id', 'project_id', 'title'], 'muted'),
          ] },
          { kind: 'doc', label: 'Copied as a prompt', title: '.schema/designs/task-labels.md', lines: [
            { h: 'New table: task_labels' },
            { tag: '+', text: 'create table task_labels', tone: 'new' },
            { tag: '+', text: 'add FK task_id → tasks', tone: 'new' },
            { tag: '+', text: 'add columns name, color', tone: 'new' },
            { h: 'Check' },
            { code: 'schema design check task-labels' },
          ] },
        ] },
        did: 'Three operations, shown as a diff on your real schema, and a spec ready to paste into any agent. schema design check verifies the result.',
      },
      {
        title: 'Made for AI agents',
        body: 'Install the bundled skills and Claude Code knows how to use schema: open focused diagrams, review migrations and flag risky changes, and answer schema questions without reading a 10k-line dump.',
        ask: '/schema-diff main...HEAD',
        screen: { kind: 'terminal', title: 'Claude Code · ~/code/tasks', lines: [
          { kind: 'agent', text: 'Schema changes (merge-base → working tree)' },
          { kind: 'ok', text: 'task_watchers         new join table, 2 FKs' },
          { kind: 'warn', text: 'tasks.priority        integer → smallint' },
          { kind: 'warn', text: 'comments.edited_at    column dropped' },
          { kind: 'warn', text: 'index_comments_on_parent_id dropped' },
          { kind: 'agent', text: 'Risks' },
          { text: '• comments.parent_id FK no longer has an index' },
          { text: '• dropping edited_at loses data – backfill first?' },
          { kind: 'dim', text: 'Visual diff → http://127.0.0.1:5491/' },
        ] },
        didWho: 'Claude Code',
        did: 'Summarised the migration, flagged what could hurt in production, and opened the visual diff.',
      },
      {
        title: 'Share it anywhere',
        body: 'One script tag gives any HTML page an interactive diagram: design docs, onboarding pages, generated reports. Or export SVG, PNG, or a self-contained HTML page that works offline.',
        ask: '<script src="schema.embed.js"></script>',
        screen: { kind: 'window', url: 'docs.example.com/onboarding/data-model', body: { kind: 'split', panes: [
          { kind: 'doc', lines: [
            { tag: 'DOCS', text: 'Onboarding · data model' },
            { h: 'How orders work' },
            { p: 'Every order belongs to a user. The diagram is live: drag the tables, click one for details.' },
          ] },
          { kind: 'tables', tables: [
            { name: 'users', cols: [col('id', 'bigint')] },
            { name: 'orders', cols: [col('id', 'bigint'), col('user_id', 'bigint')] },
          ] },
        ] } },
        did: 'Rendered the diagram in your own page, client-side, from the SQL in it.',
      },
    ],
  },
  facts: [
    { value: 'Postgres, MySQL, SQLite', label: 'pg_dump, mysqldump and SQLite schemas, and Rails schema.rb.' },
    { value: 'Rust → WebAssembly', label: 'One engine for the CLI, the browser viewer and the embed.' },
    { value: 'MIT', label: 'Open source. Runs locally; nothing is uploaded.' },
  ],
  install: {
    cta: 'Install',
    title: 'One command, and your schema is a picture.',
    body: 'Install it with Homebrew on macOS or Linux, grab a binary for Windows, or try it in your browser first. Nothing is uploaded: the files never leave your machine.',
    links: [
      { label: 'Open the playground', href: HOME + 'app/', icon: 'arrow' },
      { label: 'Source on GitHub', href: REPO, icon: 'github' },
      { label: 'Examples', href: HOME + 'examples/' },
    ],
    note: 'Everything git-related needs git on your PATH.',
    steps: [
      { title: 'Install', cmd: BREW, body: 'On macOS or Linux. Later, schema update. On Windows, put a release binary on your PATH.', link: { label: 'Binaries · macOS · Linux · Windows', href: REPO + '/releases/latest' } },
      { title: 'Run it in your app', cmd: 'schema', body: 'In a repository with a structure.sql or schema.rb. Your browser opens on the diagram.' },
      { title: 'Teach your agent', cmd: 'schema skills install', body: 'Adds /schema-view, /schema-diff, /schema-inspect, /schema-embed and /schema-design for Claude Code.' },
    ],
  },
  more: moreTools('schema'),
};

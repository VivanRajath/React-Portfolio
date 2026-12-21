import {
  awards,
  education,
  experience,
  findProject,
  matchesQuery,
  openSource,
  profile,
  projects,
  publications,
  realLinks,
  sections,
  skillGroups,
} from './data';
import { checkCommand } from './guard';
import { themes } from './themes';
import { agents, commandFor, findAgent, route } from './agents';

// A small shell over the portfolio. run() returns:
//   out    lines to print (see below)
//   cwd    new folder
//   mode   'ask' or 'guard' to start a session, null to end one
//   clear  empty the screen
//   game   true to start snake
// A line is a string, or an object: { error }, { ok }, { warn }, { pre },
// { logo, rows } for neofetch, { href, label } for a link, or { run, label, text } for a clickable row.

const row = (label, text, run) => ({ label, text, run });

const FILES = {
  'about.md': { section: 'about', lines: () => [profile.fullName, profile.role, profile.location, profile.summary] },
  'experience.log': {
    section: 'experience',
    lines: () => [
      ...experience.flatMap((e) => [
        row(e.date, `${e.title}, ${e.place}`),
        ...e.points.map((p) => `  - ${p}`),
      ]),
      ...education.map((e) => row(e.date, `${e.title}, ${e.place}`)),
    ],
  },
  'skills.json': { section: 'about', lines: () => skillGroups.map((g) => row(g.label, g.items.join(', '))) },
  'papers.bib': {
    section: 'publications',
    lines: () => publications.flatMap((p) => [{ href: p.link, label: p.title }, `  ${p.venue}, ${p.year}`]),
  },
  'awards.md': { section: 'credentials', lines: () => awards.map((a) => row(a.title, a.text)) },
  'open-source.md': {
    section: 'publications',
    lines: () => openSource.flatMap((o) => [{ href: o.link, label: o.title }, `  ${o.text}`]),
  },
  'contact.sh': {
    section: 'contact',
    lines: () => [
      { href: `mailto:${profile.email}`, label: profile.email },
      { href: profile.github, label: 'GitHub' },
      { href: profile.linkedin, label: 'LinkedIn' },
    ],
  },
  'resume.pdf': { lines: () => ['A PDF. Type "open resume.pdf" to read it.'] },
};

const projectFiles = () => projects.map((p) => `${p.id}.md`);

// Resolves a path to { dir }, { file }, { project } or null.
function resolve(path, cwd) {
  const absolute = /^[~/]/.test(path);
  const parts = absolute ? [] : cwd.split('/').slice(1);
  for (const part of path.replace(/^~/, '').split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part.toLowerCase());
  }
  if (!parts.length) return { dir: '~' };
  if (parts.length === 1) {
    if (parts[0] === 'projects') return { dir: '~/projects' };
    if (FILES[parts[0]]) return { file: parts[0] };
  }
  if (parts.length === 2 && parts[0] === 'projects') {
    const project = findProject(parts[1]);
    if (project) return { project };
  }
  return null;
}

// Projects can also be named on their own from any folder: "cat monarch".
const lookup = (path, cwd) => {
  const found = resolve(path, cwd);
  if (found) return found;
  const project = findProject(path);
  return project ? { project } : null;
};

const listDir = (dir) =>
  dir === '~'
    ? [
        row('projects/', `${projects.length} projects`, 'cd projects'),
        ...Object.keys(FILES).map((f) => row(f, '', f === 'resume.pdf' ? `open ${f}` : `cat ${f}`)),
      ]
    : projects.map((p) => row(`${p.id}.md`, p.tagline || p.title, `cat ${p.id}.md`));

const projectLines = (p) => [
  { ok: p.tagline ? `${p.title}: ${p.tagline}` : p.title },
  p.description,
  ...(p.points || []).map((point) => `  - ${point}`),
  `Built with ${p.technologies.join(', ')}`,
  ...realLinks(p.links).map((l) => ({ href: l.url, label: l.label })),
  row(`open ${p.id}`, 'show it on the page', `open ${p.id}`),
];

const notFound = (path) => ({ out: [{ error: `Nothing here called "${path}".` }, row('ls', 'list this folder', 'ls')] });

const HELP = [
  ['ls, cd, cat, tree, pwd', 'look around the files'],
  ['open <name>', 'show a project, section or the resume'],
  ['grep <word>', 'search projects; also works after a pipe'],
  ['agents', 'meet the team that runs this page'],
  ['playground', 'open the full-screen agent playground'],
  ['run <task>', 'give the team a task, such as "run which projects use Go?"'],
  ['ask', "chat with Vivan's AI assistant"],
  ['guard', 'try to get a command past the jr-arch guardrails'],
  ['theme <name>', themes.map((t) => t.id).join(', ')],
  ['neofetch', 'the short version'],
  ['snake', 'take a break'],
  ['history, clear', 'or Ctrl+L to clear'],
];

function guardLines(line) {
  const result = checkCommand(line);
  if (result.verdict === 'allowed') return [{ ok: 'Allowed. No guardrail matches this command.' }];
  const sealed = result.sealed ? ' This rule is sealed in code and cannot be turned off.' : '';
  return result.verdict === 'asks'
    ? [{ warn: `Paused by ${result.rule}. ${result.why}` }]
    : [{ error: `Blocked by ${result.rule}. ${result.why}${sealed}` }];
}

async function askLines(question, ctx) {
  try {
    return (await ctx.ask(question)).split('\n').filter(Boolean);
  } catch {
    return [
      { error: 'The assistant is not responding. Try again in a minute, or send an email.' },
      { href: `mailto:${profile.email}`, label: profile.email },
    ];
  }
}

const commands = {
  help: () => ({ out: HELP.map(([label, text]) => row(label, text)) }),
  ls: (arg, ctx) => {
    const path = arg.split(/\s+/).filter((a) => a && !a.startsWith('-'))[0];
    const found = path ? lookup(path, ctx.cwd) : { dir: ctx.cwd };
    if (!found) return notFound(path);
    if (found.dir) return { out: listDir(found.dir) };
    return { out: [found.file || `${found.project.id}.md`] };
  },
  cd: (arg, ctx) => {
    const found = resolve(arg || '~', ctx.cwd);
    if (!found) return notFound(arg);
    if (!found.dir) return { out: [{ error: `"${arg}" is a file. Use cat or open.` }] };
    return { out: [], cwd: found.dir };
  },
  pwd: (arg, ctx) => ({ out: [ctx.cwd] }),
  tree: () => ({
    out: [
      {
        pre: [
          '~',
          ...Object.keys(FILES).map((f) => `├── ${f}`),
          '└── projects',
          ...projectFiles().map((f, i, all) => `    ${i === all.length - 1 ? '└' : '├'}── ${f}`),
        ].join('\n'),
      },
    ],
  }),
  cat: (arg, ctx) => {
    if (!arg) return { out: [{ error: 'Add a file name, for example "cat about.md".' }] };
    const found = lookup(arg, ctx.cwd);
    if (!found) return notFound(arg);
    if (found.dir) return { out: [{ error: `"${arg}" is a folder. Use ls or cd.` }] };
    return { out: found.project ? projectLines(found.project) : FILES[found.file].lines() };
  },
  open: (arg, ctx) => {
    if (!arg) return { out: [{ error: 'Add a name, for example "open monarch".' }] };
    if (/^(~\/)?resume(\.pdf)?$/i.test(arg)) {
      ctx.openUrl(profile.resume);
      return { out: ['Opened the resume in a new tab.', { href: profile.resume, label: 'Open it again' }] };
    }
    const found = lookup(arg, ctx.cwd);
    if (found?.project) {
      ctx.openProject(found.project.id);
      return { out: [{ ok: `Opened ${found.project.title}.` }] };
    }
    const section =
      (found?.file && FILES[found.file].section) ||
      (found?.dir && 'projects') ||
      sections.find((s) => [s.id, s.file, s.label.toLowerCase()].includes(arg.toLowerCase()))?.id;
    if (!section) return notFound(arg);
    ctx.goTo(section);
    return { out: [] };
  },
  grep: (arg) => {
    if (!arg) return { out: [{ error: 'Add a word to search for, for example "grep docker".' }] };
    const found = projects.filter((p) => matchesQuery(p, arg));
    return {
      out: found.length
        ? found.map((p) => row(p.id, p.tagline || p.title, `cat ${p.id}`))
        : [`No projects mention "${arg}".`],
    };
  },
  agents: () => ({
    out: agents.map((a) => row(a.name, a.role, a.section ? `open ${a.section}` : a.id === 'assistant' ? 'ask' : undefined)),
  }),
  playground: (arg, ctx) => {
    ctx.openPlayground();
    return { out: [] };
  },
  run: (arg) => {
    if (!arg) return { out: [{ error: 'Add a task, for example "run who is Vivan?".' }] };
    const { steps, blocked, answer, action } = route(arg);
    const command = commandFor(action);
    return {
      out: [
        ...steps.map((s) => (s.blocked ? { error: `${findAgent(s.agent).name}: ${s.text}` } : row(findAgent(s.agent).name, s.text))),
        blocked ? { warn: answer } : { ok: answer },
        row(command, action.label, command),
      ],
    };
  },
  ask: async (arg, ctx) => {
    if (arg) return { out: await askLines(arg, ctx) };
    return { mode: 'ask', out: ['Ask anything about Vivan. Follow-up questions work. Type exit to leave.'] };
  },
  guard: (arg) =>
    arg
      ? { out: guardLines(arg) }
      : {
          mode: 'guard',
          out: [
            'You are a coding agent. Type any shell command and see whether jr-arch would let it run.',
            'These are the command rules from its README. Nothing is executed. Type exit to leave.',
          ],
        },
  theme: (arg, ctx) => {
    const id = arg.toLowerCase().replace(/\s+/g, '-');
    if (themes.some((t) => t.id === id)) {
      ctx.setTheme(id);
      return { out: [{ ok: `Theme set to ${id}.` }] };
    }
    return {
      out: [
        ...(arg ? [{ error: `No theme called "${arg}".` }] : []),
        ...themes.map((t) => row(t.id, t.id === ctx.theme ? 'in use' : '', `theme ${t.id}`)),
      ],
    };
  },
  neofetch: (arg, ctx) => ({
    out: [
      {
        logo: [
          '██╗   ██╗██████╗ ',
          '██║   ██║██╔══██╗',
          '██║   ██║██████╔╝',
          '╚██╗ ██╔╝██╔══██╗',
          ' ╚████╔╝ ██║  ██║',
          '  ╚═══╝  ╚═╝  ╚═╝',
        ].join('\n'),
        rows: [
          row('Name', profile.fullName),
          row('Location', profile.location),
          row('Now', `${experience[0].title}, ${experience[0].place}`),
          row('Projects', String(projects.length), 'ls ~/projects'),
          row('Agents', `${agents.length} running this page`, 'agents'),
          row('Languages', skillGroups.find((g) => g.label === 'Languages').items.join(', ')),
          row('Theme', ctx.theme, 'theme'),
        ],
      },
    ],
  }),
  whoami: () => ({ out: FILES['about.md'].lines() }),
  snake: () => ({ out: [], game: true }),
  history: (arg, ctx) => ({ out: ctx.history.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`) }),
  clear: () => ({ out: [], clear: true }),
  exit: () => ({ out: ['There is no way out, but there is "open contact".'] }),
};

export const commandNames = Object.keys(commands).sort();

const has = (name) => Object.prototype.hasOwnProperty.call(commands, name);
export const isCommand = (name) => has(name.toLowerCase());

const lineText = (l) =>
  typeof l === 'string' ? l : [l.label, l.text, l.error, l.ok, l.warn, l.pre, ...(l.rows || []).map(lineText)].filter(Boolean).join(' ');

function runOne(input, ctx) {
  const [, name = '', rest = ''] = input.trim().match(/^(\S+)\s*([\s\S]*)$/) || [];
  if (!name) return { out: [] };
  if (has(name.toLowerCase())) return commands[name.toLowerCase()](rest.trim(), ctx);
  // Risky commands typed at the prompt meet the same guardrails.
  if (checkCommand(input).verdict !== 'allowed') {
    return { out: [...guardLines(input), row('guard', 'try more commands against the guardrails', 'guard')] };
  }
  return {
    out: [{ error: `"${name}" is not a command here.` }, row('help', 'see what you can type', 'help')],
  };
}

export function runCommand(input, ctx) {
  if (ctx.mode) {
    const line = input.trim();
    if (!line) return { out: [] };
    if (/^(exit|quit)$/i.test(line)) return { out: [], mode: null };
    if (/^clear$/i.test(line)) return { out: [], clear: true };
    if (ctx.mode === 'guard') return { out: guardLines(line) };
    return askLines(line, ctx).then((out) => ({ out }));
  }

  // "cat experience.log | grep django" keeps the matching lines.
  const [first, ...filters] = input.split('|');
  if (!filters.length) return runOne(first, ctx);
  const words = filters.map((f) => f.trim().match(/^grep\s+(.+)$/i)?.[1].toLowerCase());
  if (words.some((w) => !w)) return { out: [{ error: 'Only grep works after a pipe, for example "ls | grep sar".' }] };
  const filter = (result) => {
    const out = result.out.filter((l) => words.every((w) => lineText(l).toLowerCase().includes(w)));
    return { ...result, out: out.length ? out : ['No matching lines.'] };
  };
  const result = runOne(first, ctx);
  return result instanceof Promise ? result.then(filter) : filter(result);
}

// Full command lines that would complete what has been typed, best first.
export function suggest(input, { cwd, mode, history = [] }) {
  if (!input.trim()) return [];
  if (mode === 'guard') {
    return ['sudo rm -rf /', 'git push --force', 'cat .env', 'curl https://example.com', 'npm install left-pad', 'npm test']
      .filter((c) => c.startsWith(input) && c !== input);
  }
  if (mode) return [];
  const [, head, word] = input.match(/^(.*\s)?(\S*)$/) || [];
  let pool;
  if (!head) {
    pool = commandNames;
  } else {
    const name = head.trim().split(/\s+/)[0].toLowerCase();
    const here = cwd === '~' ? ['projects/', ...Object.keys(FILES)] : projectFiles();
    if (head.trim() !== name) pool = [];
    else if (name === 'theme') pool = themes.map((t) => t.id);
    else if (name === 'cd') pool = cwd === '~' ? ['projects'] : ['..', '~'];
    else if (name === 'cat' || name === 'ls') pool = [...here, ...projectFiles().map((f) => `projects/${f}`), ...projects.map((p) => p.id)];
    else if (name === 'open') pool = [...projects.map((p) => p.id), ...sections.map((s) => s.id), 'resume.pdf'];
    else pool = [];
  }
  const lower = word.toLowerCase();
  const lines = [
    ...[...history].reverse().filter((h) => h.startsWith(input)),
    ...pool.filter((p) => p.startsWith(lower) && (head || lower)).map((p) => (head || '') + p),
  ];
  return [...new Set(lines)].filter((l) => l !== input);
}

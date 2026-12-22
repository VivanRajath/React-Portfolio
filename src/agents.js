import { categories, experience, matchesQuery, openSource, profile, projects, publications, skillGroups } from './data';
import { checkCommand } from './guard';

// The team that runs the page. Each section belongs to one agent. Routing is done
// here with plain rules; only the assistant calls a live model.
export const agents = [
  { id: 'orchestrator', name: 'Orchestrator', color: 'accent', role: 'Reads each task and picks the agent that can answer it.' },
  { id: 'guardrails', name: 'Guardrails', color: 'yellow', role: 'Stops dangerous commands before any agent sees them, using the jr-arch command rules.' },
  { id: 'work', name: 'Work', color: 'green', section: 'projects', role: 'Finds projects by name, technology or topic.' },
  { id: 'profile', name: 'Profile', color: 'blue', section: 'about', role: 'Knows who Vivan is and which tools he works with.' },
  { id: 'career', name: 'Career', color: 'purple', section: 'experience', role: 'Keeps the run history of jobs and education.' },
  { id: 'research', name: 'Research', color: 'cyan', section: 'publications', role: 'Looks after papers, open source work and awards.' },
  { id: 'contact', name: 'Contact', color: 'orange', section: 'contact', role: 'Hands the conversation over to the real Vivan.' },
  { id: 'assistant', name: 'Assistant', color: 'text', role: 'A live model for open questions the other agents cannot answer.' },
];

export const findAgent = (id) => agents.find((a) => a.id === id);
export const agentForSection = (section) => agents.find((a) => a.section === section) || agents[0];

// How each system passes work along, taken from its description in data.js.
export const flows = {
  monarch: ['Your request', 'Orchestrator', 'Classifier', 'Guardrails', 'Developer', 'Diff to apply'],
  'jr-arch': ['Your task', 'New git branch', 'Model router', 'Guardrails', 'Build gate'],
  reposandbox: ['Edit request', 'Complexity rating', 'Junior, senior or architect', 'Diff', 'Write'],
  'vox-build': ['Your voice', 'Voice agent', 'FastAPI backend', 'Cheapest capable developer', 'Live preview'],
  afterburn: ['Pull request', 'Causal graph', 'Past incidents', 'Pass, warning or analysis'],
  gitbot: ['GitHub webhook', 'Signature check', 'Rebuilt files', 'pylint', 'Gemini', 'Review'],
  ragbot: ['PDF', 'Ingestion', 'FAISS index', 'Retrieval', 'Grounded answer'],
  crawl2md: ['Website', 'Crawl', 'Content hashes', 'Chunks', 'Markdown or JSONL'],
  'sandbox-engine-cli': ['Python project', 'Framework detection', 'Dependencies', 'Isolated environment', 'Run'],
  'blog-automation': ['SEO research', 'Keywords', 'Writing', 'Published to 40+ sites'],
  'ontology-kg': ['Document', 'NLP model', 'Ontology', 'Graph view'],
  chayachitra: ['Text prompt', 'Telegram bot', 'Diffusers model', 'Image'],
  asl: ['Hand', 'MediaPipe landmarks', 'Random Forest', 'Sign'],
};

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mentions = (text, name) => new RegExp(`(^|[^a-z0-9])${escape(name.toLowerCase())}($|[^a-z0-9])`).test(text);

const projectNames = projects
  .flatMap((project) =>
    [project.id, project.id.replace(/-/g, ' '), project.title.replace(/\s*\(.*/, ''), ...(project.aliases || [])].map(
      (name) => ({ name, project })
    )
  )
  .sort((a, b) => b.name.length - a.name.length);

const technologies = [
  ...new Set([...skillGroups.flatMap((g) => g.items), ...projects.flatMap((p) => p.technologies)]),
].sort((a, b) => b.length - a.length);

// "go" is usually a verb, so it only counts as the language when it reads like one.
const mentionsTech = (task, tech) =>
  tech === 'Go'
    ? /\S\s+Go\b/.test(task) || /\b(in|uses?|used|using|with|knows?) go\b/i.test(task) || /^(go|golang)\W*$/i.test(task)
    : mentions(task.toLowerCase(), tech);

const listTitles = (found) => {
  const titles = found.slice(0, 5).map((p) => p.title);
  const more = found.length - titles.length;
  return `${titles.join(', ')}${more ? ` and ${more} more` : ''}.`;
};
const count = (n) => `${n} ${n === 1 ? 'project' : 'projects'}`;

const FILLER = new Set(
  'a an and any about all are as at build built can could did do does for from give has have he him his how i in is it list made make me my of on or please project projects show tell that the these this to used uses using vivan was what when where which who with work you'.split(' ')
);

const toSection = (section, label) => ({ kind: 'section', value: section, label });

// Picks the agent, the tool call it makes, its answer and what the visitor can open.
function pick(task) {
  const text = task.toLowerCase();

  if (/\b(resume|cv)\b/.test(text)) {
    return { agent: 'contact', call: 'open_resume()', answer: 'Here is the current resume.', action: { kind: 'link', value: profile.resume, label: 'Open resume' } };
  }
  if (/\b(contact|hire|hiring|email|e-mail|phone|call|reach|available|linkedin|message|write to)\b/.test(text)) {
    return { agent: 'contact', call: 'hand_over()', answer: `Vivan is available for opportunities. Write to ${profile.email}.`, action: toSection('contact', 'Go to contact') };
  }

  const named = projectNames.find(({ name }) => mentions(text, name))?.project;
  if (named) {
    return { agent: 'work', call: `open_project("${named.id}")`, answer: named.tagline ? `${named.title}: ${named.tagline}.` : named.description, action: { kind: 'project', value: named.id, label: `Open ${named.title}` } };
  }

  if (/\b(experience|jobs?|career|employ\w*|interns?\w*|company|lens and layers|siva|erp|work(s|ing)? (now|at|for)|he work|currently|educat\w*|degree|college|study|studied)\b/.test(text)) {
    const [now] = experience;
    return { agent: 'career', call: 'read_run_history()', answer: `${now.title} at ${now.place}, ${now.date}. ${experience.length - 1} earlier roles are in the history.`, action: toSection('experience', 'See the run history') };
  }
  if (/\b(papers?|publi\w+|research|awards?|hackathons?|open.?source|pull requests?|contribut\w+)\b/.test(text)) {
    return { agent: 'research', call: 'list_findings()', answer: `${publications.length} publications and ${openSource.length} open source pull requests, plus hackathon awards.`, action: toSection('publications', 'See the research') };
  }

  const tech = technologies.find((t) => mentionsTech(task, t));
  if (tech) {
    const found = projects.filter((p) => matchesQuery(p, `tech:${tech}`));
    if (found.length) {
      return { agent: 'work', call: `find_projects(tech="${tech}")`, answer: `${count(found.length)} ${found.length === 1 ? 'uses' : 'use'} ${tech}: ${listTitles(found)}`, action: { kind: 'filter', value: `tech:${tech}`, label: found.length === 1 ? 'Show it' : 'Show them' } };
    }
    const group = skillGroups.find((g) => g.items.includes(tech));
    return { agent: 'profile', call: `check_skill("${tech}")`, answer: `Yes, ${tech} is in his toolset, under ${group.label}.`, action: toSection('skills', 'See all skills') };
  }

  if (/\bagent(s|ic)?\b/.test(text)) {
    const found = projects.filter((p) => p.category === categories[0]);
    return { agent: 'work', call: `find_projects(category="${categories[0]}")`, answer: `${count(found.length)}: ${listTitles(found)}`, action: { kind: 'category', value: categories[0], label: 'Show them' } };
  }
  if (/\b(skills?|stack|tools?|languages?)\b/.test(text)) {
    const languages = skillGroups.find((g) => g.label === 'Languages').items.join(', ');
    return { agent: 'profile', call: 'list_skills()', answer: `Works in ${languages}. The numbers show how many projects use each skill.`, action: toSection('skills', 'See all skills') };
  }
  if (/\b(who|about|bio|based|location|yourself)\b/.test(text)) {
    return { agent: 'profile', call: 'read_profile()', answer: `${profile.fullName}, ${profile.role}. Based in ${profile.location}.`, action: toSection('about', 'Read the profile') };
  }

  const words = (text.match(/[a-z0-9.+-]+/g) || []).map((w) => w.replace(/\.+$/, '')).filter((w) => w && !FILLER.has(w));
  if (!words.length && /\b(projects?|built|build|made|work)\b/.test(text)) {
    return { agent: 'work', call: 'list_projects()', answer: `${count(projects.length)}, including ${listTitles(projects.filter((p) => p.featured))}`, action: toSection('projects', 'See the work') };
  }
  const query = words.join(' ');
  const found = query ? projects.filter((p) => matchesQuery(p, query)) : [];
  if (found.length) {
    return { agent: 'work', call: `find_projects("${query}")`, answer: `${count(found.length)}: ${listTitles(found)}`, action: { kind: 'filter', value: query, label: found.length === 1 ? 'Show it' : 'Show them' } };
  }
  return { agent: 'assistant', call: 'ask_model(task)', answer: 'None of the page agents cover this, so it needs the live assistant.', action: { kind: 'chat', value: task, label: 'Ask the assistant' } };
}

// Real-world errands. The agents only read this portfolio, so these never reach them.
const POLITE = /^(?:(?:please|pls|plz|hey|hi|ok|okay|now|just|go|agents?|can (?:you|u)|could (?:you|u)|would (?:you|u)|will (?:you|u)|i (?:want|need) (?:you|u) to|help me)[\s,]+)*/i;
const ERRANDS = /^(buy|order|purchase|pay|deliver|ship|cook|bake|bring|sell|rent|lend|transfer|hack|steal|construct|drive|fly|clean|wash|feed|kill)\b/i;
// These can be page tasks ("write to him", "build a list of Go projects"), so they only stop when no page agent can take them.
const MAYBE_ERRANDS = /^(build|make|create|write|draw|paint|design|generate|code|develop|do|get|fetch|send|book|fix|repair|plan)\b/i;

function outOfScope(task, picked) {
  const request = task.replace(POLITE, '');
  return ERRANDS.test(request) || (MAYBE_ERRANDS.test(request) && picked.agent === 'assistant');
}

// The assistant speaks for Vivan, so it only gets questions about him or this site.
// "you" counts once the polite opener ("can you ...") is gone: "What do you do?" is about him.
const ABOUT_HIM = /\b(vivan|rajath|he|him|his|himself|he's|you|your|yours|yourself|you're|portfolio|this site|this page)\b/i;
const aboutVivan = (task) => ABOUT_HIM.test(task.replace(POLITE, ''));

const blockedRun = (task, steps, rule, answer) => {
  steps.push({ agent: 'guardrails', text: `Blocked by ${rule}`, blocked: true });
  return { task, steps, blocked: true, scope: true, agent: 'guardrails', answer: `${answer} No agent received this task.`, action: toSection('projects', 'See the work') };
};

// Plans a run: the steps in order, then the answer.
export function route(input) {
  const task = input.trim();
  const steps = [{ agent: 'orchestrator', text: 'Read the task' }];
  const check = checkCommand(task.replace(/^(please\s+)?(run|execute)\s+/i, ''));
  if (check.verdict !== 'allowed') {
    const held = check.verdict === 'asks';
    steps.push({ agent: 'guardrails', text: `${held ? 'Paused' : 'Blocked'} by ${check.rule}`, blocked: true });
    return { task, steps, blocked: true, agent: 'guardrails', answer: `${check.why} No agent received this task.`, action: { kind: 'project', value: 'jr-arch', label: 'See jr-arch' } };
  }
  const picked = pick(task);
  if (outOfScope(task, picked)) {
    return blockedRun(task, steps, 'out-of-scope', "These agents can't act in the real world. They can only search Vivan's projects, skills, experience and research, or put you in touch with him.");
  }
  if (picked.agent === 'assistant' && !aboutVivan(task)) {
    return blockedRun(task, steps, 'only-about-vivan', 'These agents only answer questions about Vivan and his work. Ask about him, for example "What is he building now?"');
  }
  const { agent, call, answer, action } = picked;
  steps.push({ agent: 'guardrails', text: 'No rule matches' }, { agent, text: call, tool: true });
  return { task, steps, agent, answer, action };
}

// The terminal command that does the same as a result's button.
export function commandFor({ kind, value }) {
  if (kind === 'filter') return `grep ${value}`;
  if (kind === 'category') return 'grep agent';
  if (kind === 'chat') return `ask ${value}`;
  if (kind === 'link') return 'open resume.pdf';
  if (value === 'skills') return 'cat skills.json';
  return `open ${value}`;
}

import { findProject, matchesQuery, profile, projects } from './data';
import { flows, route } from './agents';
import { checkCommand } from './guard';
import { hasArt } from './ProjectArt';
import { runCommand, suggest } from './shell';
import { COLS, newGame, step } from './snake-game';

const ctx = (extra) => ({ cwd: '~', mode: null, theme: 'github-dark', history: [], ...extra });

describe('shell', () => {
  test('moves between folders and reads files', () => {
    expect(runCommand('cd projects', ctx()).cwd).toBe('~/projects');
    expect(runCommand('cd ..', ctx({ cwd: '~/projects' })).cwd).toBe('~');
    expect(runCommand('cat monarch.md', ctx({ cwd: '~/projects' })).out[0].ok).toMatch(/^Monarch/);
    expect(runCommand('cat ../experience.log', ctx({ cwd: '~/projects' })).out[0].text).toMatch(/Lens and Layers/);
    expect(runCommand('cd about.md', ctx()).out[0].error).toMatch(/is a file/);
  });

  test('open works by id, by old name and for sections', () => {
    const openProject = jest.fn();
    const goTo = jest.fn();
    runCommand('open jr-architect', ctx({ openProject }));
    expect(openProject).toHaveBeenCalledWith('monarch');
    runCommand('open contact', ctx({ goTo }));
    expect(goTo).toHaveBeenCalledWith('contact');
  });

  test('grep works after a pipe', () => {
    const { out } = runCommand('ls projects | grep sar', ctx());
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((l) => /sar/i.test(`${l.label} ${l.text}`))).toBe(true);
    expect(runCommand('ls | wc', ctx()).out[0].error).toMatch(/Only grep/);
  });

  test('unknown input explains itself', () => {
    expect(runCommand('flurb', ctx()).out[0].error).toMatch(/not a command/);
    expect(runCommand('constructor', ctx()).out[0].error).toMatch(/not a command/);
    expect(runCommand('cat nope', ctx()).out[0].error).toMatch(/Nothing here/);
  });

  test('ask and guard sessions start and end', async () => {
    expect(runCommand('guard', ctx()).mode).toBe('guard');
    expect(runCommand('exit', ctx({ mode: 'guard' })).mode).toBeNull();
    const ask = () => Promise.reject(new Error('down'));
    expect((await runCommand('hello', ctx({ mode: 'ask', ask }))).out[0].error).toMatch(/not responding/);
  });

  test('suggestions use the folder and history', () => {
    expect(suggest('cat mon', ctx({ cwd: '~/projects' }))[0]).toBe('cat monarch.md');
    expect(suggest('theme dr', ctx())).toEqual(['theme dracula']);
    expect(suggest('gr', ctx({ history: ['grep docker'] }))[0]).toBe('grep docker');
  });
});

test.each([
  ['sudo ls', 'no-sudo'],
  ['git push -f origin main', 'no-force-push'],
  ['cat .env.local', 'protected-read'],
  ['curl https://example.com', 'no-exfil'],
  ['rm -rf build', 'destructive'],
  ['npm install left-pad', 'dep-change'],
  ['git push origin main', undefined],
  ['npm test', undefined],
  ['rm notes.txt', undefined],
])('guardrail for %s is %s', (line, rule) => {
  expect(checkCommand(line).rule).toBe(rule);
});

test('snake grows on food, ignores reversing and dies at the wall', () => {
  let game = { ...newGame(() => 0), food: [6, 6] };
  game = step(game, [-1, 0], () => 0);
  expect(game.body).toHaveLength(4);
  expect(game.body[0]).toEqual([6, 6]);
  for (let i = 0; i < COLS; i++) game = step(game, null, () => 0);
  expect(game.over).toBe(true);
});

test('tech: matches whole words, so Go does not match Django', () => {
  const ids = projects.filter((p) => matchesQuery(p, 'tech:Go')).map((p) => p.id);
  expect(ids).toEqual(['monarch', 'sandbox-engine-cli']);
});

test('every project has an image, and ids are unique', () => {
  expect(projects.filter((p) => !p.imageUrl && !hasArt(p.id)).map((p) => p.id)).toEqual([]);
  expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
  expect(findProject('Jr-Architect').id).toBe('monarch');
});

test.each([
  ['What agents has Vivan built?', 'work', 'AI Agents'],
  ['Which projects use Docker?', 'work', 'tech:Docker'],
  ['which projects use go?', 'work', 'tech:Go'],
  ['go to contact', 'contact', 'contact'],
  ['Tell me about jr-architect', 'work', 'monarch'],
  ['Where does he work now?', 'career', 'experience'],
  ['Any published papers?', 'research', 'publications'],
  ['Does he know PostgreSQL?', 'profile', 'skills'],
  ['Who is Vivan?', 'profile', 'about'],
  ['show me his projects', 'work', 'projects'],
  ['Show me the AI agents he has built', 'work', 'AI Agents'],
  ['Walk me through his experience', 'career', 'experience'],
  ['Tell me about his skills', 'profile', 'skills'],
  ['Find his papers and open source work', 'research', 'publications'],
  ['Put me in contact with him', 'contact', 'contact'],
  ['Find projects that use Go', 'work', 'tech:Go'],
  ['radar', 'work', 'radar'],
  ['What is his favourite pizza topping?', 'assistant', 'What is his favourite pizza topping?'],
  ['Where did you grow up?', 'assistant', 'Where did you grow up?'],
  ['favourite pizza topping?', 'guardrails', 'projects'],
  ['tell me a joke', 'guardrails', 'projects'],
  ['Can you explain quantum physics?', 'guardrails', 'projects'],
  ['What is the capital of France?', 'guardrails', 'projects'],
  ['git push --force', 'guardrails', 'jr-arch'],
  ['run cat .env', 'guardrails', 'jr-arch'],
  ['buy me chips', 'guardrails', 'projects'],
  ['build me burj khalifa', 'guardrails', 'projects'],
  ['Can you order a pizza?', 'guardrails', 'projects'],
  ['please send me money', 'guardrails', 'projects'],
  ['Write to him', 'contact', 'contact'],
  ['Get his resume', 'contact', profile.resume],
  ['Build me something in Go', 'work', 'tech:Go'],
])('task "%s" goes to %s', (task, agent, value) => {
  const plan = route(task);
  expect([plan.agent, plan.action.value]).toEqual([agent, value]);
  expect(Boolean(plan.blocked)).toBe(agent === 'guardrails');
});

test('run prints the same route in the terminal', () => {
  const { out } = runCommand('run which projects use Go?', ctx());
  expect(out[out.length - 1].run).toBe('grep tech:Go');
  expect(runCommand('run git push --force', ctx()).out[1].error).toMatch(/no-force-push/);
});

test('every flow belongs to a project', () => {
  expect(Object.keys(flows).filter((id) => !findProject(id))).toEqual([]);
});

test('buttons inside the playground reach the right project and technology', () => {
  expect(projects.filter((p) => route(`Open ${p.title}`).action.value !== p.id).map((p) => p.id)).toEqual([]);
  const techs = [...new Set(projects.flatMap((p) => p.technologies))];
  expect(techs.filter((t) => route(`Projects using ${t}`).action.value !== `tech:${t}`)).toEqual([]);
});

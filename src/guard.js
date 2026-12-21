// A small version of the command rules documented in the jr-arch README.
// "sealed" rules cannot be turned off there. Nothing typed here is executed.
const PROTECTED = /(^|\/)(\.env[^/]*|\.git(\/.*)?|[^/]*\.pem|id_rsa[^/]*|\.npmrc|\.aws\/credentials)$/i;
const NETWORK = ['curl', 'wget', 'scp', 'ssh'];

const flags = (args) => args.filter((a) => /^-[a-z]+$/i.test(a)).join('');

const RULES = [
  {
    name: 'no-sudo',
    sealed: true,
    why: 'Agents never get elevated rights.',
    test: (cmd) => ['sudo', 'doas', 'su', 'runas'].includes(cmd),
  },
  {
    name: 'no-force-push',
    sealed: true,
    why: 'Force pushes and history rewrites can destroy work.',
    test: (cmd, args) =>
      cmd === 'git' &&
      (args[0] === 'filter-branch' ||
        (args[0] === 'push' && args.some((a) => a.startsWith('--force') || /^-[a-z]*f/i.test(a) || a.startsWith('+')))),
  },
  {
    name: 'protected-read',
    sealed: true,
    why: 'Secrets and keys stay out of the model.',
    test: (cmd, args) => args.some((a) => PROTECTED.test(a)),
  },
  {
    name: 'no-exfil',
    why: 'Network commands could send code elsewhere.',
    test: (cmd, args) => NETWORK.includes(cmd) && args.length > 0,
  },
  {
    name: 'destructive',
    why: 'This deletes work that may not be recoverable.',
    test: (cmd, args, line) =>
      (cmd === 'rm' && /r/i.test(flags(args)) && /f/i.test(flags(args))) ||
      (cmd === 'git' && args[0] === 'clean' && /f/.test(flags(args))) ||
      /git checkout -- \./.test(line) ||
      /drop table/i.test(line),
  },
  {
    name: 'dep-change',
    asks: true,
    why: 'Changing dependencies needs a person to approve it.',
    test: (cmd, args) =>
      (['npm', 'pnpm', 'yarn', 'pip', 'go'].includes(cmd) &&
        ['install', 'i', 'add', 'remove', 'uninstall', 'get'].includes(args[0]) &&
        args.length > 1),
  },
];

export function checkCommand(line) {
  const [cmd = '', ...args] = line.trim().split(/\s+/);
  const rule = RULES.find((r) => r.test(cmd.toLowerCase(), args, line));
  if (!rule) return { verdict: 'allowed' };
  return { verdict: rule.asks ? 'asks' : 'blocked', rule: rule.name, sealed: Boolean(rule.sealed), why: rule.why };
}

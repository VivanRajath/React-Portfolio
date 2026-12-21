import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import Snake from './Snake';
import { askAssistant } from './assistant';
import { isCommand, runCommand, suggest } from './shell';
import './Terminal.css';

const FIRST_COMMAND = 'neofetch';
const STARTERS = ['help', 'agents', 'playground', 'guard', 'ask', 'neofetch', 'cat monarch', 'theme', 'snake'];
const SWATCHES = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'text'];
const MODE_STARTERS = {
  guard: ['git push --force', 'sudo rm -rf /', 'cat .env', 'npm install left-pad', 'npm test', 'exit'],
  ask: ['What did he build in Go?', 'Tell me about Monarch', 'exit'],
};

const prefersReducedMotion = () =>
  !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Line({ line, run }) {
  if (typeof line === 'string') return <p>{line}</p>;
  if (line.error) return <p className="term-error">{line.error}</p>;
  if (line.warn) return <p className="term-warn">{line.warn}</p>;
  if (line.ok) return <p className="term-ok">{line.ok}</p>;
  if (line.pre) return <pre className="term-pre">{line.pre}</pre>;
  if (line.logo) {
    return (
      <div className="term-fetch">
        <pre className="term-pre" aria-hidden="true">{line.logo}</pre>
        <div>
          {line.rows.map((row) => <Line key={row.label} line={row} run={run} />)}
          <p className="term-swatches" aria-hidden="true">
            {SWATCHES.map((name) => <span key={name} style={{ background: `var(--${name})` }} />)}
          </p>
        </div>
      </div>
    );
  }
  if (line.href) {
    const external = line.href.startsWith('http');
    return (
      <p>
        <a href={line.href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>{line.label}</a>
      </p>
    );
  }
  return (
    <p className="term-row">
      {line.run ? (
        <button type="button" onClick={() => run(line.run)}>{line.label}</button>
      ) : (
        <span className="term-label">{line.label}</span>
      )}
      <span>{line.text}</span>
    </p>
  );
}

// The prompt line as drawn under the real input: the command turns green when it
// exists and red when it does not, and the best suggestion follows in grey.
function Highlight({ input, mode, ghost }) {
  const [, space, name, rest] = input.match(/^(\s*)(\S*)([\s\S]*)$/);
  let kind = '';
  if (!mode && name) {
    if (isCommand(name)) kind = 'term-ok';
    else if (!ghost) kind = 'term-error';
  }
  return (
    <>
      {space}<span className={kind}>{name}</span>{rest}
      <span className="term-ghost">{ghost}</span>
    </>
  );
}

function Terminal({ actions, theme, ready = true }) {
  const [entries, setEntries] = useState([]);
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState('~');
  const [mode, setMode] = useState(null);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const history = useRef([]);
  const historyAt = useRef(0);
  const chat = useRef([]);
  const nextId = useRef(0);
  const touched = useRef(false);
  const screenRef = useRef(null);
  const inputRef = useRef(null);
  const paintRef = useRef(null);

  const prompt = mode ? `${mode}>` : `${cwd} $`;
  const suggestions = useMemo(
    () => (busy ? [] : suggest(input, { cwd, mode, history: history.current }).slice(0, 6)),
    [input, cwd, mode, busy]
  );
  const ghost = suggestions[0]?.toLowerCase().startsWith(input.toLowerCase())
    ? suggestions[0].slice(input.length)
    : '';

  const print = (command, out) => {
    const id = nextId.current++;
    setEntries((prev) => [...prev, { id, prompt, command, out }]);
    return id;
  };

  const run = async (command) => {
    if (busy) return;
    touched.current = true;
    setInput('');
    if (command.trim()) history.current.push(command);
    historyAt.current = history.current.length;

    const result = runCommand(command, {
      ...actions,
      cwd,
      mode,
      theme,
      history: history.current,
      openUrl: (url) => window.open(url, '_blank', 'noopener'),
      // Earlier turns go along, so follow-up questions work.
      ask: async (question) => {
        const answer = await askAssistant(question, chat.current.slice(-8));
        chat.current.push({ sender: 'user', text: question }, { sender: 'bot', text: answer });
        return answer;
      },
    });

    if (result instanceof Promise) {
      const id = print(command, ['Thinking...']);
      setBusy(true);
      const { out } = await result;
      setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, out } : e)));
      setBusy(false);
      return;
    }
    if (result.clear) {
      setEntries([]);
      return;
    }
    print(command, result.out);
    if (result.cwd) setCwd(result.cwd);
    if (result.mode !== undefined) setMode(result.mode);
    if (result.game) setPlaying(true);
    if (/^\s*open\b/.test(command)) setMaximized(false);
  };

  // Effects below always call the latest version of run.
  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });

  // Type the first command once the terminal can be seen, unless the visitor gets there first.
  useEffect(() => {
    if (!ready || touched.current) return undefined;
    if (prefersReducedMotion()) {
      if (!touched.current) runRef.current(FIRST_COMMAND);
      return undefined;
    }
    let typed = 0;
    const type = () => {
      if (touched.current) {
        clearInterval(timer);
      } else if (typed < FIRST_COMMAND.length) {
        typed += 1;
        setInput(FIRST_COMMAND.slice(0, typed));
      } else {
        clearInterval(timer);
        runRef.current(FIRST_COMMAND);
      }
    };
    const timer = setInterval(type, 70);
    return () => clearInterval(timer);
  }, [ready]);

  const focusPrompt = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  // Ctrl+` brings the terminal up from anywhere on the page.
  useEffect(() => {
    const show = () => {
      actions.goTo('home');
      focusPrompt();
    };
    const onKeyDown = (e) => {
      if (e.ctrlKey && (e.key === '`' || e.code === 'Backquote')) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('show-terminal', show);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('show-terminal', show);
    };
  }, [actions, focusPrompt]);

  // Scroll inside the terminal only, never the page.
  useEffect(() => {
    // The opening screen stays at the top, so its logo is visible on phones.
    if (screenRef.current) screenRef.current.scrollTop = nextId.current > 1 ? screenRef.current.scrollHeight : 0;
  }, [entries, playing, maximized]);

  // Keep the drawn text lined up with the input when a long command scrolls.
  const syncScroll = () => {
    if (paintRef.current && inputRef.current) paintRef.current.scrollLeft = inputRef.current.scrollLeft;
  };
  useEffect(syncScroll, [input]);

  const recall = (step) => {
    const at = Math.min(history.current.length, Math.max(0, historyAt.current + step));
    historyAt.current = at;
    setInput(history.current[at] || '');
  };

  const onKeyDown = (e) => {
    const atEnd = e.target.selectionStart === input.length && e.target.selectionEnd === input.length;
    const plain = !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      recall(e.key === 'ArrowUp' ? -1 : 1);
    } else if (plain && ghost && (e.key === 'Tab' || ((e.key === 'ArrowRight' || e.key === 'End') && atEnd))) {
      setInput(input + ghost);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      setEntries([]);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && e.target.selectionStart === e.target.selectionEnd) {
      print(`${input}^C`, []);
      setInput('');
      if (!busy) setMode(null);
    } else if (e.key === 'Escape' && maximized) {
      setMaximized(false);
    } else {
      return;
    }
    e.preventDefault();
  };

  // Clicking empty space focuses the prompt, unless text is being selected.
  const onScreenClick = (e) => {
    if (e.target.closest('a, button, .snake') || window.getSelection()?.toString()) return;
    focusPrompt();
  };

  const quitSnake = (score) => {
    setPlaying(false);
    print('', [`You scored ${score}.`, { run: 'snake', label: 'snake', text: 'play again' }]);
    setTimeout(focusPrompt, 0);
  };

  const chips = suggestions.length ? suggestions : MODE_STARTERS[mode] || STARTERS;
  const SizeIcon = maximized ? Minimize2 : Maximize2;

  return (
    <div className={`terminal ${maximized ? 'maximized' : ''}`} role="group" aria-label="Terminal">
      <div className="term-bar">
        <span>{mode ? `${mode} session` : `vivan: ${cwd}`}</span>
        <button
          type="button"
          onClick={() => setMaximized(!maximized)}
          aria-label={maximized ? 'Shrink terminal' : 'Expand terminal'}
        >
          <SizeIcon size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="term-screen" ref={screenRef} onClick={onScreenClick}>
        <div role="log">
          {entries.map((entry) => (
            <div className="term-entry" key={entry.id}>
              {entry.command && (
                <p className="term-command"><span aria-hidden="true">{entry.prompt} </span>{entry.command}</p>
              )}
              {entry.out.map((line, i) => <Line key={i} line={line} run={run} />)}
            </div>
          ))}
        </div>

        {playing ? (
          <Snake onExit={quitSnake} />
        ) : (
          <form
            className="term-prompt"
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
            }}
          >
            <span className="term-ps1" aria-hidden="true">{prompt}</span>
            <span className="term-input">
              <span className="term-paint" ref={paintRef} aria-hidden="true">
                {input ? (
                  <Highlight input={input} mode={mode} ghost={ghost} />
                ) : (
                  <span className="term-ghost">{entries.length && !mode ? 'type help, or pick one below' : ''}</span>
                )}
              </span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => {
                  touched.current = true;
                  setInput(e.target.value);
                }}
                onFocus={() => {
                  // Stop the typed intro and hand over a clean prompt.
                  if (!touched.current) setInput('');
                  touched.current = true;
                }}
                onScroll={syncScroll}
                onKeyDown={onKeyDown}
                aria-label="Type a command"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck="false"
              />
            </span>
          </form>
        )}
      </div>

      {!playing && (
        <div className="term-shortcuts" role="group" aria-label="Commands to try">
          {chips.map((c) => (
            <button
              key={c}
              type="button"
              disabled={busy}
              onClick={() => {
                // A folder is only half a command: fill it in and keep typing.
                if (!mode && c.endsWith('/')) {
                  setInput(c);
                  focusPrompt();
                } else {
                  run(c);
                }
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Terminal;

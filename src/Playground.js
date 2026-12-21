import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { agents, findAgent, route } from './agents';
import AgentOutput from './AgentOutput';
import useMedia from './useMedia';
import './Playground.css';

const STEP_MS = 650;
const TEAM = agents.slice(2);
const EDGES = [['orchestrator', 'guardrails'], ...TEAM.map((a) => ['guardrails', a.id])];

// One example per agent.
export const JOBS = {
  work: 'Show me the AI agents he has built',
  career: 'Walk me through his experience',
  profile: 'Tell me about his skills',
  research: 'Find his papers and open source work',
  contact: 'Put me in contact with him',
  guardrails: 'git push --force',
};

// Node centres, in percent of the canvas.
const WIDE = {
  orchestrator: [16, 50],
  guardrails: [48, 50],
  ...Object.fromEntries(TEAM.map((a, i) => [a.id, [82, 10 + i * 16]])),
};
const NARROW = {
  orchestrator: [50, 9],
  guardrails: [50, 31],
  ...Object.fromEntries(TEAM.map((a, i) => [a.id, [i % 2 ? 77 : 23, 53 + Math.floor(i / 2) * 19]])),
};

const curve = ([x1, y1], [x2, y2], narrow) =>
  narrow
    ? `M${x1},${y1} C${x1},${y2} ${x1},${y2} ${x2},${y2}`
    : `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function Canvas({ steps, at, picked, setPicked }) {
  const narrow = useMedia('(max-width: 600px)', false);
  const [moved, setMoved] = useState({});
  const canvasRef = useRef(null);
  const drag = useRef(null);

  // Positions are per layout, so start again when the layout changes.
  useEffect(() => setMoved({}), [narrow]);

  const place = (id) => moved[id] || (narrow ? NARROW : WIDE)[id];

  const statusOf = (id) => {
    const i = steps.findIndex((s) => s.agent === id);
    if (i < 0 || i > at) return 'idle';
    if (i === at) return 'working';
    return steps[i].blocked ? 'blocked' : 'done';
  };

  // Mouse and pen move nodes. Touch is left alone so the page still scrolls.
  const onPointerDown = (e, id) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const [x, y] = place(id);
    drag.current = { id, x, y, fromX: e.clientX, fromY: e.clientY, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || !e.buttons) return;
    const dx = e.clientX - d.fromX;
    const dy = e.clientY - d.fromY;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    d.moved = true;
    const box = canvasRef.current.getBoundingClientRect();
    setMoved((m) => ({
      ...m,
      [d.id]: [clamp(d.x + (dx / box.width) * 100, 12, 88), clamp(d.y + (dy / box.height) * 100, 7, 93)],
    }));
  };
  const onNodeClick = (id) => {
    const wasDrag = drag.current?.moved;
    drag.current = null;
    if (!wasDrag) setPicked(picked === id ? null : id);
  };

  return (
    <div className="canvas" ref={canvasRef} role="group" aria-label="Agent team">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {EDGES.map(([from, to]) => (
          <path
            key={to}
            className={`edge edge-${statusOf(to)}`}
            style={{ '--agent': `var(--${findAgent(to).color})` }}
            d={curve(place(from), place(to), narrow)}
          />
        ))}
      </svg>
      {agents.map((a) => {
        const [x, y] = place(a.id);
        const status = statusOf(a.id);
        return (
          <button
            key={a.id}
            type="button"
            className={`node node-${status}`}
            style={{ left: `${x}%`, top: `${y}%`, '--agent': `var(--${a.color})` }}
            aria-pressed={picked === a.id}
            onPointerDown={(e) => onPointerDown(e, a.id)}
            onPointerMove={onPointerMove}
            onClick={() => onNodeClick(a.id)}
          >
            {a.name}
            <span className="node-status">{status}</span>
          </button>
        );
      })}
    </div>
  );
}

// A full screen for giving the agents tasks. Everything they find is shown here.
function Playground({ onSkip }) {
  const still = useMedia('(prefers-reduced-motion: reduce)', true);
  const [input, setInput] = useState('');
  const [picked, setPicked] = useState(null);
  // Every task so far. "at" is the step a run has reached; past the last, it is done.
  const [runs, setRuns] = useState([]);
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const latestRef = useRef(null);
  const chat = useRef([]);

  const latest = runs[runs.length - 1];
  const working = Boolean(latest) && latest.at < latest.plan.steps.length;

  useEffect(() => {
    const previous = document.activeElement;
    // Focusing the input on a phone would open the keyboard over the canvas.
    const touch = window.matchMedia?.('(hover: none)').matches;
    (touch ? boxRef : inputRef).current.focus({ preventScroll: true });
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = '';
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!working) return undefined;
    const timer = setTimeout(
      () =>
        setRuns((all) =>
          all.map((r, i) => (i === all.length - 1 ? { ...r, at: still ? r.plan.steps.length : r.at + 1 } : r))
        ),
      still ? 0 : STEP_MS
    );
    return () => clearTimeout(timer);
  }, [runs, working, still]);

  // Bring a finished answer into view from its start.
  useEffect(() => {
    if (latest && !working) latestRef.current?.scrollIntoView({ block: 'start' });
  }, [latest, working]);

  const start = useCallback((task) => {
    if (!task.trim()) return;
    setPicked(null);
    setInput('');
    setRuns((all) => [
      ...all.map((r) => ({ ...r, at: r.plan.steps.length })),
      { id: all.length, plan: route(task), at: 0 },
    ]);
  }, []);

  const card = picked && findAgent(picked);

  return (
    <div
      className="playground"
      role="dialog"
      aria-modal="true"
      aria-labelledby="playground-title"
      tabIndex={-1}
      ref={boxRef}
      onKeyDown={(e) => e.key === 'Escape' && onSkip()}
    >
      <header className="playground-bar">
        <h2 id="playground-title">Agent Playground</h2>
        <button type="button" className="button" onClick={onSkip}>Skip to site</button>
      </header>

      <div className="playground-body">
        <div className="playground-team">
          <Canvas steps={latest?.plan.steps || []} at={latest?.at || 0} picked={picked} setPicked={setPicked} />
          {card && (
            <div className="agent-card" style={{ '--agent': `var(--${card.color})` }}>
              <p><strong>{card.name} agent.</strong> {card.role}</p>
              {JOBS[card.id] && (
                <button type="button" className="link-button" onClick={() => start(JOBS[card.id])}>Try: {JOBS[card.id]}</button>
              )}
            </div>
          )}
          <form
            className="studio-task"
            onSubmit={(e) => {
              e.preventDefault();
              start(input);
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell the agents what to do"
              aria-label="Tell the agents what to do"
              autoComplete="off"
            />
            <button type="submit" aria-label="Run task" disabled={!input.trim()}>
              <ArrowUp size={18} aria-hidden="true" />
            </button>
          </form>
        </div>

        <div className="playground-output" role="log" aria-label="Results">
          {!runs.length && (
            <div className="playground-start">
              <h3>Tell the agents what you need</h3>
              <p>
                They work for Vivan Rajath and know his projects, experience and research. Type a task,
                or start with one of these. Simple rules pick the agent; questions none of them cover go
                to a live AI model.
              </p>
              <ul className="jobs" aria-label="Jobs the agents can do">
                {Object.entries(JOBS).map(([id, task]) => {
                  const agent = findAgent(id);
                  return (
                    <li key={id}>
                      <button type="button" style={{ '--agent': `var(--${agent.color})` }} onClick={() => start(task)}>
                        <span className="job-agent">{agent.name}</span>
                        {task}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {runs.map((run) => {
            const { plan } = run;
            const done = run.at >= plan.steps.length;
            return (
              <section key={run.id} className="run" ref={run === latest ? latestRef : undefined}>
                <h3>{plan.task}</h3>
                <ol className="trace">
                  {plan.steps.slice(0, run.at + 1).map((step) => (
                    <li key={step.agent} style={{ '--agent': `var(--${findAgent(step.agent).color})` }}>
                      <span className="trace-agent">{findAgent(step.agent).name}</span>
                      <span className={step.blocked ? 'trace-blocked' : 'trace-step'}>{step.text}</span>
                    </li>
                  ))}
                </ol>
                {done && (
                  <div style={{ '--agent': `var(--${findAgent(plan.agent).color})` }}>
                    {plan.action.kind !== 'chat' && <p className="run-answer">{plan.answer}</p>}
                    <AgentOutput plan={plan} start={start} chat={chat} />
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Playground;

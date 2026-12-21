import React, { useEffect, useRef, useState } from 'react';
import { COLS, ROWS, newGame, step } from './snake-game';

const TURNS = {
  ArrowUp: [0, -1], w: [0, -1],
  ArrowDown: [0, 1], s: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0],
};
const PAD = [['Left', 'ArrowLeft'], ['Up', 'ArrowUp'], ['Down', 'ArrowDown'], ['Right', 'ArrowRight']];

function Snake({ onExit }) {
  const [game, setGame] = useState(() => newGame());
  const turn = useRef(null);
  const boardRef = useRef(null);
  const score = game.body.length - 3;

  useEffect(() => boardRef.current.focus({ preventScroll: true }), []);

  useEffect(() => {
    if (game.over) return undefined;
    const timer = setTimeout(() => {
      setGame(step(game, turn.current));
      turn.current = null;
    }, Math.max(70, 150 - score * 4));
    return () => clearTimeout(timer);
  }, [game, score]);

  const restart = () => {
    turn.current = null;
    setGame(newGame());
    boardRef.current.focus({ preventScroll: true });
  };

  const onKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key.toLowerCase() === 'c') onExit(score);
      return;
    }
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (TURNS[key]) turn.current = TURNS[key];
    else if (key === 'q' || key === 'Escape') onExit(score);
    else if (key === 'Enter' && game.over) restart();
    else return;
    e.preventDefault();
  };

  const cells = new Map(game.body.map(([x, y], i) => [`${x},${y}`, i ? 'body' : 'head']));
  if (game.food) cells.set(game.food.join(), 'food');

  return (
    <div className="snake">
      <div
        ref={boardRef}
        className="snake-board"
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
        tabIndex={0}
        role="application"
        aria-label="Snake. Arrow keys turn, Escape quits."
        onKeyDown={onKeyDown}
      >
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span key={i} className={cells.get(`${i % COLS},${Math.floor(i / COLS)}`)} />
        ))}
      </div>
      <p aria-live="polite">
        {game.over ? `Game over. You scored ${score}. Press Enter to play again.` : `Score ${score}. Arrow keys or WASD to turn, Esc to quit.`}
      </p>
      <div className="snake-pad">
        {PAD.map(([label, key]) => (
          <button key={key} type="button" onClick={() => { turn.current = TURNS[key]; }}>{label}</button>
        ))}
        {game.over && <button type="button" onClick={restart}>Play again</button>}
        <button type="button" onClick={() => onExit(score)}>Quit</button>
      </div>
    </div>
  );
}

export default Snake;

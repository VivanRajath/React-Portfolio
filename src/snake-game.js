export const COLS = 20;
export const ROWS = 12;

const same = (a, b) => a[0] === b[0] && a[1] === b[1];

function placeFood(body, rand) {
  const free = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) if (!body.some((b) => same(b, [x, y]))) free.push([x, y]);
  }
  return free[Math.floor(rand() * free.length)];
}

export function newGame(rand = Math.random) {
  const body = [[5, 6], [4, 6], [3, 6]];
  return { body, dir: [1, 0], food: placeFood(body, rand), over: false };
}

// Moves one step. `turn` is ignored when it would reverse into the body.
export function step(game, turn, rand = Math.random) {
  if (game.over) return game;
  const reverse = turn && turn[0] === -game.dir[0] && turn[1] === -game.dir[1];
  const dir = turn && !reverse ? turn : game.dir;
  const head = [game.body[0][0] + dir[0], game.body[0][1] + dir[1]];
  const eats = same(head, game.food);
  const rest = eats ? game.body : game.body.slice(0, -1);
  const hitWall = head[0] < 0 || head[1] < 0 || head[0] >= COLS || head[1] >= ROWS;
  if (hitWall || rest.some((b) => same(b, head))) return { ...game, over: true };
  const body = [head, ...rest];
  return { body, dir, over: false, food: eats ? placeFood(body, rand) : game.food };
}

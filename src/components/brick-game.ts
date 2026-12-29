/** Brick breaker rules. One unit is one brick; no drawing or input here. */

type Point = { x: number; y: number };

export const FIELD_MARGIN = 2;
export const BALL_RADIUS = 0.5;
export const PADDLE = { width: 7, height: 0.55 };
export const LIVES = 3;

const BRICK = { inset: 0.1, size: 0.8 };
const START_SPEED = 15;
const END_SPEED = 23;
const LAUNCH_DELAY = 0.9;
/** Widest bounce off the paddle, from straight up. */
const MAX_ANGLE = Math.PI / 3;
/** With this few bricks left, bounces aim at one, so the end never drags. */
const AIM_BELOW = 14;
const STEP = 1 / 240;

export type Game = ReturnType<typeof createGame>;

export function createField(bricks: Point[], columns: number, lines: number) {
  const height = FIELD_MARGIN + lines + 14;
  return {
    width: columns + FIELD_MARGIN * 2,
    height,
    paddleY: height - 6,
    bricks: bricks.map(({ x, y }) => ({
      x: x + FIELD_MARGIN + BRICK.inset,
      y: y + FIELD_MARGIN + BRICK.inset,
      size: BRICK.size,
    })),
  };
}

export type Field = ReturnType<typeof createField>;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Where the paddle and ball wait before the first launch. */
export function startPosition(field: Field) {
  const x = field.width * 0.38;
  return { paddle: x, ball: { x, y: field.paddleY - 1.5 } };
}

export function createGame(field: Field) {
  const { width, height, paddleY, bricks } = field;
  const { paddle, ball } = startPosition(field);
  const game = {
    paddle,
    ball,
    velocity: { x: 0, y: 0 },
    alive: bricks.map(() => true),
    left: bricks.length,
    lives: LIVES,
    movePaddle,
    advance,
  };
  let wait = LAUNCH_DELAY;

  function movePaddle(x: number) {
    game.paddle = clamp(x, PADDLE.width / 2, width - PADDLE.width / 2);
  }

  /** Sends the ball upwards; the angle is measured from straight up. */
  function shoot(angle: number) {
    const broken = 1 - game.left / bricks.length;
    const speed = START_SPEED + (END_SPEED - START_SPEED) * broken;
    game.velocity.x = Math.sin(angle) * speed;
    game.velocity.y = -Math.cos(angle) * speed;
  }

  function aim(angle: number) {
    if (game.left > AIM_BELOW) return angle;
    const angles = bricks.flatMap((brick, i) =>
      game.alive[i]
        ? [
            Math.atan2(
              brick.x + brick.size / 2 - ball.x,
              ball.y - brick.y - brick.size / 2,
            ),
          ]
        : [],
    );
    return angles.reduce((best, next) =>
      Math.abs(next - angle) < Math.abs(best - angle) ? next : best,
    );
  }

  function hitBrick() {
    let hit = -1;
    let nearest = BALL_RADIUS;
    let dx = 0;
    let dy = 0;
    bricks.forEach((brick, i) => {
      if (!game.alive[i]) return;
      const x = ball.x - clamp(ball.x, brick.x, brick.x + brick.size);
      const y = ball.y - clamp(ball.y, brick.y, brick.y + brick.size);
      const distance = Math.hypot(x, y);
      if (distance >= nearest) return;
      [hit, nearest, dx, dy] = [i, distance, x, y];
    });
    if (hit < 0) return;
    game.alive[hit] = false;
    game.left--;
    const { velocity } = game;
    if (Math.abs(dx) > Math.abs(dy)) {
      velocity.x = Math.abs(velocity.x) * Math.sign(dx);
    } else {
      velocity.y = Math.abs(velocity.y) * (Math.sign(dy) || 1);
    }
  }

  function step(seconds: number) {
    const { velocity } = game;
    if (wait > 0) {
      ball.x = game.paddle;
      ball.y = paddleY - 1.5;
      wait -= seconds;
      if (wait <= 0) shoot((Math.random() < 0.5 ? -1 : 1) * 0.35);
      return;
    }
    const wasAbove = ball.y + BALL_RADIUS <= paddleY;
    ball.x += velocity.x * seconds;
    ball.y += velocity.y * seconds;

    if (ball.x < BALL_RADIUS) velocity.x = Math.abs(velocity.x);
    if (ball.x > width - BALL_RADIUS) velocity.x = -Math.abs(velocity.x);
    if (ball.y < BALL_RADIUS) velocity.y = Math.abs(velocity.y);

    const offset = (ball.x - game.paddle) / (PADDLE.width / 2 + BALL_RADIUS);
    if (
      wasAbove &&
      ball.y + BALL_RADIUS > paddleY &&
      Math.abs(offset) <= 1
    ) {
      ball.y = paddleY - BALL_RADIUS;
      shoot(clamp(aim(offset * MAX_ANGLE), -MAX_ANGLE, MAX_ANGLE));
    }
    hitBrick();

    if (ball.y > height + BALL_RADIUS) {
      game.lives--;
      wait = LAUNCH_DELAY;
    }
  }

  /** Moves the game on, in steps too short for the ball to skip a brick. */
  function advance(seconds: number) {
    const steps = Math.ceil(seconds / STEP);
    for (let i = 0; i < steps && game.left && game.lives; i++) {
      step(seconds / steps);
    }
  }

  return game;
}

import type { GameStats, MountGame } from "../types";

const W = 800;
const H = 600;
const MAX_DT = 0.05;

const COLORS = {
  background: "#000",
  ship: "#00f5ff",
  asteroid: "#ff006e",
  bullet: "#f5ff00",
  powerUp: "#00ff88",
  flame: "rgba(255, 130, 0, 0.85)",
};
const GLOW = 10;
const PARTICLE_GLOW = 5;

const START_LIVES = 3;
const RESPAWN_DELAY = 2;
const SPAWN_SAFE_DIST = 130;

const SHIP_RADIUS = 12;
const SHIP_NOSE = 21;
const SHIP_ROTATION = 3.5; // rad/s
const SHIP_THRUST = 260; // px/s²
const SHIP_DRAG = 0.987; // per frame at 60 Hz
const SHIP_INVINCIBILITY = 3;

const SHOOT_COOLDOWN = 0.2;
const BULLET_SPEED = 520;
const BULLET_TTL = 1.1;
const BULLET_RADIUS = 2;

const POWERUP_DROP_CHANCE = 0.15;
const POWERUP_GUARANTEED_KILLS = 5;
const POWERUP_DURATION = 5;
const POWERUP_TTL = 12;
const POWERUP_RADIUS = 12;
const TRIPLE_SPREAD = 0.18;

type AsteroidSize = 1 | 2 | 3;
const ASTEROIDS: Record<AsteroidSize, { radius: number; speed: number; points: number }> = {
  1: { radius: 16, speed: 85, points: 100 },
  2: { radius: 30, speed: 55, points: 50 },
  3: { radius: 50, speed: 32, points: 20 },
};

const GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "Space"]);

type Point = { x: number; y: number };
type Body = Point & { vx: number; vy: number };
type Bullet = Body & { ttl: number; dead: boolean };
type PowerUp = Body & { ttl: number; dead: boolean };
type Particle = Body & { ttl: number; life: number; color: string };
type Asteroid = Body & {
  size: AsteroidSize;
  radius: number;
  rot: number;
  rotSpeed: number;
  verts: Point[];
  dead: boolean;
};
type Ship = Body & {
  angle: number;
  thrusting: boolean;
  invincible: number;
  shootCooldown: number;
  tripleShot: number;
  dead: boolean;
};

const wrap = (v: number, max: number) => ((v % max) + max) % max;
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const rand = (min: number, max: number) => min + Math.random() * (max - min);
const randInt = (min: number, max: number) => Math.floor(rand(min, max + 1));

function velocity(angle: number, speed: number) {
  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
}

function moveWrapped(body: Body, dt: number) {
  body.x = wrap(body.x + body.vx * dt, W);
  body.y = wrap(body.y + body.vy * dt, H);
}

function createShip(tripleShot = 0): Ship {
  return {
    x: W / 2,
    y: H / 2,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    thrusting: false,
    invincible: SHIP_INVINCIBILITY,
    shootCooldown: 0,
    tripleShot,
    dead: false,
  };
}

function createAsteroid(x: number, y: number, size: AsteroidSize): Asteroid {
  const { radius, speed } = ASTEROIDS[size];
  const count = randInt(8, 13);
  const verts = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    const r = radius * rand(0.6, 1);
    return { x: Math.cos(angle) * r, y: Math.sin(angle) * r };
  });
  return {
    x,
    y,
    ...velocity(rand(0, Math.PI * 2), speed + rand(-15, 15)),
    size,
    radius,
    rot: rand(0, Math.PI * 2),
    rotSpeed: rand(-1.2, 1.2),
    verts,
    dead: false,
  };
}

function splitAsteroid({ x, y, size }: Asteroid): Asteroid[] {
  if (size === 1) return [];
  const next: AsteroidSize = size === 3 ? 2 : 1;
  return [createAsteroid(x, y, next), createAsteroid(x, y, next)];
}

function spawnAsteroids(count: number): Asteroid[] {
  const center = { x: W / 2, y: H / 2 };
  return Array.from({ length: count }, () => {
    let spot: Point;
    do {
      spot = { x: rand(0, W), y: rand(0, H) };
    } while (dist(spot, center) < SPAWN_SAFE_DIST);
    return createAsteroid(spot.x, spot.y, 3);
  });
}

export const mountAsteroides: MountGame = (canvas, { onStatsChange, onGameOver }) => {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is not available");
  const ctx = context;
  canvas.width = W;
  canvas.height = H;

  let ship = createShip();
  let bullets: Bullet[] = [];
  let asteroids = spawnAsteroids(4);
  let particles: Particle[] = [];
  let powerUps: PowerUp[] = [];
  let powerUpSpawned = false;
  let kills = 0;
  let score = 0;
  let lives = START_LIVES;
  let level = 1;
  let state: "playing" | "dead" | "gameover" = "playing";
  let respawnTimer = 0;
  let clock = 0; // game time: stands still while paused

  // ── Input ───────────────────────────────────────────────────────────────────

  const held = new Set<string>();
  let shootQueued = false;

  const releaseKeys = () => {
    held.clear();
    shootQueued = false;
  };

  const acceptsInput = () => running && state !== "gameover";

  const onKeyDown = (event: KeyboardEvent) => {
    if (!acceptsInput() || !GAME_KEYS.has(event.code)) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    // `repeat` also covers a key still held after releaseKeys().
    if (event.code === "Space" && !event.repeat && !held.has("Space")) shootQueued = true;
    held.add(event.code);
  };

  const onKeyUp = (event: KeyboardEvent) => {
    if (!acceptsInput() || !GAME_KEYS.has(event.code)) return;
    // Release even with a modifier down, or the key would stay stuck.
    held.delete(event.code);
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault();
  };

  // ── Rules ───────────────────────────────────────────────────────────────────

  function explode(x: number, y: number, count: number, color: string) {
    for (let i = 0; i < count; i++) {
      const life = rand(0.4, 1.1);
      particles.push({
        x,
        y,
        ...velocity(rand(0, Math.PI * 2), rand(30, 130)),
        life,
        ttl: life,
        color,
      });
    }
  }

  function shoot() {
    if (ship.shootCooldown > 0) return;
    ship.shootCooldown = SHOOT_COOLDOWN;
    const x = ship.x + Math.cos(ship.angle) * SHIP_NOSE;
    const y = ship.y + Math.sin(ship.angle) * SHIP_NOSE;
    const spread = ship.tripleShot > 0 ? [-TRIPLE_SPREAD, 0, TRIPLE_SPREAD] : [0];
    for (const offset of spread) {
      bullets.push({
        x,
        y,
        ...velocity(ship.angle + offset, BULLET_SPEED),
        ttl: BULLET_TTL,
        dead: false,
      });
    }
  }

  function updateShip(dt: number) {
    if (ship.invincible > 0) ship.invincible -= dt;
    if (ship.shootCooldown > 0) ship.shootCooldown -= dt;
    if (ship.tripleShot > 0) ship.tripleShot -= dt;

    if (held.has("ArrowLeft")) ship.angle -= SHIP_ROTATION * dt;
    if (held.has("ArrowRight")) ship.angle += SHIP_ROTATION * dt;

    ship.thrusting = held.has("ArrowUp");
    if (ship.thrusting) {
      ship.vx += Math.cos(ship.angle) * SHIP_THRUST * dt;
      ship.vy += Math.sin(ship.angle) * SHIP_THRUST * dt;
    }

    const drag = Math.pow(SHIP_DRAG, dt * 60);
    ship.vx *= drag;
    ship.vy *= drag;
    moveWrapped(ship, dt);
  }

  function updateParticles(dt: number) {
    for (const p of particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.ttl -= dt;
    }
    particles = particles.filter((p) => p.ttl > 0);
  }

  function updateAsteroids(dt: number) {
    for (const a of asteroids) {
      moveWrapped(a, dt);
      a.rot += a.rotSpeed * dt;
    }
  }

  function moveExpiring<T extends Body & { ttl: number }>(items: T[], dt: number): T[] {
    for (const item of items) {
      moveWrapped(item, dt);
      item.ttl -= dt;
    }
    return items.filter((item) => item.ttl > 0);
  }

  function maybeDropPowerUp({ x, y }: Point) {
    if (powerUpSpawned) return;
    kills++;
    if (kills < POWERUP_GUARANTEED_KILLS && Math.random() >= POWERUP_DROP_CHANCE) return;
    powerUps.push({
      x,
      y,
      ...velocity(rand(0, Math.PI * 2), rand(20, 40)),
      ttl: POWERUP_TTL,
      dead: false,
    });
    powerUpSpawned = true;
  }

  function hitAsteroids() {
    const fragments: Asteroid[] = [];
    for (const b of bullets) {
      for (const a of asteroids) {
        if (a.dead || b.dead || dist(b, a) >= a.radius) continue;
        b.dead = true;
        a.dead = true;
        score += ASTEROIDS[a.size].points;
        explode(a.x, a.y, a.size * 5, COLORS.asteroid);
        fragments.push(...splitAsteroid(a));
        maybeDropPowerUp(a);
      }
    }
    asteroids = asteroids.filter((a) => !a.dead).concat(fragments);
    bullets = bullets.filter((b) => !b.dead);
  }

  function killShip() {
    explode(ship.x, ship.y, 14, COLORS.ship);
    ship.dead = true;
    lives--;
    if (lives <= 0) {
      state = "gameover";
      releaseKeys();
    } else {
      state = "dead";
      respawnTimer = RESPAWN_DELAY;
    }
  }

  function nextLevel() {
    level++;
    bullets = [];
    particles = [];
    powerUps = [];
    powerUpSpawned = false;
    kills = 0;
    ship = createShip(ship.tripleShot);
    asteroids = spawnAsteroids(3 + level);
  }

  function update(dt: number) {
    clock += dt;

    if (state === "gameover") {
      updateParticles(dt);
      return;
    }

    if (state === "dead") {
      respawnTimer -= dt;
      updateParticles(dt);
      updateAsteroids(dt);
      if (respawnTimer <= 0) {
        state = "playing";
        ship = createShip(ship.tripleShot);
      }
      return;
    }

    if (shootQueued) {
      shootQueued = false;
      shoot();
    }

    updateShip(dt);
    bullets = moveExpiring(bullets, dt);
    updateAsteroids(dt);
    updateParticles(dt);
    powerUps = moveExpiring(powerUps, dt);

    for (const p of powerUps) {
      if (dist(ship, p) < SHIP_RADIUS + POWERUP_RADIUS) {
        p.dead = true;
        ship.tripleShot = POWERUP_DURATION;
      }
    }
    powerUps = powerUps.filter((p) => !p.dead);

    hitAsteroids();

    if (
      ship.invincible <= 0 &&
      asteroids.some((a) => dist(ship, a) < SHIP_RADIUS + a.radius * 0.82)
    ) {
      killShip();
    }

    if (asteroids.length === 0) nextLevel();
  }

  // ── Drawing ─────────────────────────────────────────────────────────────────

  function neon(color: string, blur = GLOW) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  }

  function drawParticle(p: Particle) {
    ctx.save();
    neon(p.color, PARTICLE_GLOW);
    ctx.globalAlpha = p.ttl / p.life;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05);
    ctx.stroke();
    ctx.restore();
  }

  function drawAsteroid(a: Asteroid) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    neon(COLORS.asteroid);
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (const v of a.verts) ctx.lineTo(v.x, v.y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawPowerUp(p: PowerUp) {
    if (p.ttl < 2 && Math.floor(p.ttl * 8) % 2 === 0) return;
    const r = POWERUP_RADIUS * (0.85 + Math.sin(clock / 0.15) * 0.15);
    ctx.save();
    ctx.translate(p.x, p.y);
    neon(COLORS.powerUp);
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("3x", 0, 0);
    ctx.rotate(Math.PI / 4);
    ctx.lineWidth = 2;
    ctx.strokeRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }

  function drawBullet(b: Bullet) {
    ctx.save();
    neon(COLORS.bullet);
    ctx.beginPath();
    ctx.arc(b.x, b.y, BULLET_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShip() {
    if (ship.dead) return;
    if (ship.invincible > 0 && Math.floor(ship.invincible * 8) % 2 === 0) return;

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    neon(COLORS.ship);
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -9);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 9);
    ctx.closePath();
    ctx.stroke();

    if (ship.thrusting && Math.random() > 0.35) {
      neon(COLORS.flame);
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-8 - rand(6, 14), 0);
      ctx.lineTo(-8, 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTripleShotTimer() {
    if (ship.tripleShot <= 0) return;
    ctx.save();
    neon(COLORS.powerUp);
    ctx.font = "15px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`3x  ${ship.tripleShot.toFixed(1)}s`, 14, 46);
    ctx.restore();
  }

  function draw() {
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, W, H);
    particles.forEach(drawParticle);
    asteroids.forEach(drawAsteroid);
    powerUps.forEach(drawPowerUp);
    bullets.forEach(drawBullet);
    drawShip();
    drawTripleShotTimer();
  }

  // ── Loop ────────────────────────────────────────────────────────────────────

  let running = false;
  let frame = 0;
  let lastTime: number | null = null;
  let reported: GameStats = { score, lives, level };
  let gameOverReported = false;

  function report() {
    if (score !== reported.score || lives !== reported.lives || level !== reported.level) {
      reported = { score, lives, level };
      onStatsChange(reported);
    }
    if (state === "gameover" && !gameOverReported) {
      gameOverReported = true;
      onGameOver(reported);
    }
  }

  function loop(time: number) {
    const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DT);
    lastTime = time;
    // Scheduled before report(), so a callback can cancel it with pause() or destroy().
    frame = requestAnimationFrame(loop);
    update(dt);
    draw();
    report();
  }

  function pause() {
    running = false;
    cancelAnimationFrame(frame);
    releaseKeys();
  }

  function resume() {
    if (running || destroyed) return;
    running = true;
    lastTime = null;
    frame = requestAnimationFrame(loop);
  }

  let destroyed = false;

  function destroy() {
    destroyed = true;
    pause();
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", releaseKeys);
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", releaseKeys);
  resume();

  return { pause, resume, destroy };
};

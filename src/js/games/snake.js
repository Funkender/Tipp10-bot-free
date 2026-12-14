(() => {
  const canvas = document.querySelector('#snake-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const overlay = document.querySelector('[data-snake-overlay]');
  const overlayTitle = document.querySelector('[data-snake-title]');
  const overlayCopy = document.querySelector('[data-snake-copy]');
  const scoreEl = document.querySelector('[data-score]');
  const lengthEl = document.querySelector('[data-length]');
  const boostEl = document.querySelector('[data-boost]');
  const boostButton = document.querySelector('[data-boost-button]');
  const WORLD = { width: 2200, height: 1400 };
  const configs = {
    easy: { speed: 145, bots: 4, food: 95, turn: .018 },
    medium: { speed: 175, bots: 6, food: 110, turn: .024 },
    hard: { speed: 205, bots: 8, food: 125, turn: .032 }
  };
  let difficulty = localStorage.getItem('snake_difficulty') || 'medium';
  let player, bots = [], foods = [], score = 0, running = false, boost = false;
  let animation = 0, lastTime = 0, keyAngle = null;
  let view = { width: 0, height: 0, dpr: 1 };
  const colors = ['#87cfe0', '#d49a6a', '#8ed8bd', '#d798aa', '#b9a7e8', '#c3cf7c', '#e2a76f', '#84b7db'];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const rand = (min, max) => min + Math.random() * (max - min);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const wrap = (value, max) => (value + max) % max;
  const point = (x, y) => ({ x, y });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.width = Math.max(280, rect.width);
    view.height = Math.max(220, rect.height);
    canvas.width = Math.floor(view.width * view.dpr);
    canvas.height = Math.floor(view.height * view.dpr);
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    draw();
  }

  function makeSnake(x, y, angle, length, color, isBot = false) {
    const body = [];
    for (let i = 0; i < length * 5; i += 1) body.push(point(x - Math.cos(angle) * i * 5, y - Math.sin(angle) * i * 5));
    return { body, angle, targetAngle: angle, length, color, isBot, noise: rand(0, 10) };
  }

  function spawnBot(index) {
    const angle = rand(-Math.PI, Math.PI);
    return makeSnake(rand(180, WORLD.width - 180), rand(180, WORLD.height - 180), angle, rand(10, 18), colors[index % colors.length], true);
  }

  function addFood(count = 1, x, y) {
    for (let i = 0; i < count; i += 1) foods.push({ x: x ?? rand(45, WORLD.width - 45), y: y ?? rand(45, WORLD.height - 45), radius: rand(4, 8), hue: rand(0, 360), pulse: rand(0, Math.PI * 2) });
  }

  function reset() {
    player = makeSnake(WORLD.width / 2, WORLD.height / 2, 0, 12, '#8ed8bd');
    foods = [];
    addFood(configs[difficulty].food);
    bots = Array.from({ length: configs[difficulty].bots }, (_, index) => spawnBot(index));
    score = 0;
    boost = false;
    updateHud();
    draw();
  }

  function updateHud() {
    scoreEl.textContent = score;
    lengthEl.textContent = Math.max(12, Math.round(player?.length || 12));
    boostEl.textContent = boost ? 'aktiv' : 'bereit';
    boostButton?.classList.toggle('is-active', boost);
  }

  function setAngle(angle) {
    if (Number.isFinite(angle)) keyAngle = angle;
  }

  function aimFromPointer(event) {
    const rect = canvas.getBoundingClientRect();
    setAngle(Math.atan2(event.clientY - rect.top - rect.height / 2, event.clientX - rect.left - rect.width / 2));
  }

  function turnToward(current, target, amount) {
    const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
    return current + clamp(delta, -amount, amount);
  }

  function steerBot(bot, dt) {
    bot.noise += dt;
    const nearest = foods.reduce((best, food) => {
      const current = distance(bot.body[0], food);
      return !best || current < best.distance ? { food, distance: current } : best;
    }, null);
    if (nearest && nearest.distance < 540) bot.targetAngle = Math.atan2(nearest.food.y - bot.body[0].y, nearest.food.x - bot.body[0].x);
    else if (bot.noise > 2.1) { bot.targetAngle += rand(-.9, .9); bot.noise = 0; }
    const head = bot.body[0];
    if (head.x < 150 || head.x > WORLD.width - 150 || head.y < 150 || head.y > WORLD.height - 150) bot.targetAngle = Math.atan2(WORLD.height / 2 - head.y, WORLD.width / 2 - head.x);
    bot.angle = turnToward(bot.angle, bot.targetAngle, configs[difficulty].turn * dt * 60);
  }

  function moveSnake(snake, speed, dt) {
    const head = snake.body[0];
    snake.body.unshift(point(wrap(head.x + Math.cos(snake.angle) * speed * dt, WORLD.width), wrap(head.y + Math.sin(snake.angle) * speed * dt, WORLD.height)));
    while (snake.body.length > Math.max(60, Math.round(snake.length * 5))) snake.body.pop();
  }

  function eatFood(snake) {
    const head = snake.body[0];
    for (let i = foods.length - 1; i >= 0; i -= 1) {
      if (distance(head, foods[i]) < 18) {
        const food = foods.splice(i, 1)[0];
        snake.length += snake === player ? 1 : .55;
        if (snake === player) score += 10;
        addFood(1, food.x + rand(-30, 30), food.y + rand(-30, 30));
      }
    }
  }

  function hitBody(head, body, start = 16, radius = 15) {
    for (let i = start; i < body.length; i += 4) if (distance(head, body[i]) < radius) return true;
    return false;
  }

  function update(dt) {
    if (!running) return;
    const config = configs[difficulty];
    if (keyAngle !== null) player.angle = turnToward(player.angle, keyAngle, config.turn * dt * 60);
    moveSnake(player, config.speed * (boost && player.length > 14 ? 1.6 : 1), dt);
    eatFood(player);
    if (boost && player.length > 14) { player.length -= dt * 1.35; score = Math.max(0, score - Math.floor(dt * 3)); }
    bots.forEach(bot => { steerBot(bot, dt); moveSnake(bot, config.speed * .78, dt); eatFood(bot); });
    if (bots.some(bot => hitBody(player.body[0], bot.body, 18, 21))) return endRun('Du bist in einen Bot gekracht.');
    bots = bots.filter(bot => {
      if (hitBody(bot.body[0], player.body, 22, 20)) { score += 25; return false; }
      return true;
    });
    while (bots.length < config.bots) bots.push(spawnBot(Math.floor(Math.random() * colors.length)));
    updateHud();
  }

  function worldToScreen(item, cameraX, cameraY) { return point(item.x - cameraX + view.width / 2, item.y - cameraY + view.height / 2); }

  function draw(now = performance.now()) {
    if (!player || !view.width) return;
    const camera = player.body[0];
    ctx.fillStyle = '#07131b'; ctx.fillRect(0, 0, view.width, view.height);
    const gradient = ctx.createRadialGradient(view.width * .52, view.height * .45, 10, view.width * .52, view.height * .45, Math.max(view.width, view.height) * .75);
    gradient.addColorStop(0, 'rgba(34, 69, 74, .32)'); gradient.addColorStop(1, 'rgba(5, 12, 18, 0)');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, view.width, view.height);
    ctx.fillStyle = 'rgba(142,216,189,.23)';
    for (let i = 0; i < 42; i += 1) { const x = wrap(i * 193 - camera.x * .15, view.width + 40) - 20; const y = wrap(i * 97 - camera.y * .11, view.height + 40) - 20; ctx.fillRect(x, y, 1.5, 1.5); }
    foods.forEach(food => {
      const pos = worldToScreen(food, camera.x, camera.y); if (pos.x < -30 || pos.x > view.width + 30 || pos.y < -30 || pos.y > view.height + 30) return;
      const pulse = food.radius + Math.sin(now / 240 + food.pulse) * 1.5;
      ctx.fillStyle = `hsl(${food.hue} 78% 70%)`; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 13; ctx.beginPath(); ctx.arc(pos.x, pos.y, pulse, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    });
    [...bots, player].forEach(snake => {
      const visible = snake.body.filter((_, index) => index % 2 === 0);
      for (let i = visible.length - 1; i >= 0; i -= 1) {
        const pos = worldToScreen(visible[i], camera.x, camera.y); const radius = Math.max(5, 13 - i / visible.length * 5);
        ctx.globalAlpha = snake === player ? 1 : .68; ctx.fillStyle = snake.color; ctx.shadowColor = snake.color; ctx.shadowBlur = snake === player ? 12 : 6; ctx.beginPath(); ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2); ctx.fill();
      }
      const head = worldToScreen(snake.body[0], camera.x, camera.y); ctx.globalAlpha = 1; ctx.fillStyle = '#f5fff4'; ctx.beginPath();
      ctx.arc(head.x + Math.cos(snake.angle + .55) * 5, head.y + Math.sin(snake.angle + .55) * 5, 2.2, 0, Math.PI * 2); ctx.arc(head.x + Math.cos(snake.angle - .55) * 5, head.y + Math.sin(snake.angle - .55) * 5, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    });
    ctx.strokeStyle = 'rgba(142,216,189,.12)'; ctx.lineWidth = 1; ctx.strokeRect(12, 12, view.width - 24, view.height - 24);
  }

  function frame(now) { const dt = Math.min(.04, (now - lastTime) / 1000 || 0); lastTime = now; update(dt); draw(now); animation = requestAnimationFrame(frame); }
  function start() { reset(); running = true; overlay.hidden = true; Arcade.setStatus('Arena läuft. Lenke frei, sammle Energie und schneide Bots.','info'); }
  function endRun(reason) {
    if (!running) return;
    running = false; boost = false;
    const earned = Math.max(0, Math.floor(score / (difficulty === 'hard' ? 85 : difficulty === 'medium' ? 100 : 120)));
    const loss = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 5 : 7;
    const net = earned - loss;
    Arcade.changeCoins(net); overlay.hidden = false; overlayTitle.textContent = 'Run beendet'; overlayCopy.textContent = `${reason} Score ${score}. ${net >= 0 ? '+' : ''}${net} Coins. Starte direkt neu.`;
    Arcade.setStatus(`Run beendet. ${net >= 0 ? '+' : ''}${net} Coins`, net >= 0 ? 'good' : 'bad'); updateHud();
  }
  function changeDifficulty(value) { if (running) return; difficulty = value; localStorage.setItem('snake_difficulty', value); document.querySelectorAll('[data-difficulty]').forEach(button => button.classList.toggle('is-active', button.dataset.difficulty === value)); reset(); }
  function setBoost(value) { boost = Boolean(value) && running; updateHud(); }

  canvas.addEventListener('pointermove', aimFromPointer);
  canvas.addEventListener('pointerdown', event => { canvas.setPointerCapture?.(event.pointerId); aimFromPointer(event); });
  canvas.addEventListener('touchmove', event => event.preventDefault(), { passive: false });
  document.querySelector('[data-start]')?.addEventListener('click', start);
  document.querySelector('[data-respawn]')?.addEventListener('click', start);
  document.querySelectorAll('[data-difficulty]').forEach(button => button.addEventListener('click', () => changeDifficulty(button.dataset.difficulty)));
  boostButton?.addEventListener('pointerdown', event => { event.preventDefault(); setBoost(true); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => boostButton?.addEventListener(type, () => setBoost(false)));
  window.addEventListener('keydown', event => { const angles = { ArrowUp: -Math.PI / 2, w: -Math.PI / 2, ArrowDown: Math.PI / 2, s: Math.PI / 2, ArrowLeft: Math.PI, a: Math.PI, ArrowRight: 0, d: 0 }; if (event.code === 'Space') { event.preventDefault(); setBoost(true); } if (angles[event.key] !== undefined) { event.preventDefault(); setAngle(angles[event.key]); } });
  window.addEventListener('keyup', event => { if (event.code === 'Space') setBoost(false); });
  window.addEventListener('resize', resize);
  document.querySelectorAll('[data-difficulty]').forEach(button => button.classList.toggle('is-active', button.dataset.difficulty === difficulty));
  reset(); resize(); animation = requestAnimationFrame(frame);
})();

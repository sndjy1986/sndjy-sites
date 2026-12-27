(() => {
  'use strict';
  if (window.sndjySnow) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'sndjy-snow';
  canvas.hidden = true;
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '#searchContainer, #bookmarks, #word-of-the-day, #dock img, [data-snow-surface]';
  const random = (min, max) => min + Math.random() * (max - min);
  let settings = {};
  let width = 0;
  let height = 0;
  let frame = 0;
  let previousTime = 0;
  let lastPaint = 0;
  let lastMeasure = 0;
  let elapsed = 0;
  let surfaces = [];
  let flakes = [];
  let wisps = [];
  let pointer = null;

  // Store depths against elements so layout changes move their snow with them.
  function measure() {
    const previous = new Map(surfaces.map(surface => [surface.element, surface]));
    surfaces = [];
    for (const element of document.querySelectorAll(selector)) {
      const rect = element.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 4 || rect.bottom <= 0 || rect.top >= height ||
          rect.right <= 0 || rect.left >= width || !element.getClientRects().length) continue;
      // Ignore ledges clipped by a scrolling panel or covered by another card.
      const hit = document.elementFromPoint(Math.max(0, Math.min(width - 1, rect.left + rect.width / 2)),
        Math.max(0, rect.top + 1));
      if (hit && !element.contains(hit)) continue;
      const old = previous.get(element);
      const count = Math.max(3, Math.ceil(rect.width / 5) + 1);
      const depth = new Float32Array(count);
      if (old) {
        for (let i = 0; i < count; i++) {
          depth[i] = old.depth[Math.round(i / (count - 1) * (old.depth.length - 1))];
        }
      }
      const scale = rect.width / (element.offsetWidth || rect.width);
      const radius = Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius) * scale || 0,
        rect.width / 2, rect.height / 2);
      surfaces.push({ element, x: rect.left, y: rect.top, width: rect.width,
        height: rect.height, radius, icon: element.tagName === 'IMG', depth,
        seed: old?.seed ?? random(0, 100) });
    }
    surfaces.sort((a, b) => a.y - b.y);
    canvas.dataset.surfaces = String(surfaces.length);
  }

  function base(surface, position) {
    if (surface.icon) {
      const t = position / surface.width * 2 - 1;
      return surface.y + surface.height * 0.3 * (1 - Math.sqrt(Math.max(0, 1 - t * t)));
    }
    const r = surface.radius;
    const edge = Math.min(position, surface.width - position);
    return surface.y + (edge < r ? r - Math.sqrt(Math.max(0, r * r - (r - edge) ** 2)) : 0);
  }

  function limit(surface, position) {
    // Taper the ends and vary the ridge gently rather than drawing a white bar.
    const edge = Math.min(1, position / 12, (surface.width - position) / 12);
    return settings.depth * edge * (0.75 + Math.sin(position * 0.045 + surface.seed) * 0.15);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    flakes = [];
    wisps = [];
    pointer = null;
    if (settings.enabled) measure();
  }

  function makeFlake(scattered = false) {
    const layer = random(0.35, 1);
    return { x: random(-30, width + 30), y: scattered ? random(0, height) : random(-35, -5),
      radius: random(0.7, 2.3) * layer, speed: random(25, 65) * layer,
      layer, phase: random(0, Math.PI * 2), drift: 0 };
  }

  function deposit(flake, oldY) {
    if (flake.layer < 0.55 || settings.depth === 0) return false;
    for (const surface of surfaces) {
      const position = flake.x - surface.x;
      if (position < 0 || position > surface.width) continue;
      const index = Math.round(position / surface.width * (surface.depth.length - 1));
      const top = base(surface, position) - surface.depth[index];
      if (oldY > top || flake.y + flake.radius < top) continue;
      for (let j = Math.max(0, index - 2); j <= Math.min(surface.depth.length - 1, index + 2); j++) {
        const x = j / (surface.depth.length - 1) * surface.width;
        surface.depth[j] = Math.min(limit(surface, x), surface.depth[j] + 0.3 / (1 + Math.abs(j - index)));
      }
      return true;
    }
    return false;
  }

  function brush(event) {
    if (!settings.enabled || document.hidden || motion.matches || event.composedPath().some(
      element => element.id === 'sndjy-gear-host')) return;
    const now = performance.now();
    const current = { x: event.clientX, y: event.clientY, time: now };
    const dx = pointer ? current.x - pointer.x : 0;
    const dy = pointer ? current.y - pointer.y : 0;
    const recent = pointer && now - pointer.time < 160;
    pointer = current;
    const distance = recent ? Math.hypot(dx, dy) : 0;
    const steps = Math.min(20, Math.max(1, Math.ceil(distance / 16)));
    const direction = Math.max(-100, Math.min(100, dx * 3));
    for (let step = 1; step <= steps; step++) {
      const x = recent ? current.x - dx * (1 - step / steps) : current.x;
      const y = recent ? current.y - dy * (1 - step / steps) : current.y;
      for (const surface of surfaces) {
        if (x < surface.x - 36 || x > surface.x + surface.width + 36 ||
            y < surface.y - settings.depth - 42 || y > surface.y + surface.height + 28) continue;
        for (let i = 0; i < surface.depth.length; i++) {
          const position = i / (surface.depth.length - 1) * surface.width;
          const sx = surface.x + position;
          const sy = base(surface, position) - surface.depth[i];
          const d = Math.hypot(sx - x, (sy - y) * 1.2);
          if (d >= 36 || surface.depth[i] < 0.35) continue;
          const lifted = Math.min(surface.depth[i], (1 - d / 36) * 1.7);
          surface.depth[i] -= lifted;
          if (lifted > 0.15 && wisps.length < 100) {
            wisps.push({ x: sx, y: sy, vx: direction + random(-22, 22), vy: random(-48, -18),
              radius: random(0.7, 1.8), age: 0, life: random(0.7, 1.6), phase: random(0, 6) });
          }
        }
      }
    }
  }

  function paint(dt) {
    context.clearRect(0, 0, width, height);
    // A faint blue underside keeps the snow legible on light themes.
    for (const surface of surfaces) {
      if (settings.depth === 0) { surface.depth.fill(0); continue; }
      const count = surface.depth.length;
      const step = surface.width / (count - 1);
      for (let i = 0; i < count; i++) {
        const position = i * step;
        const ceiling = limit(surface, position);
        // Windborne powder also reaches ledges below other ledges. Cap growth
        // at a shallow layer, with gentle melting at the chosen depth limit.
        surface.depth[i] = Math.min(ceiling, surface.depth[i] + dt * settings.amount * 0.045);
      }
      context.beginPath();
      for (let i = 0; i < count; i++) {
        const x = surface.x + i * step;
        const y = base(surface, i * step) - surface.depth[i];
        if (i === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      for (let i = count - 1; i >= 0; i--) {
        context.lineTo(surface.x + i * step, base(surface, i * step) + 0.3);
      }
      context.closePath();
      const gradient = context.createLinearGradient(0, surface.y - settings.depth, 0, surface.y + 2);
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(1, '#c8dfea');
      context.fillStyle = gradient;
      context.fill();
    }

    const target = Math.round((width < 640 ? 38 : 85) * settings.amount);
    if (flakes.length > target) flakes.length = target;
    while (flakes.length < target) flakes.push(makeFlake(true));
    context.fillStyle = '#f4fbff';
    for (let i = 0; i < flakes.length; i++) {
      const flake = flakes[i];
      const oldY = flake.y;
      if (pointer && performance.now() - pointer.time < 180) {
        const dx = flake.x - pointer.x;
        const dy = flake.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 55) flake.drift += (dx < 0 ? -1 : 1) * (55 - distance) * dt * 5;
      }
      flake.drift *= Math.exp(-dt * 3);
      flake.x += (settings.wind * flake.layer + Math.sin(elapsed * 0.8 + flake.phase) * 13 + flake.drift) * dt;
      flake.y += flake.speed * dt;
      if (flake.x < -35) flake.x = width + 30;
      if (flake.x > width + 35) flake.x = -30;
      if (flake.y > height + 8 || deposit(flake, oldY)) {
        flakes[i] = makeFlake();
        continue;
      }
      context.globalAlpha = 0.25 + flake.layer * 0.65;
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }

    for (let i = wisps.length - 1; i >= 0; i--) {
      const wisp = wisps[i];
      wisp.age += dt;
      if (wisp.age >= wisp.life) { wisps.splice(i, 1); continue; }
      wisp.vx *= Math.exp(-dt * 1.2);
      wisp.vy += dt * 16;
      wisp.x += (wisp.vx + settings.wind * 0.45 + Math.sin(wisp.age * 7 + wisp.phase) * 10) * dt;
      wisp.y += wisp.vy * dt;
      context.globalAlpha = (1 - wisp.age / wisp.life) * 0.85;
      context.beginPath();
      context.arc(wisp.x, wisp.y, wisp.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    canvas.dataset.flakes = String(flakes.length);
    canvas.dataset.wisps = String(wisps.length);
  }

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - lastPaint < (width < 640 ? 1000 / 30 : 1000 / 45)) return;
    const dt = Math.min(0.05, (now - previousTime) / 1000);
    previousTime = lastPaint = now;
    elapsed += dt;
    // Follow layout changes, scroll positions, and animated dock icons.
    if (now - lastMeasure > 150) { measure(); lastMeasure = now; }
    paint(dt);
  }

  function clear() {
    surfaces.forEach(surface => surface.depth.fill(0));
    wisps = [];
    context.clearRect(0, 0, width, height);
  }

  function reconcile() {
    const active = settings.enabled && !document.hidden && !motion.matches;
    canvas.hidden = !active;
    canvas.dataset.state = active ? 'running' : 'paused';
    if (active && !frame) {
      measure();
      previousTime = lastPaint = performance.now();
      frame = requestAnimationFrame(animate);
    } else if (!active) {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
    }
  }

  function configure() {
    const saved = window.sndjyAppearance?.read() || {};
    const wasEnabled = settings.enabled;
    settings = { enabled: saved.screensaver === 'snow', amount: saved.snowAmount ?? 3,
      wind: (saved.snowWind ?? 0) * 0.9, depth: saved.snowDepth ?? 8 };
    if (wasEnabled && !settings.enabled) { clear(); flakes = []; }
    canvas.dataset.wind = String(settings.wind);
    canvas.dataset.amount = String(settings.amount);
    reconcile();
  }

  window.sndjySnow = { clear };
  window.addEventListener('sndjy-appearance', configure);
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', brush, { passive: true });
  document.addEventListener('pointerleave', () => { pointer = null; });
  document.addEventListener('visibilitychange', reconcile);
  motion.addEventListener('change', reconcile);
  resize();
  configure();
})();

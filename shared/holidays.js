(() => {
  'use strict';
  if (window.sndjyHolidays) return;

  const scenes = ['easter', 'halloween', 'thanksgiving', 'lights'];
  const ledgeSelector = '#searchContainer, #bookmarks, #word-of-the-day, #dock img, [data-snow-surface]';
  const colors = {
    easter: ['#f4b6d2', '#b8d9ff', '#cabaff', '#ffe3a4', '#bde4c0'],
    autumn: ['#df7434', '#e8af49', '#bd4b35', '#c88a42', '#b8a04c'],
    festive: ['#ff646e', '#69dc96', '#ffd878', '#7ebfff', '#c4a1ff'],
    warm: ['#ffe1a0', '#fff0c9'], ice: ['#8cdcff', '#e1f6ff'], redgreen: ['#ff6371', '#6bda8e']
  };
  const random = (min, max) => min + Math.random() * (max - min);
  const pick = items => items[Math.floor(Math.random() * items.length)];
  const canvas = document.createElement('canvas');
  canvas.id = 'sndjy-holidays';
  canvas.hidden = true;
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sprites = new Map();
  let settings = {};
  let width = 0;
  let height = 0;
  let frame = 0;
  let previousTime = 0;
  let lastPaint = 0;
  let lastMeasure = 0;
  let elapsed = 0;
  let nextBunny = 2;
  let nextDeposit = 1;
  let ledges = [];
  let particles = [];
  let settled = [];
  let lifted = [];
  let bunny = null;
  let pointer = null;

  function sprite(type, color) {
    const key = type + color;
    if (sprites.has(key)) return sprites.get(key);
    const image = document.createElement('canvas');
    image.width = image.height = 64;
    const c = image.getContext('2d');
    c.translate(32, 32);
    c.fillStyle = color;
    c.strokeStyle = '#1c263044';
    c.lineWidth = 1.3;
    const oval = (x, y, rx, ry, angle = 0) => {
      c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2); c.fill();
    };
    if (type === 'egg') {
      c.beginPath();
      c.moveTo(0, -25); c.bezierCurveTo(24, -21, 29, 26, 0, 26);
      c.bezierCurveTo(-29, 26, -24, -21, 0, -25); c.closePath();
      c.fill(); c.stroke(); c.save(); c.clip();
      c.strokeStyle = '#ffffffb3'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-24, -5);
      for (let x = -24; x <= 24; x += 8) c.lineTo(x, x % 16 ? -1 : -9);
      c.stroke();
      c.fillStyle = '#ffffffb3';
      for (const x of [-12, 0, 12]) oval(x, 12, 2.3, 2.3);
      c.restore();
      c.fillStyle = '#ffffff55'; oval(-6, -11, 3, 6, 0.35);
    } else if (type === 'petal') {
      c.beginPath(); c.moveTo(-20, 15);
      c.bezierCurveTo(-23, -18, 17, -28, 21, -10);
      c.bezierCurveTo(20, 10, -4, 25, -20, 15); c.fill(); c.stroke();
      c.strokeStyle = '#ffffff77';
      c.beginPath(); c.moveTo(-16, 13); c.quadraticCurveTo(0, 2, 13, -12); c.stroke();
    } else if (type === 'ghost') {
      c.fillStyle = '#f2edff'; c.strokeStyle = '#c4b2f088';
      c.beginPath(); c.moveTo(-20, 23); c.lineTo(-20, -3);
      c.bezierCurveTo(-20, -32, 20, -32, 20, -3); c.lineTo(20, 23);
      c.quadraticCurveTo(13, 12, 7, 23); c.quadraticCurveTo(0, 12, -7, 23);
      c.quadraticCurveTo(-14, 12, -20, 23); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#3d315f'; oval(-7, -3, 3, 5); oval(7, -3, 3, 5); oval(0, 10, 2.5, 3.5);
    } else if (type === 'bat') {
      c.fillStyle = '#65527f'; c.strokeStyle = '#c6a3f066';
      c.beginPath(); c.moveTo(0, 2);
      c.bezierCurveTo(-10, -14, -21, -19, -30, -14);
      c.quadraticCurveTo(-26, -2, -28, 8); c.quadraticCurveTo(-16, -3, -13, 15);
      c.quadraticCurveTo(-5, 3, 0, 15); c.quadraticCurveTo(5, 3, 13, 15);
      c.quadraticCurveTo(16, -3, 28, 8); c.quadraticCurveTo(26, -2, 30, -14);
      c.bezierCurveTo(21, -19, 10, -14, 0, 2); c.fill(); c.stroke();
      c.fillStyle = '#342740'; oval(0, 3, 6, 12);
      c.beginPath(); c.moveTo(-6, -4); c.lineTo(-6, -14); c.lineTo(0, -7);
      c.lineTo(6, -14); c.lineTo(6, -4); c.fill();
      c.fillStyle = '#ffd184'; oval(-2, -3, 1, 1); oval(2, -3, 1, 1);
    } else if (type === 'leaf') {
      c.beginPath(); c.moveTo(0, 25);
      for (const [x, y] of [[-6,14],[-23,10],[-15,2],[-25,-9],[-10,-8],[-11,-23],[-2,-16],[5,-29],[10,-12],[23,-18],[19,-3],[29,2],[13,9],[8,19]]) c.lineTo(x, y);
      c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#693a2c88'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-2, 30); c.lineTo(4, -20);
      c.moveTo(0, 9); c.lineTo(-14, -3); c.moveTo(2, 1); c.lineTo(18, -7); c.stroke();
    } else if (type === 'acorn') {
      c.fillStyle = '#c98b50'; oval(0, 8, 15, 19);
      c.fillStyle = '#765036'; oval(0, -7, 18, 10);
      c.strokeStyle = '#b99a6b'; c.lineWidth = 1.5;
      for (let x = -12; x <= 12; x += 6) { c.beginPath(); c.moveTo(x-3, -12); c.lineTo(x+4, -2); c.stroke(); }
      c.strokeStyle = '#765036'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(-2, -21, 5, -24); c.stroke();
    } else if (type === 'pumpkin') {
      c.fillStyle = '#cd7130'; oval(-11, 5, 14, 19); oval(11, 5, 14, 19);
      c.fillStyle = '#e9973e'; oval(0, 5, 13, 21);
      c.strokeStyle = '#a65e2b99'; c.beginPath(); c.ellipse(0, 5, 6, 20, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#7b8a4a'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(-5, -24, 3, -27); c.stroke();
    } else if (type === 'bulb') {
      const glow = c.createRadialGradient(0, 5, 1, 0, 5, 29);
      glow.addColorStop(0, color + '9c'); glow.addColorStop(1, color + '00');
      c.fillStyle = glow; c.fillRect(-32, -27, 64, 59);
      c.fillStyle = color; oval(0, 4, 8, 15);
      c.fillStyle = '#ffffffaa'; oval(-2, 0, 2, 8, 0.1);
      c.fillStyle = '#4e6254'; c.fillRect(-5, -14, 10, 7);
    }
    sprites.set(key, image);
    return image;
  }

  function draw(type, color, x, y, size, angle = 0, alpha = 1, flip = 1, squash = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip, squash);
    ctx.drawImage(sprite(type, color), -size, -size, size * 2, size * 2);
    ctx.restore();
  }

  function measure() {
    ledges = [];
    for (const element of document.querySelectorAll(ledgeSelector)) {
      const r = element.getBoundingClientRect();
      if (r.width < 25 || r.height < 8 || r.top < 2 || r.top >= height - 8 || r.right < 0 || r.left >= width) continue;
      const hit = document.elementFromPoint(Math.max(0, Math.min(width - 1, r.left + r.width / 2)), r.top + 2);
      if (hit && !element.contains(hit)) continue;
      ledges.push({ element, x: r.left, y: r.top, width: r.width });
    }
    const visible = new Set(ledges.map(ledge => ledge.element));
    settled = settled.filter(item => visible.has(item.element));
    if (bunny && !visible.has(bunny.element)) bunny = null;
    canvas.dataset.surfaces = String(ledges.length);
  }

  function makeParticle(scattered = false) {
    const scene = settings.scene;
    const type = scene === 'easter' ? (Math.random() < 0.35 ? 'egg' : 'petal')
      : scene === 'halloween' ? pick(['ghost', 'bat'])
      : settings.harvest && Math.random() < 0.15 ? 'acorn' : 'leaf';
    return { type, color: pick(scene === 'easter' ? colors.easter : colors.autumn),
      x: random(-30, width + 30), y: scattered ? random(25, height - 25) : -30,
      size: type === 'ghost' ? random(18, 26) : type === 'bat' ? random(16, 24) : random(7, 14),
      vx: random(-12, 12), vy: random(18, 38), phase: random(0, Math.PI * 2),
      angle: random(-1, 1), spin: random(-0.6, 0.6), age: 0,
      direction: Math.random() < 0.5 ? -1 : 1 };
  }

  function seed() {
    if (settings.scene === 'lights') { particles = []; return; }
    const base = settings.scene === 'halloween' ? (width < 640 ? 1 : 2) : (width < 640 ? 5 : 12);
    const target = Math.round(base * settings.amount);
    if (particles.length > target) particles.length = target;
    while (particles.length < target) particles.push(makeParticle(true));
  }

  function addLeaf(particle, ledge, u) {
    if (settled.length >= (width < 640 ? 60 : 140)) return false;
    if (settled.filter(item => item.element === ledge.element).length >= Math.max(2, Math.ceil(ledge.width / 30))) return false;
    settled.push({ ...particle, element: ledge.element, u, angle: random(-0.9, 0.9) });
    return true;
  }

  function leafPosition(item, ledge) {
    return { x: ledge.x + item.u * ledge.width, y: ledge.y - item.size * 0.25 };
  }

  function brush(event) {
    if (!frame || event.composedPath().some(element => element.id === 'sndjy-gear-host')) return;
    const now = performance.now();
    const current = { x: event.clientX, y: event.clientY, time: now };
    const recent = pointer && now - pointer.time < 160;
    const dx = recent ? current.x - pointer.x : 0;
    const dy = recent ? current.y - pointer.y : 0;
    const steps = Math.min(16, Math.max(1, Math.ceil(Math.hypot(dx, dy) / 18)));
    pointer = current;
    if (settings.scene !== 'thanksgiving') return;
    for (let step = 1; step <= steps; step++) {
      const x = current.x - dx * (1 - step / steps);
      const y = current.y - dy * (1 - step / steps);
      for (let i = settled.length - 1; i >= 0; i--) {
        const item = settled[i];
        const ledge = ledges.find(ledge => ledge.element === item.element);
        if (!ledge) continue;
        const position = leafPosition(item, ledge);
        if (Math.hypot(position.x - x, position.y - y) > 42) continue;
        if (lifted.length < 45) lifted.push({ ...item, ...position,
          age: 0, vx: Math.max(-100, Math.min(100, dx * 4)) + random(-30, 30), vy: random(-65, -30) });
        settled.splice(i, 1);
      }
    }
  }

  function paintWebs() {
    if (!settings.webs) return;
    ctx.strokeStyle = '#d4bce8'; ctx.lineWidth = 0.7;
    for (const ledge of ledges.filter(ledge => ledge.width > 130).slice(0, 5)) {
      const x = ledge.x + 6;
      const y = ledge.y + 6;
      const near = pointer && Math.hypot(pointer.x - x, pointer.y - y) < 70 && performance.now() - pointer.time < 1200;
      const sway = near ? Math.sin(elapsed * 16) * 5 : Math.sin(elapsed * 0.8 + x) * 0.6;
      ctx.save(); ctx.translate(x, y); ctx.globalAlpha = near ? 0.55 : 0.3;
      for (let i = 0; i <= 4; i++) {
        const angle = i / 4 * Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * 42 + sway, Math.sin(angle) * 42); ctx.stroke();
      }
      for (let radius = 12; radius <= 42; radius += 10) {
        ctx.beginPath();
        for (let i = 0; i <= 4; i++) {
          const angle = i / 4 * Math.PI / 2;
          ctx.lineTo(Math.cos(angle) * radius + sway * radius / 42, Math.sin(angle) * radius);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function paintLights() {
    const count = Math.round(settings.count);
    const spacing = width / count;
    const palette = colors[settings.colors] || colors.festive;
    ctx.globalAlpha = 0.8; ctx.strokeStyle = '#6e8378'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(0, 8);
    for (let i = 0; i < count; i++) ctx.quadraticCurveTo((i + 0.5) * spacing, 26, (i + 1) * spacing, 8);
    ctx.stroke(); ctx.globalAlpha = 1;
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * spacing;
      const near = pointer ? Math.max(0, 1 - Math.hypot(pointer.x - x, pointer.y - 29) / 65) : 0;
      const glow = settings.pattern === 'steady' ? 1
        : settings.pattern === 'chase' ? 0.28 + Math.pow((Math.sin(i * 0.65 - elapsed * 2.4) + 1) / 2, 3) * 0.72
        : 0.55 + (Math.sin(elapsed * (0.8 + i % 4 * 0.2) + i * 2.1) + 1) * 0.225;
      draw('bulb', palette[i % palette.length], x, 28 + near * Math.sin(elapsed * 5) * 3,
        width < 640 ? 19 : 23, near * Math.sin(elapsed * 5) * 0.12, glow * settings.brightness);
    }
  }

  function paintBunny(dt) {
    if (!settings.bunnies) { bunny = null; return; }
    if (!bunny && elapsed >= nextBunny) {
      const candidates = ledges.filter(ledge => ledge.width > 140 && ledge.y > 60);
      if (candidates.length) {
        const ledge = pick(candidates);
        bunny = { element: ledge.element, age: 0, direction: Math.random() < 0.5 ? -1 : 1,
          hops: Math.max(3, Math.ceil((ledge.width - 60) / 55)), coat: pick(['#f5eee4', '#ddc8b0', '#d1d5dc']) };
      }
      nextBunny = elapsed + (bunny ? bunny.hops * 0.95 : 0) + random(8, 14);
    }
    if (!bunny) return;
    bunny.age += dt;
    const duration = bunny.hops * 0.95 + 0.7;
    if (bunny.age > duration) { bunny = null; return; }
    const ledge = ledges.find(ledge => ledge.element === bunny.element);
    if (!ledge) return;
    const cycle = Math.min(bunny.hops, Math.max(0, (bunny.age - 0.35) / 0.95));
    const step = Math.floor(cycle);
    const phase = cycle - step;
    const flight = Math.max(0, Math.min(1, (phase - 0.22) / 0.6));
    // Feet stay planted during preparation and landing. Forward movement
    // happens during the airborne part of each individual hop.
    const progress = Math.min(1, (step + flight) / bunny.hops);
    const x = ledge.x + 28 + (ledge.width - 56) * (bunny.direction > 0 ? progress : 1 - progress);
    const lift = 4 * flight * (1 - flight);
    const crouch = phase < 0.22 ? Math.sin(phase / 0.22 * Math.PI)
      : phase > 0.82 ? Math.sin((phase - 0.82) / 0.18 * Math.PI) * 0.65 : 0;
    const alpha = Math.min(1, bunny.age * 4, (duration - bunny.age) * 4);
    ctx.save();
    ctx.globalAlpha = alpha * (0.15 - lift * 0.07);
    ctx.fillStyle = '#000'; ctx.beginPath();
    ctx.ellipse(x, ledge.y + 1, 18 - lift * 6, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawBunny(x, ledge.y - lift * 22, bunny.direction, lift, crouch,
      Math.sin(flight * Math.PI * 2), alpha, bunny.coat);
  }

  function drawBunny(x, ground, direction, lift, crouch, stretch, alpha, coat) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, ground); ctx.scale(direction * 0.86, 0.86);
    const oval = (x, y, rx, ry, color, angle = 0) => {
      ctx.fillStyle = color; ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2); ctx.fill();
    };
    // Far legs, body, and near legs move separately instead of translating a sprite.
    const backFoot = -10 - stretch * 9;
    const frontFoot = 13 + stretch * 7;
    oval(backFoot, -2 - lift * 5, 9, 3, '#bcae9e', stretch * 0.25);
    oval(frontFoot, -2 - lift * 9, 7, 2.8, '#bcae9e', -stretch * 0.35);
    oval(-2, -13 + crouch * 3, 18 + crouch * 2, 11 - crouch * 2, coat, -lift * 0.12);
    oval(-12, -12 + crouch * 2, 8, 9 - crouch, coat);
    oval(-23, -12 + crouch * 2 + Math.sin(elapsed * 7) * 0.5, 5.5, 5.5, '#fff7ed');
    oval(backFoot + 2, -2 - lift * 3, 9, 3, coat, stretch * 0.2);
    ctx.strokeStyle = coat; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10, -13 + crouch * 2);
    ctx.quadraticCurveTo(11 + stretch * 5, -7, frontFoot, -3 - lift * 7); ctx.stroke();
    oval(frontFoot + 2, -2 - lift * 7, 6, 2.7, coat, -stretch * 0.25);
    const headY = -23 + crouch * 4;
    for (const [earX, tilt] of [[7, -0.18], [15, 0.12]]) {
      ctx.save(); ctx.translate(earX, headY - 7);
      ctx.rotate(tilt - lift * 0.65 + Math.sin(elapsed * 5 + earX) * 0.07);
      oval(0, -9, 3.7, 11, coat);
      oval(0, -9, 1.6, 7.8, '#e3a4b3'); ctx.restore();
    }
    oval(12, headY, 11, 10, coat, -lift * 0.1);
    oval(21, headY + 4, 6, 4.5, '#fff4e9');
    // A slow blink and small nose/whiskers keep resting poses alive too.
    const blink = Math.sin(elapsed * 1.7) > 0.985;
    oval(16, headY - 2, 1.7, blink ? 0.45 : 2.2, '#393039');
    if (!blink) oval(16.4, headY - 2.7, 0.55, 0.65, '#fff');
    oval(26, headY + 3, 1.8, 1.2, '#d88f9b');
    ctx.strokeStyle = '#a9959466'; ctx.lineWidth = 0.65;
    ctx.beginPath(); ctx.moveTo(22, headY + 5); ctx.lineTo(30, headY + 3);
    ctx.moveTo(22, headY + 6); ctx.lineTo(30, headY + 7); ctx.stroke();
    ctx.restore();
  }

  function paint(dt) {
    ctx.clearRect(0, 0, width, height);
    if (settings.scene === 'lights') { paintLights(); return; }
    seed();
    if (settings.scene === 'halloween') paintWebs();
    if (settings.scene === 'thanksgiving') {
      if (!settings.collect) settled = [];
      if (settings.collect && ledges.length && elapsed >= nextDeposit) {
        const particle = makeParticle();
        addLeaf(particle, pick(ledges), random(0.12, 0.88));
        nextDeposit = elapsed + random(0.6, 1.6) / (settings.amount / 3);
      }
      for (const item of settled) {
        const ledge = ledges.find(ledge => ledge.element === item.element);
        if (!ledge) continue;
        const position = leafPosition(item, ledge);
        draw(item.type, item.color, position.x, position.y, item.size, item.angle, 0.95);
      }
      let pumpkins = 0;
      if (settings.harvest) {
        for (const ledge of ledges.filter(ledge => ledge.width > 140)) {
          const count = Math.min(settings.pumpkins, Math.max(1, Math.floor((ledge.width - 16) / 30)));
          for (let i = 0; i < count; i++) {
            const size = 13 + Math.sin(i * 2.4 + ledge.width) * 2;
            const x = count === 1 ? ledge.x + ledge.width - 23 : ledge.x + (i + 0.5) * ledge.width / count;
            draw('pumpkin', '#df873a', x, ledge.y - size * 0.75, size, Math.sin(i * 2) * 0.08, 0.95);
            pumpkins++;
          }
        }
      }
      canvas.dataset.pumpkins = String(pumpkins);
    }
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const oldY = p.y;
      p.age += dt;
      if (settings.scene === 'halloween') {
        p.x += (p.direction * (p.type === 'bat' ? 33 : 15) * settings.speed + p.vx) * dt;
        p.y += (Math.sin(p.age * 1.5 + p.phase) * 9 + p.vy * 0.08) * dt;
      } else {
        p.x += (settings.wind * 0.65 + Math.sin(p.age * 1.4 + p.phase) * 14 + p.vx) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;
      }
      if (pointer && performance.now() - pointer.time < 250) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 70) {
          p.vx += (dx < 0 ? -1 : 1) * (70 - distance) * dt * 2;
          p.y += (dy < 0 ? -1 : 1) * (70 - distance) * dt;
        }
      }
      p.vx *= Math.exp(-dt * 0.5);
      if (settings.scene === 'thanksgiving' && settings.collect) {
        for (const ledge of ledges) {
          if (p.x <= ledge.x + 8 || p.x >= ledge.x + ledge.width - 8 || oldY > ledge.y || p.y < ledge.y) continue;
          if (addLeaf(p, ledge, (p.x - ledge.x) / ledge.width)) particles[i] = makeParticle();
          break;
        }
      }
      if (p.y > height + 35 || p.y < -60) particles[i] = makeParticle();
      if (p.x < -50) p.x = width + 40;
      if (p.x > width + 50) p.x = -40;
      const flutter = p.type === 'bat' ? 0.6 + Math.abs(Math.sin(p.age * 10 + p.phase)) * 0.5 : 1;
      draw(p.type, p.color, p.x, p.y, p.size,
        settings.scene === 'halloween' ? Math.sin(p.age + p.phase) * 0.12 : p.angle,
        p.type === 'ghost' ? 0.45 : p.type === 'bat' ? 0.7 : 0.8, p.direction, flutter);
    }
    for (let i = lifted.length - 1; i >= 0; i--) {
      const p = lifted[i];
      p.age += dt;
      if (p.age > 2.5) { lifted.splice(i, 1); continue; }
      p.x += (p.vx + settings.wind * 0.5) * dt;
      p.y += p.vy * dt; p.vy += dt * 32; p.angle += dt * 2;
      draw(p.type, p.color, p.x, p.y, p.size, p.angle, Math.max(0, 1 - p.age / 2.5));
    }
    if (settings.scene === 'easter') paintBunny(dt);
    canvas.dataset.particles = String(particles.length);
    canvas.dataset.settled = String(settled.length);
    canvas.dataset.lifted = String(lifted.length);
    canvas.dataset.bunny = String(Boolean(bunny));
  }

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - lastPaint < 1000 / (width < 640 ? 30 : 45)) return;
    const dt = Math.max(0, Math.min(0.06, (now - previousTime) / 1000));
    previousTime = lastPaint = now;
    elapsed += dt;
    if (settings.scene !== 'lights' && now - lastMeasure > 200) { measure(); lastMeasure = now; }
    paint(dt);
  }

  function clear() {
    settled = []; lifted = [];
    canvas.dataset.settled = canvas.dataset.lifted = '0';
    ctx.clearRect(0, 0, width, height);
  }

  function resize() {
    width = window.innerWidth; height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = []; bunny = null;
    if (scenes.includes(settings.scene)) measure();
  }

  function reconcile() {
    const active = scenes.includes(settings.scene) && !document.hidden && !motion.matches;
    canvas.hidden = !active;
    canvas.dataset.state = active ? 'running' : 'paused';
    if (active && !frame) {
      measure(); seed(); previousTime = lastPaint = performance.now();
      frame = requestAnimationFrame(animate);
    } else if (!active) {
      cancelAnimationFrame(frame); frame = 0; pointer = null;
    }
  }

  function configure() {
    const s = window.sndjyAppearance?.read() || {};
    if (settings.scene !== s.screensaver) {
      particles = []; bunny = null; pointer = null; clear();
      canvas.dataset.particles = '0'; canvas.dataset.bunny = 'false';
      elapsed = 0; nextBunny = 2; nextDeposit = 1;
    }
    const autumn = s.screensaver === 'thanksgiving';
    settings = { scene: s.screensaver, amount: autumn ? s.autumnAmount : s.screensaver === 'easter' ? s.easterAmount : s.halloweenAmount,
      wind: autumn ? s.autumnWind : s.easterWind, bunnies: s.easterBunnies, webs: s.halloweenWebs,
      speed: s.halloweenSpeed / 100, collect: s.autumnCollect, harvest: s.autumnHarvest,
      pumpkins: Math.round(s.autumnPumpkins),
      count: s.lightCount, colors: s.lightColors, pattern: s.lightPattern, brightness: s.lightBrightness / 100 };
    canvas.dataset.scene = settings.scene || 'off';
    reconcile();
  }

  window.sndjyHolidays = { clear };
  window.addEventListener('sndjy-appearance', configure);
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', brush, { passive: true });
  document.addEventListener('pointerleave', () => { pointer = null; });
  document.addEventListener('visibilitychange', reconcile);
  motion.addEventListener('change', reconcile);
  resize(); configure();
})();

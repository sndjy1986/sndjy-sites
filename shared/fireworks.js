(() => {
  'use strict';
  if (window.sndjyFireworks) return;

  const palettes = {
    celebration: ['#ffd166', '#ff7da8', '#77e5ff', '#c6a0ff'],
    gold: ['#ffe5a0', '#ffc857', '#fff5dd', '#cbd9ed'],
    electric: ['#65efff', '#c297ff', '#ff75d8', '#719cff'],
    sunset: ['#ffbd69', '#ff7c80', '#ffa5d1', '#ffe5b4'],
    ice: ['#b8f2ff', '#7abaff', '#eefaff', '#b0a1ff'],
    patriotic: ['#ff5366', '#ffffff', '#5b9dff']
  };
  const canvas = document.createElement('canvas');
  canvas.id = 'sndjy-fireworks';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  document.body.append(canvas);
  const context = canvas.getContext('2d');
  if (!context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sprites = new Map();
  const yearMasks = new Map();
  let flagTexture;
  let settings = {};
  let width = 0;
  let height = 0;
  let frame = 0;
  let previousTime = 0;
  let lastPaint = 0;
  let elapsed = 0;
  let nextLaunch = 0.2;
  let nextYear = 0.8;
  let rockets = [];
  let particles = [];

  const random = (min, max) => min + Math.random() * (max - min);
  const pick = values => values[Math.floor(Math.random() * values.length)];
  const clamp = (value, min, max, fallback) => Number.isFinite(Number(value))
    ? Math.max(min, Math.min(max, Number(value))) : fallback;
  const easeOut = value => 1 - Math.pow(1 - value, 3);

  function sprite(color) {
    if (sprites.has(color)) return sprites.get(color);
    const image = document.createElement('canvas');
    image.width = image.height = 32;
    const ctx = image.getContext('2d');
    const glow = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.12, color);
    glow.addColorStop(0.35, color + '90');
    glow.addColorStop(1, color + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 32, 32);
    sprites.set(color, image);
    return image;
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    yearMasks.clear();
    // Resizing must not leave a half-formed year stretched across the page.
    rockets = [];
    particles = [];
  }

  function yearPoints() {
    const fontSize = Math.min(170, width * 0.23) * (0.8 + settings.size * 0.2);
    const key = Math.round(fontSize);
    if (yearMasks.has(key)) return yearMasks.get(key);
    const mask = document.createElement('canvas');
    mask.width = Math.ceil(fontSize * 3.05);
    mask.height = Math.ceil(fontSize * 1.35);
    const ctx = mask.getContext('2d', { willReadFrequently: true });
    ctx.font = '900 ' + fontSize + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText('2027', mask.width / 2, mask.height / 2);
    const data = ctx.getImageData(0, 0, mask.width, mask.height).data;
    const step = Math.max(3, Math.round(fontSize / 35));
    const points = [];
    for (let y = 0; y < mask.height; y += step) {
      for (let x = 0; x < mask.width; x += step) {
        if (data[(y * mask.width + x) * 4 + 3] > 180) {
          points.push({ x: x - mask.width / 2, y: y - mask.height / 2 });
        }
      }
    }
    yearMasks.set(key, points);
    return points;
  }

  function addParticle(particle) {
    if (particles.length < (width < 640 ? 800 : 1600)) particles.push(particle);
  }

  function burst(x, y, color, type = settings.style) {
    const style = type === 'mixed' ? pick(['chrysanthemum', 'willow', 'ring']) : type;
    const count = Math.round((30 + settings.density * 15) * (width < 640 ? 0.7 : 1));
    const radius = Math.min(width * 0.31, height * 0.21, 165) * settings.size;
    for (let i = 0; i < count; i++) {
      const angle = style === 'ring' ? i / count * Math.PI * 2 : random(0, Math.PI * 2);
      const speed = radius * (style === 'ring' ? 1.35 : random(0.45, 1.65));
      addParticle({
        x, y, previousX: x, previousY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * (style === 'ring' ? 0.65 : 1),
        gravity: style === 'willow' ? 33 : 45,
        life: style === 'willow' ? random(2.5, 3.6) : random(1.1, 2.1),
        age: 0, color: settings.patriotic ? pick(palettes.patriotic) : color,
        size: random(0.7, 1.4), trail: style === 'willow', seed: random(0, 30)
      });
    }
    if (settings.patriotic) {
      for (let i = 0; i < 12 + settings.density * 4; i++) {
        addParticle({ x, y, previousX: x, previousY: y, vx: random(-70, 70), vy: random(-80, 30),
          gravity: 30, life: random(3, 5), age: 0, color: pick(palettes.patriotic),
          size: random(3, 5), star: true, seed: random(0, 30) });
      }
    }
  }

  function yearBurst(x, y) {
    const colors = palettes[settings.palette];
    const points = yearPoints();
    const stride = Math.max(1, Math.ceil(points.length / (width < 640 ? 550 : 1000)));
    const sampled = points.filter((point, index) => index % stride === 0);
    // Reserve enough room for every digit, even during a busy finale.
    const available = (width < 640 ? 800 : 1600) - sampled.length;
    particles = particles.filter(particle => !particle.year).slice(-available);
    for (const point of sampled) {
      addParticle({
        year: true, x, y, originX: x, originY: y,
        targetX: x + point.x, targetY: y + point.y,
        previousX: x, previousY: y,
        drift: random(-9, 9), age: 0, life: 4.6,
        color: pick(colors), size: random(0.85, 1.35), seed: random(0, 30)
      });
    }
    canvas.dataset.lastBurst = '2027';
    window.dispatchEvent(new CustomEvent('sndjy-firework-burst', { detail: { type: '2027' } }));
  }

  function launch(year = false) {
    if (rockets.length >= 5) return;
    const color = pick(palettes[settings.palette]);
    const targetX = year ? width / 2 : random(width * 0.14, width * 0.86);
    const targetY = year ? Math.max(90, height * 0.28) : random(height * 0.15, height * 0.46);
    rockets.push({
      year, color, targetX, targetY,
      startX: year ? width / 2 + random(-width * 0.1, width * 0.1) : targetX + random(-40, 40),
      age: 0, life: random(0.85, 1.15), tail: []
    });
  }

  function spark(x, y, size, color, alpha) {
    context.globalAlpha = Math.max(0, alpha * settings.brightness);
    context.drawImage(sprite(color), x - size * 4, y - size * 4, size * 8, size * 8);
  }

  function americanFlag() {
    if (flagTexture) return flagTexture;
    const image = document.createElement('canvas');
    image.width = 380; image.height = 200;
    const c = image.getContext('2d');
    for (let row = 0; row < 13; row++) {
      c.fillStyle = row % 2 ? '#fffaf1' : '#bf3545';
      c.fillRect(0, row * 200 / 13, 380, 200 / 13 + 1);
    }
    const unionWidth = 152;
    const unionHeight = 200 * 7 / 13;
    c.fillStyle = '#203d73'; c.fillRect(0, 0, unionWidth, unionHeight);
    c.fillStyle = '#fffaf1';
    for (let row = 0; row < 9; row++) {
      const count = row % 2 ? 5 : 6;
      for (let column = 0; column < count; column++) {
        const x = (column + (row % 2 ? 1 : 0.5)) * unionWidth / 6;
        const y = (row + 0.5) * unionHeight / 9;
        c.beginPath();
        for (let point = 0; point < 10; point++) {
          const angle = point * Math.PI / 5 - Math.PI / 2;
          const radius = point % 2 ? 1.6 : 3.8;
          c.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
        }
        c.closePath(); c.fill();
      }
    }
    flagTexture = image;
    return image;
  }

  function paintFlags() {
    const flagWidth = Math.min(150, width * 0.23);
    const flagHeight = flagWidth / 1.9;
    const margin = width < 640 ? 12 : 22;
    const poleBottom = height - Math.max(16, margin);
    const poleTop = poleBottom - flagHeight - (width < 640 ? 56 : 72);
    context.save();
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 0.75 + settings.brightness * 0.25;
    const texture = americanFlag();
    for (const [side, x] of [[0, margin], [1, width - margin - flagWidth]]) {
      const pole = context.createLinearGradient(x - 2, 0, x + 2, 0);
      pole.addColorStop(0, '#786e57'); pole.addColorStop(0.5, '#ece3c8'); pole.addColorStop(1, '#928162');
      context.fillStyle = pole; context.fillRect(x - 1.5, poleTop, 3, poleBottom - poleTop);
      context.fillStyle = '#d8bd7a'; context.beginPath();
      context.arc(x, poleTop - 2, 3, 0, Math.PI * 2); context.fill();
      const y = poleTop + 8;
      const amplitude = flagHeight * 0.09;
      const wave = u => (Math.sin(u * 9 - elapsed * 3.5 + side * 0.7)
        + Math.sin(u * 18 - elapsed * 5.2) * 0.28) * amplitude * u;
      // Narrow texture strips bend the stripes and stars with the cloth.
      const strips = width < 640 ? 28 : 40;
      for (let i = 0; i < strips; i++) {
        const u = i / strips;
        const sliceWidth = flagWidth / strips;
        const offset = wave(u);
        context.drawImage(texture, u * texture.width, 0, texture.width / strips, texture.height,
          x + u * flagWidth, y + offset, sliceWidth + 0.8, flagHeight);
        const shade = (Math.sin(u * 9 - elapsed * 3.5 + side * 0.7 + 1.1) + 1) * 0.12 * u;
        context.fillStyle = 'rgba(12, 21, 44, ' + shade + ')';
        context.fillRect(x + u * flagWidth, y + offset, sliceWidth + 0.8, flagHeight);
      }
      context.strokeStyle = '#fff5db66'; context.lineWidth = 0.65;
      context.beginPath();
      for (let i = 0; i <= strips; i++) {
        const u = i / strips;
        if (i === 0) context.moveTo(x, y);
        else context.lineTo(x + u * flagWidth, y + wave(u));
      }
      context.stroke();
    }
    context.restore();
  }

  function paint(dt) {
    context.clearRect(0, 0, width, height);
    const lightTheme = ['paper', 'cream', 'mint', 'clay', 'arctic', 'ivory', 'frost', 'sky']
      .includes(document.documentElement.dataset.sndjyTheme);
    context.globalCompositeOperation = lightTheme ? 'source-over' : 'lighter';

    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i];
      rocket.age += dt;
      const progress = Math.min(1, rocket.age / rocket.life);
      const rise = 1 - Math.pow(1 - progress, 1.8);
      const x = rocket.startX + (rocket.targetX - rocket.startX) * rise;
      const y = height + 10 + (rocket.targetY - height - 10) * rise;
      rocket.tail.push({ x, y });
      if (rocket.tail.length > 12) rocket.tail.shift();
      for (let j = 0; j < rocket.tail.length; j++) {
        const point = rocket.tail[j];
        spark(point.x, point.y, 0.7 + j / rocket.tail.length, rocket.color, j / rocket.tail.length * 0.8);
      }
      spark(x, y, 2.2, '#fff5dd', 1);
      if (progress === 1) {
        rockets.splice(i, 1);
        if (rocket.year) yearBurst(x, y);
        else {
          burst(x, y, rocket.color);
          canvas.dataset.lastBurst = settings.style;
          window.dispatchEvent(new CustomEvent('sndjy-firework-burst', { detail: { type: settings.style } }));
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];
      particle.age += dt;
      if (particle.age >= particle.life) {
        particles.splice(i, 1);
        continue;
      }
      particle.previousX = particle.x;
      particle.previousY = particle.y;
      let alpha;
      if (particle.year) {
        if (particle.age < 1.05) {
          const spread = easeOut(particle.age / 1.05);
          particle.x = particle.originX + (particle.targetX - particle.originX) * spread;
          particle.y = particle.originY + (particle.targetY - particle.originY) * spread;
        } else {
          const fall = Math.max(0, particle.age - 2.8);
          particle.x = particle.targetX + Math.sin(particle.age * 4 + particle.seed) * 0.35 + particle.drift * fall;
          particle.y = particle.targetY + fall * 12 + fall * fall * 18;
        }
        alpha = Math.min(1, particle.age / 0.2) * Math.min(1, (particle.life - particle.age) / 1.4);
      } else {
        particle.vx *= Math.pow(0.983, dt * 60);
        particle.vy += particle.gravity * dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        alpha = Math.pow(1 - particle.age / particle.life, 0.65);
      }
      alpha *= 0.78 + Math.sin(particle.age * 21 + particle.seed) * 0.22;
      if (particle.trail && particle.age > 0.15) {
        context.globalAlpha = alpha * settings.brightness * 0.38;
        context.strokeStyle = particle.color;
        context.lineWidth = 0.8;
        context.beginPath();
        context.moveTo(particle.previousX, particle.previousY);
        context.lineTo(particle.x, particle.y + 4);
        context.stroke();
      }
      if (particle.star) {
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.age + particle.seed);
        context.globalAlpha = alpha * settings.brightness;
        context.fillStyle = particle.color;
        context.beginPath();
        for (let j = 0; j < 10; j++) {
          const radius = particle.size * (j % 2 ? 0.45 : 1);
          const angle = j * Math.PI / 5 - Math.PI / 2;
          context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        }
        context.closePath();
        context.fill();
        context.restore();
      } else spark(particle.x, particle.y, particle.size, particle.color, alpha);
    }
    context.globalAlpha = 1;
    if (settings.patriotic && settings.flags) paintFlags();
    canvas.dataset.flags = settings.patriotic && settings.flags ? '2' : '0';
    canvas.dataset.particles = String(particles.length);
  }

  function animate(time) {
    const minimumFrame = width < 640 ? 1000 / 30 : 1000 / 45;
    frame = requestAnimationFrame(animate);
    if (time - lastPaint < minimumFrame) return;
    const dt = Math.min((time - previousTime) / 1000 || 0, 0.065);
    previousTime = lastPaint = time;
    elapsed += dt;
    if (elapsed >= nextLaunch) {
      launch();
      nextLaunch = elapsed + (6.4 - settings.frequency) * random(0.75, 1.1);
    }
    if (settings.year && elapsed >= nextYear) {
      launch(true);
      nextYear = elapsed + 22 + (5 - settings.frequency) * 2;
    }
    paint(dt);
  }

  function reconcile() {
    const active = settings.enabled && !reducedMotion.matches && !document.hidden;
    canvas.hidden = !active;
    canvas.dataset.state = active ? 'running' : 'paused';
    if (active && !frame) {
      previousTime = lastPaint = performance.now();
      frame = requestAnimationFrame(animate);
    } else if (!active) {
      cancelAnimationFrame(frame);
      frame = 0;
      rockets = [];
      particles = [];
      context.clearRect(0, 0, width, height);
      elapsed = 0;
      nextLaunch = 0.2;
      nextYear = 0.8;
      canvas.dataset.particles = '0';
    }
  }

  function configure() {
    const saved = window.sndjyAppearance?.read() || {};
    const patriotic = saved.screensaver === 'july4';
    // Clear a previous scene before changing its colors and launch schedule.
    if (settings.enabled && settings.patriotic !== patriotic) {
      settings.enabled = false;
      reconcile();
    }
    settings = {
      enabled: saved.screensaver === 'fireworks' || patriotic,
      patriotic,
      flags: saved.julyFlags !== false,
      palette: patriotic ? 'patriotic' : palettes[saved.fireworkPalette] ? saved.fireworkPalette : 'celebration',
      density: clamp(patriotic ? saved.julyDensity : saved.fireworkDensity, 1, 5, 2),
      size: clamp(patriotic ? saved.julySize : saved.fireworkSize, 50, 150, 100) / 100,
      brightness: clamp(patriotic ? saved.julyBrightness : saved.fireworkBrightness, 25, 100, 75) / 100,
      frequency: clamp(patriotic ? saved.julyFrequency : saved.fireworkFrequency, 1, 5, 3),
      style: ['mixed', 'chrysanthemum', 'willow', 'ring'].includes(saved.fireworkStyle) ? saved.fireworkStyle : 'mixed',
      year: !patriotic && (saved.fireworkYear ?? true)
    };
    canvas.dataset.palette = settings.palette;
    canvas.dataset.style = settings.style;
    reconcile();
  }

  window.sndjyFireworks = {
    preview(year = false) {
      if (!settings.enabled || reducedMotion.matches || document.hidden) return false;
      launch(year);
      return true;
    }
  };
  window.addEventListener('resize', resize);
  window.addEventListener('sndjy-appearance', configure);
  document.addEventListener('visibilitychange', reconcile);
  reducedMotion.addEventListener('change', reconcile);
  resize();
  configure();
})();

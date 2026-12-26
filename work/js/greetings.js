(function () {
  'use strict';

  const CACHE_KEY = 'workGreetingsPool_v1';
  const BAG_KEY = 'workGreetingsBag_v1';
  const FALLBACK = [
    'Clock in. Lower your expectations.',
    'CAD is operational. Morale is pending.',
    'Your relief is seven fictional minutes away.',
    'Headset on. Social battery off.',
    'Another shift sponsored by questionable decisions.',
    'The radio has opinions. None are helpful.',
    'Lunch remains an ambitious proposal.',
    'Welcome back. The nonsense saved your seat.'
  ];

  function validPool(data) {
    return data && data.version === 1 && Number.isFinite(Date.parse(data.updatedAt)) &&
      Array.isArray(data.greetings) &&
      data.greetings.length >= 8 && data.greetings.length <= 100 &&
      new Set(data.greetings).size === data.greetings.length &&
      data.greetings.every(function (line) {
        return typeof line === 'string' && line.trim().length > 0 &&
          line.length <= 90 && line.trim().split(/\s+/).length <= 12 &&
          !/[<>\u0000-\u001f\u007f]/.test(line);
      });
  }

  function readStored(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }

  function saveStored(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function drawGreeting(pool) {
    // Store the remaining text, so a replacement batch resets the shuffle bag.
    const signature = JSON.stringify(pool);
    let state = readStored(BAG_KEY);
    const last = state && typeof state.last === 'string' ? state.last : null;
    if (!state || state.signature !== signature || !Array.isArray(state.remaining) ||
      !state.remaining.length || new Set(state.remaining).size !== state.remaining.length ||
      state.remaining.some(function (line) { return !pool.includes(line); })) {
      const remaining = pool.slice();
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = remaining[i];
        remaining[i] = remaining[j];
        remaining[j] = temp;
      }
      // Avoid repeating the last greeting across the shuffle boundary.
      if (remaining.length > 1 && remaining[remaining.length - 1] === last) {
        const temp = remaining[0];
        remaining[0] = remaining[remaining.length - 1];
        remaining[remaining.length - 1] = temp;
      }
      state = { signature: signature, remaining: remaining };
    }
    const greeting = state.remaining.pop();
    state.last = greeting;
    saveStored(BAG_KEY, state);
    return greeting;
  }

  async function fetchPool(url) {
    const controller = new AbortController();
    const timeout = setTimeout(function () { controller.abort(); }, 2500);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return null;
      const data = await response.json();
      return validPool(data) ? data : null;
    } catch (e) {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  async function start() {
    const element = document.getElementById('greeting');
    if (!element) return;

    // Render immediately, even offline or before Cloudflare is configured.
    const cached = readStored(CACHE_KEY);
    const initial = validPool(cached) ? cached.greetings : FALLBACK;
    element.textContent = drawGreeting(initial);

    const pools = await Promise.all([
      fetchPool('/api/greetings'),
      fetchPool('data/greetings.json')
    ]);
    const pool = [pools[0], pools[1], validPool(cached) ? cached : null]
      .filter(Boolean)
      .sort(function (a, b) { return Date.parse(b.updatedAt) - Date.parse(a.updatedAt); })[0];
    if (!pool) return;
    saveStored(CACHE_KEY, pool);
    if (JSON.stringify(initial) !== JSON.stringify(pool.greetings)) {
      element.textContent = drawGreeting(pool.greetings);
      // The existing page scales its layout to the available viewport.
      window.dispatchEvent(new Event('resize'));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

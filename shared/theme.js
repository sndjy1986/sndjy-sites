(() => {
  'use strict';
  const key = 'sndjyAppearance';
  const holidayGroups = [
    { id: 'easter', name: 'Easter', legend: 'Springtime', note: 'Pastel eggs and petals drift by. Bunnies hop along panel tops.', fields: [
      { key: 'easterAmount', label: 'Eggs & petals', min: 1, max: 5, initial: 3, unit: ' / 5' },
      { key: 'easterWind', label: 'Breeze', min: -100, max: 100, initial: 10, unit: '%' },
      { key: 'easterBunnies', label: 'Bunny visitors', type: 'checkbox', initial: true }
    ] },
    { id: 'july4', name: 'July 4th', legend: 'Stars & stripes', note: 'Patriotic bursts, star confetti, and American flags waving in the bottom corners.', fields: [
      { key: 'julyFrequency', label: 'Launch rate', min: 1, max: 5, initial: 3, unit: ' / 5' },
      { key: 'julyDensity', label: 'Star confetti', min: 1, max: 5, initial: 3, unit: ' / 5' },
      { key: 'julySize', label: 'Burst size', min: 50, max: 150, initial: 100, unit: '%' },
      { key: 'julyBrightness', label: 'Brightness', min: 25, max: 100, initial: 80, unit: '%' },
      { key: 'julyFlags', label: 'Waving American flags', type: 'checkbox', initial: true }
    ] },
    { id: 'halloween', name: 'Halloween', legend: 'After dark', note: 'Ghosts and bats wander past. Move near a cobweb to make it quiver.', fields: [
      { key: 'halloweenAmount', label: 'Ghosts & bats', min: 1, max: 5, initial: 3, unit: ' / 5' },
      { key: 'halloweenSpeed', label: 'Speed', min: 50, max: 150, initial: 75, unit: '%' },
      { key: 'halloweenWebs', label: 'Cobwebs on panel corners', type: 'checkbox', initial: true }
    ] },
    { id: 'thanksgiving', name: 'Thanksgiving', legend: 'Autumn breeze', note: 'Leaves collect on panels. Brush past them to scatter a little pile.', fields: [
      { key: 'autumnAmount', label: 'Falling leaves', min: 1, max: 5, initial: 3, unit: ' / 5' },
      { key: 'autumnWind', label: 'Wind', min: -100, max: 100, initial: 15, unit: '%' },
      { key: 'autumnCollect', label: 'Let leaves collect', type: 'checkbox', initial: true },
      { key: 'autumnPumpkins', label: 'Pumpkins per box', min: 1, max: 8, initial: 1, unit: '' },
      { key: 'autumnHarvest', label: 'Pumpkins & acorns', type: 'checkbox', initial: true }
    ] },
    { id: 'lights', name: 'Christmas lights', legend: 'A little holiday glow', note: 'A gently sagging strand across the top of the page.', fields: [
      { key: 'lightColors', label: 'Light colors', type: 'select', initial: 'festive', options: [['festive', 'Multicolor'], ['warm', 'Warm white'], ['ice', 'Ice blue'], ['redgreen', 'Red & green']] },
      { key: 'lightPattern', label: 'Pattern', type: 'select', initial: 'twinkle', options: [['steady', 'Steady'], ['twinkle', 'Twinkle'], ['chase', 'Chasing']] },
      { key: 'lightBrightness', label: 'Brightness', min: 25, max: 100, initial: 80, unit: '%' },
      { key: 'lightCount', label: 'Number of lights', min: 12, max: 48, initial: 28, unit: '' }
    ] }
  ];
  const holidayFields = holidayGroups.flatMap(group => group.fields);
  const themes = {stealth:['#171717','#262626','#eeeeee','#60a5fa'],midnight:['#0f172a','#1e293b','#e2e8f0','#60a5fa'],matrix:['#031008','#092419','#dcfce7','#22c55e'],paper:['#f5f5f4','#ffffff','#292524','#2563eb'],cyber:['#170d29','#28183e','#e0f2fe','#22d3ee'],cream:['#f5ebd7','#fff8e7','#40352a','#94652d'],mint:['#e0f5e9','#f4fff8','#183c2b','#16805a'],clay:['#f0dfd5','#fff3eb','#57392e','#a34f32'],arctic:['#e6f3fa','#f8fcff','#243c50','#2476a8'],ivory:['#f6f3e9','#fffdf7','#37352d','#81713e'],frost:['#e9eef5','#ffffff','#334155','#64748b'],sky:['#dbeafe','#eff6ff','#1e3a5f','#2563eb'],abyss:['#020617','#111827','#e2e8f0','#818cf8'],'slate-dark':['#1e293b','#334155','#f1f5f9','#94a3b8']};
themes.medshore=themes.stealth;
const wallpapers=['Background2.jpg','HELO.jpg','IMG_0225.jpeg','LIFEFLIGHT.jpg','MedshoreDay.jpg','MedshoreNight.jpg','MedshoreRain.jpg','MedshoreSunrise.jpg','NewRunway.jpg','NewRunway2.jpg','PICTURE.jpg','background.jpg','background4.jpg','background5.jpg','xmas.jpg'];
  const number = (value, min, max, fallback) => Number.isFinite(Number(value))
    ? Math.max(min, Math.min(max, Number(value))) : fallback;
  let memory = null;
  let lastWallpaper = '';

  function normalize(raw) {
    const s = { ...raw };
    s.theme = Object.hasOwn(themes, s.theme) ? s.theme : 'medshore';
    s.blur = number(s.blur ?? 8, 0, 30, 8);
    s.glassBlur = number(s.glassBlur ?? 16, 0, 32, 16);
    s.glassOpacity = number(s.glassOpacity ?? 55, 15, 95, 55);
    // Migrate the former independent switches to one choice. When both were
    // enabled, keep snow; an explicit choice of neither stays off.
    if (!['off', 'snow', 'fireworks', ...holidayGroups.map(group => group.id)].includes(s.screensaver)) {
      s.screensaver = s.snow === true ? 'snow'
        : s.fireworks === true || s.led === true ? 'fireworks'
        : s.snow === false || s.fireworks === false || s.led === false ? 'off' : 'snow';
    }
    // Derived flags keep the saved preference compatible with older pages.
    s.fireworks = s.screensaver === 'fireworks';
    s.snow = s.screensaver === 'snow';
    s.fireworkDensity = number(s.fireworkDensity ?? Math.ceil((Number(s.density) || 28) / 20), 1, 5, 2);
    s.fireworkSize = number(s.fireworkSize ?? 100, 50, 150, 100);
    s.fireworkFrequency = number(s.fireworkFrequency ?? 3, 1, 5, 3);
    s.fireworkBrightness = number(s.fireworkBrightness ?? 75, 25, 100, 75);
    s.fireworkPalette = ['celebration', 'gold', 'electric', 'sunset', 'ice'].includes(s.fireworkPalette)
      ? s.fireworkPalette : 'celebration';
    s.fireworkStyle = ['mixed', 'chrysanthemum', 'willow', 'ring'].includes(s.fireworkStyle)
      ? s.fireworkStyle : 'mixed';
    s.fireworkYear = typeof s.fireworkYear === 'boolean' ? s.fireworkYear : true;
    s.snowAmount = number(s.snowAmount ?? 3, 1, 5, 3);
    s.snowWind = number(s.snowWind ?? 0, -100, 100, 0);
    s.snowDepth = number(s.snowDepth ?? 8, 0, 15, 8);
    for (const field of holidayFields) {
      if (field.type === 'checkbox') s[field.key] = typeof s[field.key] === 'boolean' ? s[field.key] : field.initial;
      else if (field.type === 'select') s[field.key] = field.options.some(([value]) => value === s[field.key]) ? s[field.key] : field.initial;
      else s[field.key] = number(s[field.key] ?? field.initial, field.min, field.max, field.initial);
    }
    delete s.led;
    delete s.density;
    return s;
  }

  function read() {
    if (memory) return normalize(memory);
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '{}');
      return normalize(raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {});
    } catch {
      return normalize({});
    }
  }

  function rotate() {
    const root = document.documentElement;
    const s = read();
    if (s.theme !== 'medshore') {
      root.style.removeProperty('--medshore-wallpaper');
      lastWallpaper = '';
      return;
    }
    const offset = number(s.wallpaperOffset ?? 0, -100000, 100000, 0);
    const index = ((Math.floor(Date.now() / 300000) + offset) % wallpapers.length + wallpapers.length) % wallpapers.length;
    const url = '/backgrounds/' + wallpapers[index];
    if (lastWallpaper !== url) {
      lastWallpaper = url;
      root.style.setProperty('--medshore-wallpaper', 'url("' + url + '")');
    }
    const layer = document.getElementById('sndjy-wallpaper');
    if (layer && layer.dataset.wallpaper !== url) {
      layer.dataset.wallpaper = url;
      layer.style.backgroundImage = 'linear-gradient(#0004,#0004),url("' + url + '")';
    }
  }

  function apply() {
    const s = read();
    const colors = themes[s.theme];
    const root = document.documentElement;
    root.dataset.sndjyTheme = s.theme;
    rotate();
    ['bg', 'panel', 'text', 'accent'].forEach((name, i) => root.style.setProperty('--sndjy-' + name, colors[i]));
    root.style.setProperty('--sndjy-blur', s.blur + 'px');
    root.style.setProperty('--sndjy-glass-blur', s.glassBlur + 'px');
    root.style.setProperty('--sndjy-glass-opacity', s.glassOpacity + '%');
    window.dispatchEvent(new CustomEvent('sndjy-appearance', { detail: { ...s, colors } }));
  }

  function save(settings) {
    memory = normalize(settings);
    try {
      localStorage.setItem(key, JSON.stringify(memory));
      memory = null;
    } catch {}
    apply();
  }

  window.sndjyAppearance = { read, save, apply, themes };
  apply();
  setInterval(rotate, 1000);

  function mount() {
    if (document.getElementById('sndjy-gear-host')) return;
    if (!document.getElementById('sndjy-wallpaper')) {
      const layer = document.createElement('div');
      layer.id = 'sndjy-wallpaper';
      layer.setAttribute('aria-hidden', 'true');
      document.body.prepend(layer);
    }
    rotate();
    const host = document.createElement('div');
    host.id = 'sndjy-gear-host';
    document.body.append(host);
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host { position:fixed; bottom:16px; right:16px; z-index:2147483647; font:14px system-ui; color:#edf2fa; color-scheme:dark; }
        * { box-sizing:border-box; }
        button,select,input { font:inherit; }
        button { cursor:pointer; border:1px solid #53617d; border-radius:10px; background:#26334b; color:#fff; padding:10px 12px; }
        button:hover { background:#344562; }
        :is(button,input,select):focus-visible { outline:2px solid #a5dfff; outline-offset:3px; }
        button:disabled { opacity:.45; cursor:default; }
        #gear { border-radius:50%; font-size:22px; width:44px; height:44px; padding:0; box-shadow:0 4px 20px #0005; }
        section { position:absolute; bottom:56px; right:0; width:min(340px,calc(100vw - 32px)); max-height:min(780px,calc(100dvh - 96px)); overflow:auto; overscroll-behavior:contain; background:#111b2bf5; backdrop-filter:blur(20px); padding:20px; border:1px solid #596780; border-radius:18px; box-shadow:0 16px 60px #0009; }
        [hidden] { display:none!important; }
        header { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:16px; }
        header strong { font-size:17px; }
        #close { padding:4px 9px; font-size:20px; background:transparent; border:0; }
        fieldset { padding:0; border:0; margin:0; min-width:0; }
        legend { font-size:11px; font-weight:700; color:#b4c5df; text-transform:uppercase; letter-spacing:.14em; margin-bottom:12px; }
        label { display:block; margin:13px 0; }
        select,input[type=range] { display:block; width:100%; margin-top:8px; }
        select { background:#202d44; border:1px solid #53617d; border-radius:8px; padding:9px; color:#fff; }
        input { accent-color:#91dbff; }
        input[type=checkbox] { width:17px; height:17px; vertical-align:middle; margin:0 7px 2px 0; }
        output { float:right; color:#b3dfff; font-variant-numeric:tabular-nums; }
        .row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        .row label { margin:5px 0; }
        .preview { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:16px 0 6px; }
        #previewYear { color:#ffe2a0; border-color:#bfa065; background:#403825; }
        small,p { color:#a9b9d1; font-size:12px; line-height:1.5; }
        #motion-note { color:#ffe2a0; }
        details { border-top:1px solid #38445b; margin-top:18px; padding-top:16px; }
        summary { cursor:pointer; color:#dce7fa; }
        footer { border-top:1px solid #38445b; margin-top:18px; padding-top:14px; display:flex; align-items:center; justify-content:space-between; gap:12px; }
        @media(prefers-reduced-motion:reduce) { section { scroll-behavior:auto; } }
      </style>
      <button id="gear" aria-label="Appearance settings" aria-expanded="false" aria-controls="settings">⚙</button>
      <section id="settings" role="dialog" aria-label="Appearance and effects" hidden>
        <header><strong>Appearance & effects</strong><button id="close" aria-label="Close settings">×</button></header>
        <label>Screensaver<select id="screensaver" aria-label="Screensaver"><option value="off">Off</option><option value="snow">Snow</option><option value="fireworks">Fireworks</option>${holidayGroups.map(group => `<option value="${group.id}">${group.name}</option>`).join('')}</select></label>
        <p id="motion-note" hidden>Screensavers pause while your device’s reduced-motion setting is on.</p>
        <fieldset id="snowSettings" hidden>
          <legend>Let it snow</legend>
          <label>Snowfall <output id="snowAmountValue"></output><input id="snowAmount" type="range" min="1" max="5" step="1"></label>
          <label>Wind <output id="snowWindValue"></output><input id="snowWind" type="range" min="-100" max="100" step="5"></label>
          <label>Accumulation <output id="snowDepthValue"></output><input id="snowDepth" type="range" min="0" max="15" step="1"></label>
          <button id="clearSnow" type="button">Clear settled snow</button>
          <p>Snow settles on panels and icons. Brush past it to stir a little wisp.</p>
        </fieldset>
        <fieldset id="fireworksSettings" hidden>
          <legend>Light up 2027</legend>
          <div class="row">
            <label>Colors<select id="fireworkPalette" aria-label="Colors"><option value="celebration">Celebration</option><option value="gold">Gold & silver</option><option value="electric">Electric</option><option value="sunset">Sunset</option><option value="ice">Ice blue</option></select></label>
            <label>Burst style<select id="fireworkStyle" aria-label="Burst style"><option value="mixed">Surprise me</option><option value="chrysanthemum">Starburst</option><option value="willow">Falling willow</option><option value="ring">Rings</option></select></label>
          </div>
          <label>Launch rate <output id="fireworkFrequencyValue"></output><input id="fireworkFrequency" type="range" min="1" max="5" step="1"></label>
          <label>Spark density <output id="fireworkDensityValue"></output><input id="fireworkDensity" type="range" min="1" max="5" step="1"></label>
          <label>Burst size <output id="fireworkSizeValue"></output><input id="fireworkSize" type="range" min="50" max="150" step="5"></label>
          <label>Brightness <output id="fireworkBrightnessValue"></output><input id="fireworkBrightness" type="range" min="25" max="100" step="5"></label>
          <label><input id="fireworkYear" type="checkbox"> Include the sparkling 2027 burst</label>
          <div class="preview"><button id="previewBurst" type="button">Preview burst</button><button id="previewYear" type="button">Launch 2027 ✨</button></div>
        </fieldset>
        ${holidayGroups.map(group => `<fieldset id="${group.id}Settings" hidden><legend>${group.legend}</legend>
          ${group.fields.map(field => field.type === 'checkbox'
            ? `<label><input id="${field.key}" type="checkbox"> ${field.label}</label>`
            : field.type === 'select'
              ? `<label>${field.label}<select id="${field.key}" aria-label="${field.label}">${field.options.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select></label>`
              : `<label>${field.label} <output id="${field.key}Value"></output><input id="${field.key}" type="range" min="${field.min}" max="${field.max}" step="1"></label>`).join('')}
          ${group.id === 'thanksgiving' ? '<button id="clearLeaves" type="button">Clear settled leaves</button>' : ''}
          <p>${group.note}</p></fieldset>`).join('')}
        <details><summary>Theme & background</summary>
          <label>Theme<select id="theme" aria-label="Theme"></select></label>
          <label>Background blur <output id="blurValue"></output><input id="blur" type="range" min="0" max="30"></label>
          <label>Glass blur <output id="glassBlurValue"></output><input id="glassBlur" type="range" min="0" max="32"></label>
          <label>Glass opacity <output id="glassOpacityValue"></output><input id="glassOpacity" type="range" min="15" max="95"></label>
          <button id="nextWallpaper" type="button">Next background</button>
        </details>
        <footer><small>Syncs across pages in this browser.</small><button id="done" type="button">Done</button></footer>
      </section>`;

    const q = id => shadow.getElementById(id);
    const panel = q('settings');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ranges = ['snowAmount', 'snowWind', 'snowDepth', 'fireworkFrequency', 'fireworkDensity', 'fireworkSize', 'fireworkBrightness', 'blur', 'glassBlur', 'glassOpacity'];
    const selects = ['screensaver', 'theme', 'fireworkPalette', 'fireworkStyle'];
    const checks = ['fireworkYear'];
    holidayFields.forEach(field => {
      if (field.type === 'checkbox') checks.push(field.key);
      else if (field.type === 'select') selects.push(field.key);
      else ranges.push(field.key);
    });
    Object.keys(themes).forEach(theme => q('theme').add(new Option(theme === 'medshore' ? 'Medshore' : theme, theme)));

    function outputs() {
      const rates = ['Very relaxed', 'Relaxed', 'Steady', 'Lively', 'Finale'];
      q('fireworkFrequencyValue').textContent = rates[Number(q('fireworkFrequency').value) - 1];
      q('fireworkDensityValue').textContent = q('fireworkDensity').value + ' / 5';
      ['fireworkSize', 'fireworkBrightness', 'glassOpacity'].forEach(id => q(id + 'Value').textContent = q(id).value + '%');
      ['blur', 'glassBlur'].forEach(id => q(id + 'Value').textContent = q(id).value + 'px');
      const screensaver = q('screensaver').value;
      q('snowSettings').hidden = screensaver !== 'snow';
      q('fireworksSettings').hidden = screensaver !== 'fireworks';
      holidayGroups.forEach(group => { q(group.id + 'Settings').hidden = screensaver !== group.id; });
      holidayFields.filter(field => !field.type).forEach(field => {
        const value = Number(q(field.key).value);
        q(field.key + 'Value').textContent = field.min < 0
          ? (value === 0 ? 'Calm' : (value < 0 ? '← ' : '→ ') + Math.abs(value) + '%')
          : value + field.unit;
      });
      q('motion-note').hidden = !motion.matches || screensaver === 'off';
      q('previewBurst').disabled = q('previewYear').disabled = screensaver !== 'fireworks' || motion.matches;
      q('snowAmountValue').textContent = ['Flurries', 'Light', 'Steady', 'Heavy', 'Snowstorm'][Number(q('snowAmount').value) - 1];
      const wind = Number(q('snowWind').value);
      q('snowWindValue').textContent = wind === 0 ? 'Calm' : (wind < 0 ? '← ' : '→ ') + Math.abs(wind) + '%';
      q('snowDepthValue').textContent = Number(q('snowDepth').value) === 0 ? 'None' : q('snowDepth').value + 'px';
    }

    function fill() {
      const s = read();
      [...ranges, ...selects].forEach(id => { q(id).value = s[id]; });
      checks.forEach(id => { q(id).checked = s[id]; });
      outputs();
    }

    function commit() {
      const s = read();
      ranges.forEach(id => { s[id] = Number(q(id).value); });
      selects.forEach(id => { s[id] = q(id).value; });
      checks.forEach(id => { s[id] = q(id).checked; });
      save(s);
      outputs();
    }

    function close() {
      panel.hidden = true;
      q('gear').setAttribute('aria-expanded', 'false');
      q('gear').focus();
    }

    q('gear').onclick = () => {
      if (!panel.hidden) return close();
      fill();
      panel.hidden = false;
      q('gear').setAttribute('aria-expanded', 'true');
      q('close').focus();
    };
    q('done').onclick = q('close').onclick = close;
    ranges.forEach(id => q(id).addEventListener('input', commit));
    [...selects, ...checks].forEach(id => q(id).addEventListener('change', commit));
    q('previewBurst').onclick = () => window.sndjyFireworks?.preview();
    q('previewYear').onclick = () => window.sndjyFireworks?.preview(true);
    q('clearSnow').onclick = () => window.sndjySnow?.clear();
    q('clearLeaves').onclick = () => window.sndjyHolidays?.clear();
    q('nextWallpaper').onclick = () => {
      const s = read();
      save({ ...s, theme: 'medshore', wallpaperOffset: Number(s.wallpaperOffset || 0) + 1 });
      fill();
    };
    shadow.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    document.addEventListener('pointerdown', event => {
      if (!panel.hidden && !event.composedPath().includes(host)) {
        panel.hidden = true;
        q('gear').setAttribute('aria-expanded', 'false');
      }
    });
    motion.addEventListener('change', outputs);
    window.addEventListener('sndjy-appearance', fill);
    fill();
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { memory = null; apply(); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });
  window.addEventListener('focus', apply);
  window.addEventListener('pageshow', apply);
})();

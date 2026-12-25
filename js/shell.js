// Challenge registry, shared UI helpers, settings form and hash routing.
(function () {
  const list = [];
  window.Challenges = { register: (challenge) => list.push(challenge) };
  window.UI = {
    button(parent, text, onClick) {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = text;
      el.onclick = onClick;
      parent.append(el);
      return el;
    },
    select(parent, label, names, onPick) {
      const wrap = document.createElement('label');
      const el = document.createElement('select');
      el.append(new Option('Choose…', ''), ...names.map((name) => new Option(name, name)));
      el.onchange = () => { if (el.value) onPick(el.value); el.value = ''; };
      wrap.append(`${label} `, el);
      parent.append(wrap);
    },
  };

  const $ = (id) => document.getElementById(id);

  // Keeps a stored or typed value inside what the setting allows.
  function clean(setting, value) {
    if (setting.type === 'number') {
      const number = Math.round(Number(value));
      if (value === '' || !Number.isFinite(number)) return setting.default;
      return Math.min(setting.max, Math.max(setting.min, number));
    }
    if (setting.options) return setting.options.some(([v]) => v === value) ? value : setting.default;
    return setting.validate && !setting.validate(value) ? setting.default : String(value ?? setting.default);
  }

  function loadConfig(challenge) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(`challenge:${challenge.id}`)) || {}; } catch {}
    return Object.fromEntries(challenge.settings.map((s) => [s.key, clean(s, saved[s.key] ?? s.default)]));
  }

  let unmount = null;
  function show(challenge, config = loadConfig(challenge)) {
    if (unmount) unmount();
    document.title = `${challenge.title} · Challenges`;
    $('description').textContent = challenge.description;
    for (const id of ['board', 'controls', 'status', 'fields']) $(id).replaceChildren();
    for (const link of $('nav').children) {
      link.toggleAttribute('aria-current', link.hash === `#${challenge.id}`);
    }

    for (const setting of challenge.settings) {
      const label = document.createElement('label');
      const input = document.createElement(setting.options ? 'select' : 'input');
      if (setting.options) input.append(...setting.options.map(([v, text]) => new Option(text, v)));
      else {
        input.type = setting.type;
        if (setting.type === 'number') Object.assign(input, { min: setting.min, max: setting.max });
      }
      input.value = config[setting.key];
      input.onchange = () => {
        const next = { ...config, [setting.key]: clean(setting, input.value) };
        try { localStorage.setItem(`challenge:${challenge.id}`, JSON.stringify(next)); } catch {}
        show(challenge, next); // restart the challenge with the new settings
      };
      label.append(setting.label, input);
      $('fields').append(label);
    }

    unmount = challenge.mount({
      board: $('board'), controls: $('controls'), status: $('status'), config,
    });
  }

  const route = () => show(list.find((c) => `#${c.id}` === location.hash) || list[0]);

  window.addEventListener('DOMContentLoaded', () => {
    for (const challenge of list) {
      const link = document.createElement('a');
      link.href = `#${challenge.id}`;
      link.textContent = challenge.title;
      $('nav').append(link);
    }
    window.addEventListener('hashchange', route);
    route();
  });
})();

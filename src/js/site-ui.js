(() => {
  const root = document.documentElement;
  const storageKey = 'hansdampf-color-mode';
  const saved = localStorage.getItem(storageKey);
  root.dataset.theme = saved === 'light' ? 'light' : 'dark';
  root.style.colorScheme = root.dataset.theme;

  const icons = {
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.5A8.5 8.5 0 0 1 8.5 3.8 8.7 8.7 0 1 0 20.2 15.5Z"/></svg>'
  };

  function stats() {
    try { return JSON.parse(localStorage.getItem('portal_stats_v3')) || { coins: 0, rank: 'free' }; }
    catch (_) { return { coins: 0, rank: 'free' }; }
  }

  function updateCoins() {
    const value = Math.max(0, Number(stats().coins) || 0);
    document.querySelectorAll('[data-coins], #coin-count').forEach((node) => { node.textContent = value; });
  }

  function toggleTheme() {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.style.colorScheme = root.dataset.theme;
    localStorage.setItem(storageKey, root.dataset.theme);
  }

  function mountTheme() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.title = 'Design wechseln';
    button.setAttribute('aria-label', 'Design wechseln');
    button.innerHTML = root.dataset.theme === 'dark' ? icons.sun : icons.moon;
    button.addEventListener('click', () => {
      toggleTheme();
      button.innerHTML = root.dataset.theme === 'dark' ? icons.sun : icons.moon;
    });
    const target = document.querySelector('.shell-actions, .navbar .header-actions, .top-nav');
    if (target) target.append(button);
    else { button.classList.add('theme-toggle-floating'); document.body.append(button); }
  }

  window.HansDampfUI = { getStats: stats, updateCoins };
  document.addEventListener('DOMContentLoaded', () => { mountTheme(); updateCoins(); });
})();

(() => {
  const menuButton = document.querySelector('#hamburger-btn');
  const menu = document.querySelector('#nav-menu');
  menuButton?.addEventListener('click', () => { menuButton.classList.toggle('open'); menu?.classList.toggle('open'); });

  let stats;
  try { stats = { coins: 0, rank: 'free', ...JSON.parse(localStorage.getItem('portal_stats_v3') || '{}') }; }
  catch (_) { stats = { coins: 0, rank: 'free' }; }
  window.konto = stats.coins;

  function hasRank(required) {
    const order = { free: 0, plus: 1, premium: 2, pro: 3 };
    return (order[stats.rank] || 0) >= (order[required] || 0);
  }
  function update() {
    document.querySelector('#coin-count')?.replaceChildren(String(stats.coins));
    document.querySelector('#user-rank')?.replaceChildren(String(stats.rank).toUpperCase());
    ['plus', 'premium', 'pro'].forEach((rank) => document.querySelector(`#dl-${rank}`)?.classList.toggle('btn-disabled', !hasRank(rank)));
    localStorage.setItem('portal_stats_v3', JSON.stringify(stats));
  }
  window.checkDownload = (required) => {
    if (hasRank(required)) return true;
    window.alert(`Sperre aktiv: Du brauchst den ${required.toUpperCase()}-Rang. Spiele in der Arcade und löse ihn im Shop ein.`);
    return false;
  };
  Object.defineProperty(window, 'konto', { configurable: true, get: () => stats.coins, set: (value) => { const next = Number.parseInt(value, 10); if (Number.isFinite(next)) { stats.coins = Math.max(0, next); update(); } } });
  update();
})();

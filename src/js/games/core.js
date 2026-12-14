(() => {
  const STORAGE = 'portal_stats_v3';
  function getStats() {
    try { return { coins: 0, rank: 'free', ...JSON.parse(localStorage.getItem(STORAGE) || '{}') }; }
    catch (_) { return { coins: 0, rank: 'free' }; }
  }
  function saveStats(stats) {
    stats.coins = Math.max(0, Math.round(Number(stats.coins) || 0));
    localStorage.setItem(STORAGE, JSON.stringify(stats));
    document.querySelectorAll('#coin-count, [data-coins]').forEach((node) => { node.textContent = stats.coins; });
    return stats;
  }
  function changeCoins(amount) { const state = getStats(); state.coins += amount; return saveStats(state); }
  function setStatus(text, tone = '') {
    const node = document.querySelector('[data-status]');
    if (node) { node.textContent = text; node.dataset.tone = tone; }
  }
  function difficultyButtons(current, onChange) {
    document.querySelectorAll('[data-difficulty]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.difficulty === current);
      button.addEventListener('click', () => onChange(button.dataset.difficulty));
    });
  }
  window.Arcade = { getStats, saveStats, changeCoins, setStatus, difficultyButtons };
})();

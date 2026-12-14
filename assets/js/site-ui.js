(() => {
  const root = document.documentElement;
  const storageKey = 'tipp10-color-mode';

  let savedTheme = null;
  try { savedTheme = localStorage.getItem(storageKey); } catch (_) {}
  root.dataset.theme = savedTheme === 'light' ? 'light' : 'dark';
  root.style.colorScheme = root.dataset.theme;

  const sunIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
  const moonIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.5A8.5 8.5 0 0 1 8.5 3.8 8.7 8.7 0 1 0 20.2 15.5Z"/></svg>';

  function syncToggle(button) {
    const isDark = root.dataset.theme === 'dark';
    button.innerHTML = isDark ? sunIcon : moonIcon;
    button.setAttribute('aria-checked', String(isDark));
    button.setAttribute('aria-label', isDark ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln');
    button.title = isDark ? 'Helles Design' : 'Dunkles Design';
  }

  function replaceCoinText(node) {
    if (!node || node.nodeType !== Node.TEXT_NODE || !node.nodeValue.includes('🪙')) return;
    const parent = node.parentElement;
    if (parent && parent.closest('script, style, textarea, input')) return;

    const pieces = node.nodeValue.split('🪙');
    const fragment = document.createDocumentFragment();
    pieces.forEach((piece, index) => {
      if (piece) fragment.append(document.createTextNode(piece));
      if (index < pieces.length - 1) {
        const image = document.createElement('img');
        image.className = 'coin-icon';
        image.src = 'assets/icons/coin.svg';
        image.alt = '';
        image.setAttribute('aria-hidden', 'true');
        fragment.append(image);
      }
    });
    node.replaceWith(fragment);
  }

  function replaceCoinsIn(node) {
    if (!node) return;
    if (node.nodeType === Node.TEXT_NODE) {
      replaceCoinText(node);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script, style, textarea, input')) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode(text) {
        return text.nodeValue.includes('🪙') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const matches = [];
    while (walker.nextNode()) matches.push(walker.currentNode);
    matches.forEach(replaceCoinText);
  }

  function mountThemeToggle() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.setAttribute('role', 'switch');
    syncToggle(button);
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.style.colorScheme = root.dataset.theme;
      try { localStorage.setItem(storageKey, root.dataset.theme); } catch (_) {}
      syncToggle(button);
    });

    const navbar = document.querySelector('.navbar');
    const hamburger = navbar && navbar.querySelector('.hamburger');
    if (navbar) {
      let actions = navbar.querySelector('.header-actions');
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'header-actions';
        if (hamburger) {
          hamburger.before(actions);
          actions.append(hamburger);
        } else {
          navbar.append(actions);
        }
      }
      actions.prepend(button);
      return;
    }

    const wallet = document.querySelector('body.page-game > .wallet-display, body.page-clicker .global-wallet, body.page-chat .top-nav .wallet-display, body.page-chat .wallet-display');
    if (wallet) {
      wallet.classList.add('has-theme-toggle');
      wallet.prepend(button);
      return;
    }

    button.classList.add('theme-toggle-floating');
    document.body.append(button);
  }

  function initialize() {
    replaceCoinsIn(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') replaceCoinText(record.target);
        for (const node of record.addedNodes || []) replaceCoinsIn(node);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    mountThemeToggle();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();

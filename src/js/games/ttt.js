(() => {
  const boardEl = document.querySelector('[data-ttt-board]');
  if (!boardEl) return;
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  let board = Array(9).fill('');
  let difficulty = localStorage.getItem('ttt_difficulty') || 'medium';
  let active = true;
  let botThinking = false;

  const reward = { easy: { win: 1, lose: 3 }, medium: { win: 3, lose: 5 }, hard: { win: 10, lose: 8 } };
  const empty = (state) => state.map((v, i) => v ? -1 : i).filter((i) => i >= 0);
  const winner = (state, mark) => lines.some((line) => line.every((i) => state[i] === mark));
  const terminal = (state) => winner(state, 'X') || winner(state, 'O') || !state.includes('');

  function render() {
    boardEl.innerHTML = board.map((value, index) => `<button class="ttt-cell" type="button" data-index="${index}" data-value="${value}" aria-label="Feld ${index + 1}${value ? `: ${value}` : ''}">${value}</button>`).join('');
    boardEl.querySelectorAll('[data-index]').forEach((cell) => cell.addEventListener('click', () => play(Number(cell.dataset.index))));
  }

  function score(state, depth, maximizing) {
    if (winner(state, 'O')) return 10 - depth;
    if (winner(state, 'X')) return depth - 10;
    if (!state.includes('')) return 0;
    const moves = empty(state);
    if (maximizing) return Math.max(...moves.map((i) => { state[i] = 'O'; const value = score(state, depth + 1, false); state[i] = ''; return value; }));
    return Math.min(...moves.map((i) => { state[i] = 'X'; const value = score(state, depth + 1, true); state[i] = ''; return value; }));
  }

  function minimaxMove(state) {
    let best = -Infinity; let move = empty(state)[0];
    empty(state).forEach((i) => { state[i] = 'O'; const value = score(state, 0, false); state[i] = ''; if (value > best) { best = value; move = i; } });
    return move;
  }

  function chooseBotMove() {
    const moves = empty(board);
    if (difficulty === 'easy') return moves[Math.floor(Math.random() * moves.length)];
    if (difficulty === 'medium' && Math.random() < .28) return moves[Math.floor(Math.random() * moves.length)];
    return minimaxMove(board);
  }

  function finish(kind) {
    active = false;
    const r = reward[difficulty];
    if (kind === 'win') { Arcade.changeCoins(r.win); Arcade.setStatus(`Gewonnen. +${r.win} Coins`, 'good'); }
    else if (kind === 'lose') { Arcade.changeCoins(-r.lose); Arcade.setStatus(`Hans Dampf gewinnt. ${r.lose} Coins Einsatz`, 'bad'); }
    else Arcade.setStatus('Unentschieden. Gute Verteidigung.', 'info');
  }

  function checkFinish() {
    if (winner(board, 'X')) return finish('win');
    if (winner(board, 'O')) return finish('lose');
    if (!board.includes('')) return finish('draw');
    return false;
  }

  function play(index) {
    if (!active || botThinking || board[index]) return;
    board[index] = 'X'; render();
    if (checkFinish()) return;
    botThinking = true; Arcade.setStatus('Hans Dampf rechnet …', 'info');
    window.setTimeout(() => { const move = chooseBotMove(); if (move !== undefined) board[move] = 'O'; botThinking = false; render(); if (!checkFinish()) Arcade.setStatus('Dein Zug.'); }, difficulty === 'hard' ? 480 : 320);
  }

  function reset() { board = Array(9).fill(''); active = true; botThinking = false; render(); Arcade.setStatus('Du spielst X. Dein Zug.'); }
  function setDifficulty(value) { if (botThinking) return; difficulty = value; localStorage.setItem('ttt_difficulty', value); document.querySelectorAll('[data-difficulty]').forEach((b) => b.classList.toggle('is-active', b.dataset.difficulty === value)); reset(); }

  document.querySelectorAll('[data-difficulty]').forEach((button) => button.addEventListener('click', () => setDifficulty(button.dataset.difficulty)));
  document.querySelector('[data-reset]')?.addEventListener('click', reset);
  document.querySelectorAll('[data-difficulty]').forEach((b) => b.classList.toggle('is-active', b.dataset.difficulty === difficulty));
  render(); Arcade.setStatus('Du spielst X. Dein Zug.');
})();

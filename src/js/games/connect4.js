(() => {
  const boardEl = document.querySelector('[data-connect-board]');
  if (!boardEl) return;
  const ROWS = 6, COLS = 7;
  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  let difficulty = localStorage.getItem('c4_difficulty') || 'medium';
  let active = true, botThinking = false;
  const reward = { easy: { win: 1, lose: 3 }, medium: { win: 4, lose: 5 }, hard: { win: 12, lose: 8 } };

  function validCols(state) { return Array.from({ length: COLS }, (_, c) => c).filter((c) => state[0][c] === 0); }
  function drop(state, col, player) { for (let r = ROWS - 1; r >= 0; r--) if (!state[r][col]) { state[r][col] = player; return r; } return -1; }
  function undo(state, col) { for (let r = 0; r < ROWS; r++) if (state[r][col]) { state[r][col] = 0; return; } }
  function win(state, player) {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
      if (r + dr * 3 >= ROWS || c + dc * 3 < 0 || c + dc * 3 >= COLS) continue;
      if ([0,1,2,3].every((n) => state[r + dr*n][c + dc*n] === player)) return true;
    }
    return false;
  }
  function windowScore(values, player) { const opponent = player === 2 ? 1 : 2; const mine = values.filter((v) => v === player).length; const other = values.filter((v) => v === opponent).length; const open = values.filter((v) => v === 0).length; if (mine === 4) return 100000; if (mine === 3 && open === 1) return 120; if (mine === 2 && open === 2) return 12; if (other === 3 && open === 1) return -150; return 0; }
  function heuristic(state) {
    let score = state.flat().filter((v) => v === 2).length * 2 - state.flat().filter((v) => v === 1).length;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 3; c++) score += windowScore(state[r].slice(c, c + 4), 2);
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS - 3; r++) score += windowScore([state[r][c],state[r+1][c],state[r+2][c],state[r+3][c]], 2);
    for (let r = 0; r < ROWS - 3; r++) for (let c = 0; c < COLS - 3; c++) score += windowScore([state[r][c],state[r+1][c+1],state[r+2][c+2],state[r+3][c+3]], 2);
    for (let r = 3; r < ROWS; r++) for (let c = 0; c < COLS - 3; c++) score += windowScore([state[r][c],state[r-1][c+1],state[r-2][c+2],state[r-3][c+3]], 2);
    return score;
  }
  function minimax(state, depth, alpha, beta, maximizing) {
    const moves = validCols(state); if (win(state, 2)) return [null, 100000 + depth]; if (win(state, 1)) return [null, -100000 - depth]; if (!moves.length || depth === 0) return [null, heuristic(state)];
    if (maximizing) { let best = [-1, -Infinity]; for (const col of moves) { drop(state,col,2); const value = minimax(state,depth-1,alpha,beta,false)[1]; undo(state,col); if (value > best[1]) best = [col,value]; alpha = Math.max(alpha,value); if (alpha >= beta) break; } return best; }
    let best = [-1, Infinity]; for (const col of moves) { drop(state,col,1); const value = minimax(state,depth-1,alpha,beta,true)[1]; undo(state,col); if (value < best[1]) best = [col,value]; beta = Math.min(beta,value); if (alpha >= beta) break; } return best;
  }
  function chooseMove() {
    const moves = validCols(board); if (difficulty === 'easy') return moves[Math.floor(Math.random() * moves.length)];
    for (const col of moves) { const r = drop(board,col,2); const won = win(board,2); undo(board,col); if (won) return col; if (r < 0) continue; }
    for (const col of moves) { const r = drop(board,col,1); const won = win(board,1); undo(board,col); if (won) return col; if (r < 0) continue; }
    if (difficulty === 'medium' && Math.random() < .22) return moves[Math.floor(Math.random() * moves.length)];
    return minimax(board, difficulty === 'hard' ? 5 : 3, -Infinity, Infinity, true)[0] ?? moves[0];
  }
  function render() { boardEl.innerHTML = board.flatMap((row, r) => row.map((value, c) => `<button type="button" class="connect-cell ${value === 1 ? 'p1' : value === 2 ? 'p2' : ''}" data-col="${c}" aria-label="Reihe ${r+1}, Spalte ${c+1}"></button>`)).join(''); boardEl.querySelectorAll('[data-col]').forEach((cell) => cell.addEventListener('click', () => play(Number(cell.dataset.col)))); }
  function finish(kind) { active = false; const r = reward[difficulty]; if (kind === 'win') { Arcade.changeCoins(r.win); Arcade.setStatus(`Vierer geschafft. +${r.win} Coins`, 'good'); } else if (kind === 'lose') { Arcade.changeCoins(-r.lose); Arcade.setStatus(`Die KI gewinnt. ${r.lose} Coins Einsatz`, 'bad'); } else Arcade.setStatus('Das Brett ist voll. Unentschieden.', 'info'); }
  function afterMove(player) { if (win(board,player)) { finish(player === 1 ? 'win' : 'lose'); return true; } if (!validCols(board).length) { finish('draw'); return true; } return false; }
  function play(col) { if (!active || botThinking || drop(board,col,1) < 0) return; render(); if (afterMove(1)) return; botThinking = true; Arcade.setStatus('Hans Dampf sucht eine Linie …', 'info'); window.setTimeout(() => { const move = chooseMove(); drop(board,move,2); botThinking = false; render(); if (!afterMove(2)) Arcade.setStatus('Dein Zug.'); }, difficulty === 'hard' ? 520 : 330); }
  function reset() { board = Array.from({ length: ROWS }, () => Array(COLS).fill(0)); active = true; botThinking = false; render(); Arcade.setStatus('Du spielst Rot. Wähle eine Spalte.'); }
  function setDifficulty(value) { if (botThinking) return; difficulty = value; localStorage.setItem('c4_difficulty', value); document.querySelectorAll('[data-difficulty]').forEach((b) => b.classList.toggle('is-active', b.dataset.difficulty === value)); reset(); }
  document.querySelectorAll('[data-difficulty]').forEach((b) => b.addEventListener('click', () => setDifficulty(b.dataset.difficulty)));
  document.querySelector('[data-reset]')?.addEventListener('click', reset);
  document.querySelectorAll('[data-difficulty]').forEach((b) => b.classList.toggle('is-active', b.dataset.difficulty === difficulty));
  render(); Arcade.setStatus('Du spielst Rot. Wähle eine Spalte.');
})();

let board = Array(9).fill(''), cur = 'X', active = true, mode = 'pvp';
  let sc = { X: 0, O: 0, D: 0 };
  const W = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const grid = document.getElementById('grid');

  function setMode(m) {
    mode = m;
    document.getElementById('pvp-tab').classList.toggle('on', m === 'pvp');
    document.getElementById('ai-tab').classList.toggle('on',  m === 'ai');
    document.getElementById('lo').firstChild.textContent = m === 'ai' ? 'AI ' : 'O ';
    resetAll();
  }

  function init() {
    grid.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const c = document.createElement('div');
      c.className = 'cell';
      c.onclick = () => move(i);
      grid.appendChild(c);
    }
  }

  function move(i) {
    if (!active || board[i]) return;
    if (mode === 'ai' && cur === 'O') return;
    place(i);
    if (active && mode === 'ai' && cur === 'O') {
      active = false;
      setStatus('AI is thinking...', 'ai');
      setTimeout(aiMove, 380);
    }
  }

  function place(i) {
    board[i] = cur;
    const cell = grid.children[i];
    cell.classList.add('taken', cur.toLowerCase());
    cell.innerHTML = `<span class="mark">${cur}</span>`;

    const win = W.find(p => p.every(j => board[j] === cur));
    if (win) {
      win.forEach(j => grid.children[j].classList.add('win-cell', cur.toLowerCase()));
      sc[cur]++;
      updateSc();
      setStatus((mode === 'ai' && cur === 'O') ? 'AI wins!' : `${cur} wins!`, 'win');
      active = false;
      return;
    }
    if (board.every(v => v)) {
      sc.D++;
      updateSc();
      setStatus("It's a draw!", 'draw');
      active = false;
      return;
    }
    cur = cur === 'X' ? 'O' : 'X';
    if (active) setStatus(mode === 'ai' && cur === 'O' ? "AI's turn..." : `${cur}'s turn`);
  }

  function aiMove() {
    active = true;
    place(bestMove());
    if (active) setStatus("X's turn");
  }

  function bestMove() {
    if (!board[4]) return 4;
    let best = -Infinity, move = 0;
    for (let i = 0; i < 9; i++) {
      if (board[i]) continue;
      board[i] = 'O';
      const s = mini(false, 0);
      board[i] = '';
      if (s > best) { best = s; move = i; }
    }
    return move;
  }

  function mini(isO, d) {
    if (W.some(p => p.every(j => board[j] === 'O'))) return 10 - d;
    if (W.some(p => p.every(j => board[j] === 'X'))) return d - 10;
    if (board.every(v => v)) return 0;
    if (isO) {
      let b = -Infinity;
      for (let i = 0; i < 9; i++) { if (board[i]) continue; board[i]='O'; b=Math.max(b,mini(false,d+1)); board[i]=''; }
      return b;
    } else {
      let b = Infinity;
      for (let i = 0; i < 9; i++) { if (board[i]) continue; board[i]='X'; b=Math.min(b,mini(true,d+1)); board[i]=''; }
      return b;
    }
  }

  function setStatus(msg, cls = '') {
    const el = document.getElementById('status');
    el.textContent = msg;
    el.className = 'status ' + cls;
  }

  function updateSc() {
    document.getElementById('sx').textContent = sc.X;
    document.getElementById('so').textContent = sc.O;
    document.getElementById('sd').textContent = sc.D;
  }

  function newGame() {
    board = Array(9).fill(''); cur = 'X'; active = true;
    init(); setStatus("X's turn");
  }

  function resetAll() { sc = { X:0, O:0, D:0 }; updateSc(); newGame(); }

  init();
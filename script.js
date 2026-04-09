
  const mainEl = document.getElementById('main');
  const exprEl = document.getElementById('expr');

  let state = { current: '0', prev: null, op: null, justEvaled: false, expr: '' };

  function setDisplay(val, expr) {
    const s = String(val);
    mainEl.className = 'display-main' + (s.length > 12 ? ' xsmall' : s.length > 9 ? ' small' : '');
    mainEl.textContent = s;
    exprEl.textContent = expr || '';
  }

  function fmt(n) { return String(parseFloat(n.toPrecision(12))); }

  function compute(a, op, b) {
    const x = parseFloat(a), y = parseFloat(b);
    if (op === '+') return x + y;
    if (op === '−') return x - y;
    if (op === '×') return x * y;
    if (op === '÷') return y === 0 ? 'Error' : x / y;
  }

  function handleAction(action, val) {
    if (action === 'digit') {
      if (state.justEvaled) { state.current = val === '0' ? '0' : val; state.justEvaled = false; }
      else if (state.current === '0' && val !== '.') state.current = val;
      else if (state.current.length < 14) state.current += val;
      setDisplay(state.current, state.expr);
    } else if (action === 'dot') {
      if (state.justEvaled) { state.current = '0.'; state.justEvaled = false; }
      else if (!state.current.includes('.')) state.current += '.';
      setDisplay(state.current, state.expr);
    } else if (action === 'op') {
      if (state.op && !state.justEvaled) {
        const res = compute(state.prev, state.op, state.current);
        if (res === 'Error') { state = { current: '0', prev: null, op: null, justEvaled: false, expr: '' }; setDisplay('Error', ''); return; }
        state.prev = fmt(res);
      } else { state.prev = state.current; }
      state.op = val; state.justEvaled = false; state.current = '0';
      state.expr = state.prev + ' ' + val;
      setDisplay(state.prev, state.expr);
    } else if (action === 'equals') {
      if (!state.op || state.prev === null) return;
      const expr = state.prev + ' ' + state.op + ' ' + state.current + ' =';
      const res = compute(state.prev, state.op, state.current);
      if (res === 'Error') { state = { current: '0', prev: null, op: null, justEvaled: false, expr: '' }; setDisplay('Error', ''); return; }
      const r = fmt(res);
      state = { current: r, prev: null, op: null, justEvaled: true, expr: '' };
      setDisplay(r, expr);
    } else if (action === 'clear') {
      state = { current: '0', prev: null, op: null, justEvaled: false, expr: '' };
      setDisplay('0', '');
    } else if (action === 'sign') {
      if (state.current === '0') return;
      state.current = state.current.startsWith('-') ? state.current.slice(1) : '-' + state.current;
      setDisplay(state.current, state.expr);
    } else if (action === 'percent') {
      state.current = fmt(parseFloat(state.current) / 100);
      setDisplay(state.current, state.expr);
    }
  }

  document.querySelector('.grid').addEventListener('click', e => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    handleAction(btn.dataset.action, btn.dataset.val);
  });

  const keyMap = {
    '0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9',
    '+':'+','-':'−','*':'×','/':'÷','Enter':'=','=':'=','Escape':'clear','Backspace':'back','.':'.',',':'.'
  };
  document.addEventListener('keydown', e => {
    const k = keyMap[e.key];
    if (!k) return;
    e.preventDefault();
    if (k === 'clear') handleAction('clear');
    else if (k === 'back') { state.current = state.current.length > 1 ? state.current.slice(0,-1) : '0'; setDisplay(state.current, state.expr); }
    else if (k === '=') handleAction('equals');
    else if (['+','−','×','÷'].includes(k)) handleAction('op', k);
    else if (k === '.') handleAction('dot');
    else handleAction('digit', k);
  });

  setDisplay('0', '');


/* ============================================================
   Calculator — script.js
   Handles: input, operators, evaluation, keyboard, display
   ============================================================ */

(function () {
  'use strict';

  /* ---------- State ---------- */
  let current    = '0';   // number currently on screen
  let previous   = '';    // left-hand operand
  let operator   = null;  // pending operator symbol
  let justEvaled = false; // true right after pressing =
  let hasDot     = false; // prevent multiple decimal points

  /* ---------- DOM refs ---------- */
  const resultEl  = document.getElementById('result');
  const exprEl    = document.getElementById('expr');
  const buttonsEl = document.getElementById('buttons');

  /* ============================================================
     Display
     ============================================================ */
  function updateDisplay(flash) {
    // Shorten very long numbers with toPrecision
    resultEl.textContent =
      current.length > 9 ? parseFloat(current).toPrecision(6) : current;

    // Shrink font if the number is long
    resultEl.classList.toggle('shrink', current.length > 7);

    // Flash animation when result is evaluated
    if (flash) {
      resultEl.classList.remove('flash');
      void resultEl.offsetWidth;          // force reflow to restart animation
      resultEl.classList.add('flash');
    }

    // Highlight the active operator button
    document.querySelectorAll('.btn.op').forEach(btn => {
      btn.classList.toggle(
        'active-op',
        btn.dataset.op === operator && !justEvaled
      );
    });

    // Toggle between "AC" (full clear) and "C" (clear entry)
    const clearBtn = document.querySelector('[data-action="clear"]');
    if (clearBtn) {
      clearBtn.textContent = (current !== '0' || previous) ? 'C' : 'AC';
    }
  }

  /* ============================================================
     Input handlers
     ============================================================ */

  /** Digit or decimal pressed */
  function inputNumber(digit) {
    if (justEvaled) {
      // Start fresh after an evaluation
      current    = digit;
      previous   = '';
      operator   = null;
      justEvaled = false;
      hasDot     = false;
    } else if (current === '0' && digit !== '.') {
      current = digit;                      // replace leading zero
    } else {
      if (current.length < 12) current += digit;  // cap at 12 chars
    }
    updateDisplay();
  }

  /** Operator (+, −, ×, ÷) pressed */
  function inputOperator(op) {
    // Chain: evaluate pending operation first
    if (operator && !justEvaled && previous !== '') {
      compute(false);
    }

    previous   = current;
    operator   = op;
    justEvaled = false;
    hasDot     = false;

    exprEl.textContent = previous + ' ' + operator;
    updateDisplay();

    // Reset current so next digit starts fresh
    setTimeout(() => { current = '0'; }, 0);
  }

  /** Decimal point */
  function inputDot() {
    if (justEvaled) {
      current    = '0.';
      hasDot     = true;
      justEvaled = false;
      return updateDisplay();
    }
    if (!hasDot) {
      current += '.';
      hasDot = true;
      updateDisplay();
    }
  }

  /* ============================================================
     Compute (=)
     ============================================================ */
  function compute(flash = true) {
    if (!operator || previous === '') return;

    const a = parseFloat(previous);
    const b = parseFloat(current);
    let result;

    switch (operator) {
      case '+': result = a + b; break;
      case '−': result = a - b; break;
      case '×': result = a * b; break;
      case '÷':
        result = b === 0 ? 'Error' : a / b;
        break;
      default:  return;
    }

    exprEl.textContent = previous + ' ' + operator + ' ' + current + ' =';

    if (result === 'Error') {
      current = 'Error';
    } else {
      // Remove floating-point artifacts (0.1 + 0.2 = 0.30000000000004)
      current = String(parseFloat(result.toFixed(10)));
    }

    previous   = '';
    operator   = null;
    justEvaled = true;
    hasDot     = current.includes('.');

    updateDisplay(flash);
  }

  /* ============================================================
     Utility actions
     ============================================================ */

  /** AC = full reset; C = clear current entry only */
  function clear() {
    if (current !== '0') {
      current = '0';
      hasDot  = false;
    } else {
      current  = '0';
      previous = '';
      operator = null;
      hasDot   = false;
      exprEl.textContent = '';
    }
    justEvaled = false;
    updateDisplay();
  }

  /** Toggle positive / negative */
  function toggleSign() {
    if (current === '0' || current === 'Error') return;
    current = current.startsWith('-') ? current.slice(1) : '-' + current;
    updateDisplay();
  }

  /** Convert to percentage */
  function applyPercent() {
    if (current === 'Error') return;
    current = String(parseFloat((parseFloat(current) / 100).toFixed(10)));
    hasDot  = current.includes('.');
    updateDisplay();
  }

  /** Backspace — remove last character */
  function backspace() {
    if (justEvaled) return;
    if (current.length > 1) {
      if (current.slice(-1) === '.') hasDot = false;
      current = current.slice(0, -1);
    } else {
      current = '0';
      hasDot  = false;
    }
    updateDisplay();
  }

  /* ============================================================
     Event delegation — button clicks
     ============================================================ */
  buttonsEl.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-num],[data-op],[data-action]');
    if (!btn) return;

    if (btn.dataset.num    !== undefined) inputNumber(btn.dataset.num);
    else if (btn.dataset.op)              inputOperator(btn.dataset.op);
    else {
      switch (btn.dataset.action) {
        case 'clear':   clear();        break;
        case 'sign':    toggleSign();   break;
        case 'percent': applyPercent(); break;
        case 'dot':     inputDot();     break;
        case 'equals':  compute();      break;
      }
    }
  });

  /* ============================================================
     Keyboard support
     ============================================================ */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;

    if (key >= '0' && key <= '9')   { e.preventDefault(); inputNumber(key); }
    else if (key === '.')            { e.preventDefault(); inputDot(); }
    else if (key === '+')            { e.preventDefault(); inputOperator('+'); }
    else if (key === '-')            { e.preventDefault(); inputOperator('−'); }
    else if (key === '*')            { e.preventDefault(); inputOperator('×'); }
    else if (key === '/')            { e.preventDefault(); inputOperator('÷'); }
    else if (key === 'Enter' || key === '=') { e.preventDefault(); compute(); }
    else if (key === 'Backspace')    { e.preventDefault(); backspace(); }
    else if (key === 'Escape' || key.toLowerCase() === 'c') { e.preventDefault(); clear(); }
    else if (key === '%')            { e.preventDefault(); applyPercent(); }
  });

  /* ---------- Init ---------- */
  updateDisplay();

})();

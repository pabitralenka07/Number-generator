(function () {
  'use strict';

  const MAX_HISTORY = 12;

  const form = document.getElementById('generator-form');
  const minInput = document.getElementById('min-input');
  const maxInput = document.getElementById('max-input');
  const swapBtn = document.getElementById('swap-btn');
  const allowNegativeCheckbox = document.getElementById('allow-negative');
  const allowDecimalsCheckbox = document.getElementById('allow-decimals');
  const decimalPlacesRow = document.getElementById('decimal-places-row');
  const decimalPlacesInput = document.getElementById('decimal-places');
  const decMinusBtn = document.getElementById('dec-minus');
  const decPlusBtn = document.getElementById('dec-plus');
  const errorBanner = document.getElementById('error-message');
  const resultValue = document.getElementById('result-value');
  const resultMeta = document.getElementById('result-meta');
  const copyBtn = document.getElementById('copy-btn');
  const copyLabel = document.getElementById('copy-label');
  const historyList = document.getElementById('history-list');
  const historyEmpty = document.getElementById('history-empty');
  const clearHistoryBtn = document.getElementById('clear-history-btn');
  const presetButtons = document.querySelectorAll('.preset-chip');

  let currentFormatted = null;
  let copyTimeout = null;
  const history = [];

  function getOptions() {
    return {
      minRaw: minInput.value,
      maxRaw: maxInput.value,
      allowNegative: allowNegativeCheckbox.checked,
      allowDecimals: allowDecimalsCheckbox.checked,
      decimalPlaces: decimalPlacesInput.value,
    };
  }

  function showError(message) {
    if (!message) {
      errorBanner.hidden = true;
      errorBanner.textContent = '';
      return;
    }
    errorBanner.textContent = message;
    errorBanner.hidden = false;
  }

  function syncInputAttributes() {
    const allowNeg = allowNegativeCheckbox.checked;
    const allowDec = allowDecimalsCheckbox.checked;

    if (allowNeg) {
      minInput.removeAttribute('min');
      maxInput.removeAttribute('min');
    } else {
      minInput.setAttribute('min', '0');
      maxInput.setAttribute('min', '0');
    }

    const stepVal = allowDec ? 'any' : '1';
    const inputMode = allowDec ? 'decimal' : 'numeric';
    minInput.setAttribute('step', stepVal);
    maxInput.setAttribute('step', stepVal);
    minInput.setAttribute('inputmode', inputMode);
    maxInput.setAttribute('inputmode', inputMode);

    decimalPlacesRow.hidden = !allowDec;
  }

  function updateMeta() {
    const options = getOptions();
    const check = window.RNG.validateConfig(options);
    if (!check.valid) {
      resultMeta.textContent = 'Adjust bounds or options below';
      return check;
    }

    const modeLabel = options.allowDecimals
      ? `Decimal (${check.decimalPlaces} dp)`
      : 'Integer';
    resultMeta.textContent = `Range: ${check.min} to ${check.max} · ${modeLabel}`;
    return check;
  }

  function validateLive() {
    const check = updateMeta();
    if (check.valid) {
      showError('');
    }
  }

  function animateResult() {
    resultValue.classList.remove('is-animating');
    // Force reflow so rapid consecutive clicks replay animation
    void resultValue.offsetWidth;
    resultValue.classList.add('is-animating');
  }

  function renderHistory() {
    historyList.innerHTML = '';
    const hasItems = history.length > 0;
    historyEmpty.hidden = hasItems;
    clearHistoryBtn.hidden = !hasItems;

    for (const item of history) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item';
      btn.title = `Copy ${item.formatted}`;
      btn.setAttribute('aria-label', `Copy ${item.formatted} (range ${item.min} to ${item.max})`);

      const valSpan = document.createElement('span');
      valSpan.textContent = item.formatted;

      const rangeSpan = document.createElement('span');
      rangeSpan.className = 'history-range';
      rangeSpan.textContent = `[${item.min}, ${item.max}]`;

      btn.appendChild(valSpan);
      btn.appendChild(rangeSpan);
      btn.addEventListener('click', () => copyText(item.formatted, btn));

      li.appendChild(btn);
      historyList.appendChild(li);
    }
  }

  async function copyText(text, feedbackTarget) {
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = text;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }

      if (feedbackTarget === copyBtn) {
        clearTimeout(copyTimeout);
        copyBtn.classList.add('is-copied');
        copyLabel.textContent = 'Copied!';
        copyTimeout = setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyLabel.textContent = 'Copy';
        }, 1400);
      } else if (feedbackTarget) {
        const originalRange = feedbackTarget.querySelector('.history-range');
        if (originalRange) {
          const prev = originalRange.textContent;
          originalRange.textContent = 'Copied';
          setTimeout(() => {
            originalRange.textContent = prev;
          }, 1000);
        }
      }
    } catch (_) {
      // Clipboard API unavailable in restricted contexts
    }
  }

  function handleGenerate(event) {
    if (event) event.preventDefault();

    const options = getOptions();
    const outcome = window.RNG.generateRandomNumber(options);

    if (!outcome.ok) {
      showError(outcome.error);
      return;
    }

    showError('');
    currentFormatted = outcome.formatted;
    resultValue.textContent = outcome.formatted;
    resultValue.classList.remove('is-placeholder');
    copyBtn.disabled = false;
    animateResult();
    updateMeta();

    history.unshift({
      formatted: outcome.formatted,
      min: outcome.config.min,
      max: outcome.config.max,
    });
    if (history.length > MAX_HISTORY) {
      history.pop();
    }
    renderHistory();
  }

  swapBtn.addEventListener('click', () => {
    const prevMin = minInput.value;
    minInput.value = maxInput.value;
    maxInput.value = prevMin;
    validateLive();
  });

  allowNegativeCheckbox.addEventListener('change', () => {
    syncInputAttributes();
    const check = updateMeta();
    if (!check.valid) {
      showError(check.error);
    } else {
      showError('');
    }
  });

  allowDecimalsCheckbox.addEventListener('change', () => {
    syncInputAttributes();
    const check = updateMeta();
    if (!check.valid) {
      showError(check.error);
    } else {
      showError('');
    }
  });

  function stepDecimalPlaces(delta) {
    const current = Number(decimalPlacesInput.value) || 2;
    const next = Math.min(10, Math.max(1, current + delta));
    decimalPlacesInput.value = String(next);
    validateLive();
  }

  decMinusBtn.addEventListener('click', () => stepDecimalPlaces(-1));
  decPlusBtn.addEventListener('click', () => stepDecimalPlaces(1));

  minInput.addEventListener('input', validateLive);
  maxInput.addEventListener('input', validateLive);
  decimalPlacesInput.addEventListener('input', validateLive);

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      allowNegativeCheckbox.checked = btn.dataset.neg === 'true';
      allowDecimalsCheckbox.checked = btn.dataset.dec === 'true';
      if (btn.dataset.places) {
        decimalPlacesInput.value = btn.dataset.places;
      }
      minInput.value = btn.dataset.min;
      maxInput.value = btn.dataset.max;
      syncInputAttributes();
      handleGenerate();
    });
  });

  copyBtn.addEventListener('click', () => copyText(currentFormatted, copyBtn));

  clearHistoryBtn.addEventListener('click', () => {
    history.length = 0;
    renderHistory();
  });

  form.addEventListener('submit', handleGenerate);

  syncInputAttributes();
  updateMeta();
  renderHistory();
})();

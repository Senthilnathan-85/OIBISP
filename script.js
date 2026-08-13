const convertBtn = document.getElementById('convertBtn');
const tempInput = document.getElementById('tempInput');
const unitInput = document.getElementById('unitInput');
const errorMsg = document.getElementById('errorMsg');
const resultsDiv = document.getElementById('results');
const themeBtn = document.getElementById('themeBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const historyList = document.getElementById('historyList');

let conversionHistory = JSON.parse(localStorage.getItem('conversionHistory')) || [];

document.addEventListener('DOMContentLoaded', () => {

  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.remove('dark-mode');
    themeBtn.textContent = '🌙';
  } else {
    
    document.body.classList.add('dark-mode');
    themeBtn.textContent = '☀️';
    localStorage.setItem('theme', 'dark');
  }

  updateHistoryDisplay();


  addRippleEffect(convertBtn);
  addRippleEffect(clearHistoryBtn);
});


convertBtn.addEventListener('click', () => processConversion(true));

tempInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') processConversion(true);
});

tempInput.addEventListener('input', () => processConversion(false));
unitInput.addEventListener('change', () => processConversion(false));

themeBtn.addEventListener('click', toggleTheme);
clearHistoryBtn.addEventListener('click', clearHistory);


function processConversion(saveToHistory = false) {
  const inputVal = tempInput.value.trim();
  const unit = unitInput.value;

  errorMsg.textContent = '';

  if (inputVal === '' || isNaN(inputVal)) {
    resultsDiv.innerHTML = '';
    if (saveToHistory && inputVal === '') {
      errorMsg.textContent = 'Please enter a temperature value.';
    }
    return;
  }

  const temp = parseFloat(inputVal);
  let c, f, k;


  if (unit === 'C' && temp < -273.15) {
    errorMsg.textContent = 'Temperature cannot be below absolute zero (-273.15 °C).';
    resultsDiv.innerHTML = '';
    return;
  }
  if (unit === 'F' && temp < -459.67) {
    errorMsg.textContent = 'Temperature cannot be below absolute zero (-459.67 °F).';
    resultsDiv.innerHTML = '';
    return;
  }
  if (unit === 'K' && temp < 0) {
    errorMsg.textContent = 'Temperature cannot be below absolute zero (0 K).';
    resultsDiv.innerHTML = '';
    return;
  }

  if (unit === 'C') {
    c = temp;
    f = (c * 9) / 5 + 32;
    k = c + 273.15;
  } else if (unit === 'F') {
    f = temp;
    c = ((f - 32) * 5) / 9;
    k = c + 273.15;
  } else if (unit === 'K') {
    k = temp;
    c = k - 273.15;
    f = (c * 9) / 5 + 32;
  }


  renderResults(c, f, k);

  if (saveToHistory) {
    addToHistory(temp, unit, c, f, k);
  }
}



function renderResults(c, f, k) {
  resultsDiv.innerHTML = `
    <div class="result-card">
      <span class="unit-label">Celsius:</span>
      <div class="value-group">
        <span class="value-label">${c.toFixed(2)} °C</span>
        <button class="copy-btn" title="Copy value" data-copy="${c.toFixed(2)} °C">📋</button>
      </div>
    </div>
    <div class="result-card">
      <span class="unit-label">Fahrenheit:</span>
      <div class="value-group">
        <span class="value-label">${f.toFixed(2)} °F</span>
        <button class="copy-btn" title="Copy value" data-copy="${f.toFixed(2)} °F">📋</button>
      </div>
    </div>
    <div class="result-card">
      <span class="unit-label">Kelvin:</span>
      <div class="value-group">
        <span class="value-label">${k.toFixed(2)} K</span>
        <button class="copy-btn" title="Copy value" data-copy="${k.toFixed(2)} K">📋</button>
      </div>
    </div>
  `;

  resultsDiv.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const valToCopy = e.currentTarget.getAttribute('data-copy');
      copyToClipboard(valToCopy, e.currentTarget);
    });
  });
}



function copyToClipboard(value, btn) {
  navigator.clipboard.writeText(value)
    .then(() => {
      const originalText = btn.textContent;
      btn.textContent = '✓';
      btn.style.transform = 'scale(1.2)';

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.transform = 'scale(1)';
      }, 1500);
    })
    .catch(() => {
      btn.textContent = '✕';
      setTimeout(() => (btn.textContent = '📋'), 1500);
    });
}



function addToHistory(temp, unit, c, f, k) {
  const symbol = unit === 'K' ? 'K' : `°${unit}`;
  const historyItem = {
    id: Date.now(),
    temp: temp,
    unit: unit,
    displayInput: `${temp} ${symbol}`,
    displayOutput: `${c.toFixed(1)} °C`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

 
  if (conversionHistory.length > 0) {
    const last = conversionHistory[0];
    if (last.temp === temp && last.unit === unit) return;
  }

  conversionHistory.unshift(historyItem);

  if (conversionHistory.length > 15) {
    conversionHistory.pop();
  }

  localStorage.setItem('conversionHistory', JSON.stringify(conversionHistory));
  updateHistoryDisplay();
}

function updateHistoryDisplay() {
  if (conversionHistory.length === 0) {
    historyList.innerHTML = '<p class="empty-history">No conversions yet</p>';
    return;
  }

  historyList.innerHTML = conversionHistory
    .map(
      (item) => `
      <div class="history-item" data-id="${item.id}" title="Click to reload">
        <span><strong>${item.displayInput}</strong> → ${item.displayOutput}</span>
        <span style="font-size: 0.8rem; color: var(--text-muted);">${item.timestamp}</span>
      </div>
    `
    )
    .join('');

  historyList.querySelectorAll('.history-item').forEach((item) => {
    item.addEventListener('click', () => {
      const id = Number(item.getAttribute('data-id'));
      loadFromHistory(id);
    });
  });
}

function loadFromHistory(id) {
  const item = conversionHistory.find((h) => h.id === id);
  if (item) {
    tempInput.value = item.temp;
    unitInput.value = item.unit;
    processConversion(false);
  }
}

function clearHistory() {
  if (conversionHistory.length === 0) return;

  if (confirm('Are you sure you want to clear all conversion history?')) {
    conversionHistory = [];
    localStorage.removeItem('conversionHistory');
    updateHistoryDisplay();
  }
}


function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');

  themeBtn.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}



function addRippleEffect(element) {
  if (!element) return;

  element.style.position = 'relative';
  element.style.overflow = 'hidden';

  element.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.classList.add('ripple');

    this.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  });
}
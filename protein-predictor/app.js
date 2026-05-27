const sequenceEl = document.getElementById('sequence');
const lengthInfoEl = document.getElementById('length-info');
const invalidCharsEl = document.getElementById('invalid-chars');
const predictBtn = document.getElementById('predict-btn');
const clearBtn = document.getElementById('clear-btn');
const resultsEl = document.getElementById('results');
const emptyStateEl = document.getElementById('empty-state');
const mwValueEl = document.getElementById('mw-value');
const piValueEl = document.getElementById('pi-value');
const hydroValueEl = document.getElementById('hydro-value');
const lenValueEl = document.getElementById('len-value');
const compositionBodyEl = document.getElementById('composition-body');
const sortAaToggleBtn = document.getElementById('sort-aa-toggle');
const sortAaTriangleEl = document.getElementById('sort-aa-triangle');
const sortCountToggleBtn = document.getElementById('sort-count-toggle');
const sortCountTriangleEl = document.getElementById('sort-count-triangle');

let currentComposition = null;
let sortAaDir = 'desc'; // default: AA descending
let sortCountDir = 'desc'; // default: count descending

function normalizeSequence(seq) {
  return (seq || '').replace(/\s/g, '').toUpperCase();
}

function updateLengthInfo() {
  const seq = normalizeSequence(sequenceEl.value);

  // Validation logic lives in protein-calculator.js. We call predictProperties to validate cheaply.
  const result = window.predictProperties ? window.predictProperties(seq) : { ok: false, validation: { invalid: [], length: 0, valid: false } };
  const { valid, invalid, length } = result.validation || { valid: false, invalid: [], length: seq.length };

  lengthInfoEl.textContent = `${length} residue${length === 1 ? '' : 's'}`;

  if (length > 0 && !valid) {
    invalidCharsEl.hidden = false;
    invalidCharsEl.textContent = `Invalid character(s): ${invalid.join(', ')}`;
    predictBtn.disabled = true;
  } else {
    invalidCharsEl.hidden = true;
    predictBtn.disabled = length === 0;
  }
}

function formatNumber(value, decimals) {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function renderComposition(composition) {
  compositionBodyEl.innerHTML = '';
  const maxPercent = Math.max(...composition.map((c) => c.percent), 1);

  for (const row of composition) {
    const tr = document.createElement('tr');
    if (row.count === 0) tr.classList.add('row-zero');

    const barWidth = maxPercent > 0 ? (row.percent / maxPercent) * 100 : 0;

    tr.innerHTML = `
      <td class="aa-cell"><span class="aa-badge">${row.aa}</span></td>
      <td>${row.count}</td>
      <td>${row.percent > 0 ? formatNumber(row.percent, 2) : '0.00'}</td>
      <td class="bar-cell">
        <div class="bar-track" title="${row.percent.toFixed(2)}%">
          <div class="bar-fill" style="width: ${barWidth}%"></div>
        </div>
      </td>
    `;
    compositionBodyEl.appendChild(tr);
  }
}

function showResults(data) {
  mwValueEl.textContent = formatNumber(data.molecularWeight, 2);
  piValueEl.textContent = formatNumber(data.pI, 2);
  hydroValueEl.textContent = formatNumber(data.hydrophobicity, 3);
  lenValueEl.textContent = String(data.validation.length);

  currentComposition = data.composition;
  sortAaDir = 'desc';
  sortCountDir = 'desc';
  updateTriangle();
  sortByCount(sortCountDir);

  emptyStateEl.hidden = true;
  resultsEl.hidden = false;
}

function hideResults() {
  resultsEl.hidden = true;
  emptyStateEl.hidden = false;
  currentComposition = null;
}

function runPrediction() {
  const result = window.predictProperties(sequenceEl.value);
  if (!result.ok) {
    updateLengthInfo();
    hideResults();
    return;
  }
  showResults(result);
}

predictBtn.addEventListener('click', runPrediction);

clearBtn.addEventListener('click', () => {
  sequenceEl.value = '';
  updateLengthInfo();
  hideResults();
  sequenceEl.focus();
});

sequenceEl.addEventListener('input', updateLengthInfo);

sequenceEl.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    if (!predictBtn.disabled) runPrediction();
  }
});

updateLengthInfo();

function sortByCount(direction) {
  if (!currentComposition) return;
  const sorted = [...currentComposition].sort((a, b) => {
    if (direction === 'desc') return b.count - a.count || a.aa.localeCompare(b.aa);
    return a.count - b.count || a.aa.localeCompare(b.aa);
  });
  renderComposition(sorted);
}

function sortByAa(direction) {
  if (!currentComposition) return;
  const sorted = [...currentComposition].sort((a, b) => {
    if (direction === 'desc') return b.aa.localeCompare(a.aa) || (b.count - a.count);
    return a.aa.localeCompare(b.aa) || (b.count - a.count);
  });
  renderComposition(sorted);
}

function updateTriangle() {
  if (sortAaTriangleEl) {
    sortAaTriangleEl.classList.toggle('sort-triangle-down', sortAaDir === 'desc');
    sortAaTriangleEl.classList.toggle('sort-triangle-up', sortAaDir === 'asc');
  }
  if (!sortCountTriangleEl) return;
  sortCountTriangleEl.classList.toggle('sort-triangle-down', sortCountDir === 'desc');
  sortCountTriangleEl.classList.toggle('sort-triangle-up', sortCountDir === 'asc');
}

sortAaToggleBtn?.addEventListener('click', () => {
  sortAaDir = sortAaDir === 'desc' ? 'asc' : 'desc';
  updateTriangle();
  sortByAa(sortAaDir);
});

sortCountToggleBtn?.addEventListener('click', () => {
  sortCountDir = sortCountDir === 'desc' ? 'asc' : 'desc';
  updateTriangle();
  sortByCount(sortCountDir);
});


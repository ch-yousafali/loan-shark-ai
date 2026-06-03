const startScanButton = document.getElementById('startScanButton');
const analyzeButton = document.getElementById('analyzeButton');
const retryButton = document.getElementById('retryButton');
const scanAgainButton = document.getElementById('scanAgainButton');
const tabButtons = document.querySelectorAll('.tab-button');
const textModePanel = document.getElementById('textMode');
const fileModePanel = document.getElementById('fileMode');
const loanText = document.getElementById('loanText');
const loanFile = document.getElementById('loanFile');
const inputError = document.getElementById('inputError');
const resultsCard = document.getElementById('resultsCard');
const emptyState = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const resultsContent = document.getElementById('resultsContent');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');
const riskLabel = document.getElementById('riskLabel');
const riskScore = document.getElementById('riskScore');
const riskConfidence = document.getElementById('riskConfidence');
const riskCategory = document.getElementById('riskCategory');
const reasonsList = document.getElementById('reasonsList');
const highlightsList = document.getElementById('highlightsList');
const startScanAnchor = document.getElementById('analyzer');

const backendOrigin = 'http://localhost:8000';
let currentMode = 'text';

function updateMode(mode) {
  currentMode = mode;
  tabButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.mode === mode);
  });
  textModePanel.classList.toggle('active', mode === 'text');
  fileModePanel.classList.toggle('active', mode === 'file');
  inputError.textContent = '';
}

function showSection(section) {
  emptyState.classList.add('hidden');
  loadingState.classList.add('hidden');
  resultsContent.classList.add('hidden');
  errorState.classList.add('hidden');
  if (section === 'empty') emptyState.classList.remove('hidden');
  if (section === 'loading') loadingState.classList.remove('hidden');
  if (section === 'results') resultsContent.classList.remove('hidden');
  if (section === 'error') errorState.classList.remove('hidden');
}

function normalizeText(text) {
  return text.trim();
}

function validateInput() {
  inputError.textContent = '';
  if (currentMode === 'text') {
    const text = normalizeText(loanText.value);
    if (!text) {
      inputError.textContent = 'Please paste the loan contract text to analyze.';
      return false;
    }
  } else {
    if (!loanFile.files.length) {
      inputError.textContent = 'Please upload a plain text file to analyze.';
      return false;
    }
  }
  return true;
}

function mapRiskLabelClass(label) {
  const normalized = String(label || '').toLowerCase();
  if (normalized.includes('safe')) {
    return 'Safe';
  }
  if (normalized.includes('caution')) {
    return 'Caution';
  }
  if (normalized.includes('high')) {
    return 'High Risk';
  }
  if (normalized.includes('predatory')) {
    return 'Predatory';
  }
  return label || 'Unknown';
}

function displayResults(result) {
  const label = mapRiskLabelClass(result.label);
  riskLabel.textContent = label;
  riskScore.textContent = result.score ?? 0;
  riskConfidence.textContent = result.confidence || 'Unknown';
  riskCategory.textContent = label;

  reasonsList.innerHTML = '';
  if (Array.isArray(result.reasons) && result.reasons.length) {
    result.reasons.forEach((reason) => {
      const li = document.createElement('li');
      li.textContent = reason;
      reasonsList.appendChild(li);
    });
  } else {
    const li = document.createElement('li');
    li.textContent = 'No specific reasons were returned.';
    reasonsList.appendChild(li);
  }

  highlightsList.innerHTML = '';
  if (Array.isArray(result.highlights) && result.highlights.length) {
    result.highlights.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'highlight-card';
      const label = document.createElement('strong');
      label.textContent = item.category ? item.category : 'Flagged clause';
      const paragraph = document.createElement('p');
      paragraph.textContent = item.text || 'Flagged text could not be displayed.';
      card.appendChild(label);
      card.appendChild(paragraph);
      highlightsList.appendChild(card);
    });
  } else {
    const card = document.createElement('div');
    card.className = 'highlight-card';
    const paragraph = document.createElement('p');
    paragraph.textContent = 'No highlighted clause snippets were returned.';
    card.appendChild(paragraph);
    highlightsList.appendChild(card);
  }

  showSection('results');
}

function showError(message) {
  errorMessage.textContent = message || 'Something went wrong. Please check your backend and try again.';
  showSection('error');
}

async function analyzeText(text) {
  const response = await fetch(`${backendOrigin}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail || 'Analysis failed.');
  }
  return response.json();
}

async function analyzeFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  const response = await fetch(`${backendOrigin}/analyze/file`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail || 'Analysis failed.');
  }
  return response.json();
}

async function submitAnalysis() {
  if (!validateInput()) return;
  showSection('loading');
  try {
    let result;
    if (currentMode === 'text') {
      result = await analyzeText(loanText.value);
    } else {
      result = await analyzeFile(loanFile.files[0]);
    }
    displayResults(result);
  } catch (error) {
    showError(error.message);
  }
}

function resetAnalysis() {
  showSection('empty');
  loanText.value = '';
  loanFile.value = '';
  inputError.textContent = '';
}

startScanButton.addEventListener('click', () => {
  document.querySelector('#analyzer').scrollIntoView({ behavior: 'smooth' });
});

analyzeButton.addEventListener('click', submitAnalysis);
retryButton.addEventListener('click', submitAnalysis);
scanAgainButton.addEventListener('click', resetAnalysis);

tabButtons.forEach((button) => {
  button.addEventListener('click', () => updateMode(button.dataset.mode));
});

window.addEventListener('DOMContentLoaded', () => {
  updateMode('text');
  showSection('empty');
});

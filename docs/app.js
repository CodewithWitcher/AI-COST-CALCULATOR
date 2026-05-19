// ============================================================
// MODEL DATABASE
// ============================================================
const MODELS = [
  { id: 'claude-opus-4', name: 'Claude Opus 4', provider: 'Anthropic', input: 15, output: 75 },
  { id: 'claude-sonnet-4', name: 'Claude Sonnet 4.5', provider: 'Anthropic', input: 3, output: 15 },
  { id: 'claude-haiku-3', name: 'Claude Haiku 3.5', provider: 'Anthropic', input: 0.8, output: 4 },
  { id: 'gpt4o', name: 'GPT-4o', provider: 'OpenAI', input: 2.5, output: 10 },
  { id: 'gpt4o-mini', name: 'GPT-4o mini', provider: 'OpenAI', input: 0.15, output: 0.6 },
  { id: 'gpt4-turbo', name: 'GPT-4 Turbo', provider: 'OpenAI', input: 10, output: 30 },
  { id: 'gemini-15-pro', name: 'Gemini 1.5 Pro', provider: 'Google', input: 1.25, output: 5 },
  { id: 'gemini-15-flash', name: 'Gemini 1.5 Flash', provider: 'Google', input: 0.075, output: 0.3 },
  { id: 'gemini-2-flash', name: 'Gemini 2.0 Flash', provider: 'Google', input: 0.1, output: 0.4 },
  { id: 'llama-3-70b', name: 'Llama 3.3 70B', provider: 'Groq/Together', input: 0.59, output: 0.79 },
  { id: 'mistral-large', name: 'Mistral Large', provider: 'Mistral AI', input: 2, output: 6 },
  { id: 'deepseek-v3', name: 'DeepSeek V3', provider: 'DeepSeek', input: 0.27, output: 1.1 },
];

let activeModel = MODELS[1];

// ============================================================
// RENDER MODEL CHIPS
// ============================================================
function renderModelGrid() {
  const grid = document.getElementById('modelGrid');
  grid.innerHTML = MODELS.map(m => `
    <div class="model-chip ${m.id === activeModel.id ? 'active' : ''}" onclick="selectModel('${m.id}')">
      <div class="name">${m.name}</div>
      <div class="price">${m.provider}<br>In: <span>$${m.input}</span> | Out: <span>$${m.output}</span> / 1M</div>
    </div>
  `).join('');
}

function selectModel(id) {
  activeModel = MODELS.find(m => m.id === id);
  document.getElementById('customInput').value = '';
  document.getElementById('customOutput').value = '';
  renderModelGrid();
  calculate();
}

function onCustomChange() {
  const inp = parseFloat(document.getElementById('customInput').value);
  const out = parseFloat(document.getElementById('customOutput').value);
  if (!isNaN(inp) || !isNaN(out)) {
    activeModel = { id: 'custom', name: 'Custom Model', provider: 'Custom', input: isNaN(inp) ? 0 : inp, output: isNaN(out) ? 0 : out };
    document.querySelectorAll('.model-chip').forEach(c => c.classList.remove('active'));
    calculate();
  }
}

// ============================================================
// CALCULATION
// ============================================================
function fmt(n, decimals = 8) {
  if (n === 0) return '$0.000000';
  if (n < 0.000001) return '$' + n.toExponential(3);
  if (n < 0.01) return '$' + n.toFixed(8);
  if (n < 1) return '$' + n.toFixed(6);
  if (n < 1000) return '$' + n.toFixed(4);
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function fmtInr(n) {
  if (n === 0) return 'INR 0.0000';
  if (n < 0.01) return 'INR ' + n.toFixed(6);
  if (n < 1) return 'INR ' + n.toFixed(4);
  if (n < 1000) return 'INR ' + n.toFixed(2);
  return 'INR ' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function calculate() {
  const inputTok = parseInt(document.getElementById('inputTokens').value) || 0;
  const outputTok = parseInt(document.getElementById('outputTokens').value) || 0;
  const inrRate = parseFloat(document.getElementById('inrRate').value) || 0;

  const inputCost = (inputTok / 1_000_000) * activeModel.input;
  const outputCost = (outputTok / 1_000_000) * activeModel.output;
  const total = inputCost + outputCost;
  const inputCostInr = inputCost * inrRate;
  const outputCostInr = outputCost * inrRate;
  const totalInr = total * inrRate;

  document.getElementById('inputCost').textContent = fmt(inputCost);
  document.getElementById('outputCost').textContent = fmt(outputCost);
  document.getElementById('totalCost').textContent = fmt(total);
  document.getElementById('totalCostInr').textContent = fmtInr(totalInr);

  document.getElementById('inputCostSub').textContent = `${inputTok.toLocaleString()} tokens × $${activeModel.input}/1M`;
  document.getElementById('outputCostSub').textContent = `${outputTok.toLocaleString()} tokens × $${activeModel.output}/1M`;

  const qpd = total > 0 ? Math.floor(1 / total) : '∞';
  document.getElementById('queriesPerDollar').textContent = `${typeof qpd === 'number' ? qpd.toLocaleString() : qpd} queries per $1`;
  const qpi = totalInr > 0 ? Math.floor(1 / totalInr) : '∞';
  document.getElementById('queriesPerInr').textContent = `${typeof qpi === 'number' ? qpi.toLocaleString() : qpi} queries per INR 1`;

  document.getElementById('selectedModelLabel').textContent = `// ${activeModel.name}`;

  document.getElementById('bModel').textContent = activeModel.name;
  document.getElementById('bInputTok').textContent = inputTok.toLocaleString();
  document.getElementById('bInputPrice').textContent = `$${activeModel.input} / 1M`;
  document.getElementById('bInputCost').textContent = fmt(inputCost);
  document.getElementById('bInputCostInr').textContent = fmtInr(inputCostInr);
  document.getElementById('bOutputTok').textContent = outputTok.toLocaleString();
  document.getElementById('bOutputPrice').textContent = `$${activeModel.output} / 1M`;
  document.getElementById('bOutputCost').textContent = fmt(outputCost);
  document.getElementById('bOutputCostInr').textContent = fmtInr(outputCostInr);
  document.getElementById('bTotal').textContent = fmt(total);
  document.getElementById('bTotalInr').textContent = fmtInr(totalInr);

  const scales = [
    { label: '100 queries', n: 100 },
    { label: '1K queries', n: 1000 },
    { label: '10K queries', n: 10000 },
    { label: '100K queries', n: 100000 },
    { label: '1M queries', n: 1_000_000 },
  ];
  document.getElementById('projections').innerHTML = scales.map(s => `
    <div class="proj-item">
      <div class="proj-count">${s.label}</div>
      <div class="proj-cost">${fmt(total * s.n)}</div>
    </div>
  `).join('');
}

// ============================================================
// SLIDERS
// ============================================================
function syncSlider(sliderId, val, min, max) {
  const slider = document.getElementById(sliderId);
  slider.value = Math.min(max, Math.max(min, parseInt(val) || 0));
}

function syncInput(inputId, val) {
  document.getElementById(inputId).value = val;
}

// ============================================================
// TOKEN ESTIMATION
// ============================================================
function estimateTokens(textareaId, displayId) {
  const text = document.getElementById(textareaId).value;
  const est = Math.ceil(text.length / 4);
  document.getElementById(displayId).textContent = est.toLocaleString();
  const charId = textareaId === 'promptText' ? 'promptCharCount' : 'responseCharCount';
  document.getElementById(charId).textContent = text.length.toLocaleString();
}

// ============================================================
// COMPARE TABLE
// ============================================================
function renderCompare() {
  const inTok = parseInt(document.getElementById('cmpInput').value) || 0;
  const outTok = parseInt(document.getElementById('cmpOutput').value) || 0;

  const withCost = MODELS.map(m => ({
    ...m,
    cost: (inTok / 1_000_000) * m.input + (outTok / 1_000_000) * m.output
  })).sort((a, b) => a.cost - b.cost);

  const min = withCost[0].cost;
  const max = withCost[withCost.length - 1].cost;

  document.getElementById('compareBody').innerHTML = withCost.map((m, i) => {
    const ratio = m.cost > 0 ? (m.cost / withCost[0].cost) : 1;
    const pill = i === 0 ? '<span class="pill">cheapest</span>' :
                 ratio > 10 ? `<span class="pill red">${ratio.toFixed(0)}× pricier</span>` :
                 `<span class="pill yellow">${ratio.toFixed(1)}×</span>`;
    const qpd = m.cost > 0 ? Math.floor(1 / m.cost).toLocaleString() : '∞';
    return `
      <tr class="${i === 0 ? 'cheapest' : ''}">
        <td><strong>${m.name}</strong></td>
        <td style="color:var(--muted)">${m.provider}</td>
        <td style="color:var(--accent)">$${m.input}</td>
        <td style="color:var(--accent3)">$${m.output}</td>
        <td style="color:var(--text);font-family:var(--mono)">${fmt(m.cost)}</td>
        <td style="color:var(--muted);font-family:var(--mono)">${qpd}</td>
        <td>${pill}</td>
      </tr>
    `;
  }).join('');
}

// ============================================================
// TABS
// ============================================================
function switchTab(id) {
  document.querySelectorAll('.tab').forEach((t, i) => {
    const ids = ['calculator','compare','guide'];
    t.classList.toggle('active', ids[i] === id);
  });
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  if (id === 'compare') renderCompare();
}

// ============================================================
// INIT
// ============================================================
renderModelGrid();
calculate();
renderCompare();

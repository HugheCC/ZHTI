// ============= 甄嬛传人格测试 主逻辑 =============

const state = {
  currentQ: 0,
  answers: []
};

// 初始化：如果 URL 里有 ?r=XXXX，直接显示结果
window.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const code = (params.get('r') || '').toUpperCase();
  if (code && TYPES[code]) {
    showResult(code);
  }
});

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

function startQuiz() {
  state.currentQ = 0;
  state.answers = [];
  showScreen('screen-quiz');
  renderQuestion();
}

function renderQuestion() {
  const q = QUESTIONS[state.currentQ];
  const total = QUESTIONS.length;
  const pct = ((state.currentQ) / total) * 100;

  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = `${state.currentQ + 1} / ${total}`;
  document.getElementById('question-num').textContent = `第 ${state.currentQ + 1} 题`;
  document.getElementById('question-text').textContent = q.text;

  const optionsEl = document.getElementById('options');
  optionsEl.innerHTML = '';
  q.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'option';
    btn.textContent = opt.text;
    btn.onclick = () => selectOption(opt.v);
    optionsEl.appendChild(btn);
  });

  document.getElementById('btn-back').disabled = state.currentQ === 0;
}

function selectOption(v) {
  state.answers[state.currentQ] = v;
  if (state.currentQ < QUESTIONS.length - 1) {
    state.currentQ++;
    renderQuestion();
  } else {
    const code = computeResult(state.answers);
    // 把结果写入 URL（便于分享 / 刷新）
    const url = new URL(window.location);
    url.searchParams.set('r', code);
    history.replaceState(null, '', url.toString());
    showResult(code);
  }
}

function prevQuestion() {
  if (state.currentQ > 0) {
    state.currentQ--;
    renderQuestion();
  }
}

function computeResult(answers) {
  const s = { H: 0, L: 0, Y: 0, A: 0, Q: 0, S: 0, G: 0, Z: 0 };
  answers.forEach(v => { if (s[v] !== undefined) s[v]++; });
  const code =
    (s.H >= s.L ? 'H' : 'L') +
    (s.Y >= s.A ? 'Y' : 'A') +
    (s.Q >= s.S ? 'Q' : 'S') +
    (s.G >= s.Z ? 'G' : 'Z');
  return code;
}

function showResult(code) {
  const t = TYPES[code];
  if (!t) {
    console.error('Unknown code:', code);
    return;
  }

  document.getElementById('card-code').textContent = code;
  document.getElementById('card-emoji').textContent = t.emoji;
  document.getElementById('card-name').textContent = t.name;
  document.getElementById('card-role').textContent = t.role;
  document.getElementById('card-quote').textContent = t.quote;
  document.getElementById('card-short').textContent = t.short;
  document.getElementById('result-desc-text').textContent = t.desc;

  // 标签
  const tagsEl = document.getElementById('card-tags');
  tagsEl.innerHTML = '';
  if (t.tag) {
    t.tag.split('/').forEach(txt => {
      const span = document.createElement('span');
      span.className = 'card-tag';
      span.textContent = txt.trim();
      tagsEl.appendChild(span);
    });
  }

  // 存活率
  const surv = typeof t.survival === 'number' ? t.survival : 50;
  document.getElementById('survival-num').textContent = surv + '%';
  // 稍微延迟触发 transition
  requestAnimationFrame(() => {
    document.getElementById('survival-fill').style.width = surv + '%';
  });

  // CP + 克星
  const cp = TYPES[t.cp];
  const rival = TYPES[t.rival];
  document.getElementById('card-cp').textContent = cp ? cp.name.split('（')[0].split('·').pop() : '——';
  document.getElementById('card-rival').textContent = rival ? rival.name.split('（')[0].split('·').pop() : '——';

  // 分数条
  renderBars(code);

  // QR
  renderQR();

  // 站点域名
  document.getElementById('card-site').textContent = (window.location.hostname || 'zhti.fun').replace(/^www\./, '');

  showScreen('screen-result');
}

function renderBars(code) {
  const barsEl = document.getElementById('card-bars');
  barsEl.innerHTML = '';

  const s = { H: 0, L: 0, Y: 0, A: 0, Q: 0, S: 0, G: 0, Z: 0 };
  state.answers.forEach(v => { if (s[v] !== undefined) s[v]++; });

  DIMENSIONS.forEach((dim, i) => {
    const pickedLetter = code[i];
    // 每个维度有 6 道题，计算两侧比例
    const leftScore = s[dim.left] || 0;
    const rightScore = s[dim.right] || 0;
    const total = leftScore + rightScore;
    const rightPct = total ? (rightScore / total) * 100 : 50;

    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = `
      <div class="bar-label-left ${pickedLetter === dim.left ? 'active' : ''}">${dim.leftLabel}</div>
      <div class="bar-track">
        <div class="bar-indicator" style="left: ${rightPct}%"></div>
      </div>
      <div class="bar-label-right ${pickedLetter === dim.right ? 'active' : ''}">${dim.rightLabel}</div>
    `;
    barsEl.appendChild(row);
  });
}

function renderQR() {
  const qrEl = document.getElementById('qr-code');
  qrEl.innerHTML = '';
  try {
    // typeNumber=0 自动, errorCorrectionLevel=L (容错率低, 图更简洁)
    const qr = qrcode(0, 'M');
    qr.addData(window.location.href);
    qr.make();
    // 生成 56x56 的 img
    qrEl.innerHTML = qr.createImgTag(2, 0);
  } catch (e) {
    console.warn('QR fail:', e);
  }
}

// 保存海报：html2canvas 截图
async function saveCard() {
  const card = document.getElementById('result-card');
  showToast('正在生成海报...');
  try {
    const canvas = await html2canvas(card, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
      logging: false
    });
    const dataUrl = canvas.toDataURL('image/png');
    document.getElementById('card-preview-img').src = dataUrl;
    document.getElementById('card-preview-modal').classList.add('show');
  } catch (e) {
    console.error(e);
    showToast('海报生成失败，请重试');
  }
}

function closePreview() {
  document.getElementById('card-preview-modal').classList.remove('show');
}

function copyLink() {
  const url = window.location.href;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => showToast('链接已复制'));
  } else {
    // fallback
    const ta = document.createElement('textarea');
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('链接已复制'); } catch (e) { showToast('复制失败'); }
    document.body.removeChild(ta);
  }
}

function restart() {
  // 清 URL 上的 ?r=
  const url = new URL(window.location);
  url.searchParams.delete('r');
  history.replaceState(null, '', url.toString());
  state.currentQ = 0;
  state.answers = [];
  document.getElementById('survival-fill').style.width = '0%';
  showScreen('screen-welcome');
}

// toast
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

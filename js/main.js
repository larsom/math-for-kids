/* === 一年级数学学习网站 — 全局工具函数 === */

// 学习进度管理
const Progress = {
  get() {
    try {
      return JSON.parse(localStorage.getItem('math_progress') || '{}');
    } catch { return {}; }
  },
  mark(topicId, status) {
    const p = this.get();
    p[topicId] = status;
    localStorage.setItem('math_progress', JSON.stringify(p));
  },
  isDone(topicId) {
    return this.get()[topicId] === 'done';
  },
  getPercent() {
    const p = this.get();
    const done = Object.values(p).filter(v => v === 'done').length;
    const total = 15;
    return Math.round((done / total) * 100);
  }
};

// 随机工具
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 显示反馈
function showFeedback(el, type, msg) {
  el.textContent = msg;
  el.className = 'feedback show ' + type;
  setTimeout(() => { el.className = 'feedback'; }, 1500);
}

// 显示星星
function showStars(container, count) {
  container.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const star = document.createElement('span');
    star.className = 'star';
    star.textContent = '⭐';
    if (i < count) {
      star.classList.add('earned');
      star.style.animationDelay = (i * 0.2) + 's';
    }
    container.appendChild(star);
  }
  const scoreText = document.createElement('p');
  scoreText.style.fontSize = '22px';
  scoreText.style.fontWeight = '700';
  scoreText.style.marginTop = '8px';
  scoreText.textContent = count >= 4 ? '太棒了！🎉' : count >= 3 ? '不错哦！👍' : '继续加油！💪';
  container.appendChild(scoreText);
}

// 生成随机测验
function generateQuiz(container, questions, topicId) {
  const selected = shuffle(questions).slice(0, 5);
  let current = 0;
  let score = 0;
  const feedbackEl = document.createElement('div');
  feedbackEl.className = 'feedback';
  container.innerHTML = '';

  function renderQuestion() {
    if (current >= selected.length) {
      const stars = score >= 4 ? 5 : score >= 3 ? 4 : score >= 2 ? 3 : score >= 1 ? 2 : 1;
      if (score >= 3) Progress.mark(topicId, 'done');
      container.innerHTML = '<div class="stars"></div>';
      container.querySelector('.stars').id = 'stars-container';
      showStars(container.querySelector('#stars-container'), stars);
      return;
    }
    const q = selected[current];
    container.innerHTML = '';
    container.appendChild(feedbackEl);
    const qDiv = document.createElement('div');
    qDiv.className = 'exercise-box fade-in';
    qDiv.innerHTML = `<p style="font-size:26px;font-weight:700;margin-bottom:16px;">第 ${current + 1}/5 题：${q.q}</p>`;
    const opts = shuffle(q.options);
    opts.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (btn.classList.contains('correct') || btn.classList.contains('wrong')) return;
        if (opt === q.answer) {
          btn.classList.add('correct');
          score++;
          showFeedback(feedbackEl, 'correct', '✓ 答对啦！真聪明！');
        } else {
          btn.classList.add('wrong');
          showFeedback(feedbackEl, 'wrong', '✗ 再想想哦～正确答案是 ' + q.answer);
          qDiv.querySelectorAll('.option-btn').forEach(b => {
            if (b.textContent === q.answer) b.classList.add('correct');
          });
        }
        setTimeout(() => { current++; renderQuestion(); }, 1200);
      });
      qDiv.appendChild(btn);
    });
    container.appendChild(qDiv);
  }
  renderQuestion();
}

// 底部导航生成
function renderBottomNav(prev, next) {
  const nav = document.createElement('div');
  nav.className = 'bottom-nav';
  nav.innerHTML = `
    <a href="${prev || '#'}" class="nav-btn" style="visibility:${prev ? 'visible' : 'hidden'}">⬅ 上一个</a>
    <a href="../index.html" class="nav-btn nav-home">🏠 回首页</a>
    <a href="${next || '#'}" class="nav-btn" style="visibility:${next ? 'visible' : 'hidden'}">下一个 ➡</a>
  `;
  document.body.appendChild(nav);
}

/* =============================================
   CyberShield — main.js
   Handles: quiz engine, checklist persistence
   ============================================= */

/* ---------- QUIZ DATA ---------- */
const QUESTIONS = [
  {
    q: "What is phishing?",
    options: [
      "A technique to scan open network ports",
      "A deceptive attempt to steal credentials via fake emails or websites",
      "A method to encrypt files for ransom",
      "A type of SQL database injection"
    ],
    answer: 1,
    explanation: "Phishing uses fraudulent communications — usually email — to trick users into revealing sensitive information or clicking malicious links."
  },
  {
    q: "Which of the following is the BEST password practice?",
    options: [
      "Using the same strong password across all accounts for convenience",
      "A short password with a mix of symbols",
      "A unique, long passphrase for every account stored in a password manager",
      "Writing passwords in a secure notepad file on your desktop"
    ],
    answer: 2,
    explanation: "A unique passphrase per account, stored in a reputable password manager, is the gold standard. Reuse is the primary risk even with strong passwords."
  },
  {
    q: "What does MFA / 2FA stand for and why is it important?",
    options: [
      "Multi-File Access — it encrypts files",
      "Multi-Factor Authentication — it adds an extra verification step beyond a password",
      "Managed Firewall Activation — it blocks incoming traffic",
      "Mobile Firewall Application — it secures mobile data"
    ],
    answer: 1,
    explanation: "Multi-Factor Authentication requires a second proof of identity (e.g. a code on your phone), so a stolen password alone cannot grant access."
  },
  {
    q: "What is ransomware?",
    options: [
      "Software that monitors keystrokes silently",
      "A tool used by penetration testers to scan networks",
      "Malware that encrypts your data and demands payment for the decryption key",
      "A fake antivirus that generates false alerts"
    ],
    answer: 2,
    explanation: "Ransomware encrypts victim files and extorts payment for the key. Modern variants also exfiltrate data for 'double extortion'."
  },
  {
    q: "A colleague receives an urgent email claiming their account will be suspended unless they click a link immediately. This is most likely a…",
    options: [
      "Legitimate system notification",
      "Phishing / social engineering attack",
      "Zero-day exploit",
      "DDoS attack"
    ],
    answer: 1,
    explanation: "Urgency and fear are classic social engineering triggers. Always verify such requests through an official channel before clicking."
  },
  {
    q: "What is a VPN primarily used for in a security context?",
    options: [
      "Speeding up internet connections",
      "Blocking ads and trackers",
      "Encrypting internet traffic and masking your IP address, especially on public Wi-Fi",
      "Scanning devices for malware"
    ],
    answer: 2,
    explanation: "A VPN creates an encrypted tunnel between your device and a server, preventing eavesdroppers on public networks from reading your traffic."
  },
  {
    q: "Which practice MOST effectively reduces the damage of a ransomware attack?",
    options: [
      "Paying the ransom immediately",
      "Deleting all email attachments",
      "Keeping regular, tested, offline backups of critical data",
      "Using a different browser"
    ],
    answer: 2,
    explanation: "Offline backups that follow the 3-2-1 rule let you restore data without paying. Paying the ransom is discouraged and doesn't guarantee recovery."
  },
  {
    q: "What is a zero-day vulnerability?",
    options: [
      "A bug introduced on day zero of a software project",
      "A flaw that has been publicly disclosed and patched",
      "A vulnerability unknown to the software vendor with no available fix at the time of exploitation",
      "An attack that starts exactly at midnight"
    ],
    answer: 2,
    explanation: "Zero-day refers to the fact that defenders have 'zero days' to prepare. Attackers exploit it before the vendor knows it exists."
  },
  {
    q: "What does 'HTTPS' indicate about a website?",
    options: [
      "The website is 100% safe and legitimate",
      "The connection between your browser and the server is encrypted",
      "The website has no malware",
      "The website is government-approved"
    ],
    answer: 1,
    explanation: "HTTPS means the connection is encrypted (via TLS), preventing eavesdropping. It does NOT mean the site itself is safe or trustworthy — phishing sites use HTTPS too."
  },
  {
    q: "Which of the following BEST describes a Man-in-the-Middle (MitM) attack?",
    options: [
      "An attacker physically sitting between two servers",
      "Secretly intercepting and potentially altering communications between two parties",
      "Flooding a server with requests until it crashes",
      "Installing malware via a USB drive"
    ],
    answer: 1,
    explanation: "In a MitM attack, the attacker positions themselves between two communicating parties, intercepting or modifying data without either party realising."
  }
];

/* ---------- QUIZ ENGINE ---------- */
(function initQuiz() {
  const container = document.getElementById('quiz-container');
  const progressBar = document.getElementById('progress-bar');
  if (!container) return; // not on quiz page

  let current = 0;
  let score   = 0;
  let answered = false;

  // Build progress bar pips
  function renderProgress() {
    progressBar.innerHTML = '';
    QUESTIONS.forEach((_, i) => {
      const span = document.createElement('span');
      if (i < current)       span.classList.add('done');
      else if (i === current) span.classList.add('current');
      progressBar.appendChild(span);
    });
  }

  function renderQuestion() {
    answered = false;
    renderProgress();
    const q = QUESTIONS[current];
    container.innerHTML = `
      <div class="quiz-question-box">
        <p class="q-num">Question ${current + 1} of ${QUESTIONS.length}</p>
        <h2>${q.q}</h2>
        <div class="options">
          ${q.options.map((opt, i) => `
            <button class="option-btn" data-idx="${i}">${opt}</button>
          `).join('')}
        </div>
        <div class="feedback" id="feedback"></div>
        <div class="quiz-nav">
          <button class="btn btn-secondary" id="next-btn" style="display:none">
            ${current < QUESTIONS.length - 1 ? 'Next Question &rarr;' : 'See Results'}
          </button>
        </div>
      </div>
    `;

    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        const chosen = parseInt(this.dataset.idx);
        const correct = q.answer;
        const feedback = document.getElementById('feedback');

        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

        if (chosen === correct) {
          this.classList.add('correct');
          feedback.textContent = '✓ Correct! ' + q.explanation;
          feedback.className = 'feedback correct';
          score++;
        } else {
          this.classList.add('wrong');
          container.querySelectorAll('.option-btn')[correct].classList.add('correct');
          feedback.textContent = '✗ Not quite. ' + q.explanation;
          feedback.className = 'feedback wrong';
        }
        document.getElementById('next-btn').style.display = 'inline-block';
      });
    });

    document.getElementById('next-btn').addEventListener('click', () => {
      current++;
      if (current < QUESTIONS.length) {
        renderQuestion();
      } else {
        renderScore();
      }
    });
  }

  function renderScore() {
    renderProgress();
    const pct = Math.round((score / QUESTIONS.length) * 100);
    let verdict, colour;
    if (pct >= 80)      { verdict = 'Excellent! You have strong security awareness.';     colour = 'var(--ok)'; }
    else if (pct >= 50) { verdict = 'Not bad — but there\'s room to sharpen your knowledge.'; colour = 'var(--warn)'; }
    else                { verdict = 'Keep learning! Revisit the Threats and Tools pages.'; colour = 'var(--danger)'; }

    container.innerHTML = `
      <div class="score-box">
        <div class="big-score" style="color:${colour}">${score}/${QUESTIONS.length}</div>
        <div class="score-label">${pct}% correct</div>
        <p>${verdict}</p>
        <br>
        <a href="threats.html" class="btn btn-secondary" style="margin-right:.5rem">Review Threats</a>
        <button class="btn btn-primary" id="retry-btn">Try Again</button>
      </div>
    `;
    document.getElementById('retry-btn').addEventListener('click', () => {
      current = 0; score = 0;
      renderQuestion();
    });
  }

  renderQuestion();
})();

/* ---------- CHECKLIST PERSISTENCE ---------- */
(function initChecklist() {
  const list = document.getElementById('checklist');
  const progressEl = document.getElementById('checklist-progress');
  if (!list) return; // not on tools page

  const STORAGE_KEY = 'cyberShieldChecklist';

  function save() {
    const state = {};
    list.querySelectorAll('li').forEach(li => {
      const cb = li.querySelector('input[type="checkbox"]');
      state[li.dataset.id] = cb.checked;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const state = JSON.parse(raw);
    list.querySelectorAll('li').forEach(li => {
      if (state[li.dataset.id]) {
        li.querySelector('input').checked = true;
        li.classList.add('done');
      }
    });
  }

  function updateProgress() {
    const total   = list.querySelectorAll('li').length;
    const checked = list.querySelectorAll('input:checked').length;
    if (progressEl) progressEl.textContent = `${checked} / ${total} items completed`;
  }

  list.addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    const li = e.target.closest('li');
    li.classList.toggle('done', e.target.checked);
    save();
    updateProgress();
  });

  load();
  updateProgress();
})();

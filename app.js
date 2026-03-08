// app.js — DevQuiz Application Logic

const QUESTIONS = [
  {
    question: "What command initializes a new Git repository in a folder?",
    options: ["git start", "git init", "git create", "git new"],
    answer: 1,
    explanation: "git init creates a new .git directory, initializing an empty repository."
  },
  {
    question: "Which GitHub Actions keyword defines the event that triggers a workflow?",
    options: ["trigger", "on", "run", "event"],
    answer: 1,
    explanation: "The 'on' keyword specifies the event (e.g., push, pull_request) that triggers the workflow."
  },
  {
    question: "What is the correct command to stage ALL changed files for a commit?",
    options: ["git commit -a", "git stage .", "git add .", "git push --all"],
    answer: 2,
    explanation: "'git add .' stages all modified and new files in the current directory."
  },
  {
    question: "In GitHub Actions, what are the individual tasks inside a job called?",
    options: ["actions", "steps", "tasks", "commands"],
    answer: 1,
    explanation: "A job consists of 'steps' — each step runs a shell command or uses a pre-built Action."
  },
  {
    question: "Which file extension is used for GitHub Actions workflow files?",
    options: [".json", ".toml", ".yml / .yaml", ".xml"],
    answer: 2,
    explanation: "Workflows are written in YAML and stored in .github/workflows/ as .yml or .yaml files."
  }
];

// Exported quiz logic (also used by tests)
const Quiz = {
  state: {
    current: 0,
    score: 0,
    answered: false
  },

  reset() {
    this.state.current = 0;
    this.state.score = 0;
    this.state.answered = false;
  },

  getCurrentQuestion() {
    return QUESTIONS[this.state.current];
  },

  getTotalQuestions() {
    return QUESTIONS.length;
  },

  checkAnswer(index) {
    if (this.state.answered) return null;
    this.state.answered = true;
    const q = this.getCurrentQuestion();
    const correct = index === q.answer;
    if (correct) this.state.score++;
    return { correct, correctIndex: q.answer, explanation: q.explanation };
  },

  advance() {
    this.state.current++;
    this.state.answered = false;
    return this.state.current < QUESTIONS.length;
  },

  getScore() {
    return this.state.score;
  }
};

// Make Quiz accessible for tests (Node.js / browser)
if (typeof module !== 'undefined') module.exports = { Quiz, QUESTIONS };

// ─── UI Controller ───────────────────────────────────────────────────────────
// Guard: only run DOM code in a browser environment (not in Node.js / tests)
if (typeof document !== 'undefined') {

const $ = id => document.getElementById(id);

const hero      = document.querySelector('.hero');
const quizArea  = $('quizArea');
const resultArea= $('resultArea');

function startQuiz() {
  Quiz.reset();
  hero.classList.add('hidden');
  resultArea.classList.add('hidden');
  quizArea.classList.remove('hidden');
  renderQuestion();
}

function renderQuestion() {
  const q    = Quiz.getCurrentQuestion();
  const idx  = Quiz.state.current;
  const total= Quiz.getTotalQuestions();

  $('progressFill').style.width = `${(idx / total) * 100}%`;
  $('questionCount').textContent = `Question ${idx + 1} / ${total}`;
  $('questionText').textContent  = q.question;
  $('feedback').className = 'feedback hidden';
  $('feedback').textContent = '';

  const container = $('optionsContainer');
  container.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => handleAnswer(i));
    container.appendChild(btn);
  });
}

function handleAnswer(selectedIndex) {
  const result = Quiz.checkAnswer(selectedIndex);
  if (!result) return;

  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach(btn => btn.disabled = true);
  buttons[result.correctIndex].classList.add('correct');
  if (!result.correct) buttons[selectedIndex].classList.add('wrong');

  const fb = $('feedback');
  fb.textContent = (result.correct ? '✓ Correct! ' : '✗ Incorrect. ') + result.explanation;
  fb.className = `feedback ${result.correct ? 'correct-fb' : 'wrong-fb'}`;

  setTimeout(() => {
    const hasMore = Quiz.advance();
    if (hasMore) {
      renderQuestion();
    } else {
      showResult();
    }
  }, 1800);
}

function showResult() {
  quizArea.classList.add('hidden');
  resultArea.classList.remove('hidden');

  const score = Quiz.getScore();
  const total = Quiz.getTotalQuestions();
  const pct   = Math.round((score / total) * 100);

  $('scoreDisplay').textContent = `${score}/${total}`;

  const ring = document.querySelector('.score-ring');
  ring.style.setProperty('--pct', `${pct}%`);

  const msgs = [
    [0,  1,  "Keep exploring — you'll get there! 💪"],
    [2,  3,  "Good start! A few more commits to master. 🔧"],
    [4,  4,  "Solid work! Almost at full coverage. 🌟"],
    [5,  5,  "Perfect score! You're CI/CD ready! 🚀"]
  ];
  const [,, msg] = msgs.find(([lo, hi]) => score >= lo && score <= hi);

  $('resultTitle').textContent  = pct === 100 ? '100% — Legendary!' : 'Quiz Complete!';
  $('resultMessage').textContent = msg;
}

// Event listeners
$('startBtn').addEventListener('click', startQuiz);
$('retryBtn').addEventListener('click', startQuiz);

} // end: browser-only UI block

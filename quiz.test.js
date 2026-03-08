// tests/quiz.test.js — Automated tests for Quiz logic
// Run with: node --test tests/quiz.test.js  (Node 18+)

const { test } = require('node:test');
const assert   = require('node:assert/strict');
const { Quiz, QUESTIONS } = require('../app.js');

test('Quiz has questions defined', () => {
  assert.ok(Array.isArray(QUESTIONS), 'QUESTIONS should be an array');
  assert.ok(QUESTIONS.length > 0,    'QUESTIONS should not be empty');
});

test('Each question has required fields', () => {
  QUESTIONS.forEach((q, i) => {
    assert.ok(typeof q.question    === 'string',  `Q${i}: question must be a string`);
    assert.ok(Array.isArray(q.options),            `Q${i}: options must be an array`);
    assert.ok(q.options.length >= 2,               `Q${i}: must have at least 2 options`);
    assert.ok(typeof q.answer      === 'number',  `Q${i}: answer must be a number`);
    assert.ok(q.answer >= 0 && q.answer < q.options.length, `Q${i}: answer index must be valid`);
    assert.ok(typeof q.explanation === 'string',  `Q${i}: explanation must be a string`);
  });
});

test('Quiz resets correctly', () => {
  Quiz.state.current = 3;
  Quiz.state.score   = 2;
  Quiz.reset();
  assert.equal(Quiz.state.current,  0,     'current should reset to 0');
  assert.equal(Quiz.state.score,    0,     'score should reset to 0');
  assert.equal(Quiz.state.answered, false, 'answered should reset to false');
});

test('Quiz returns correct total questions count', () => {
  assert.equal(Quiz.getTotalQuestions(), QUESTIONS.length);
});

test('checkAnswer returns correct result for right answer', () => {
  Quiz.reset();
  const q      = Quiz.getCurrentQuestion();
  const result = Quiz.checkAnswer(q.answer);
  assert.ok(result !== null,       'result should not be null');
  assert.equal(result.correct, true, 'correct answer should return correct: true');
  assert.equal(Quiz.getScore(), 1, 'score should increment on correct answer');
});

test('checkAnswer returns wrong result for wrong answer', () => {
  Quiz.reset();
  const q           = Quiz.getCurrentQuestion();
  const wrongIndex  = (q.answer + 1) % q.options.length;
  const result      = Quiz.checkAnswer(wrongIndex);
  assert.equal(result.correct, false, 'wrong answer should return correct: false');
  assert.equal(Quiz.getScore(), 0,    'score should not increment on wrong answer');
});

test('checkAnswer cannot be called twice on same question', () => {
  Quiz.reset();
  const q = Quiz.getCurrentQuestion();
  Quiz.checkAnswer(q.answer);
  const second = Quiz.checkAnswer(q.answer);
  assert.equal(second, null, 'second call should return null (already answered)');
  assert.equal(Quiz.getScore(), 1, 'score should not double-count');
});

test('advance moves to the next question', () => {
  Quiz.reset();
  Quiz.checkAnswer(0);       // answer first question
  const hasMore = Quiz.advance();
  assert.equal(Quiz.state.current, 1, 'current should be 1 after advance');
  assert.ok(hasMore, 'hasMore should be true when questions remain');
});

test('advance returns false after last question', () => {
  Quiz.reset();
  for (let i = 0; i < QUESTIONS.length; i++) {
    Quiz.checkAnswer(QUESTIONS[i].answer);
    const hasMore = Quiz.advance();
    if (i < QUESTIONS.length - 1) {
      assert.ok(hasMore, `should have more questions after Q${i}`);
    } else {
      assert.equal(hasMore, false, 'should return false after last question');
    }
  }
});

test('Full quiz: perfect score', () => {
  Quiz.reset();
  QUESTIONS.forEach(q => {
    Quiz.checkAnswer(q.answer);
    Quiz.advance();
  });
  assert.equal(Quiz.getScore(), QUESTIONS.length, 'perfect score should equal total questions');
});

test('Full quiz: zero score', () => {
  Quiz.reset();
  QUESTIONS.forEach(q => {
    const wrongIndex = (q.answer + 1) % q.options.length;
    Quiz.checkAnswer(wrongIndex);
    Quiz.advance();
  });
  assert.equal(Quiz.getScore(), 0, 'all wrong answers should yield score of 0');
});

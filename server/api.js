import express from 'express';
import crypto from 'node:crypto';
import {
  getQuestions, getQuestion, countAnswer, answerStats,
  getComments, addComment, getLeaders, addGame, findUser
} from './storage.js';

const router = express.Router();

const CATEGORIES = ['math', 'physics', 'chemistry', 'it'];
const ROUND_SIZE = 5;
const COMMENTS_PER_PAGE = 3;

function getMeters(percent) {
  if (percent > 30) return 10;
  if (percent >= 10) return 30;
  if (percent >= 3) return 60;
  return 90;
}


// поточний користувач


router.get('/me', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Вхід не виконано' });
  }
  const user = findUser(req.user);
  res.json({ login: req.user, role: user ? user.role : 'user' });
});


// питання


router.get('/questions', (req, res) => {
  let list = getQuestions();
  if (req.query.category) {
    list = list.filter(q => q.category === req.query.category);
  }
  const result = [];
  for (const q of list) {
    result.push({
      id: q.id,
      category: q.category,
      text: q.text,
      comments: getComments(q.id).length
    });
  }
  res.json(result);
});

router.get('/questions/:id', (req, res) => {
  const q = getQuestion(Number(req.params.id));
  if (!q) {
    return res.status(404).json({ error: 'Питання не знайдено' });
  }
  res.json({ id: q.id, category: q.category, text: q.text, answers: answerStats(q) });
});


// коментарі


router.get('/questions/:id/comments', (req, res) => {
  const id = Number(req.params.id);
  if (!getQuestion(id)) {
    return res.status(404).json({ error: 'Питання не знайдено' });
  }
  const all = getComments(id).reverse();
  let page = parseInt(req.query.page);
  if (!page || page < 1) {
    page = 1;
  }
  const start = (page - 1) * COMMENTS_PER_PAGE;

  res.json({
    comments: all.slice(start, start + COMMENTS_PER_PAGE),
    page,
    total: all.length,
    hasMore: start + COMMENTS_PER_PAGE < all.length
  });
});

router.post('/questions/:id/comments', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Щоб коментувати, увійдіть в акаунт' });
  }
  const id = Number(req.params.id);
  if (!getQuestion(id)) {
    return res.status(404).json({ error: 'Питання не знайдено' });
  }
  const text = String(req.body.text || '').trim();
  if (text === '' || text.length > 500) {
    return res.status(400).json({ error: 'Коментар має бути від 1 до 500 символів' });
  }
  res.status(201).json(addComment(id, req.user, text));
});


// раунди


const rounds = new Map();

router.post('/rounds', (req, res) => {
  const category = req.body.category || 'all';
  if (category !== 'all' && !CATEGORIES.includes(category)) {
    return res.status(400).json({ error: 'Невідома категорія' });
  }

  for (const [id, r] of rounds) {
    if (Date.now() - r.createdAt > 60 * 60 * 1000) rounds.delete(id);
  }

  let pool = getQuestions();
  if (category !== 'all') {
    pool = pool.filter(q => q.category === category);
  }
  pool.sort(() => Math.random() - 0.5);
  const picked = pool.slice(0, ROUND_SIZE);

  const questionIds = [];
  const questions = [];
  for (const q of picked) {
    questionIds.push(q.id);
    questions.push({ id: q.id, category: q.category, text: q.text });
  }

  const roundId = crypto.randomUUID();
  rounds.set(roundId, {
    login: req.user,
    category: category,
    questionIds: questionIds,
    answered: [],
    depth: 0,
    createdAt: Date.now()
  });

  res.status(201).json({ roundId: roundId, questions: questions });
});

router.post('/rounds/:id/answers', (req, res) => {
  const round = rounds.get(req.params.id);
  if (!round) {
    return res.status(404).json({ error: 'Раунд не знайдено' });
  }
  const questionId = Number(req.body.questionId);
  if (!round.questionIds.includes(questionId)) {
    return res.status(400).json({ error: 'Цього питання немає в раунді' });
  }
  if (round.answered.includes(questionId)) {
    return res.status(409).json({ error: 'На це питання вже відповіли' });
  }

  const q = getQuestion(questionId);
  const answer = String(req.body.answer || '').trim().toLowerCase();
  const stats = answerStats(q);
  let found = null;
  for (const s of stats) {
    if (s.answer === answer) {
      found = s;
      break;
    }
  }

  let meters = 0;
  if (found) {
    meters = getMeters(found.percent);
    countAnswer(questionId, answer);
  }
  round.depth += meters;
  round.answered.push(questionId);

  const finished = round.answered.length === round.questionIds.length;
  let saved = false;
  if (finished) {
    rounds.delete(req.params.id);
    if (round.login) {
      addGame({
        login: round.login,
        date: new Date().toISOString(),
        category: round.category,
        questions: round.questionIds.length,
        depth: round.depth
      });
      saved = true;
    }
  }

  res.json({
    correct: Boolean(found),
    answer: answer,
    percent: found ? found.percent : 0,
    meters: meters,
    depth: round.depth,
    top: stats.slice(0, 3),
    finished: finished,
    saved: saved
  });
});


// лідери


function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

router.get('/leaders', (req, res) => {
  let limit = parseInt(req.query.limit) || 10;
  if (limit < 1) limit = 1;
  if (limit > 100) limit = 100;

  const all = getLeaders().slice(0, limit);
  const leaders = [];
  for (let i = 0; i < all.length; i++) {
    leaders.push({ rank: i + 1, login: all[i].login, games: all[i].games, depth: all[i].depth });
  }

  if (req.query.format === 'html') {
    let rows = '';
    for (const l of leaders) {
      rows += `<tr><td>${l.rank}</td><td>${escapeHtml(l.login)}</td><td>${l.depth} м</td></tr>\n`;
    }
    return res.type('html').send(rows);
  }
  res.json(leaders);
});

router.use((req, res) => {
  res.status(404).json({ error: 'Невідомий запит до API' });
});

export default router;

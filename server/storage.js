import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.join(import.meta.dirname, '..', 'data');

function readJson(name) {
  const file = path.join(DATA_DIR, name);
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

function writeJson(name, data) {
  fs.writeFileSync(path.join(DATA_DIR, name), JSON.stringify(data, null, 2), 'utf-8');
}


// користувачі


export function getUsers() {
  return readJson('users.json');
}

export function findUser(loginOrEmail) {
  return getUsers().find(u => u.login === loginOrEmail || u.email === loginOrEmail);
}

export function addUser(user) {
  const users = getUsers();
  users.push(user);
  writeJson('users.json', users);
}


// ігри


export function getGames() {
  return readJson('games.json');
}

export function addGame(game) {
  const games = getGames();
  games.push(game);
  writeJson('games.json', games);
}

export function getLeaders() {
  const totals = {};
  for (const g of getGames()) {
    if (!totals[g.login]) {
      totals[g.login] = { login: g.login, games: 0, depth: 0 };
    }
    totals[g.login].games++;
    totals[g.login].depth += g.depth;
  }
  return Object.values(totals).sort((a, b) => b.depth - a.depth);
}


// питання


export function getQuestions() {
  return readJson('questions.json');
}

export function getQuestion(id) {
  return getQuestions().find(q => q.id === id);
}

export function countAnswer(id, answer) {
  const questions = getQuestions();
  const q = questions.find(q => q.id === id);
  q.answers[answer]++;
  writeJson('questions.json', questions);
}

export function answerStats(q) {
  let total = 0;
  for (const answer in q.answers) {
    total += q.answers[answer];
  }

  const list = [];
  for (const answer in q.answers) {
    const percent = Math.round(q.answers[answer] / total * 100);
    list.push({ answer: answer, percent: percent });
  }
  list.sort((a, b) => b.percent - a.percent);
  return list;
}


// коментарі


export function getComments(questionId) {
  return readJson('comments.json').filter(c => c.questionId === questionId);
}

export function addComment(questionId, login, text) {
  const comments = readJson('comments.json');
  let id = 1;
  if (comments.length > 0) {
    id = comments[comments.length - 1].id + 1;
  }
  const comment = {
    id: id,
    questionId: questionId,
    login: login,
    text: text,
    date: new Date().toISOString()
  };
  comments.push(comment);
  writeJson('comments.json', comments);
  return comment;
}


// адмін-панель


export function getAllComments() {
  return readJson('comments.json');
}

export function deleteComment(id) {
  const comments = readJson('comments.json');
  writeJson('comments.json', comments.filter(c => c.id !== id));
}

export function deleteUser(login) {
  writeJson('users.json', getUsers().filter(u => u.login !== login));
  writeJson('games.json', getGames().filter(g => g.login !== login));
  writeJson('comments.json', readJson('comments.json').filter(c => c.login !== login));
}

export function addQuestion(category, text, answerList) {
  const questions = getQuestions();
  const answers = {};
  for (const a of answerList) {
    answers[a] = 1;
  }

  let maxId = 0;
  for (const q of questions) {
    if (q.id > maxId) maxId = q.id;
  }

  const question = {
    id: maxId + 1,
    category: category,
    text: text,
    answers: answers
  };
  questions.push(question);
  writeJson('questions.json', questions);
  return question;
}

export function deleteQuestion(id) {
  writeJson('questions.json', getQuestions().filter(q => q.id !== id));
  writeJson('comments.json', readJson('comments.json').filter(c => c.questionId !== id));
}

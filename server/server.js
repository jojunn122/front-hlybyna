import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import React from 'react';
import swaggerUi from 'swagger-ui-express';
import api from './api.js';
import { readSession, createSession, destroySession, register, login } from './auth.js';
import {
  findUser, getUsers, getGames, getLeaders, getQuestions,
  getAllComments, deleteComment, deleteUser, addQuestion, deleteQuestion
} from './storage.js';
import { renderPage, getTheme, getGreeting } from './render.js';
import ProfilePage from './pages/ProfilePage.jsx';
import LeadersPage from './pages/LeadersPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import ForbiddenPage from './pages/ForbiddenPage.jsx';

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = path.join(import.meta.dirname, '..');

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use(readSession);


// api


const openapi = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'openapi.json'), 'utf-8'));
app.use('/api', api);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));


// сторінки


app.get('/profile', (req, res) => {
  if (!req.user) {
    return res.redirect('/login.html?error=need-login');
  }
  const info = findUser(req.user);
  if (!info) {
    destroySession(req, res);
    return res.redirect('/login.html?error=need-login');
  }
  const games = getGames().filter(g => g.login === req.user).reverse();

  const page = React.createElement(ProfilePage, {
    user: req.user,
    isAdmin: info.role === 'admin',
    info,
    games,
    greeting: getGreeting()
  });
  res.send(renderPage('Профіль', getTheme(req), page));
});

const PER_PAGE = 10;

app.get('/leaders', (req, res) => {
  const leaders = getLeaders();
  const pages = Math.max(1, Math.ceil(leaders.length / PER_PAGE));

  let page = parseInt(req.query.page) || 1;
  if (page < 1) page = 1;
  if (page > pages) page = pages;
  const start = (page - 1) * PER_PAGE;

  const element = React.createElement(LeadersPage, {
    user: req.user,
    isAdmin: isAdmin(req),
    leaders: leaders.slice(start, start + PER_PAGE),
    page,
    pages,
    firstRank: start + 1
  });
  res.send(renderPage('Лідери', getTheme(req), element));
});


// адмін-панель


function isAdmin(req) {
  const user = req.user && findUser(req.user);
  return Boolean(user && user.role === 'admin');
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.redirect('/login.html?error=need-login');
  }
  if (!isAdmin(req)) {
    const page = React.createElement(ForbiddenPage, { user: req.user });
    return res.status(403).send(renderPage('Доступ заборонено', getTheme(req), page));
  }
  next();
}

app.get('/admin', requireAdmin, (req, res) => {
  const page = React.createElement(AdminPage, {
    user: req.user,
    users: getUsers(),
    games: getGames(),
    comments: getAllComments().reverse(),
    questions: getQuestions(),
    done: req.query.done
  });
  res.send(renderPage('Адмін-панель', getTheme(req), page));
});

app.post('/admin/comments/:id/delete', requireAdmin, (req, res) => {
  deleteComment(Number(req.params.id));
  res.redirect('/admin?done=comment-deleted');
});

app.post('/admin/users/:login/delete', requireAdmin, (req, res) => {
  const target = findUser(req.params.login);
  if (!target || target.role === 'admin') {
    return res.redirect('/admin?done=cant-delete');
  }
  deleteUser(target.login);
  res.redirect('/admin?done=user-deleted');
});

app.post('/admin/questions', requireAdmin, (req, res) => {
  const text = (req.body.text || '').trim();
  const parts = (req.body.answers || '').split(/[,;\n]+/);
  const answers = [];
  for (const part of parts) {
    const a = part.trim().toLowerCase();
    if (a !== '' && !answers.includes(a)) {
      answers.push(a);
    }
  }
  const categories = ['math', 'physics', 'chemistry', 'it'];
  if (text === '' || answers.length < 1 || !categories.includes(req.body.category)) {
    return res.redirect('/admin?done=bad-question#add-question');
  }
  addQuestion(req.body.category, text, answers);
  res.redirect('/admin?done=question-added#add-question');
});

app.post('/admin/questions/:id/delete', requireAdmin, (req, res) => {
  deleteQuestion(Number(req.params.id));
  res.redirect('/admin?done=question-deleted');
});


// вхід і реєстрація


app.post('/register', async (req, res) => {
  const result = await register(req.body);
  if (result.error) {
    return res.redirect('/login.html?regError=' + result.error + '#register');
  }
  createSession(res, result.login);
  res.redirect('/profile');
});

app.post('/login', async (req, res) => {
  const userLogin = await login(req.body);
  if (!userLogin) {
    return res.redirect('/login.html?error=wrong');
  }
  createSession(res, userLogin);
  res.redirect('/profile');
});

app.post('/logout', (req, res) => {
  destroySession(req, res);
  res.redirect('/index.html');
});


// статичні файли


function sendApp(req, res) {
  res.sendFile(path.join(ROOT, 'dist', 'app.html'));
}
app.get('/app', sendApp);
app.get('/app/{*rest}', sendApp);
app.get('/rozmynka.html', (req, res) => res.redirect('/app/warmup'));
app.use('/assets', express.static(path.join(ROOT, 'dist', 'assets')));

for (const dir of ['css', 'img', 'js', 'files']) {
  app.use('/' + dir, express.static(path.join(ROOT, dir)));
}

const staticPages = ['index', 'game', 'rules', 'login'];
app.get('/', (req, res) => res.redirect('/index.html'));
app.get('/:page.html', (req, res, next) => {
  if (!staticPages.includes(req.params.page)) return next();
  res.sendFile(path.join(ROOT, req.params.page + '.html'));
});

app.use((req, res) => {
  res.status(404).send('Сторінку не знайдено');
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});

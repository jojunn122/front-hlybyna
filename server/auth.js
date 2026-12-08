import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { findUser, addUser } from './storage.js';

const sessions = new Map();

const loginRegex = /^[a-zA-Z0-9_]{3,20}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function createSession(res, login) {
  const id = crypto.randomUUID();
  sessions.set(id, login);
  res.cookie('sid', id, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.cookie('user', login, { sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export function destroySession(req, res) {
  sessions.delete(req.cookies.sid);
  res.clearCookie('sid');
  res.clearCookie('user');
}

export function readSession(req, res, next) {
  req.user = sessions.get(req.cookies.sid) || null;
  next();
}

export async function register(form) {
  const login = (form.username || '').trim();
  const email = (form.email || '').trim();

  if (!loginRegex.test(login)) return { error: 'login' };
  if (!emailRegex.test(email)) return { error: 'email' };
  if ((form.password || '').length < 6) return { error: 'password' };
  if (form.password !== form.password2) return { error: 'password2' };
  if (!form.agree) return { error: 'agree' };
  if (findUser(login) || findUser(email)) return { error: 'taken' };

  const passwordHash = await bcrypt.hash(form.password, 10);

  addUser({
    login,
    email,
    passwordHash,
    field: form.field || 'math',
    role: 'user',
    createdAt: new Date().toISOString()
  });
  return { login };
}

export async function login(form) {
  const user = findUser((form.login || '').trim());
  if (!user) return null;
  const ok = await bcrypt.compare(form.password || '', user.passwordHash);
  return ok ? user.login : null;
}

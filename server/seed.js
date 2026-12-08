import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.join(import.meta.dirname, '..', 'data');

const people = [
  ['admin', 'admin123', 'admin'],
  ['dmytro', 'dmytro123', 'user'],
  ['test1', 'test123', 'user'],
  ['test2', 'test123', 'user']
];

const fields = ['math', 'physics', 'chemistry', 'it'];
const categories = ['all', ...fields];
const meters = [0, 10, 30, 60, 90];
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const users = [];
const games = [];

for (const [login, password, role] of people) {
  const created = new Date(Date.now() - (30 + Math.random() * 60) * 86400000);
  users.push({
    login,
    email: `${login}@hlybyna.example`,
    passwordHash: bcrypt.hashSync(password, 10),
    field: pick(fields),
    role,
    createdAt: created.toISOString()
  });

  const count = login === 'admin' ? 0 : 2 + Math.floor(Math.random() * 7);
  for (let i = 0; i < count; i++) {
    let depth = 0;
    for (let q = 0; q < 5; q++) depth += pick(meters);
    games.push({
      login,
      date: new Date(Date.now() - Math.random() * 30 * 86400000).toISOString(),
      category: pick(categories),
      questions: 5,
      depth
    });
  }
}

games.sort((a, b) => a.date.localeCompare(b.date));

fs.writeFileSync(path.join(DATA_DIR, 'users.json'), JSON.stringify(users, null, 2));
fs.writeFileSync(path.join(DATA_DIR, 'games.json'), JSON.stringify(games, null, 2));
console.log(`Готово: ${users.length} користувачів, ${games.length} ігор`);

import React from 'react';
import Layout from './Layout.jsx';

const categoryNames = {
  all: 'Усі категорії',
  math: 'Математика',
  physics: 'Фізика',
  chemistry: 'Хімія',
  it: 'Інформатика'
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('uk-UA');
}

export default function ProfilePage({ user, isAdmin, info, games, greeting }) {
  let totalDepth = 0;
  let best = 0;
  for (const g of games) {
    totalDepth += g.depth;
    if (g.depth > best) best = g.depth;
  }

  return (
    <Layout user={user} isAdmin={isAdmin} active="/profile">
      <section className="result-box">
        <h1>{greeting}, {user}!</h1>
        <p>
          Улюблена категорія: <strong>{categoryNames[info.field]}</strong>.
          На сайті з {formatDate(info.createdAt)}.
        </p>
        {isAdmin && (
          <p>Роль: <span className="badge">admin</span> <a href="/admin" className="btn btn-small">Адмін-панель</a></p>
        )}
        <form action="/logout" method="post">
          <button type="submit" className="btn btn-outline">Вийти</button>
        </form>
      </section>

      <ul className="stats">
        <li><strong>{games.length}</strong> ігор зіграно</li>
        <li><strong>{totalDepth} м</strong> загальна глибина</li>
        <li><strong>{best} м</strong> найкращий раунд</li>
      </ul>

      <section className="result-box">
        <h2>Історія ігор</h2>
        {games.length === 0 ? (
          <p>Ви ще не зіграли жодного раунду. <a href="/game.html">Зіграти зараз</a></p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Дата</th>
                <th scope="col">Категорія</th>
                <th scope="col">Питань</th>
                <th scope="col">Глибина</th>
              </tr>
            </thead>
            <tbody>
              {games.map((g, i) => (
                <tr key={i}>
                  <td>{formatDate(g.date)}</td>
                  <td>{categoryNames[g.category]}</td>
                  <td>{g.questions}</td>
                  <td>+{g.depth} м</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </Layout>
  );
}

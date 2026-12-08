import React from 'react';
import Layout from './Layout.jsx';

export default function LeadersPage({ user, isAdmin, leaders, page, pages, firstRank }) {
  const pageNumbers = [];
  for (let n = 1; n <= pages; n++) {
    pageNumbers.push(n);
  }

  return (
    <Layout user={user} isAdmin={isAdmin} active="/leaders">
      <section className="result-box">
        <h1>Таблиця лідерів</h1>
        <table>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Гравець</th>
              <th scope="col">Ігор</th>
              <th scope="col">Глибина</th>
            </tr>
          </thead>
          <tbody>
            {leaders.map((l, i) => (
              <tr key={l.login} className={l.login === user ? 'me' : undefined}>
                <td>{firstRank + i}</td>
                <td>{l.login}{l.login === user && ' (ви)'}</td>
                <td>{l.games}</td>
                <td>{l.depth} м</td>
              </tr>
            ))}
          </tbody>
        </table>

        <nav className="pagination" aria-label="Сторінки таблиці">
          {pageNumbers.map(n => (
            <a key={n} href={`/leaders?page=${n}`} aria-current={n === page ? 'page' : undefined}>
              {n}
            </a>
          ))}
        </nav>

        {!user && <p className="note"><a href="/login.html">Увійдіть</a>, щоб ваші ігри потрапили в таблицю.</p>}
      </section>
    </Layout>
  );
}

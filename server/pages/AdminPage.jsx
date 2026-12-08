import React from 'react';
import Layout from './Layout.jsx';

const categoryNames = {
  math: 'Математика',
  physics: 'Фізика',
  chemistry: 'Хімія',
  it: 'Інформатика'
};

const messages = {
  'comment-deleted': 'Коментар видалено.',
  'user-deleted': 'Користувача видалено.',
  'question-added': 'Питання додано.',
  'question-deleted': 'Питання видалено.',
  'bad-question': 'Питання не додано: заповніть текст питання і хоча б одну відповідь.',
  'cant-delete': 'Адміністратора видалити не можна.'
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('uk-UA');
}


// кнопка видалення


function DeleteButton({ action, confirmText }) {
  return (
    <form action={action} method="post" className="inline-form" data-confirm={confirmText}>
      <button type="submit" className="btn btn-small btn-danger">Видалити</button>
    </form>
  );
}

export default function AdminPage({ user, users, games, comments, questions, done }) {
  function gamesCount(login) {
    let count = 0;
    for (const g of games) {
      if (g.login === login) count++;
    }
    return count;
  }

  function questionText(id) {
    for (const q of questions) {
      if (q.id === id) return q.text;
    }
    return '(питання видалено)';
  }

  return (
    <Layout user={user} isAdmin active="/admin">
      <section className="result-box">
        <h1>Адмін-панель</h1>
        <p className="note">Ця сторінка доступна лише користувачам з роллю «admin». Ви увійшли як <strong>{user}</strong>.</p>
        {done && messages[done] && <p className="admin-message" role="status">{messages[done]}</p>}
      </section>

      <ul className="stats">
        <li><strong>{users.length}</strong> користувачів</li>
        <li><strong>{games.length}</strong> зіграних раундів</li>
        <li><strong>{comments.length}</strong> коментарів</li>
        <li><strong>{questions.length}</strong> питань</li>
      </ul>

      <section className="result-box">
        <h2>Користувачі</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Логін</th>
              <th scope="col">Email</th>
              <th scope="col">Роль</th>
              <th scope="col">Ігор</th>
              <th scope="col">Реєстрація</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.login}>
                <td>{u.login}</td>
                <td>{u.email}</td>
                <td>{u.role === 'admin' ? <span className="badge">admin</span> : 'user'}</td>
                <td>{gamesCount(u.login)}</td>
                <td>{formatDate(u.createdAt)}</td>
                <td>
                  {u.role !== 'admin' && (
                    <DeleteButton
                      action={`/admin/users/${u.login}/delete`}
                      confirmText={`Видалити користувача ${u.login} разом з його іграми?`}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="result-box">
        <h2>Коментарі</h2>
        {comments.length === 0 ? (
          <p>Коментарів поки немає.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Автор</th>
                <th scope="col">Питання</th>
                <th scope="col">Текст</th>
                <th scope="col">Дата</th>
                <th scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {comments.map(c => (
                <tr key={c.id}>
                  <td>{c.login}</td>
                  <td><a href={`/app/questions/${c.questionId}`}>{questionText(c.questionId)}</a></td>
                  <td>{c.text}</td>
                  <td>{formatDate(c.date)}</td>
                  <td><DeleteButton action={`/admin/comments/${c.id}/delete`} confirmText="Видалити цей коментар?" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="result-box">
        <h2>Питання</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Категорія</th>
              <th scope="col">Текст</th>
              <th scope="col">Відповідей</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            {questions.map(q => (
              <tr key={q.id}>
                <td>{q.id}</td>
                <td>{categoryNames[q.category]}</td>
                <td>{q.text}</td>
                <td>{Object.keys(q.answers).length}</td>
                <td><DeleteButton action={`/admin/questions/${q.id}/delete`} confirmText="Видалити питання разом з коментарями до нього?" /></td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 id="add-question">Додати питання</h3>
        {(done === 'question-added' || done === 'bad-question') && (
          <p className="admin-message" role="status">{messages[done]}</p>
        )}
        <form action="/admin/questions" method="post" className="admin-form">
          <p>
            <label htmlFor="q-category">Категорія</label><br />
            <select id="q-category" name="category">
              {Object.entries(categoryNames).map(([id, name]) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
          </p>
          <p>
            <label htmlFor="q-text">Текст питання</label><br />
            <input id="q-text" name="text" type="text" required maxLength="200" placeholder="Назвіть ..." />
          </p>
          <p>
            <label htmlFor="q-answers">Правильні відповіді - через кому, крапку з комою або кожна з нового рядка</label><br />
            <textarea id="q-answers" name="answers" rows="4" required placeholder="наприклад: залізо, мідь, золото"></textarea>
          </p>
          <button type="submit" className="btn">Додати</button>
        </form>
      </section>

      <script dangerouslySetInnerHTML={{ __html: `
        document.querySelectorAll('form[data-confirm]').forEach(function (f) {
          f.addEventListener('submit', function (e) {
            if (!confirm(f.dataset.confirm)) e.preventDefault();
          });
        });
      ` }} />
    </Layout>
  );
}

import { useState, useEffect } from 'react';
import { getJson, postJson } from '../serverApi.js';

export default function Comments({ questionId }) {
  const [comments, setComments] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [note, setNote] = useState('');

  async function loadPage(pageNumber) {
    setLoading(true);
    try {
      const data = await getJson(`/api/questions/${questionId}/comments?page=${pageNumber}`);
      setComments(prev => (pageNumber === 1 ? data.comments : [...prev, ...data.comments]));
      setHasMore(data.hasMore);
      setTotal(data.total);
      setPage(pageNumber);
    } catch (err) {
      setNote('Не вдалося завантажити коментарі: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPage(1);
  }, [questionId]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (text.trim() === '') return;
    try {
      const comment = await postJson(`/api/questions/${questionId}/comments`, { text });
      setComments(prev => [comment, ...prev]);
      setTotal(prev => prev + 1);
      setText('');
      setNote('');
    } catch (err) {
      if (err.status === 401) {
        setNote('Щоб коментувати, увійдіть в акаунт.');
      } else {
        setNote(err.message);
      }
    }
  }

  return (
    <section className="result-box comments">
      <h2>Коментарі ({total})</h2>
      <ul className="comment-list">
        {comments.map(c => (
          <li key={c.id} className="comment">
            <img src="/img/avatar.svg" alt="" width="40" height="40" />
            <p className="comment-author">{c.login} - {new Date(c.date).toLocaleDateString('uk-UA')}</p>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>

      {hasMore && (
        <button type="button" className="btn btn-outline" disabled={loading} onClick={() => loadPage(page + 1)}>
          {loading ? 'Завантаження...' : 'Показати ще'}
        </button>
      )}

      <form className="comment-form" onSubmit={handleSubmit}>
        <textarea
          rows="3"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Написати коментар..."
          aria-label="Текст коментаря"
        ></textarea>
        <button type="submit" className="btn">Надіслати</button>
      </form>
      {note && (
        <p className="note" role="alert">
          {note} {note.startsWith('Щоб') && <a href="/login.html">Увійти</a>}
        </p>
      )}
    </section>
  );
}

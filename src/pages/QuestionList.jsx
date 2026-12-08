import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { getJson, categoryNames } from '../serverApi.js';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function QuestionList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';

  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  async function load() {
    setStatus('loading');
    try {
      const url = category ? `/api/questions?category=${category}` : '/api/questions';
      setQuestions(await getJson(url));
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }

  useEffect(() => {
    load();
  }, [category]);

  function changeCategory(value) {
    setSearchParams(value ? { category: value } : {});
  }

  return (
    <section className="result-box">
      <h1>Питання</h1>
      <p className="note">Статистика відповідей і коментарі гравців до кожного питання.</p>

      <p>
        <label htmlFor="list-category">Категорія: </label>
        <select id="list-category" value={category} onChange={e => changeCategory(e.target.value)}>
          <option value="">Усі</option>
          {Object.entries(categoryNames).map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </p>

      {status === 'loading' && <Loader />}
      {status === 'error' && <ErrorMessage message={error} onRetry={load} />}
      {status === 'ready' && (
        <ul className="question-list">
          {questions.map(q => (
            <li key={q.id}>
              <span className="category-tag">{categoryNames[q.category]}</span>{' '}
              <Link to={`/questions/${q.id}`}>{q.text}</Link>
              <span className="note"> - коментарів: {q.comments}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

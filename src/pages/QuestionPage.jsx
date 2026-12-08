import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { getJson, categoryNames } from '../serverApi.js';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Comments from '../components/Comments.jsx';

export default function QuestionPage() {
  const { id } = useParams();
  const [question, setQuestion] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  async function load() {
    setStatus('loading');
    try {
      setQuestion(await getJson(`/api/questions/${id}`));
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }

  useEffect(() => {
    setShowAll(false);
    load();
  }, [id]);

  if (status === 'loading') {
    return <section className="result-box"><Loader /></section>;
  }
  if (status === 'error') {
    return (
      <section className="result-box">
        <p><Link to="/questions">&larr; Усі питання</Link></p>
        <ErrorMessage message={error} onRetry={load} />
      </section>
    );
  }

  const answers = showAll ? question.answers : question.answers.slice(0, 3);

  return (
    <>
      <section className="result-box">
        <p><Link to="/questions">&larr; Усі питання</Link></p>
        <span className="category-tag">{categoryNames[question.category]}</span>
        <h1>{question.text}</h1>

        <h2>Як відповідають гравці</h2>
        <ul className="answer-stats">
          {answers.map(a => (
            <li key={a.answer}>
              <span className="answer-name">{a.answer}</span>{' '}
              <progress max="100" value={a.percent}></progress> {a.percent}%
            </li>
          ))}
        </ul>
        {!showAll && question.answers.length > 3 && (
          <button type="button" className="btn btn-outline" onClick={() => setShowAll(true)}>
            Показати всі відповіді ({question.answers.length})
          </button>
        )}
      </section>

      <Comments questionId={question.id} />
    </>
  );
}

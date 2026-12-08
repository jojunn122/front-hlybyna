import { useState, useEffect, useRef } from 'react';
import { loadQuestions } from './api.js';
import CategorySelect, { categories } from './components/CategorySelect.jsx';
import QuestionCard from './components/QuestionCard.jsx';
import Loader from './components/Loader.jsx';
import ErrorMessage from './components/ErrorMessage.jsx';
import Score from './components/Score.jsx';

export default function Warmup() {
  const [category, setCategory] = useState(categories[0].id);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const isLoading = useRef(false);

  async function load() {
    if (isLoading.current) return;
    isLoading.current = true;
    setStatus('loading');

    try {
      const list = await loadQuestions(category);
      setQuestions(list);
      setIndex(0);
      setPicked(null);
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    } finally {
      isLoading.current = false;
    }
  }

  useEffect(() => {
    load();
  }, [category]);

  function handlePick(answer) {
    const isCorrect = answer === questions[index].correct;
    setPicked(answer);
    setScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
  }

  function nextQuestion() {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      load();
    }
  }

  const question = questions[index];

  return (
    <section className="warmup result-box">
      <h1>Розминка</h1>
      <p className="note">
        Короткі питання з варіантами відповіді. Питання англійською, бо їх бере відкрита база Open Trivia DB.
      </p>

      <CategorySelect value={category} onChange={setCategory} disabled={status === 'loading'} />
      <Score correct={score.correct} total={score.total} />

      {status === 'loading' && <Loader />}

      {status === 'error' && <ErrorMessage message={error} onRetry={load} />}

      {status === 'ready' && (
        <>
          <QuestionCard question={question} picked={picked} onPick={handlePick} />

          {picked !== null && (
            <div className="warmup-result">
              <p>
                {picked === question.correct
                  ? 'Правильно!'
                  : `Неправильно. Правильна відповідь: ${question.correct}`}
              </p>
              <button type="button" className="btn" onClick={nextQuestion}>Наступне питання</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

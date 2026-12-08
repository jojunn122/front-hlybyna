import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section className="result-box">
      <h1>Сторінку не знайдено</h1>
      <p><Link to="/questions">До списку питань</Link></p>
    </section>
  );
}

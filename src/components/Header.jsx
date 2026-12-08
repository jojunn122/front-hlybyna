import { useState, useEffect } from 'react';
import { NavLink } from 'react-router';

export default function Header() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch('/api/me')
      .then(r => (r.ok ? r.json() : null))
      .then(data => setUser(data))
      .catch(() => setUser(null));
  }, []);

  return (
    <header className="site-header">
      <div className="container">
        <a href="/index.html" className="logo">
          <img src="/img/logo.svg" alt="" width="40" height="40" />
          Глибина
        </a>
        <nav aria-label="Головне меню">
          <ul className="menu">
            <li><a href="/index.html">Головна</a></li>
            <li><a href="/game.html">Грати</a></li>
            <li><NavLink to="/warmup">Розминка</NavLink></li>
            <li><NavLink to="/questions">Питання</NavLink></li>
            <li><a href="/rules.html">Правила</a></li>
            <li><a href="/leaders">Лідери</a></li>
            {user && user.role === 'admin' && <li><a href="/admin">Адмін</a></li>}
          </ul>
        </nav>
        {user
          ? <a href="/profile" className="btn btn-outline login-btn">Профіль</a>
          : <a href="/login.html" className="btn btn-outline login-btn">Увійти</a>}
      </div>
    </header>
  );
}

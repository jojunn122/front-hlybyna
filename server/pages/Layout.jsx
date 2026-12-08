import React from 'react';

export default function Layout({ user, isAdmin, active, children }) {
  const links = [
    { href: '/index.html', text: 'Головна' },
    { href: '/game.html', text: 'Грати' },
    { href: '/app/warmup', text: 'Розминка' },
    { href: '/app/questions', text: 'Питання' },
    { href: '/rules.html', text: 'Правила' },
    { href: '/leaders', text: 'Лідери' }
  ];
  if (isAdmin) {
    links.push({ href: '/admin', text: 'Адмін' });
  }

  return (
    <>
      <header className="site-header">
        <div className="container">
          <a href="/index.html" className="logo">
            <img src="/img/logo.svg" alt="" width="40" height="40" />
            Глибина
          </a>
          <nav aria-label="Головне меню">
            <ul className="menu">
              {links.map(link => (
                <li key={link.href}>
                  <a href={link.href} aria-current={link.href === active ? 'page' : undefined}>
                    {link.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {user
            ? <a href="/profile" className="btn btn-outline login-btn">Профіль</a>
            : <a href="/login.html" className="btn btn-outline login-btn">Увійти</a>}
        </div>
      </header>

      <main className="container">
        {children}
      </main>

      <footer className="site-footer">
        <div className="container">
          <a href="/rules.html#about">Про проєкт</a>
          <a href="/files/pravyla.pdf" download>Правила (PDF)</a>
          <a href="mailto:info@hlybyna.example">Контакти</a>
          <p className="copy">© 2026 «Глибина». Навчальний проєкт</p>
        </div>
      </footer>
    </>
  );
}

import React from 'react';
import Layout from './Layout.jsx';

export default function ForbiddenPage({ user }) {
  return (
    <Layout user={user}>
      <section className="result-box">
        <h1>403 - доступ заборонено</h1>
        <p>Акаунт <strong>{user}</strong> не має прав адміністратора.</p>
        <p><a href="/profile">Повернутися в профіль</a></p>
      </section>
    </Layout>
  );
}

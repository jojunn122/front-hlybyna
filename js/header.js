async function checkUser() {
  let me;
  try {
    const res = await fetch('/api/me');
    if (!res.ok) return;
    me = await res.json();
  } catch (err) {
    return;
  }

  const btn = document.querySelector('.login-btn');
  btn.textContent = 'Профіль';
  btn.href = '/profile';

  if (me.role === 'admin') {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '/admin';
    a.textContent = 'Адмін';
    li.appendChild(a);
    document.querySelector('.menu').appendChild(li);
  }
}

checkUser();

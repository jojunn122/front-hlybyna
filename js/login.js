const loginRegex = /^[a-zA-Z0-9_]{3,20}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setError(input, errorEl, message) {
  errorEl.textContent = message;
  if (message) {
    input.classList.add('invalid');
  } else {
    input.classList.remove('invalid');
  }
}


// вхід


const loginForm = document.getElementById('login-form');
const loginName = document.getElementById('login-name');
const loginNameError = document.getElementById('login-name-error');
const loginPassword = document.getElementById('login-password');
const loginMessage = document.getElementById('login-error');

function checkLoginFormat() {
  const value = loginName.value.trim();
  if (value === '') {
    setError(loginName, loginNameError, '');
    return true;
  }
  if (value.includes('@')) {
    if (!emailRegex.test(value)) {
      setError(loginName, loginNameError, 'Схоже на email, але формат неправильний');
      return false;
    }
  } else if (!loginRegex.test(value)) {
    setError(loginName, loginNameError, 'Логін: 3-20 символів, латиниця, цифри або _');
    return false;
  }
  setError(loginName, loginNameError, '');
  return true;
}

loginName.addEventListener('blur', checkLoginFormat);

loginForm.addEventListener('submit', (event) => {
  if (loginName.value.trim() === '' || loginPassword.value === '') {
    event.preventDefault();
    loginMessage.textContent = 'Заповніть логін і пароль';
    return;
  }
  if (!checkLoginFormat()) {
    event.preventDefault();
    loginMessage.textContent = '';
  }
});


// реєстрація


const registerForm = document.getElementById('register-form');
const regName = document.getElementById('reg-name');
const regEmail = document.getElementById('reg-email');
const regPassword = document.getElementById('reg-password');
const regPassword2 = document.getElementById('reg-password2');
const regAgree = document.getElementById('reg-agree');
const registerMessage = document.getElementById('register-message');

function checkRegName() {
  const error = document.getElementById('reg-name-error');
  if (!loginRegex.test(regName.value.trim())) {
    setError(regName, error, 'Логін: 3-20 символів, латиниця, цифри або _');
    return false;
  }
  setError(regName, error, '');
  return true;
}

function checkRegEmail() {
  const error = document.getElementById('reg-email-error');
  if (!emailRegex.test(regEmail.value.trim())) {
    setError(regEmail, error, 'Введіть правильний email');
    return false;
  }
  setError(regEmail, error, '');
  return true;
}

function checkRegPassword() {
  const error = document.getElementById('reg-password-error');
  if (regPassword.value.length < 6) {
    setError(regPassword, error, 'Пароль має бути не коротший за 6 символів');
    return false;
  }
  setError(regPassword, error, '');
  return true;
}

function checkRegPassword2() {
  const error = document.getElementById('reg-password2-error');
  if (regPassword2.value !== regPassword.value) {
    setError(regPassword2, error, 'Паролі не збігаються');
    return false;
  }
  setError(regPassword2, error, '');
  return true;
}

regName.addEventListener('blur', checkRegName);
regEmail.addEventListener('blur', checkRegEmail);
regPassword.addEventListener('blur', checkRegPassword);
regPassword2.addEventListener('blur', checkRegPassword2);

registerForm.addEventListener('submit', function (event) {
  const ok1 = checkRegName();
  const ok2 = checkRegEmail();
  const ok3 = checkRegPassword();
  const ok4 = checkRegPassword2();
  if (!ok1 || !ok2 || !ok3 || !ok4) {
    event.preventDefault();
    registerMessage.textContent = 'Виправте помилки у формі';
    return;
  }
  if (!regAgree.checked) {
    event.preventDefault();
    registerMessage.textContent = 'Потрібно погодитись з правилами';
  }
});

registerForm.addEventListener('reset', () => {
  const errors = document.querySelectorAll('#register-form .field-error');
  for (const p of errors) {
    p.textContent = '';
  }
  const invalid = document.querySelectorAll('#register-form .invalid');
  for (const input of invalid) {
    input.classList.remove('invalid');
  }
  registerMessage.textContent = '';
});


// помилки сервера


const serverMessages = {
  'wrong': 'Неправильний логін або пароль',
  'need-login': 'Щоб відкрити профіль, увійдіть в акаунт',
  'login': 'Логін: 3-20 символів, латиниця, цифри або _',
  'email': 'Неправильний email',
  'password': 'Пароль має бути не коротший за 6 символів',
  'password2': 'Паролі не збігаються',
  'agree': 'Потрібно погодитись з правилами',
  'taken': 'Такий логін або email уже зареєстровано'
};

const params = new URLSearchParams(window.location.search);
if (params.has('error')) {
  loginMessage.textContent = serverMessages[params.get('error')] || 'Помилка входу';
}
if (params.has('regError')) {
  registerMessage.textContent = serverMessages[params.get('regError')] || 'Помилка реєстрації';
}

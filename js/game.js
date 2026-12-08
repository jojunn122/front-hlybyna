const TIME_LIMIT = 20;

const categoryNames = {
  math: 'Математика',
  physics: 'Фізика',
  chemistry: 'Хімія',
  it: 'Інформатика'
};

const categorySelect = document.getElementById('category');
const modeSelect = document.getElementById('mode');
const questionNumber = document.getElementById('question-number');
const questionTotal = document.getElementById('question-total');
const depthText = document.getElementById('depth');
const categoryTag = document.getElementById('category-tag');
const timerText = document.getElementById('timer');
const questionText = document.getElementById('question-text');
const answerForm = document.getElementById('answer-form');
const answerInput = document.getElementById('answer');
const answerBtn = document.getElementById('answer-btn');
const answerError = document.getElementById('answer-error');
const resultBox = document.getElementById('result');
const resultText = document.getElementById('result-text');
const resultPoints = document.getElementById('result-points');
const statsTitle = document.getElementById('stats-title');
const answerStats = document.getElementById('answer-stats');
const nextBtn = document.getElementById('next-btn');

let round = null;
let current = 0;
let depth = 0;
let timeLeft = TIME_LIMIT;
let timerId = null;
let roundOver = false;
let busy = false;
let saved = false;
let trainingUsed = false;


// запити


async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json' }
  });
  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || 'Помилка сервера');
    err.status = response.status;
    throw err;
  }
  return data;
}

async function startRound() {
  lockForm();
  resultBox.hidden = true;
  questionText.textContent = 'Завантаження…';

  try {
    round = await api('/api/rounds', {
      method: 'POST',
      body: JSON.stringify({ category: categorySelect.value })
    });
  } catch (err) {
    questionText.textContent = 'Не вдалося почати раунд: ' + err.message;
    return;
  }

  current = 0;
  depth = 0;
  roundOver = false;
  saved = false;
  trainingUsed = false;
  depthText.textContent = depth;
  questionTotal.textContent = round.questions.length;
  showQuestion();
}

function showQuestion() {
  const q = round.questions[current];
  questionNumber.textContent = current + 1;
  categoryTag.textContent = categoryNames[q.category];
  questionText.textContent = q.text;

  answerInput.value = '';
  answerInput.disabled = false;
  answerBtn.disabled = false;
  answerError.textContent = '';
  resultBox.hidden = true;
  const oldNotes = document.querySelectorAll('.save-note');
  for (const n of oldNotes) {
    n.remove();
  }
  answerInput.focus();

  startTimer();
  loadComments(true);
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = TIME_LIMIT;
  showTime();
  timerId = setInterval(() => {
    timeLeft--;
    showTime();
    if (timeLeft <= 0) {
      sendAnswer('');
    }
  }, 1000);
}

function showTime() {
  timerText.textContent = '0:' + String(timeLeft).padStart(2, '0');
}

function lockForm() {
  clearInterval(timerId);
  answerInput.disabled = true;
  answerBtn.disabled = true;
}


// режим гри


function checkAnswer(event) {
  event.preventDefault();
  const answer = answerInput.value.trim();
  if (answer === '') {
    answerError.textContent = 'Спочатку введіть відповідь';
    return;
  }
  sendAnswer(answer);
}

async function sendAnswer(answer) {
  if (busy) return;
  busy = true;
  lockForm();

  try {
    const r = await api(`/api/rounds/${round.roundId}/answers`, {
      method: 'POST',
      body: JSON.stringify({ questionId: round.questions[current].id, answer: answer })
    });

    if (answer === '') {
      resultText.textContent = 'Час вийшов!';
    } else if (r.correct) {
      resultText.textContent = `Ваша відповідь: ${r.answer} ✔. Так відповідали ${r.percent}% гравців.`;
    } else {
      resultText.textContent = `Відповіді «${r.answer}» немає серед правильних.`;
    }
    resultPoints.textContent = '+' + r.meters + ' м';
    depth = r.depth;
    depthText.textContent = depth;
    saved = r.saved;
    showStats(r.top);
  } catch (err) {
    resultText.textContent = 'Помилка: ' + err.message;
    resultPoints.textContent = '';
    statsTitle.hidden = true;
    answerStats.innerHTML = '';
  } finally {
    busy = false;
  }
  showResult();
}


// тренування


async function showAllAnswers(event) {
  event.preventDefault();
  lockForm();
  trainingUsed = true;
  try {
    const q = await api(`/api/questions/${round.questions[current].id}`);
    let list = '';
    for (let i = 0; i < q.answers.length; i++) {
      if (i > 0) list += ', ';
      list += q.answers[i].answer;
    }
    resultText.textContent = 'Усі правильні відповіді: ' + list;
    resultPoints.textContent = '';
    showStats(q.answers.slice(0, 3));
  } catch (err) {
    resultText.textContent = 'Помилка: ' + err.message;
  }
  showResult();
}

function showStats(top) {
  answerStats.innerHTML = '';
  statsTitle.hidden = false;
  for (const item of top) {
    const li = document.createElement('li');

    const span = document.createElement('span');
    span.className = 'answer-name';
    span.textContent = item.answer;

    const bar = document.createElement('progress');
    bar.max = 100;
    bar.value = item.percent;

    li.append(span, ' ', bar, ' ' + item.percent + '%');
    answerStats.appendChild(li);
  }
}

function showResult() {
  resultBox.hidden = false;
  if (current + 1 < round.questions.length) {
    nextBtn.textContent = 'Наступне питання';
  } else {
    nextBtn.textContent = 'Завершити раунд';
  }
}

function showFinal() {
  roundOver = true;
  questionText.textContent = 'Раунд завершено!';
  categoryTag.textContent = '';
  timerText.textContent = '0:00';
  resultText.textContent = 'Ваша глибина за раунд: ' + depth + ' м';
  resultPoints.textContent = '';
  statsTitle.hidden = true;
  answerStats.innerHTML = '';
  nextBtn.textContent = 'Грати ще';

  const note = document.createElement('p');
  note.className = 'note save-note';
  if (saved) {
    note.innerHTML = 'Результат збережено. <a href="/profile">Переглянути історію</a>';
  } else if (trainingUsed) {
    note.textContent = 'Раунд з режимом тренування не зберігається.';
  } else {
    note.innerHTML = '<a href="login.html">Увійдіть</a>, щоб результати зберігались у профілі.';
  }
  resultText.after(note);
}

nextBtn.addEventListener('click', () => {
  if (roundOver) {
    startRound();
    return;
  }
  current++;
  if (current < round.questions.length) {
    showQuestion();
  } else {
    showFinal();
  }
});

answerInput.addEventListener('input', () => {
  answerError.textContent = '';
});

categorySelect.addEventListener('change', startRound);


// перемикання режимів


const modeHandlers = {
  game: checkAnswer,
  training: showAllAnswers
};
let currentHandler = modeHandlers.game;
answerForm.addEventListener('submit', currentHandler);

modeSelect.addEventListener('change', () => {
  answerForm.removeEventListener('submit', currentHandler);
  currentHandler = modeHandlers[modeSelect.value];
  answerForm.addEventListener('submit', currentHandler);
});


// коментарі


const commentForm = document.getElementById('comment-form');
const commentText = document.getElementById('comment-text');
const commentList = document.getElementById('comment-list');
const commentCount = document.getElementById('comment-count');
const commentNote = document.getElementById('comment-note');
const moreBtn = document.getElementById('more-comments');
let commentsPage = 1;

function renderComment(c) {
  const li = document.createElement('li');
  li.className = 'comment';

  const img = document.createElement('img');
  img.src = 'img/avatar.svg';
  img.alt = '';
  img.width = 40;
  img.height = 40;

  const author = document.createElement('p');
  author.className = 'comment-author';
  author.textContent = c.login + ' · ' + new Date(c.date).toLocaleDateString('uk-UA');

  const p = document.createElement('p');
  p.textContent = c.text;

  li.append(img, author, p);
  return li;
}

async function loadComments(reset) {
  const questionId = round.questions[current].id;
  if (reset) {
    commentsPage = 1;
    commentList.innerHTML = '';
    commentNote.textContent = '';
  }
  moreBtn.disabled = true;

  try {
    const data = await api(`/api/questions/${questionId}/comments?page=${commentsPage}`);
    if (questionId !== round.questions[current].id) return;
    for (const c of data.comments) {
      commentList.appendChild(renderComment(c));
    }
    commentCount.textContent = data.total;
    moreBtn.hidden = !data.hasMore;
    commentsPage++;
  } catch (err) {
    commentNote.textContent = 'Не вдалося завантажити коментарі.';
  } finally {
    moreBtn.disabled = false;
  }
}

moreBtn.addEventListener('click', () => loadComments(false));

commentForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = commentText.value.trim();
  if (text === '') return;

  try {
    const comment = await api(`/api/questions/${round.questions[current].id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text: text })
    });
    commentList.prepend(renderComment(comment));
    commentCount.textContent = Number(commentCount.textContent) + 1;
    commentText.value = '';
    commentNote.textContent = '';
  } catch (err) {
    if (err.status === 401) {
      commentNote.innerHTML = '<a href="login.html">Увійдіть</a>, щоб писати коментарі.';
    } else {
      commentNote.textContent = err.message;
    }
  }
});


// старт


const params = new URLSearchParams(window.location.search);
const fromUrl = params.get('category');
if (fromUrl && categoryNames[fromUrl]) {
  categorySelect.value = fromUrl;
}

startRound();

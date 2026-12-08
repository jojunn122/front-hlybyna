const API_URL = 'https://opentdb.com/api.php';
const TIMEOUT = 8000;

const apiErrors = {
  1: 'Для цієї категорії не знайшлося питань. Оберіть іншу.',
  2: 'Неправильні параметри запиту.',
  5: 'Забагато запитів. Зачекайте кілька секунд і спробуйте ще раз.'
};

function decodeQuestion(q) {
  const answers = [decodeURIComponent(q.correct_answer)];
  for (const a of q.incorrect_answers) {
    answers.push(decodeURIComponent(a));
  }
  answers.sort(() => Math.random() - 0.5);

  return {
    question: decodeURIComponent(q.question),
    correct: decodeURIComponent(q.correct_answer),
    answers: answers
  };
}

export async function loadQuestions(categoryId, amount = 10) {
  const url = `${API_URL}?amount=${amount}&category=${categoryId}&type=multiple&encode=url3986`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  let response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Сервер не відповідає (минуло 8 секунд).');
    }
    throw new Error("Немає з'єднання з сервером. Перевірте інтернет.");
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 429) {
    throw new Error(apiErrors[5]);
  }
  if (!response.ok) {
    throw new Error(`Помилка сервера: ${response.status}`);
  }

  const data = await response.json();

  if (data.response_code !== 0) {
    throw new Error(apiErrors[data.response_code] || `Невідома помилка (код ${data.response_code})`);
  }

  const list = [];
  for (const q of data.results) {
    list.push(decodeQuestion(q));
  }
  return list;
}

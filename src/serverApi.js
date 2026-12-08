export async function getJson(url) {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || `Помилка сервера: ${response.status}`);
  }
  return data;
}

export async function postJson(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || `Помилка сервера: ${response.status}`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export const categoryNames = {
  math: 'Математика',
  physics: 'Фізика',
  chemistry: 'Хімія',
  it: 'Інформатика'
};

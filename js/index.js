async function loadTopLeaders() {
  try {
    const response = await fetch('/api/leaders?limit=5&format=html');
    if (!response.ok) return;
    document.getElementById('top-leaders').innerHTML = await response.text();
  } catch (err) {
  }
}

loadTopLeaders();

import { renderToString } from 'react-dom/server';

export function getTheme(req) {
  if (req.query.theme === 'dark' || req.query.theme === 'light') {
    return req.query.theme;
  }
  const hour = new Date().getHours();
  return hour >= 21 || hour < 6 ? 'dark' : 'light';
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Доброго ранку';
  if (hour >= 12 && hour < 18) return 'Доброго дня';
  if (hour >= 18 && hour < 23) return 'Доброго вечора';
  return 'Доброї ночі';
}

export function renderPage(title, theme, element) {
  const body = renderToString(element);
  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Глибина</title>
  <link rel="stylesheet" href="/css/style.css">
</head>
<body class="theme-${theme}">
${body}
</body>
</html>`;
}

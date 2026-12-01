import { baseURL } from '../configs/environment.js';

export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });
  if (!response.ok()) {
    throw new Error(`Вход в Testboard через API: HTTP ${response.status()}`);
  }
  const auth = await response.json();
  if (!auth.user || !auth.token) {
    throw new Error('В ответе на вход отсутствует пользователь или токен');
  }
  return auth;
}

export async function applyAuthToLocalStorage(page, { user, token }) {
  await page.addInitScript(({ origin, user, token }) => {
    if (location.origin !== origin) return;
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }, { origin: new URL(baseURL).origin, user, token });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
}

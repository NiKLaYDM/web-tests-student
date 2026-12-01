import { existsSync } from 'node:fs';

const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';

export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;
  if (!email || !password) {
    throw new Error('Для входа в Testboard укажите E2E_USER_EMAIL и E2E_USER_PASSWORD в .env');
  }
  return { email, password };
}

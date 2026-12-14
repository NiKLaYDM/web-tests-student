import { errors } from '@playwright/test';
import { test as base, expect } from './advertisement.fixture.js';
import { baseURL } from '../configs/environment.js';
import { advertisementPath } from '../helpers/advertisementApi.js';

const endpoint = new URL(advertisementPath, baseURL);
const validationWindowMs = 1_000;

function isPublication(request) {
  if (request.method() !== 'POST') return false;
  const url = new URL(request.url());
  return url.origin === endpoint.origin && url.pathname === endpoint.pathname;
}

// Учитываем и неожиданные публикации из тестов валидации.
async function publicationsFixture({ page, ads }, use) {
  const attempts = [];
  const pending = [];
  let checkedNoRequests = false;

  async function recordResponse(request, attempt) {
    const response = await request.response();
    attempt.status = response?.status();
    if (response?.ok()) {
      const { id } = await response.json();
      if (!id) throw new Error('В ответе на публикацию отсутствует ID объявления');
      ads.track(id);
      attempt.id = id;
    }
  }

  function onRequest(request) {
    if (!isPublication(request)) return;
    const attempt = {};
    attempts.push(attempt);
    pending.push(recordResponse(request, attempt).catch(error => {
      attempt.error = error.message;
    }));
  }

  async function afterValidation() {
    if (attempts.length) return attempts;
    try {
      await page.waitForRequest(isPublication, { timeout: validationWindowMs });
    } catch (error) {
      if (!(error instanceof errors.TimeoutError)) throw error;
    }
    checkedNoRequests = attempts.length === 0;
    return attempts;
  }

  page.on('request', onRequest);
  try {
    await use({ attempts, afterValidation });
  } finally {
    page.off('request', onRequest);
    await Promise.all(pending);
    const failed = attempts.find(attempt => attempt.error);
    if (failed) throw new Error(failed.error);
    if (checkedNoRequests && attempts.length) {
      throw new Error(`После проверки формы отправлен POST ${advertisementPath}. Ожидалось 0 запросов, получено ${attempts.length}`);
    }
  }
}

// После таймаута теста сначала дожидаемся ответов браузера с ID, затем удаляем объявления.
export const test = base.extend({
  publications: [publicationsFixture, { timeout: 60_000 }],
});

export { expect };

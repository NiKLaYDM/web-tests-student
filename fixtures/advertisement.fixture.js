import { test as base, expect } from './auth.fixture.js';
import { advertisementData } from '../helpers/advertisementData.js';
import {
  createAdvertisement,
  deleteAdvertisement,
  getAdvertisement,
} from '../helpers/advertisementApi.js';

async function removeOwnedAd(request, auth, id) {
  const ad = await getAdvertisement(request, id);
  if (!ad) return;
  if (ad.id !== id || ad.user_id !== auth.user.id) {
    throw new Error(`Владелец объявления ${id} не подтверждён, удаление отменено`);
  }
  await deleteAdvertisement(request, auth.token, id);
  if (await getAdvertisement(request, id)) {
    throw new Error(`Объявление ${id} всё ещё доступно после удаления`);
  }
}

async function adsFixture({ request, auth }, use) {
  if (!auth.user?.id) throw new Error('Без ID учебного пользователя создавать объявления нельзя');

  const ids = new Set();
  const pending = [];
  let closing = false;

  async function createAndTrack() {
    const data = advertisementData();
    const { id, status } = await createAdvertisement(request, auth.token, data);
    ids.add(id);
    if (status !== 201) {
      throw new Error(`Создание объявления ${id} — ожидался HTTP 201, получен ${status}`);
    }
    return { id, title: data.title };
  }

  const ads = {
    track(id) {
      ids.add(id);
    },
    create() {
      if (closing) throw new Error('Создание объявления после начала очистки запрещено');
      const operation = createAndTrack();
      pending.push(operation);
      return operation;
    },
  };

  try {
    await use(ads);
  } finally {
    // При таймауте теста ответ на уже отправленный POST может ещё быть в пути.
    closing = true;
    await Promise.allSettled(pending);
    const results = await Promise.allSettled([...ids].map(id => removeOwnedAd(request, auth, id)));
    const failures = results.filter(result => result.status === 'rejected');
    if (failures.length) throw new Error(failures.map(result => result.reason.message).join('\n'));
  }
}

export const test = base.extend({
  ads: [adsFixture, { timeout: 60_000 }],
});

export { expect };

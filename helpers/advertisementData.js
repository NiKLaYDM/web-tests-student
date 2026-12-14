import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export function advertisementData(overrides = {}) {
  const lot = randomBytes(5).toString('hex').toUpperCase();

  return {
    title: `Аркана на Рубика — The Magus Cypher #${lot}`,
    description: 'Плащ Рубика из Dota 2. Вчера украл Black Hole и поймал в него всех пятерых. Продаю, пока друзья не попросили повторить.',
    price: 3_220,
    quantity: 3,
    // © Valve, https://steamcommunity.com/market/listings/570/The%20Magus%20Cypher
    photo: fileURLToPath(new URL('../assets/test-photo.png', import.meta.url)),
    ...overrides,
  };
}

import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

export const advertisementPath = '/api/v1/advertisement';
const cleanupTimeoutMs = 4_000;

export async function createAdvertisement(request, token, data) {
  const { title, description, price, quantity, photo } = data;
  const response = await request.post(advertisementPath, {
    timeout: 40_000,
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      title,
      description,
      price,
      quantity,
      photos: { name: basename(photo), mimeType: 'image/png', buffer: await readFile(photo) },
    },
  });
  if (!response.ok()) {
    throw new Error(`Создание объявления «${title}» — ожидался HTTP 201, получен ${response.status()}`);
  }
  const advertisement = await response.json();
  if (!advertisement.id) {
    throw new Error(`В ответе на создание объявления «${title}» отсутствует ID`);
  }
  return { id: advertisement.id, status: response.status() };
}

export async function getAdvertisement(request, id) {
  const response = await request.get(advertisementPath, { params: { id }, timeout: cleanupTimeoutMs });
  if (response.status() === 404) return null;
  if (response.status() !== 200) {
    throw new Error(`Получение объявления ${id} — ожидался HTTP 200, получен ${response.status()}`);
  }
  return response.json();
}

export async function deleteAdvertisement(request, token, id) {
  const response = await request.delete(advertisementPath, {
    headers: { Authorization: `Bearer ${token}` },
    params: { id },
    timeout: cleanupTimeoutMs,
  });
  if (response.status() !== 204) {
    throw new Error(`Удаление объявления ${id} — ожидался HTTP 204, получен ${response.status()}`);
  }
}

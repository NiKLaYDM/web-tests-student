import { test, expect } from '../../fixtures/advertisement.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function addFromCatalog(main, ad) {
  await test.step(`Добавить из каталога «${ad.title}»`, async () => {
    await main.search(ad.title);
    const card = main.card(ad.id);
    await expect(card.title).toBeVisible();
    await expect(card.title, 'Название найденного объявления').toHaveText(ad.title);
    await expect(card.heart).toBeVisible();
    await expect(card.heart, 'До добавления сердечко не выбрано').toHaveAttribute('aria-pressed', 'false');
    await card.toggleFavorite();
    await expect(card.heart, 'После добавления сердечко выбрано').toHaveAttribute('aria-pressed', 'true');
  });
}

async function expectEmptyFavorites(favorites) {
  await expect(favorites.cards, 'В списке нет карточек').toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.emptyMessage, 'Сообщение пустого списка').toHaveText('В избранном пока пусто');
}

async function expectFavorites(favorites, ...ads) {
  const expectedIds = ads.map(ad => ad.id).sort();
  await expect.poll(async () => (await favorites.cardIds()).sort(), 'ID объявлений в избранном')
    .toEqual(expectedIds);

  for (const ad of ads) {
    const card = favorites.card(ad.id);
    await expect(card.title, `В избранном видно объявление «${ad.title}»`).toBeVisible();
    await expect(card.title, 'Название объявления в избранном').toHaveText(ad.title);
    await expect(card.heart).toBeVisible();
    await expect(card.heart, `Сердечко выбрано у «${ad.title}»`).toHaveAttribute('aria-pressed', 'true');
  }
}

test('F01 — при первом открытии избранное гостя пусто', async ({ page }) => {
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();

  await main.openFavorites();

  await expect(favorites.title).toBeVisible();
  await expect(favorites.title).toHaveText('Избранное');
  await expectEmptyFavorites(favorites);
});

test('F02 — гость добавляет объявление из каталога в избранное', async ({ page, ads }) => {
  const ad = await ads.create();
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();

  await addFromCatalog(main, ad);
  await main.openFavorites();

  await expect(favorites.guestNotice, 'Избранное открыто гостем').toBeVisible();
  await expectFavorites(favorites, ad);
});

test('F03 — после обновления страницы карточка и выбранное сердечко сохраняются', async ({ page, ads }) => {
  const ad = await ads.create();
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();
  await addFromCatalog(main, ad);
  await main.openFavorites();
  await expect(favorites.title).toBeVisible();
  await expectFavorites(favorites, ad);

  await favorites.reload();

  await expect(favorites.title).toBeVisible();
  await expectFavorites(favorites, ad);
});

test('F04 — удаление из избранного снимает сердечко в каталоге', async ({ page, ads }) => {
  const ad = await ads.create();
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();
  await addFromCatalog(main, ad);
  await main.openFavorites();
  await expect(favorites.title).toBeVisible();
  await expectFavorites(favorites, ad);

  await favorites.card(ad.id).toggleFavorite();

  await expectEmptyFavorites(favorites);
  await main.open();
  await main.search(ad.title);
  const card = main.card(ad.id);
  await expect(card.title).toBeVisible();
  await expect(card.title).toHaveText(ad.title);
  await expect(card.heart).toBeVisible();
  await expect(card.heart, 'Сердечко в каталоге больше не выбрано').toHaveAttribute('aria-pressed', 'false');
});

test('F05 — поиск без совпадений и восстановление двух карточек после очистки', async ({ page, ads }) => {
  const first = await ads.create();
  const second = await ads.create();
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();
  await addFromCatalog(main, first);
  await addFromCatalog(main, second);
  await main.openFavorites();
  await expect(favorites.title).toBeVisible();
  await expectFavorites(favorites, first, second);

  await favorites.search('дирижабль');

  await expectEmptyFavorites(favorites);

  await favorites.clearSearch();

  await expect(favorites.searchInput).toHaveValue('');
  await expect(favorites.emptyMessage).toBeHidden();
  await expectFavorites(favorites, first, second);
});

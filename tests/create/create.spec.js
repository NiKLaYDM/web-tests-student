import { test, expect } from '../../fixtures/publications.fixture.js';
import { advertisementData } from '../../helpers/advertisementData.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';

test('C01 — публикация объявления, поиск в профиле и каталоге, просмотр карточки', async ({
  authedPage, publications,
}) => {
  const main = new MainPage(authedPage);
  const form = new CreateAdvertisementPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const myAds = new MyAdvertisementsPage(authedPage);
  const details = new AdvertisementPage(authedPage);
  const data = advertisementData();

  await test.step('Опубликовать объявление с фотографией', async () => {
    await main.openCreateForm();
    await form.fill(data);
    await form.submit();
    await expect.poll(() => publications.attempts, 'Ожидается одна успешная публикация с ID')
      .toEqual([{ status: 201, id: expect.any(String) }]);
  });
  const { id } = publications.attempts[0];

  await test.step('Найти объявление в профиле', async () => {
    await main.openProfile();
    await expect(profile.title).toBeVisible();
    await profile.openMyAds();
    await expect(myAds.title).toBeVisible();
    await expect(myAds.title).toHaveText('Мои объявления');
    await expect(myAds.adTitle(id)).toBeVisible();
    await expect(myAds.adTitle(id), 'Название в списке моих объявлений').toHaveText(data.title);
  });

  await test.step('Проверить, что поиск без совпадений очищает выдачу', async () => {
    await main.open();
    await main.search(`Проверка ${id}`);
    await expect(main.emptyMessage).toBeVisible();
    await expect(main.emptyMessage).toHaveText('Ничего не найдено');
    await expect(main.cards, 'У контрольного запроса нет совпадений').toHaveCount(0);
  });

  await test.step('Найти объявление по полному названию и открыть из выдачи', async () => {
    await main.search(data.title);
    await expect(main.emptyMessage).toBeHidden();
    const card = main.card(id);
    await expect(card.title).toBeVisible();
    await expect(card.title, 'Название в результатах поиска').toHaveText(data.title);
    await card.open();
  });

  await test.step('Сверить данные объявления и загрузку фотографии', async () => {
    await expect(authedPage).toHaveURL(`/advertisements/${id}`);
    await expect(details.title).toBeVisible();
    await expect(details.title, 'Название объявления').toHaveText(data.title);
    await expect(details.description).toBeVisible();
    await expect(details.description, 'Описание объявления').toHaveText(data.description);
    await expect(details.price).toBeVisible();
    await expect(details.price, 'Цена в рублях').toHaveText(`${data.price.toLocaleString('ru-RU')} ₽`);
    await expect(details.quantity).toBeVisible();
    await expect(details.quantity, 'Количество товара').toHaveText(`В наличии ${data.quantity} шт.`);
    await expect(details.photo, 'Фотография объявления видна').toBeVisible();
    await expect.poll(() => details.getPhotoWidth(), 'Фотография загружена')
      .toBeGreaterThan(0);
  });
});

test('C02 — пустая форма остаётся открытой и показывает три ошибки', async ({ authedPage, publications }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();

  await form.submit();

  await expect(form.form).toBeVisible();
  await expect(form.titleError).toBeVisible();
  await expect(form.titleError).toHaveText('Введите название объявления');
  await expect(form.descriptionError).toBeVisible();
  await expect(form.descriptionError).toHaveText('Добавьте описание');
  await expect(form.photoError).toBeVisible();
  await expect(form.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  expect(await publications.afterValidation(), 'Пустая форма не должна отправлять запрос на создание').toHaveLength(0);
});

async function expectFormUnchanged(form, data) {
  await expect(form.form).toBeVisible();
  await expect(form.title).toBeVisible();
  await expect(form.title, 'Название сохранено').toHaveValue(data.title);
  await expect(form.description).toBeVisible();
  await expect(form.description, 'Описание сохранено').toHaveValue(data.description);
  await expect(form.price).toBeVisible();
  await expect(form.price, 'Цена сохранена').toHaveValue(String(data.price));
  await expect(form.quantity, 'Несколько штук в наличии по-прежнему включено').toBeVisible();
  await expect(form.quantity, 'Количество сохранено').toHaveValue(String(data.quantity));
  await expect(form.preview, 'Загруженное фото осталось в форме').toBeVisible();
}

test('C03 — цена 1 000 001 ₽ превышает лимит, данные остаются в форме', async ({ authedPage, publications }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const data = advertisementData({ price: 1_000_001 });
  await form.open();
  await form.fill(data);

  await form.submit();

  await expect(form.priceError).toBeVisible();
  await expect(form.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expectFormUnchanged(form, data);
  expect(await publications.afterValidation(), 'При превышении цены запрос на создание запрещён').toHaveLength(0);
});

test('C04 — количество 101 превышает лимит, данные остаются в форме', async ({ authedPage, publications }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const data = advertisementData({ quantity: 101 });
  await form.open();
  await form.fill(data);

  await form.submit();

  await expect(form.quantityError).toBeVisible();
  await expect(form.quantityError).toHaveText('Количество не должно превышать 100');
  await expectFormUnchanged(form, data);
  expect(await publications.afterValidation(), 'При превышении количества запрос на создание запрещён').toHaveLength(0);
});

test('C05 — гостя со страницы создания перенаправляет на вход', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  const login = new LoginPage(page);

  await form.open();

  await expect(page).toHaveURL('/auth/login');
  await expect(login.title).toBeVisible();
  await expect(login.title).toHaveText('Вход в аккаунт');
  await expect(form.form).toBeHidden();
});

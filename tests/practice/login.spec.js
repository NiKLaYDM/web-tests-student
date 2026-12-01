import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { RegistrationPage } from '../../pages/registrationPage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Arrange
  const main = new MainPage(page);
  const popup = new LoginPopupPage(page);
  await main.open();
  await main.openLogin();

  // Act
  await popup.submit();

  // Assert
  await expect(popup.emailError).toHaveText('Email обязателен');
  await expect(popup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API показывает email учебного аккаунта в профиле', async ({ authedPage }) => {
  // Arrange
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const { email } = loadCredentials();

  // Act
  await main.openProfile();

  // Assert
  await expect(profile.email).toBeVisible();
  await expect(profile.email).toHaveText(email);
});

test('регистрация через форму показывает email нового пользователя в профиле', async ({ page }, testInfo) => {
  // Arrange
  const main = new MainPage(page);
  const popup = new LoginPopupPage(page);
  const registration = new RegistrationPage(page);
  const profile = new ProfilePage(page);
  const email = `qa-practice-reg-${randomUUID()}@example.com`;
  const password = `Test1!${randomUUID()}`;
  testInfo.annotations.push({ type: 'Учебный email', description: email });
  await main.open();
  await main.openLogin();

  // Act
  await popup.openRegistration();
  await registration.register({ firstName: 'Тест', email, password });
  await main.openProfile();

  // Assert
  await expect(profile.email).toBeVisible();
  await expect(profile.email).toHaveText(email);
});
